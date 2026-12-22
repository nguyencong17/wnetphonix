"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { authClient, useAuth } from "@/components/context/AuthContext";
import {
  cacheKey,
  clearCache,
  clearLegacy,
  fromServer,
  getUserKey,
  readCache,
  readLegacy,
  toServer,
  upsertItem,
  writeCache,
} from "@/lib/watchHistory";

const ENDPOINT = "/api/watch-history";
const MAX_IMPORT = 50;
// Quay lại tab sau ít nhất chừng này thì tải lại, để thấy phim vừa xem ở thiết bị khác
const REFRESH_AFTER_MS = 30 * 1000;

const WatchHistoryContext = createContext({
  ready: false,
  userKey: null,
  items: [],
  synced: false,
  save: () => {},
  remove: () => {},
  refresh: () => {},
});

// Lỗi mạng / server 5xx thì giữ lại để gửi sau; lỗi 4xx (dữ liệu sai, hết phiên) thì bỏ
const isRetryable = (error) => !error?.response || error.response.status >= 500 || error.response.status === 429;

export function WatchHistoryProvider({ children }) {
  const { user, ready } = useAuth();
  const userKey = getUserKey(user);
  const [items, setItems] = useState([]);
  const [synced, setSynced] = useState(false);

  const userKeyRef = useRef(userKey);
  const inFlightRef = useRef(false);
  const lastSyncRef = useRef(0);
  // Tăng mỗi khi sửa danh sách tại chỗ; phản hồi của lần tải đã cũ hơn sẽ bị bỏ qua
  const mutationRef = useRef(0);

  // Ghi state + bộ nhớ tạm cùng lúc
  const commit = useCallback((key, next) => {
    writeCache(key, next);
    if (userKeyRef.current === key) setItems(next.items);
  }, []);

  const refresh = useCallback(async () => {
    const key = userKeyRef.current;
    if (!key || inFlightRef.current) return;
    inFlightRef.current = true;
    const startedAt = mutationRef.current;

    try {
      const cache = readCache(key);
      const legacy = readLegacy(key).map((i) => ({ ...i, watchedAt: i.updatedAt }));
      const toImport = [...cache.pending, ...legacy].slice(0, MAX_IMPORT);

      const res = toImport.length
        ? await authClient.post(`${ENDPOINT}/import`, {
            items: toImport.map((i) => ({
              ...toServer(i),
              slug: i.slug,
              watchedAt: new Date(i.watchedAt || i.updatedAt || Date.now()).toISOString(),
            })),
          })
        : await authClient.get(ENDPOINT);

      if (userKeyRef.current !== key) return;
      if (toImport.length) clearLegacy(key);
      lastSyncRef.current = Date.now();

      const serverItems = (res.data?.items || []).map(fromServer);
      if (mutationRef.current !== startedAt) {
        // Trong lúc chờ đã có thao tác mới: giữ danh sách tại chỗ, tải lại sau
        setTimeout(refresh, 0);
        return;
      }
      const sent = new Set(toImport.map((i) => i.slug));
      const pending = readCache(key).pending.filter((i) => !sent.has(i.slug));
      commit(key, { items: serverItems, pending });
      setSynced(true);
    } catch (error) {
      // Lỗi 400 khi gộp (dữ liệu cũ hỏng): bỏ hàng chờ để không kẹt mãi
      if (!isRetryable(error) && error?.response?.status === 400) {
        clearLegacy(key);
        writeCache(key, { ...readCache(key), pending: [] });
      }
    } finally {
      inFlightRef.current = false;
    }
  }, [commit]);

  // Đổi tài khoản: hiện ngay bản tạm của tài khoản đó rồi tải từ server
  useEffect(() => {
    const prevKey = userKeyRef.current;
    userKeyRef.current = userKey;
    setSynced(false);
    lastSyncRef.current = 0;

    // Đăng xuất: xoá bản tạm để người dùng sau trên cùng máy không thấy lịch sử
    if (prevKey && prevKey !== userKey) clearCache(prevKey);

    if (!userKey) {
      setItems([]);
      return;
    }
    setItems(readCache(userKey).items);
    refresh();
  }, [userKey, refresh]);

  // Tải lại khi quay lại tab, có mạng trở lại, hoặc tab khác cập nhật bản tạm
  useEffect(() => {
    if (!userKey) return;
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - lastSyncRef.current > REFRESH_AFTER_MS) refresh();
    };
    const onStorage = (e) => {
      if (e.key === cacheKey(userKey)) setItems(readCache(userKey).items);
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", refresh);
    window.addEventListener("storage", onStorage);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, [userKey, refresh]);

  const save = useCallback(
    (entry) => {
      const key = userKeyRef.current;
      if (!key || !entry?.slug || !entry?.name) return;
      const item = { ...entry, updatedAt: Date.now() };
      mutationRef.current++;

      const cache = readCache(key);
      commit(key, { ...cache, items: upsertItem(cache.items, item) });

      authClient.put(`${ENDPOINT}/${encodeURIComponent(item.slug)}`, toServer(item)).catch((error) => {
        if (!isRetryable(error)) return;
        const latest = readCache(key);
        writeCache(key, { ...latest, pending: upsertItem(latest.pending, { ...item, watchedAt: item.updatedAt }) });
      });
    },
    [commit]
  );

  const remove = useCallback(
    (slug) => {
      const key = userKeyRef.current;
      if (!key) return;
      mutationRef.current++;
      const cache = readCache(key);
      commit(key, {
        items: cache.items.filter((i) => i.slug !== slug),
        pending: cache.pending.filter((i) => i.slug !== slug),
      });
      authClient.delete(`${ENDPOINT}/${encodeURIComponent(slug)}`).catch(() => {});
    },
    [commit]
  );

  const value = useMemo(
    () => ({ ready, userKey, items, synced, save, remove, refresh }),
    [ready, userKey, items, synced, save, remove, refresh]
  );

  return <WatchHistoryContext.Provider value={value}>{children}</WatchHistoryContext.Provider>;
}

export const useWatchHistory = () => useContext(WatchHistoryContext);

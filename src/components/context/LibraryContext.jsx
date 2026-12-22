"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { authClient, getErrorMessage, useAuth } from "@/components/context/AuthContext";
import { getUserKey } from "@/lib/watchHistory";

// Tủ phim: "Yêu thích" và "Xem sau", lưu trên server theo tài khoản nên đồng bộ mọi thiết bị
export const LIBRARY_LISTS = {
  favorite: { label: "Yêu thích", added: "Đã thêm vào Yêu thích", removed: "Đã bỏ khỏi Yêu thích" },
  watchlater: { label: "Xem sau", added: "Đã thêm vào Xem sau", removed: "Đã bỏ khỏi Xem sau" },
};

const ENDPOINT = "/api/library";
const CACHE_PREFIX = "wnp_library:";
const REFRESH_AFTER_MS = 30 * 1000;
const EMPTY = { favorite: [], watchlater: [] };

// Server dùng camelCase; giao diện dùng tên trường giống API phim để tái dùng <Card />
const fromServer = (item) => ({
  slug: item.slug,
  name: item.name,
  original_name: item.originalName || "",
  thumb_url: item.thumbUrl || "",
  poster_url: item.posterUrl || "",
  year: item.year || "",
  quality: item.quality || "",
  language: item.language || "",
  current_episode: item.currentEpisode || "",
  savedAt: new Date(item.savedAt).getTime() || Date.now(),
});

const toServer = (movie) => ({
  name: movie.name,
  originalName: movie.original_name || "",
  thumbUrl: movie.thumb_url || "",
  posterUrl: movie.poster_url || "",
  year: movie.year ? String(movie.year) : "",
  quality: movie.quality || "",
  language: movie.language || "",
  currentEpisode: movie.current_episode || "",
});

const groupByList = (items) => {
  const lists = { favorite: [], watchlater: [] };
  for (const item of items) lists[item.list]?.push(fromServer(item));
  return lists;
};

const readCache = (key) => {
  try {
    const data = JSON.parse(localStorage.getItem(`${CACHE_PREFIX}${key}`) || "null");
    return {
      favorite: Array.isArray(data?.favorite) ? data.favorite : [],
      watchlater: Array.isArray(data?.watchlater) ? data.watchlater : [],
    };
  } catch {
    return EMPTY;
  }
};

const writeCache = (key, lists) => {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(lists));
  } catch {
    // Hết dung lượng hoặc chế độ ẩn danh: bỏ qua
  }
};

const LibraryContext = createContext({
  userKey: null,
  lists: EMPTY,
  synced: false,
  isSaved: () => false,
  toggle: async () => ({ ok: false }),
  remove: async () => ({ ok: false }),
  refresh: () => {},
});

export function LibraryProvider({ children }) {
  const { user } = useAuth();
  const userKey = getUserKey(user);
  const [lists, setLists] = useState(EMPTY);
  const [synced, setSynced] = useState(false);

  const userKeyRef = useRef(userKey);
  const listsRef = useRef(EMPTY);
  const inFlightRef = useRef(false);
  const lastSyncRef = useRef(0);
  const mutationRef = useRef(0);

  const commit = useCallback((key, next) => {
    writeCache(key, next);
    if (userKeyRef.current === key) {
      listsRef.current = next;
      setLists(next);
    }
  }, []);

  const refresh = useCallback(async () => {
    const key = userKeyRef.current;
    if (!key || inFlightRef.current) return;
    inFlightRef.current = true;
    const startedAt = mutationRef.current;
    try {
      const res = await authClient.get(ENDPOINT);
      if (userKeyRef.current !== key) return;
      lastSyncRef.current = Date.now();
      // Đang có thao tác lưu/bỏ chưa xong: tải lại sau để không ghi đè trạng thái vừa bấm
      if (mutationRef.current !== startedAt) {
        setTimeout(refresh, 300);
        return;
      }
      commit(key, groupByList(res.data?.items || []));
      setSynced(true);
    } catch {
      // Mất mạng: giữ bản tạm, lần sau quay lại tab sẽ thử lại
    } finally {
      inFlightRef.current = false;
    }
  }, [commit]);

  // Đổi tài khoản: hiện ngay bản tạm rồi tải từ server; đăng xuất thì xoá bản tạm
  useEffect(() => {
    const prevKey = userKeyRef.current;
    userKeyRef.current = userKey;
    setSynced(false);
    lastSyncRef.current = 0;
    if (prevKey && prevKey !== userKey) localStorage.removeItem(`${CACHE_PREFIX}${prevKey}`);

    const initial = userKey ? readCache(userKey) : EMPTY;
    listsRef.current = initial;
    setLists(initial);
    if (userKey) refresh();
  }, [userKey, refresh]);

  // Quay lại tab hoặc có mạng lại: tải lại để thấy thay đổi từ thiết bị khác
  useEffect(() => {
    if (!userKey) return;
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - lastSyncRef.current > REFRESH_AFTER_MS) refresh();
    };
    const onStorage = (e) => {
      if (e.key === `${CACHE_PREFIX}${userKey}`) {
        const next = readCache(userKey);
        listsRef.current = next;
        setLists(next);
      }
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

  const isSaved = useCallback((list, slug) => !!lists[list]?.some((m) => m.slug === slug), [lists]);

  /** Lưu hoặc bỏ lưu (cập nhật giao diện ngay, lỗi thì hoàn tác). Trả { ok, saved, message }. */
  const setSaved = useCallback(
    async (list, movie, shouldSave) => {
      const key = userKeyRef.current;
      if (!key) return { ok: false, needLogin: true };
      if (!LIBRARY_LISTS[list] || !movie?.slug) return { ok: false, message: "Không lưu được phim này." };

      const before = listsRef.current;
      const others = before[list].filter((m) => m.slug !== movie.slug);
      const existing = before[list].find((m) => m.slug === movie.slug);
      const nextList = shouldSave
        ? [existing || { ...movie, savedAt: Date.now() }, ...others]
        : others;
      mutationRef.current++;
      commit(key, { ...before, [list]: nextList });

      try {
        const url = `${ENDPOINT}/${list}/${encodeURIComponent(movie.slug)}`;
        if (shouldSave) await authClient.put(url, toServer(movie));
        else await authClient.delete(url);
        return { ok: true, saved: shouldSave };
      } catch (error) {
        // Hoàn tác đúng phim này, giữ các thay đổi khác đã xảy ra trong lúc chờ
        const current = listsRef.current;
        const without = current[list].filter((m) => m.slug !== movie.slug);
        const reverted = existing ? [existing, ...without] : without;
        if (userKeyRef.current === key) commit(key, { ...current, [list]: reverted });
        return {
          ok: false,
          saved: !shouldSave,
          message: getErrorMessage(error, "Không lưu được, vui lòng thử lại."),
        };
      }
    },
    [commit]
  );

  const toggle = useCallback(
    (list, movie) => setSaved(list, movie, !listsRef.current[list]?.some((m) => m.slug === movie?.slug)),
    [setSaved]
  );
  const remove = useCallback((list, movie) => setSaved(list, movie, false), [setSaved]);

  const value = useMemo(
    () => ({ userKey, lists, synced, isSaved, toggle, remove, refresh }),
    [userKey, lists, synced, isSaved, toggle, remove, refresh]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export const useLibrary = () => useContext(LibraryContext);

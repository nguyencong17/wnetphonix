// Lịch sử "Đang xem": dữ liệu gốc nằm trên server (theo tài khoản, đồng bộ mọi thiết bị).
// localStorage chỉ là bộ nhớ tạm để hiện ngay khi mở trang, và giữ các lần ghi chưa gửi được (mất mạng).

const CACHE_PREFIX = "wnp_watch:";
// Bản cũ chỉ lưu trên trình duyệt; lần đồng bộ đầu tiên sẽ gửi lên server rồi xoá
const LEGACY_PREFIX = "watch_history:";

/** Khóa nhận diện tài khoản: ưu tiên id, không có thì dùng email. */
export const getUserKey = (user) => {
  const key = user?.id || user?.email;
  return key ? String(key).toLowerCase() : null;
};

export const cacheKey = (userKey) => `${CACHE_PREFIX}${userKey}`;

/** { items, pending }: items là danh sách đang hiển thị, pending là các lần ghi chưa lên được server. */
export const readCache = (userKey) => {
  try {
    const data = JSON.parse(localStorage.getItem(cacheKey(userKey)) || "null");
    return {
      items: Array.isArray(data?.items) ? data.items.filter((i) => i?.slug) : [],
      pending: Array.isArray(data?.pending) ? data.pending.filter((i) => i?.slug) : [],
    };
  } catch {
    return { items: [], pending: [] };
  }
};

export const writeCache = (userKey, data) => {
  try {
    localStorage.setItem(cacheKey(userKey), JSON.stringify(data));
  } catch {
    // Hết dung lượng hoặc chế độ ẩn danh: bỏ qua
  }
};

export const clearCache = (userKey) => {
  localStorage.removeItem(cacheKey(userKey));
};

export const readLegacy = (userKey) => {
  try {
    const items = JSON.parse(localStorage.getItem(`${LEGACY_PREFIX}${userKey}`) || "[]");
    return Array.isArray(items) ? items.filter((i) => i?.slug && i?.name) : [];
  } catch {
    return [];
  }
};

export const clearLegacy = (userKey) => localStorage.removeItem(`${LEGACY_PREFIX}${userKey}`);

/** Đưa (hoặc thay) một phim lên đầu danh sách. */
export const upsertItem = (list, item) => [item, ...list.filter((i) => i.slug !== item.slug)];

// Server dùng camelCase; giao diện dùng tên trường giống API phim (poster_url, thumb_url...)
export const fromServer = (item) => ({
  slug: item.slug,
  name: item.name,
  original_name: item.originalName || "",
  thumb_url: item.thumbUrl || "",
  poster_url: item.posterUrl || "",
  serverIndex: item.serverIndex || 0,
  episodeIndex: item.episodeIndex || 0,
  episodeName: item.episodeName || "",
  episodeSlug: item.episodeSlug || "",
  totalEpisodes: item.totalEpisodes || 0,
  updatedAt: new Date(item.watchedAt).getTime() || Date.now(),
});

export const toServer = (item) => ({
  name: item.name,
  originalName: item.original_name || "",
  thumbUrl: item.thumb_url || "",
  posterUrl: item.poster_url || "",
  serverIndex: Number(item.serverIndex) || 0,
  episodeIndex: Number(item.episodeIndex) || 0,
  episodeName: item.episodeName ? String(item.episodeName) : "",
  episodeSlug: item.episodeSlug ? String(item.episodeSlug) : "",
  totalEpisodes: Number(item.totalEpisodes) || 0,
});

/** Đường dẫn mở lại đúng tập đã xem. */
export const resumeHref = (item) => {
  const params = new URLSearchParams();
  if (item.episodeSlug) params.set("tap", item.episodeSlug);
  if (item.serverIndex) params.set("sv", String(item.serverIndex));
  const query = params.toString();
  return `/movie/${item.slug}${query ? `?${query}` : ""}`;
};

// Đường dẫn quay lại sau khi đăng nhập/đăng ký, lấy từ ?next=...
// Chỉ chấp nhận đường dẫn nội bộ để chặn open redirect (?next=https://... hoặc //evil.com)
export const getSafeNext = () => {
  if (typeof window === "undefined") return "/";
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
};

// Giữ nguyên ?next= khi chuyển qua lại giữa trang đăng nhập và đăng ký
export const withNext = (path) => {
  const next = getSafeNext();
  return next === "/" ? path : `${path}?next=${encodeURIComponent(next)}`;
};

export const API_HOST = "https://phim.nguonc.com/api/";
export const PLACEHOLDER = "https://placehold.co/400x600/png";
export const PLACEHOLDER_16_9 = "https://placehold.co/900x500/png";
export const API_AUTH = process.env.NEXT_PUBLIC_API_AUTH || "https://wnetphonix-backend.vercel.app";

// OAuth Client ID của Google; bỏ trống thì ẩn nút đăng nhập Google
export const GOOGLE_CLIENT_ID = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "").trim();

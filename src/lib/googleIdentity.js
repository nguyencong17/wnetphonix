const SRC = "https://accounts.google.com/gsi/client";
const TIMEOUT_MS = 15000;

let pending = null;

// Tải thư viện Google Identity Services một lần cho cả trang, trả về google.accounts.id.
// Hỏng hoặc quá lâu thì báo lỗi và cho phép gọi lại để thử lần nữa.
export const loadGoogleIdentity = () => {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (pending) return pending;

  pending = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const finish = (error) => {
      clearTimeout(timer);
      const api = window.google?.accounts?.id;
      if (!error && api) return resolve(api);
      pending = null;
      script.remove();
      reject(error || new Error("Google Identity Services không khả dụng."));
    };
    const timer = setTimeout(() => finish(new Error("Tải Google Identity Services quá lâu.")), TIMEOUT_MS);
    script.src = SRC;
    script.async = true;
    script.onload = () => finish();
    script.onerror = () => finish(new Error("Không tải được Google Identity Services."));
    document.head.appendChild(script);
  });
  return pending;
};

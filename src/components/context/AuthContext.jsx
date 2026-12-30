"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { API_AUTH } from "@/utils/constants";

const TOKEN_KEY = "token";
const USER_KEY = "auth_user";

// Client riêng cho API xác thực: có timeout và tự gắn token cho các request cần đăng nhập
export const authClient = axios.create({
  baseURL: API_AUTH,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

authClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Giải mã phần payload của JWT (không xác minh chữ ký, chỉ để đọc hạn dùng và thông tin hiển thị)
const decodeToken = (token) => {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
};

// Token hợp lệ khi là chuỗi thật và (nếu là JWT có exp) chưa hết hạn
const isTokenUsable = (token) => {
  if (!token || typeof token !== "string" || token === "undefined" || token === "null") return false;
  const payload = decodeToken(token);
  if (payload?.exp && payload.exp * 1000 <= Date.now()) return false;
  return true;
};

const buildUser = (token, userFromApi) => {
  const payload = decodeToken(token) || {};
  const source = userFromApi || payload;
  return {
    id: source.id || source._id || source.userId || null,
    name: source.name || source.username || "",
    email: source.email || "",
  };
};

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
};

const clearStorage = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

// Chuyển lỗi axios thành thông báo dễ hiểu cho người dùng
export const getErrorMessage = (error, fallback) => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === "ECONNABORTED") return "Máy chủ phản hồi quá lâu, vui lòng thử lại.";
  if (error?.request && !error?.response) return "Không thể kết nối máy chủ, kiểm tra lại mạng.";
  return fallback;
};

const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  ready: false,
  login: async () => ({ ok: false }),
  loginWithGoogle: async () => ({ ok: false }),
  register: async () => ({ ok: false }),
  forgotPassword: async () => ({ ok: false }),
  resetPassword: async () => ({ ok: false }),
  logout: () => {},
  logoutAll: async () => ({ ok: false }),
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // ready = đã đọc xong localStorage; trước đó UI không nên hiển thị trạng thái đăng nhập để tránh nháy
  const [ready, setReady] = useState(false);

  const syncFromStorage = useCallback(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (isTokenUsable(token)) {
      setUser(readStoredUser() || buildUser(token));
    } else {
      if (token) clearStorage();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    syncFromStorage();
    setReady(true);

    // Hỏi server token còn hiệu lực không (có thể đã đăng xuất ở thiết bị khác hoặc đã đổi mật khẩu)
    const token = localStorage.getItem(TOKEN_KEY);
    if (isTokenUsable(token)) {
      authClient
        .get("/api/users/me")
        .then((res) => {
          if (localStorage.getItem(TOKEN_KEY) !== token || !res.data?.user) return;
          const fresh = buildUser(token, res.data.user);
          localStorage.setItem(USER_KEY, JSON.stringify(fresh));
          setUser(fresh);
        })
        .catch((error) => {
          // Chỉ đăng xuất khi server khẳng định token không hợp lệ; lỗi mạng thì giữ nguyên
          if (error?.response?.status === 401 && localStorage.getItem(TOKEN_KEY) === token) {
            clearStorage();
            setUser(null);
          }
        });
    }

    // Đồng bộ đăng nhập/đăng xuất giữa các tab
    const onStorage = (e) => {
      if (e.key === TOKEN_KEY || e.key === USER_KEY || e.key === null) syncFromStorage();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [syncFromStorage]);

  const logout = useCallback(() => {
    // Báo server huỷ phiên (không chờ, lỗi cũng bỏ qua) rồi xoá dữ liệu phía trình duyệt ngay
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      authClient
        .post("/api/users/logout", {}, { headers: { Authorization: `Bearer ${token}` } })
        .catch(() => {});
    }
    clearStorage();
    setUser(null);
  }, []);

  // Tự đăng xuất khi token hết hạn
  useEffect(() => {
    if (!user) return;
    const exp = decodeToken(localStorage.getItem(TOKEN_KEY) || "")?.exp;
    if (!exp) return;
    const ms = exp * 1000 - Date.now();
    // setTimeout chỉ nhận tối đa ~24.8 ngày
    if (ms > 2 ** 31 - 1) return;
    const timer = setTimeout(logout, Math.max(ms, 0));
    return () => clearTimeout(timer);
  }, [user, logout]);

  const login = useCallback(async (email, password) => {
    try {
      const res = await authClient.post("/api/users/login", {
        email: email.trim(),
        password,
      });
      const token = res.data?.token;
      if (!isTokenUsable(token)) {
        return { ok: false, message: "Phản hồi đăng nhập không hợp lệ, vui lòng thử lại." };
      }
      const nextUser = buildUser(token, res.data?.user);
      if (!nextUser.email) nextUser.email = email.trim();
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
      return { ok: true, user: nextUser };
    } catch (error) {
      return { ok: false, message: getErrorMessage(error, "Email hoặc mật khẩu không đúng.") };
    }
  }, []);

  // credential là ID token Google trả về cho trình duyệt; backend xác minh rồi cấp phiên như đăng nhập thường
  const loginWithGoogle = useCallback(async (credential) => {
    try {
      const res = await authClient.post("/api/users/google", { credential });
      const token = res.data?.token;
      if (!isTokenUsable(token)) {
        return { ok: false, message: "Phản hồi đăng nhập không hợp lệ, vui lòng thử lại." };
      }
      const nextUser = buildUser(token, res.data?.user);
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
      return { ok: true, user: nextUser, passwordRemoved: !!res.data?.passwordRemoved };
    } catch (error) {
      return { ok: false, message: getErrorMessage(error, "Đăng nhập bằng Google thất bại, vui lòng thử lại.") };
    }
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    try {
      const res = await authClient.post("/api/users/register", {
        name: name.trim(),
        email: email.trim(),
        password,
      });
      return { ok: true, message: res.data?.message };
    } catch (error) {
      return { ok: false, message: getErrorMessage(error, "Đăng ký thất bại, vui lòng thử lại.") };
    }
  }, []);

  const forgotPassword = useCallback(async (email) => {
    try {
      const res = await authClient.post("/api/users/forgot-password", { email: email.trim() });
      // devResetLink chỉ có khi backend chạy dev mà chưa cấu hình SMTP
      return { ok: true, message: res.data?.message, devResetLink: res.data?.devResetLink };
    } catch (error) {
      return { ok: false, message: getErrorMessage(error, "Không gửi được yêu cầu, vui lòng thử lại.") };
    }
  }, []);

  const resetPassword = useCallback(async (token, password) => {
    try {
      const res = await authClient.post("/api/users/reset-password", { token, password });
      // Server đã huỷ mọi phiên cũ, nên xoá luôn phiên trên trình duyệt này
      clearStorage();
      setUser(null);
      return { ok: true, message: res.data?.message };
    } catch (error) {
      return { ok: false, message: getErrorMessage(error, "Đặt lại mật khẩu thất bại, vui lòng thử lại.") };
    }
  }, []);

  // Đăng xuất khỏi mọi thiết bị: phải chờ server huỷ hết phiên mới coi là xong
  const logoutAll = useCallback(async () => {
    try {
      await authClient.post("/api/users/logout-all");
      clearStorage();
      setUser(null);
      return { ok: true };
    } catch (error) {
      if (error?.response?.status === 401) {
        clearStorage();
        setUser(null);
        return { ok: true };
      }
      return { ok: false, message: getErrorMessage(error, "Không đăng xuất được, vui lòng thử lại.") };
    }
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, ready, login, loginWithGoogle, register, logout, logoutAll, forgotPassword, resetPassword }),
    [user, ready, login, loginWithGoogle, register, logout, logoutAll, forgotPassword, resetPassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;

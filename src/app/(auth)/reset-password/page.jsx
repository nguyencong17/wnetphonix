"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Link2Off, Lock, LockKeyhole, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/context/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { AuthCard, FormAlert, SubmitButton } from "@/components/auth/AuthCard";
import { AuthField, PasswordStrength } from "@/components/auth/AuthInput";

const MIN_PASSWORD = 6;
const RESET_TOKEN_KEY = "reset_password_token";

const validatePassword = (pw) => {
  if (!pw) return "Vui lòng nhập mật khẩu mới.";
  if (pw.length < MIN_PASSWORD) return `Mật khẩu phải có ít nhất ${MIN_PASSWORD} ký tự.`;
  if (new TextEncoder().encode(pw).length > 72) return "Mật khẩu quá dài.";
  return undefined;
};
const validateConfirm = (pw, confirm) => {
  if (!confirm) return "Vui lòng nhập lại mật khẩu.";
  return confirm === pw ? undefined : "Mật khẩu nhập lại không khớp.";
};

const BackToLogin = () => (
  <Link href="/login" className="inline-flex items-center gap-1.5 text-white/70 hover:text-white">
    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
    Quay lại đăng nhập
  </Link>
);

function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  // undefined = chưa đọc URL, "" = không có mã
  const [token, setToken] = useState(undefined);
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  // Đọc mã từ ?token=... rồi xoá khỏi thanh địa chỉ để mã không nằm lại trong lịch sử trình duyệt.
  // Mã được giữ trong sessionStorage để tải lại trang (F5) vẫn dùng được, và bị xoá khi đóng tab.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("token");
    if (fromUrl) {
      sessionStorage.setItem(RESET_TOKEN_KEY, fromUrl);
      window.history.replaceState(null, "", window.location.pathname);
    }
    setToken(fromUrl || sessionStorage.getItem(RESET_TOKEN_KEY) || "");
  }, []);

  const errors = {
    password: touched.password ? validatePassword(form.password) : undefined,
    confirmPassword: touched.confirmPassword ? validateConfirm(form.password, form.confirmPassword) : undefined,
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };
  const handleBlur = (e) => {
    if (e.target.value) setTouched((prev) => ({ ...prev, [e.target.name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setTouched({ password: true, confirmPassword: true });
    if (validatePassword(form.password)) return passwordRef.current?.focus();
    if (validateConfirm(form.password, form.confirmPassword)) return confirmRef.current?.focus();

    setLoading(true);
    const result = await resetPassword(token, form.password);
    if (!result.ok) {
      setLoading(false);
      // Mã sai/hết hạn thì nhập lại mật khẩu cũng vô ích: chuyển sang màn hình xin link mới
      if (/hết hạn|không hợp lệ/i.test(result.message || "")) {
        sessionStorage.removeItem(RESET_TOKEN_KEY);
        setExpired(true);
      } else {
        setError(result.message);
      }
      return;
    }

    sessionStorage.removeItem(RESET_TOKEN_KEY);
    toast({
      title: "Đặt lại mật khẩu thành công",
      description: "Hãy đăng nhập bằng mật khẩu mới.",
      duration: 4000,
      className: "bg-green-500 text-[#141414] border-0",
    });
    router.replace("/login");
  };

  // Đang đọc mã từ URL
  if (token === undefined) {
    return (
      <AuthCard icon={LockKeyhole} title="Đặt lại mật khẩu">
        <div className="flex flex-col gap-5" aria-hidden="true">
          {[0, 1].map((i) => (
            <div key={i}>
              <div className="mb-2 h-4 w-28 rounded bg-white/10 animate-pulse" />
              <div className="h-12 rounded-lg bg-white/[0.06] animate-pulse" />
            </div>
          ))}
        </div>
      </AuthCard>
    );
  }

  if (!token || expired) {
    return (
      <AuthCard
        icon={Link2Off}
        iconTone="danger"
        title={expired ? "Link không còn hiệu lực" : "Link không hợp lệ"}
        subtitle={
          expired
            ? "Link đã được dùng, đã hết hạn (sau 30 phút) hoặc không đúng. Hãy yêu cầu một link mới."
            : "Link bị thiếu mã hoặc đã bị cắt mất khi sao chép. Hãy mở lại link trong email, hoặc yêu cầu link mới."
        }
        footer={<BackToLogin />}
      >
        <Link
          href="/forgot-password"
          className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-primary px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#ff1a1a]"
        >
          Yêu cầu link mới
        </Link>
      </AuthCard>
    );
  }

  const passwordsMatch = form.confirmPassword && form.confirmPassword === form.password;

  return (
    <AuthCard
      icon={LockKeyhole}
      title="Tạo mật khẩu mới"
      subtitle="Mật khẩu mới sẽ thay cho mật khẩu cũ. Mọi thiết bị đang đăng nhập sẽ bị đăng xuất."
      footer={<BackToLogin />}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {error && <FormAlert className="mb-0">{error}</FormAlert>}
        <AuthField
          ref={passwordRef}
          label="Mật khẩu mới"
          icon={Lock}
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Ít nhất 6 ký tự"
          value={form.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
          hint={<PasswordStrength password={form.password} />}
          disabled={loading}
          autoFocus
        />
        <AuthField
          ref={confirmRef}
          label="Nhập lại mật khẩu mới"
          icon={ShieldCheck}
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu mới"
          value={form.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.confirmPassword}
          hint={passwordsMatch ? <span className="text-emerald-400">Mật khẩu đã khớp</span> : undefined}
          disabled={loading}
        />
        <SubmitButton loading={loading} loadingText="Đang lưu..." className="mt-1">
          Lưu mật khẩu mới
        </SubmitButton>
      </form>
    </AuthCard>
  );
}

export default ResetPasswordPage;

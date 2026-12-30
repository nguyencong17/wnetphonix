"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { useAuth } from "@/components/context/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { AuthCard, FormAlert, SubmitButton, linkClass } from "@/components/auth/AuthCard";
import { AuthField } from "@/components/auth/AuthInput";
import { GoogleSignIn } from "@/components/auth/GoogleSignIn";
import { getSafeNext, withNext } from "@/lib/authRedirect";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginPage() {
  const { login, isAuthenticated, ready } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [registerHref, setRegisterHref] = useState("/register");
  const justLoggedIn = useRef(false);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  useEffect(() => setRegisterHref(withNext("/register")), []);

  // Đã đăng nhập thì không ở lại trang login
  useEffect(() => {
    if (ready && isAuthenticated && !justLoggedIn.current) router.replace(getSafeNext());
  }, [ready, isAuthenticated, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");

    const errors = {};
    if (!EMAIL_RE.test(email.trim())) errors.email = email.trim() ? "Email không hợp lệ." : "Vui lòng nhập email.";
    if (!password) errors.password = "Vui lòng nhập mật khẩu.";
    setFieldErrors(errors);
    if (errors.email) return emailRef.current?.focus();
    if (errors.password) return passwordRef.current?.focus();

    setLoading(true);
    const result = await login(email, password);
    if (!result.ok) {
      setLoading(false);
      setError(result.message);
      // Sai mật khẩu: chọn sẵn ô mật khẩu để gõ lại ngay (đợi ô hết bị disable)
      setTimeout(() => {
        passwordRef.current?.focus();
        passwordRef.current?.select();
      }, 0);
      return;
    }

    justLoggedIn.current = true;
    toast({
      title: "Đăng nhập thành công",
      description: result.user?.name ? `Chào mừng ${result.user.name} quay lại!` : "Chào mừng bạn quay lại!",
      duration: 4000,
      className: "bg-green-500 text-[#141414] border-0",
    });
    router.replace(getSafeNext());
  };

  const clearFieldError = (name) => fieldErrors[name] && setFieldErrors((prev) => ({ ...prev, [name]: undefined }));

  return (
    <AuthCard
      title="Chào mừng trở lại"
      subtitle="Đăng nhập để xem tiếp phim đang dở và đồng bộ trên mọi thiết bị."
      footer={
        <>
          Chưa có tài khoản?{" "}
          <Link href={registerHref} className={linkClass}>
            Đăng ký miễn phí
          </Link>
        </>
      }
    >
      <GoogleSignIn text="signin_with" disabled={loading} />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {error && <FormAlert className="mb-0">{error}</FormAlert>}
        <AuthField
          ref={emailRef}
          label="Email"
          icon={Mail}
          type="email"
          name="email"
          inputMode="email"
          autoComplete="email"
          placeholder="ban@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError("email");
          }}
          error={fieldErrors.email}
          disabled={loading}
          autoFocus
        />
        <AuthField
          ref={passwordRef}
          label="Mật khẩu"
          labelAction={
            <Link
              href="/forgot-password"
              className="text-[13px] text-white/60 underline-offset-4 hover:text-white hover:underline"
            >
              Quên mật khẩu?
            </Link>
          }
          icon={Lock}
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Nhập mật khẩu"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            clearFieldError("password");
          }}
          error={fieldErrors.password}
          disabled={loading}
        />
        <SubmitButton loading={loading} loadingText="Đang đăng nhập..." className="mt-1">
          Đăng nhập
        </SubmitButton>
      </form>
    </AuthCard>
  );
}

export default LoginPage;

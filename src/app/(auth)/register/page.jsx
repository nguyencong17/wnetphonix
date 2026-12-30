"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, ShieldCheck, User } from "lucide-react";
import { useAuth } from "@/components/context/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { AuthCard, FormAlert, SubmitButton, linkClass } from "@/components/auth/AuthCard";
import { AuthField, PasswordStrength } from "@/components/auth/AuthInput";
import { GoogleSignIn } from "@/components/auth/GoogleSignIn";
import { getSafeNext, withNext } from "@/lib/authRedirect";

const MIN_PASSWORD = 6;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELDS = ["name", "email", "password", "confirmPassword"];
const EMPTY_FORM = { name: "", email: "", password: "", confirmPassword: "" };

const validateField = (name, form) => {
  const value = form[name];
  switch (name) {
    case "name":
      if (!value.trim()) return "Vui lòng nhập họ và tên.";
      if (value.trim().length < 2) return "Họ và tên phải có ít nhất 2 ký tự.";
      if (value.trim().length > 60) return "Họ và tên tối đa 60 ký tự.";
      return undefined;
    case "email":
      if (!value.trim()) return "Vui lòng nhập email.";
      return EMAIL_RE.test(value.trim()) ? undefined : "Email không hợp lệ.";
    case "password":
      if (!value) return "Vui lòng nhập mật khẩu.";
      if (value.length < MIN_PASSWORD) return `Mật khẩu phải có ít nhất ${MIN_PASSWORD} ký tự.`;
      if (new TextEncoder().encode(value).length > 72) return "Mật khẩu quá dài.";
      return undefined;
    case "confirmPassword":
      if (!value) return "Vui lòng nhập lại mật khẩu.";
      return value === form.password ? undefined : "Mật khẩu nhập lại không khớp.";
    default:
      return undefined;
  }
};

function Register() {
  const { register, login, isAuthenticated, ready } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  // Chỉ báo lỗi một ô sau khi người dùng đã rời khỏi ô đó (hoặc đã bấm gửi), tránh báo đỏ khi đang gõ dở
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loginHref, setLoginHref] = useState("/login");
  const done = useRef(false);
  const refs = { name: useRef(null), email: useRef(null), password: useRef(null), confirmPassword: useRef(null) };

  useEffect(() => setLoginHref(withNext("/login")), []);

  useEffect(() => {
    if (ready && isAuthenticated && !done.current) router.replace(getSafeNext());
  }, [ready, isAuthenticated, router]);

  const errors = Object.fromEntries(FIELDS.map((f) => [f, touched[f] ? validateField(f, form) : undefined]));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (value) setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setTouched(Object.fromEntries(FIELDS.map((f) => [f, true])));

    const firstInvalid = FIELDS.find((f) => validateField(f, form));
    if (firstInvalid) return refs[firstInvalid].current?.focus();

    setLoading(true);
    const result = await register(form);
    if (!result.ok) {
      setLoading(false);
      setError(result.message);
      // Đợi ô hết bị disable rồi mới focus
      if (/email/i.test(result.message || "")) setTimeout(() => refs.email.current?.focus(), 0);
      return;
    }

    // Đăng ký xong thì đăng nhập luôn, không bắt người dùng gõ lại
    done.current = true;
    const auth = await login(form.email, form.password);
    if (!auth.ok) {
      toast({
        title: "Đăng ký thành công",
        description: "Hãy đăng nhập để bắt đầu xem phim.",
        duration: 4000,
        className: "bg-green-500 text-[#141414] border-0",
      });
      router.replace(loginHref);
      return;
    }
    toast({
      title: "Tạo tài khoản thành công",
      description: `Chào mừng ${auth.user?.name || form.name.trim()} đến với WnetPhonix!`,
      duration: 4000,
      className: "bg-green-500 text-[#141414] border-0",
    });
    router.replace(getSafeNext());
  };

  const passwordsMatch = form.confirmPassword && form.confirmPassword === form.password;

  return (
    <AuthCard
      title="Tạo tài khoản"
      subtitle="Miễn phí, chỉ mất chưa tới một phút."
      footer={
        <>
          Đã có tài khoản?{" "}
          <Link href={loginHref} className={linkClass}>
            Đăng nhập
          </Link>
        </>
      }
    >
      <GoogleSignIn text="signup_with" disabled={loading} />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {error && <FormAlert className="mb-0">{error}</FormAlert>}
        <AuthField
          ref={refs.name}
          label="Họ và tên"
          icon={User}
          name="name"
          autoComplete="name"
          placeholder="Nguyễn Văn A"
          maxLength={60}
          value={form.name}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.name}
          disabled={loading}
          autoFocus
        />
        <AuthField
          ref={refs.email}
          label="Email"
          icon={Mail}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="ban@example.com"
          value={form.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.email}
          disabled={loading}
        />
        <AuthField
          ref={refs.password}
          label="Mật khẩu"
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
        />
        <AuthField
          ref={refs.confirmPassword}
          label="Nhập lại mật khẩu"
          icon={ShieldCheck}
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu"
          value={form.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.confirmPassword}
          hint={passwordsMatch ? <span className="text-emerald-400">Mật khẩu đã khớp</span> : undefined}
          disabled={loading}
        />
        <SubmitButton loading={loading} loadingText="Đang tạo tài khoản..." className="mt-1">
          Tạo tài khoản
        </SubmitButton>
      </form>
    </AuthCard>
  );
}

export default Register;

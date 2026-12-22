"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, Mail, MailCheck } from "lucide-react";
import { useAuth } from "@/components/context/AuthContext";
import { AuthCard, FormAlert, SecondaryButton, SubmitButton, linkClass } from "@/components/auth/AuthCard";
import { AuthField } from "@/components/auth/AuthInput";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESEND_COOLDOWN = 60;

const BackToLogin = () => (
  <Link href="/login" className="inline-flex items-center gap-1.5 text-white/70 hover:text-white">
    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
    Quay lại đăng nhập
  </Link>
);

function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devResetLink, setDevResetLink] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const emailRef = useRef(null);

  // Đếm ngược trước khi cho gửi lại, tránh bấm liên tục (backend cũng giới hạn 5 lần / 15 phút)
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const send = async () => {
    setError("");
    setLoading(true);
    const result = await forgotPassword(email);
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return false;
    }
    setDevResetLink(result.devResetLink || "");
    setSent(true);
    setCooldown(RESEND_COOLDOWN);
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (!EMAIL_RE.test(email.trim())) {
      setFieldError(email.trim() ? "Email không hợp lệ." : "Vui lòng nhập email.");
      emailRef.current?.focus();
      return;
    }
    await send();
  };

  if (sent) {
    return (
      <AuthCard
        icon={MailCheck}
        iconTone="success"
        title="Kiểm tra hộp thư của bạn"
        subtitle={
          <>
            Nếu <span className="font-medium text-white break-all">{email.trim()}</span> đã đăng ký, chúng tôi vừa gửi
            một link đặt lại mật khẩu. Link có hiệu lực trong 30 phút.
          </>
        }
        footer={<BackToLogin />}
      >
        {error && <FormAlert>{error}</FormAlert>}
        {devResetLink && (
          <FormAlert variant="info">
            <p className="mb-1.5 font-medium">Chế độ dev: chưa cấu hình gửi email</p>
            <p className="mb-2 text-amber-100/80">Backend chưa có SMTP nên không gửi email thật. Dùng link này để thử:</p>
            <a href={devResetLink} className="break-all font-medium text-white underline underline-offset-2">
              Mở trang đặt lại mật khẩu
            </a>
          </FormAlert>
        )}
        <ul className="mb-6 flex flex-col gap-2 text-sm text-white/60">
          <li>• Không thấy email? Hãy xem thư mục Spam hoặc Quảng cáo.</li>
          <li>• Email có thể đến chậm vài phút.</li>
        </ul>
        <div className="flex flex-col gap-3">
          <SecondaryButton onClick={send} disabled={loading || cooldown > 0}>
            {loading ? "Đang gửi lại..." : cooldown > 0 ? `Gửi lại sau ${cooldown}s` : "Gửi lại email"}
          </SecondaryButton>
          <button
            type="button"
            onClick={() => {
              setSent(false);
              setDevResetLink("");
              setError("");
            }}
            className="h-10 text-sm text-white/60 underline-offset-4 hover:text-white hover:underline"
          >
            Dùng email khác
          </button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      icon={KeyRound}
      title="Quên mật khẩu?"
      subtitle="Đừng lo! Nhập email bạn đã đăng ký, chúng tôi sẽ gửi link để tạo mật khẩu mới."
      footer={
        <>
          Nhớ ra mật khẩu rồi?{" "}
          <Link href="/login" className={linkClass}>
            Đăng nhập
          </Link>
        </>
      }
    >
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
            if (fieldError) setFieldError("");
          }}
          error={fieldError}
          disabled={loading}
          autoFocus
        />
        <SubmitButton loading={loading} loadingText="Đang gửi..." className="mt-1">
          Gửi link đặt lại mật khẩu
        </SubmitButton>
      </form>
    </AuthCard>
  );
}

export default ForgotPasswordPage;

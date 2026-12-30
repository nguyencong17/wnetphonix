"use client";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/context/AuthContext";
import { FormAlert, SecondaryButton } from "@/components/auth/AuthCard";
import { useToast } from "@/components/ui/use-toast";
import { loadGoogleIdentity } from "@/lib/googleIdentity";
import { GOOGLE_CLIENT_ID } from "@/utils/constants";
import { cn } from "@/lib/utils";

// Google chỉ cho nút rộng tối đa 400px
const GOOGLE_MAX_WIDTH = 400;

// Nút do chính Google vẽ trong iframe. Phải để nút hiện rõ, không phóng to hay phủ gì lên:
// Google bỏ qua cú bấm nếu nút bị làm trong suốt hoặc bị che (chống lừa bấm).
// Đăng nhập xong, trang chứa nút tự chuyển hướng khi isAuthenticated thành true.
export function GoogleSignIn({ text = "signin_with", disabled }) {
  const { loginWithGoogle } = useAuth();
  const { toast } = useToast();
  // "loading" | "ready" | "failed"
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const boxRef = useRef(null);
  const buttonRef = useRef(null);
  const handlerRef = useRef(null);

  // Google giữ callback từ lúc initialize, nên gọi qua ref để luôn dùng bản mới nhất
  handlerRef.current = async ({ credential }) => {
    if (submitting || disabled) return;
    setError("");
    setSubmitting(true);
    const result = await loginWithGoogle(credential);
    setSubmitting(false);
    if (!result.ok) return setError(result.message);
    toast({
      title: "Đăng nhập thành công",
      description: result.passwordRemoved
        ? "Tài khoản đã liên kết với Google và mật khẩu cũ đã bị gỡ để bảo mật. Dùng “Quên mật khẩu” nếu muốn đặt mật khẩu mới."
        : `Chào mừng ${result.user?.name || "bạn"} đến với WnetPhonix!`,
      duration: result.passwordRemoved ? 10000 : 4000,
      className: "bg-green-500 text-[#141414] border-0",
    });
  };

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    let cancelled = false;
    let observer;

    loadGoogleIdentity()
      .then((google) => {
        const box = boxRef.current;
        const button = buttonRef.current;
        if (cancelled || !box || !button) return;

        google.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => handlerRef.current?.(response),
        });

        let lastWidth = 0;
        const render = () => {
          const width = Math.min(GOOGLE_MAX_WIDTH, box.offsetWidth);
          if (!width || width === lastWidth) return;
          lastWidth = width;
          button.replaceChildren();
          google.renderButton(button, {
            type: "standard",
            theme: "outline",
            size: "large",
            shape: "rectangular",
            logo_alignment: "center",
            text,
            locale: "vi",
            width,
          });
        };
        render();
        observer = new ResizeObserver(render);
        observer.observe(box);
        setStatus("ready");
      })
      .catch((err) => {
        console.error("[google]", err);
        if (!cancelled) setStatus("failed");
      });

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [text, attempt]);

  // Chưa cấu hình Client ID thì ẩn hẳn, không hiện nút hỏng
  if (!GOOGLE_CLIENT_ID) return null;

  const busy = submitting || disabled;

  return (
    <div className="mb-6">
      {error && <FormAlert className="mb-4">{error}</FormAlert>}

      <div ref={boxRef} className={cn("relative min-h-10 w-full", status === "failed" && "hidden")}>
        {status === "loading" && <div className="absolute inset-0 animate-pulse rounded bg-white/10" />}
        <div ref={buttonRef} data-google-button className={cn("flex justify-center [color-scheme:light]", busy && "invisible")} />
        {busy && (
          <div
            role="status"
            className="absolute inset-0 flex items-center justify-center gap-3 rounded bg-white text-sm font-medium text-[#1f1f1f]"
          >
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/15 border-t-[#4285F4]" aria-hidden="true" />
            Đang xử lý...
          </div>
        )}
      </div>

      {status === "failed" && (
        <>
          <FormAlert className="mb-3">Không tải được đăng nhập Google. Kiểm tra mạng hoặc trình chặn quảng cáo.</FormAlert>
          <SecondaryButton
            onClick={() => {
              setStatus("loading");
              setAttempt((n) => n + 1);
            }}
          >
            Thử lại
          </SecondaryButton>
        </>
      )}

      <div className="mt-6 flex items-center gap-3 text-[13px] text-white/50">
        <span className="h-px flex-1 bg-white/10" />
        hoặc dùng email
        <span className="h-px flex-1 bg-white/10" />
      </div>
    </div>
  );
}

"use client";
import Image from "next/image";
import { AlertCircle, CheckCircle2, Clapperboard, History, Info, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import LoginImage from "../../../public/login-bg.jpg";

const PERKS = [
  { icon: Clapperboard, text: "Hàng nghìn phim bộ, phim lẻ, hoạt hình cập nhật mỗi ngày" },
  { icon: History, text: "Xem dở ở đâu, tiếp tục ở đó trên mọi thiết bị" },
  { icon: Sparkles, text: "Hoàn toàn miễn phí, không quảng cáo làm phiền" },
];

// Khung chung cho các trang tài khoản.
// Màn hình lớn: chia đôi, bên trái ảnh + giới thiệu, bên phải form. Màn hình nhỏ: thẻ form nổi trên ảnh nền.
export function AuthCard({ title, subtitle, icon: Icon, iconTone = "primary", children, footer }) {
  return (
    <div className="relative min-h-[calc(100svh-70px)] lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      {/* Ảnh nền */}
      <div className="absolute inset-0 lg:relative overflow-hidden" aria-hidden="true">
        <Image src={LoginImage} alt="" fill priority sizes="(min-width: 992px) 55vw, 100vw" className="object-cover" />
        {/* Mobile: phủ tối đều để thẻ form dễ đọc */}
        <div className="absolute inset-0 bg-background/80 lg:hidden" />
        {/* Desktop: chuyển dần sang màu nền ở mép phải và mép dưới */}
        <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-black/30 via-black/20 to-background" />
        <div className="hidden lg:block absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />

        <div className="hidden lg:flex absolute inset-x-0 bottom-0 flex-col gap-6 p-12 xl:p-16 max-w-[620px]">
          <h2 className="text-[34px] xl:text-[40px] font-bold leading-tight text-white text-balance">
            Kho phim bất tận, trải nghiệm điện ảnh sống động từng khoảnh khắc
          </h2>
          <ul className="flex flex-col gap-3">
            {PERKS.map(({ icon: PerkIcon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[15px] text-white/80">
                <span className="grid place-items-center h-8 w-8 shrink-0 rounded-full bg-white/10 backdrop-blur">
                  <PerkIcon className="h-4 w-4 text-white" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Form */}
      <div className="relative flex items-center justify-center px-4 py-10 sm:py-16 lg:px-12">
        <div
          className={cn(
            "w-full max-w-[420px] animate-in fade-in slide-in-from-bottom-4 duration-500",
            "rounded-2xl border border-white/10 bg-[#15171e]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/60",
            "lg:max-w-[400px] lg:rounded-none lg:border-0 lg:bg-transparent lg:backdrop-blur-none lg:p-0 lg:shadow-none"
          )}
        >
          {Icon && (
            <div
              className={cn(
                "mb-5 grid h-12 w-12 place-items-center rounded-xl border",
                iconTone === "success" && "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
                iconTone === "danger" && "border-red-500/30 bg-red-500/10 text-red-400",
                iconTone === "primary" && "border-[#e50000]/30 bg-[#e50000]/10 text-primary"
              )}
            >
              <Icon className="h-6 w-6" aria-hidden="true" />
            </div>
          )}
          {title && <h1 className="text-[26px] sm:text-[28px] font-bold leading-tight text-white">{title}</h1>}
          {subtitle && <p className="mt-2 text-[15px] leading-relaxed text-white/60">{subtitle}</p>}
          {children && <div className="mt-8">{children}</div>}
          {footer && (
            <div className="mt-8 border-t border-white/10 pt-6 text-center text-sm text-white/60">{footer}</div>
          )}
        </div>
      </div>
    </div>
  );
}

const ALERT_STYLES = {
  error: { icon: AlertCircle, cls: "border-red-500/30 bg-red-500/10 text-red-200", iconCls: "text-red-400" },
  success: { icon: CheckCircle2, cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-100", iconCls: "text-emerald-400" },
  info: { icon: Info, cls: "border-amber-500/30 bg-amber-500/10 text-amber-100", iconCls: "text-amber-400" },
};

export function FormAlert({ variant = "error", children, className }) {
  if (!children) return null;
  const { icon: Icon, cls, iconCls } = ALERT_STYLES[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn("mb-5 flex gap-3 rounded-lg border px-3.5 py-3 text-sm leading-relaxed text-left animate-in fade-in duration-200", cls, className)}
    >
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", iconCls)} aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

// Giữ tên cũ cho tương thích
export const FormError = ({ message }) => <FormAlert variant="error">{message}</FormAlert>;

export function SubmitButton({ loading, children, loadingText, className, ...props }) {
  return (
    <button
      type="submit"
      disabled={loading}
      aria-busy={loading || undefined}
      className={cn(
        "relative inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[15px] font-semibold text-white",
        "transition-[background-color,transform,box-shadow] duration-200 hover:bg-[#ff1a1a] hover:shadow-lg hover:shadow-[#e50000]/25 active:scale-[0.99]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e50000]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:shadow-none",
        className
      )}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
      )}
      {loading ? loadingText : children}
    </button>
  );
}

export function SecondaryButton({ className, children, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-6 text-[15px] font-medium text-white",
        "transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
        "disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export const linkClass =
  "font-medium text-white underline-offset-4 hover:underline focus-visible:outline-none focus-visible:underline";

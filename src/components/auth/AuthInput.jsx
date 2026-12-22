"use client";
import { forwardRef, useId, useState } from "react";
import { AlertCircle, ArrowBigUp, Check, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

// Ô nhập có nhãn, icon, lỗi/gợi ý bên dưới.
// type="password": có nút hiện/ẩn và cảnh báo khi đang bật Caps Lock.
export const AuthField = forwardRef(function AuthField(
  { id, label, labelAction, icon: Icon, type = "text", error, hint, valid, className, onKeyDown, onKeyUp, onBlur, ...props },
  ref
) {
  const autoId = useId();
  const inputId = id || autoId;
  const [show, setShow] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const isPassword = type === "password";
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  const trackCaps = (e) => {
    if (isPassword && typeof e.getModifierState === "function") setCapsLock(e.getModifierState("CapsLock"));
  };

  return (
    <div className={cn("text-left", className)}>
      {(label || labelAction) && (
        <div className="mb-2 flex items-center justify-between gap-3">
          {label && (
            <label htmlFor={inputId} className="text-sm font-medium text-white/85">
              {label}
            </label>
          )}
          {labelAction}
        </div>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            className={cn(
              "pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 transition-colors",
              error ? "text-red-400" : "text-white/40"
            )}
            aria-hidden="true"
          />
        )}
        <input
          ref={ref}
          id={inputId}
          type={isPassword && show ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onKeyDown={(e) => {
            trackCaps(e);
            onKeyDown?.(e);
          }}
          onKeyUp={(e) => {
            trackCaps(e);
            onKeyUp?.(e);
          }}
          onBlur={(e) => {
            setCapsLock(false);
            onBlur?.(e);
          }}
          className={cn(
            "auth-input h-12 w-full rounded-lg border bg-white/[0.05] text-[15px] text-white placeholder:text-white/30",
            "transition-[border-color,background-color,box-shadow] duration-150",
            "hover:border-white/25 focus:bg-white/[0.07] focus:outline-none focus:ring-4",
            "disabled:cursor-not-allowed disabled:opacity-60",
            Icon ? "pl-11" : "pl-4",
            isPassword || valid ? "pr-12" : "pr-4",
            error
              ? "border-red-500/70 focus:border-red-500 focus:ring-red-500/15"
              : "border-white/15 focus:border-[#e50000]/80 focus:ring-[#e50000]/15"
          )}
          {...props}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-white/50 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            aria-pressed={show}
            aria-controls={inputId}
          >
            {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
          </button>
        ) : (
          valid && (
            <Check className="absolute right-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-emerald-400" aria-hidden="true" />
          )
        )}
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-red-400 animate-in fade-in duration-150">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <div id={`${inputId}-hint`} className="mt-1.5 text-[13px] text-white/50">
          {hint}
        </div>
      ) : null}

      {capsLock && (
        <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-amber-400" role="status">
          <ArrowBigUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Caps Lock đang bật
        </p>
      )}
    </div>
  );
});

// Đánh giá độ mạnh mật khẩu đơn giản: độ dài + đa dạng ký tự
export const scorePassword = (pw) => {
  if (!pw) return 0;
  if (pw.length < 6) return 1;
  let score = 2;
  if (pw.length >= 10) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(4, Math.floor(score));
};

const LEVELS = [
  null,
  { label: "Quá yếu", bar: "bg-red-500", text: "text-red-400" },
  { label: "Tạm được", bar: "bg-amber-500", text: "text-amber-400" },
  { label: "Khá mạnh", bar: "bg-lime-500", text: "text-lime-400" },
  { label: "Rất mạnh", bar: "bg-emerald-500", text: "text-emerald-400" },
];

export function PasswordStrength({ password }) {
  const score = scorePassword(password);
  if (!password) {
    return <span>Ít nhất 6 ký tự. Nên kết hợp chữ hoa, chữ thường, số và ký hiệu.</span>;
  }
  const level = LEVELS[score];
  return (
    <div aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={cn("h-1 flex-1 rounded-full transition-colors duration-300", i <= score ? level.bar : "bg-white/10")}
          />
        ))}
      </div>
      <p className="mt-1.5">
        Độ mạnh: <span className={cn("font-medium", level.text)}>{level.label}</span>
        {score < 3 && <span className="text-white/40"> · thêm chữ hoa, số hoặc ký hiệu</span>}
      </p>
    </div>
  );
}

// Giữ tên cũ cho tương thích
export const AuthInput = AuthField;

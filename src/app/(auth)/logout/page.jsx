"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, LogOut, MonitorSmartphone } from "lucide-react";
import { useAuth } from "@/components/context/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { AuthCard, FormAlert, SecondaryButton, linkClass } from "@/components/auth/AuthCard";
import { cn } from "@/lib/utils";

const initialsOf = (name, email) => {
  const source = (name || email || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  // Tên tiếng Việt: lấy chữ cái đầu của tên (từ cuối) và họ (từ đầu)
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : source.slice(0, 2);
  return letters.toUpperCase();
};

function Logout() {
  const { logout, logoutAll, isAuthenticated, ready, user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [loadingAll, setLoadingAll] = useState(false);
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);

  const done = (description) => {
    setLeaving(true);
    toast({
      title: "Đã đăng xuất",
      description,
      duration: 4000,
      className: "bg-green-500 text-[#141414] border-0",
    });
    router.replace("/");
  };

  const handleLogout = () => {
    logout();
    done("Hẹn gặp lại bạn! Đăng nhập lại bất cứ lúc nào để xem tiếp.");
  };

  const handleLogoutAll = async () => {
    setError("");
    setLoadingAll(true);
    const result = await logoutAll();
    if (!result.ok) {
      setLoadingAll(false);
      setError(result.message);
      return;
    }
    done("Bạn đã đăng xuất khỏi tất cả thiết bị.");
  };

  // Chờ đọc trạng thái đăng nhập, hoặc đang chuyển trang sau khi đăng xuất
  if (!ready || leaving) {
    return (
      <AuthCard>
        <div className="flex flex-col items-center gap-4" aria-hidden="true">
          <div className="h-20 w-20 rounded-full bg-white/10 animate-pulse" />
          <div className="h-5 w-40 rounded bg-white/10 animate-pulse" />
          <div className="h-4 w-56 rounded bg-white/[0.06] animate-pulse" />
        </div>
      </AuthCard>
    );
  }

  if (!isAuthenticated) {
    return (
      <AuthCard
        icon={LogIn}
        title="Bạn chưa đăng nhập"
        subtitle="Đăng nhập để lưu phim đang xem và tiếp tục trên mọi thiết bị."
        footer={
          <>
            Chưa có tài khoản?{" "}
            <Link href="/register" className={linkClass}>
              Đăng ký miễn phí
            </Link>
          </>
        }
      >
        <Link
          href="/login"
          className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-primary px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#ff1a1a]"
        >
          Đăng nhập
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <div className="flex flex-col items-center text-center">
        <div
          className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-primary to-[#7a0000] text-2xl font-bold text-white shadow-lg shadow-[#e50000]/30 ring-4 ring-white/10"
          aria-hidden="true"
        >
          {initialsOf(user?.name, user?.email)}
        </div>
        <h1 className="mt-5 text-[26px] font-bold leading-tight text-white">Đăng xuất?</h1>
        <p className="mt-2 text-[15px] text-white/60">
          Bạn đang đăng nhập với tài khoản
          <span className="mt-1 block font-medium text-white break-all">
            {user?.name || user?.email}
            {user?.name && user?.email && <span className="block text-sm font-normal text-white/50">{user.email}</span>}
          </span>
        </p>
      </div>

      <div className="mt-8">
        {error && <FormAlert>{error}</FormAlert>}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loadingAll}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#ff1a1a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e50000]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60"
          >
            <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
            Đăng xuất
          </button>
          <SecondaryButton onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))} disabled={loadingAll}>
            Ở lại xem phim
          </SecondaryButton>
        </div>

        <button
          type="button"
          onClick={handleLogoutAll}
          disabled={loadingAll}
          className={cn(
            "mt-6 flex w-full items-start gap-3 rounded-lg border border-white/10 p-3.5 text-left transition-colors",
            "hover:border-white/20 hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 disabled:opacity-60"
          )}
        >
          <MonitorSmartphone className="mt-0.5 h-5 w-5 shrink-0 text-white/60" aria-hidden="true" />
          <span>
            <span className="block text-sm font-medium text-white">
              {loadingAll ? "Đang đăng xuất khỏi mọi thiết bị..." : "Đăng xuất khỏi tất cả thiết bị"}
            </span>
            <span className="mt-0.5 block text-[13px] text-white/50">
              Dùng khi bạn đăng nhập ở máy lạ hoặc nghi ngờ người khác dùng tài khoản của bạn.
            </span>
          </span>
        </button>
      </div>
    </AuthCard>
  );
}

export default Logout;

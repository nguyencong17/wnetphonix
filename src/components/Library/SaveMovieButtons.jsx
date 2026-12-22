"use client";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ClockIcon as ClockOutline, HeartIcon as HeartOutline } from "@heroicons/react/24/outline";
import { ClockIcon as ClockSolid, HeartIcon as HeartSolid } from "@heroicons/react/24/solid";
import { useAuth } from "@/components/context/AuthContext";
import { LIBRARY_LISTS, useLibrary } from "@/components/context/LibraryContext";
import { useToast } from "@/components/ui/use-toast";

const BUTTONS = [
  { list: "favorite", On: HeartSolid, Off: HeartOutline, activeClass: "text-red-500 border-red-500/60 bg-red-500/10" },
  { list: "watchlater", On: ClockSolid, Off: ClockOutline, activeClass: "text-sky-400 border-sky-400/60 bg-sky-400/10" },
];

/**
 * Hai nút "Yêu thích" và "Xem sau" cho một phim.
 * movie: { slug, name, original_name, thumb_url, poster_url, year, quality, language, current_episode }
 */
export function SaveMovieButtons({ movie, showLabels = true }) {
  const { isAuthenticated, ready } = useAuth();
  const { isSaved, toggle } = useLibrary();
  const { toast } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState(null);

  const handleClick = async (list) => {
    if (!ready) return;
    if (!isAuthenticated) {
      toast({ title: "Cần đăng nhập", description: "Đăng nhập để lưu phim vào tủ phim của bạn.", duration: 3000 });
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (busy === list) return;
    setBusy(list);
    const result = await toggle(list, movie);
    setBusy(null);

    if (result.ok) {
      toast({
        title: result.saved ? LIBRARY_LISTS[list].added : LIBRARY_LISTS[list].removed,
        description: movie.name,
        duration: 2500,
        className: "bg-green-500 text-[#141414] border-0",
      });
    } else if (result.message) {
      toast({ title: "Không lưu được phim", description: result.message, variant: "destructive", duration: 4000 });
    }
  };

  return (
    <>
      {BUTTONS.map(({ list, On, Off, activeClass }) => {
        const saved = isAuthenticated && isSaved(list, movie.slug);
        const Icon = saved ? On : Off;
        const label = LIBRARY_LISTS[list].label;
        return (
          <button
            key={list}
            type="button"
            onClick={() => handleClick(list)}
            aria-pressed={saved}
            aria-label={saved ? `Bỏ khỏi ${label}` : `Thêm vào ${label}`}
            title={saved ? `Bỏ khỏi ${label}` : `Thêm vào ${label}`}
            className={`flex h-12 min-w-12 items-center justify-center gap-2 rounded-full border px-3 ${
              showLabels ? "sm:px-5" : ""
            } backdrop-blur transition ${
              saved ? activeClass : "bg-white/5 border-white/15 text-white hover:bg-white/15"
            } ${busy === list ? "opacity-60" : ""}`}
          >
            <Icon className="w-6 h-6" />
            {showLabels && <span className="hidden sm:inline text-sm font-bold">{label}</span>}
          </button>
        );
      })}
    </>
  );
}

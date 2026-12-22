"use client";
import Image from "next/image";
import Link from "next/link";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { ClockIcon, HeartIcon } from "@heroicons/react/24/solid";
import { useAuth } from "@/components/context/AuthContext";
import { useLibrary } from "@/components/context/LibraryContext";

const PREVIEW_COUNT = 4;
const LIBRARY_HREF = "/tu-phim";

/** Nút "Tủ phim" cạnh nút tài khoản: số phim đã lưu + bảng xem nhanh khi rê chuột. */
export function LibraryButton() {
  const { isAuthenticated, ready } = useAuth();
  const { lists } = useLibrary();

  if (!ready) return <div className="h-9 w-9 xl:w-[104px] rounded-full bg-white/10 animate-pulse" aria-hidden="true" />;

  const total = lists.favorite.length + lists.watchlater.length;
  // Gộp hai danh sách, phim lưu gần nhất trước, mỗi phim chỉ hiện một lần
  const seen = new Set();
  const recent = [...lists.favorite, ...lists.watchlater]
    .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))
    .filter((m) => !seen.has(m.slug) && seen.add(m.slug))
    .slice(0, PREVIEW_COUNT);

  const href = isAuthenticated ? LIBRARY_HREF : `/login?next=${encodeURIComponent(LIBRARY_HREF)}`;

  return (
    <div className="group relative">
      <Link
        href={href}
        aria-label={total ? `Tủ phim (${total} phim)` : "Tủ phim"}
        className="relative flex items-center gap-2 h-9 px-2.5 xl:px-4 rounded-full border border-white/20 bg-white/10 backdrop-blur text-white text-[13px] font-semibold hover:bg-white/20 transition-colors shrink-0"
      >
        <BookmarkIcon className="h-[18px] w-[18px] shrink-0" />
        <span className="hidden xl:inline">Tủ phim</span>
        {isAuthenticated && total > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-red-600 text-[10px] font-bold leading-none">
            {total > 99 ? "99+" : total}
          </span>
        )}
      </Link>

      {/* Bảng xem nhanh (chỉ desktop) */}
      <div className="hidden xl:block invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all duration-200 absolute right-0 top-full pt-3 z-50">
        <div className="w-[300px] rounded-xl bg-[#181818] border border-white/10 shadow-2xl shadow-black/60 p-2">
          {!isAuthenticated ? (
            <div className="p-3 text-center">
              <p className="text-sm text-gray-300">Đăng nhập để lưu phim Yêu thích và Xem sau trên mọi thiết bị.</p>
              <Link
                href={href}
                className="mt-3 inline-flex h-9 items-center rounded-full bg-white px-4 text-[13px] font-semibold text-zinc-950 hover:bg-white/90"
              >
                Đăng nhập
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1 pb-2 mb-1 border-b border-white/5">
                <Link
                  href={`${LIBRARY_HREF}?tab=favorite`}
                  className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white"
                >
                  <HeartIcon className="h-4 w-4 text-red-500" />
                  Yêu thích <span className="ml-auto text-xs text-gray-500">{lists.favorite.length}</span>
                </Link>
                <Link
                  href={`${LIBRARY_HREF}?tab=watchlater`}
                  className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white"
                >
                  <ClockIcon className="h-4 w-4 text-sky-400" />
                  Xem sau <span className="ml-auto text-xs text-gray-500">{lists.watchlater.length}</span>
                </Link>
              </div>

              {recent.length ? (
                <ul>
                  {recent.map((movie) => (
                    <li key={movie.slug}>
                      <Link
                        href={`/movie/${movie.slug}`}
                        className="flex items-center gap-3 rounded-md p-2 hover:bg-white/5"
                      >
                        <span className="relative h-12 w-9 shrink-0 overflow-hidden rounded bg-zinc-800">
                          {(movie.thumb_url || movie.poster_url) && (
                            <Image src={movie.thumb_url || movie.poster_url} alt="" fill sizes="36px" className="object-cover" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm text-white truncate">{movie.name}</span>
                          {movie.original_name && (
                            <span className="block text-xs text-gray-500 truncate">{movie.original_name}</span>
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-4 text-center text-sm text-gray-400">
                  Chưa có phim nào. Bấm ♥ hoặc 🕒 ở trang phim để lưu.
                </p>
              )}

              <Link
                href={LIBRARY_HREF}
                className="mt-1 block rounded-md px-3 py-2 text-center text-sm font-semibold text-red-500 hover:bg-white/5"
              >
                Xem tất cả
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

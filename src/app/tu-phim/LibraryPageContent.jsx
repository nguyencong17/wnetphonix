"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ClockIcon, HeartIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { Card } from "@/components/Card/Card";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { useAuth } from "@/components/context/AuthContext";
import { LIBRARY_LISTS, useLibrary } from "@/components/context/LibraryContext";
import { useToast } from "@/components/ui/use-toast";

const TABS = [
  { id: "favorite", Icon: HeartIcon, iconClass: "text-red-500" },
  { id: "watchlater", Icon: ClockIcon, iconClass: "text-sky-400" },
];

const GRID = "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4";

export default function LibraryPageContent() {
  const { isAuthenticated, ready } = useAuth();
  const { lists, synced, remove } = useLibrary();
  const { toast } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = LIBRARY_LISTS[searchParams.get("tab")] ? searchParams.get("tab") : "favorite";
  const movies = lists[tab];

  const selectTab = (id) => router.replace(`${pathname}?tab=${id}`, { scroll: false });

  const handleRemove = async (movie) => {
    const result = await remove(tab, movie);
    toast(
      result.ok
        ? { title: LIBRARY_LISTS[tab].removed, description: movie.name, duration: 2500 }
        : { title: "Không xoá được", description: result.message, variant: "destructive", duration: 4000 }
    );
  };

  return (
    <div className="container py-10 min-h-[60vh]">
      <PageHeader
        title="Tủ phim của tôi"
        subtitle="Phim bạn đã lưu, đồng bộ trên mọi thiết bị đăng nhập cùng tài khoản."
        breadcrumbs={[{ label: "Tủ phim" }]}
      />

      {!ready ? null : !isAuthenticated ? (
        <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <BookmarkIcon className="mx-auto h-10 w-10 text-white/60" />
          <p className="mt-4 text-white font-semibold">Đăng nhập để xem tủ phim</p>
          <p className="mt-1 text-sm text-gray-400">Lưu phim Yêu thích và Xem sau, mở lại trên bất kỳ thiết bị nào.</p>
          <Link
            href={`/login?next=${encodeURIComponent("/tu-phim")}`}
            className="mt-5 inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-semibold text-zinc-950 hover:bg-white/90"
          >
            Đăng nhập
          </Link>
        </div>
      ) : (
        <>
          <div role="tablist" className="mb-6 flex gap-2">
            {TABS.map(({ id, Icon, iconClass }) => {
              const active = id === tab;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectTab(id)}
                  className={`flex items-center gap-2 h-10 px-4 rounded-full text-sm font-semibold border transition-colors ${
                    active ? "bg-white text-zinc-950 border-white" : "border-white/15 text-white/80 hover:text-white hover:border-white/40"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "" : iconClass}`} />
                  {LIBRARY_LISTS[id].label}
                  <span className={`text-xs ${active ? "text-zinc-500" : "text-white/40"}`}>{lists[id].length}</span>
                </button>
              );
            })}
          </div>

          {movies.length > 0 ? (
            <div className={GRID}>
              {movies.map((movie) => (
                <div key={movie.slug} className="group/item relative">
                  <Card movie={movie} />
                  <button
                    type="button"
                    onClick={() => handleRemove(movie)}
                    aria-label={`Bỏ ${movie.name} khỏi ${LIBRARY_LISTS[tab].label}`}
                    title={`Bỏ khỏi ${LIBRARY_LISTS[tab].label}`}
                    className="absolute right-2 top-2 z-30 grid h-8 w-8 place-items-center rounded-full bg-black/70 text-white/80 opacity-100 md:opacity-0 group-hover/item:opacity-100 hover:bg-red-600 hover:text-white transition"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : !synced ? (
            <div className={GRID}>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="aspect-[3/4] rounded-xl bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
              <p className="text-white font-semibold">Danh sách {LIBRARY_LISTS[tab].label} đang trống</p>
              <p className="mt-1 text-sm text-gray-400">
                Mở một phim và bấm nút {tab === "favorite" ? "♥ Yêu thích" : "🕒 Xem sau"} để lưu vào đây.
              </p>
              <Link
                href="/moi-cap-nhat"
                className="mt-5 inline-flex h-10 items-center rounded-full border border-white/20 px-5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Khám phá phim mới
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}

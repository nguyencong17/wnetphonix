"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronRightIcon } from "@heroicons/react/24/solid";
import { mycountry, mygenres } from "@/apis/mydata";

const TOPICS = [
  { name: "Cổ Trang", href: "/theloai/co-trang", gradient: "from-blue-600 to-blue-400" },
  { name: "Hàn Quốc", href: "/quoc-gia/han-quoc", gradient: "from-orange-700 to-orange-400" },
  { name: "Hoạt Hình", href: "/hoat-hinh", gradient: "from-emerald-700 to-emerald-400" },
  { name: "Tình Cảm", href: "/theloai/tinh-cam", gradient: "from-rose-700 to-rose-400" },
  { name: "Kinh Dị", href: "/theloai/kinh-di", gradient: "from-violet-700 to-violet-400" },
  { name: "Hành Động", href: "/theloai/hanh-dong", gradient: "from-amber-600 to-amber-400" },
];

const tileClass =
  "group relative h-[110px] md:h-[120px] overflow-hidden rounded-2xl bg-gradient-to-br p-4 flex flex-col justify-end text-left shadow-lg shadow-black/20 transition-transform duration-200 hover:-translate-y-1";

// Vòng tròn trang trí góc phải trên
const Decor = () => (
  <span className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-125" />
);

export function TopicTiles() {
  const [showAll, setShowAll] = useState(false);
  const toggle = () => setShowAll((v) => !v);

  return (
    <section className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl md:text-2xl font-bold text-white">Bạn đang quan tâm gì?</h2>
        <button
          type="button"
          onClick={toggle}
          className="text-sm text-white/60 hover:text-white transition-colors"
        >
          {showAll ? "Thu gọn" : "Xem tất cả"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {TOPICS.map((t) => (
          <Link key={t.href} href={t.href} className={`${tileClass} ${t.gradient}`}>
            <Decor />
            <span className="relative text-lg font-bold text-white">{t.name}</span>
            <span className="relative mt-0.5 flex items-center text-xs text-white/80">
              Xem chủ đề <ChevronRightIcon className="h-3 w-3 ml-0.5" />
            </span>
          </Link>
        ))}

        <button
          type="button"
          onClick={toggle}
          aria-expanded={showAll}
          className={`${tileClass} from-zinc-600 to-zinc-500`}
        >
          <Decor />
          <span className="relative text-lg font-bold text-white">
            {showAll ? "Thu gọn" : "Xem tất cả"}
          </span>
          <span className="relative mt-0.5 flex items-center text-xs text-white/80">
            +{mygenres.length + mycountry.length} chủ đề
            <ChevronRightIcon className={`h-3 w-3 ml-0.5 transition-transform ${showAll ? "-rotate-90" : "rotate-90"}`} />
          </span>
        </button>
      </div>

      {showAll && (
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 animate-in fade-in slide-in-from-top-2 duration-300">
          {[
            { title: "Thể loại", basePath: "/theloai", data: mygenres },
            { title: "Quốc gia", basePath: "/quoc-gia", data: mycountry },
          ].map((group) => (
            <div key={group.title} className="mb-4 last:mb-0">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">{group.title}</p>
              <div className="flex flex-wrap gap-2">
                {group.data.map((item) => (
                  <Link
                    key={item.id}
                    href={`${group.basePath}/${item.id}`}
                    className="rounded-full bg-white/5 border border-white/10 px-3 py-1.5 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

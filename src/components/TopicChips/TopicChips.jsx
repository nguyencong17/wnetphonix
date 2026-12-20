"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { mycountry, mygenres } from "@/apis/mydata";

const GROUPS = [
  { title: "Thể loại", basePath: "/theloai", data: mygenres },
  { title: "Quốc gia", basePath: "/quoc-gia", data: mycountry },
];

/** Danh sách thể loại + quốc gia dạng chip; chip của trang hiện tại được tô đỏ. */
export function TopicChips({ onNavigate }) {
  const pathname = usePathname();

  return GROUPS.map((group) => (
    <div key={group.title} className="mb-4 last:mb-0">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">{group.title}</p>
      <div className="flex flex-wrap gap-2">
        {group.data.map((item) => {
          const href = `${group.basePath}/${item.id}`;
          const active = pathname === href;
          return (
            <Link
              key={item.id}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                active
                  ? "border-red-500/40 bg-red-500/10 text-red-500"
                  : "border-white/10 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </div>
    </div>
  ));
}

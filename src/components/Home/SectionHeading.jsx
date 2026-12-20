import Link from "next/link";
import { ChevronRightIcon } from "@heroicons/react/24/solid";

/** Tiêu đề một khối ở trang chủ, kèm nút tròn "›" dẫn tới trang xem tất cả. */
export function SectionHeading({ title, href }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <h2 className="text-xl md:text-2xl font-bold text-white">{title}</h2>
      {href && (
        <Link
          href={href}
          aria-label={`Xem tất cả ${title}`}
          className="grid h-7 w-7 place-items-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-white hover:text-white"
        >
          <ChevronRightIcon className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

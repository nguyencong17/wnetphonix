import Link from "next/link";
import { ChevronRightIcon } from "@heroicons/react/24/solid";

export const DEFAULT_SUBTITLE =
  "StreamVibe — Kho phim trực tuyến chất lượng cao Full HD Vietsub & Thuyết Minh cập nhật liên tục mỗi ngày.";

/**
 * Đầu trang danh sách: breadcrumbs, tiêu đề, mô tả và vùng thao tác (vd. nút Bộ lọc).
 * breadcrumbs: [{ label, href? }] — mục không có href hiển thị dạng chữ; "Trang chủ" được thêm sẵn.
 */
export function PageHeader({ breadcrumbs = [], title, subtitle = DEFAULT_SUBTITLE, children }) {
  const items = [{ label: "Trang chủ", href: "/" }, ...breadcrumbs];

  return (
    <header className="mb-6">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#9ca1b5]">
          {items.map((item, i) => {
            const isLast = i === items.length - 1;
            return (
              <li key={`${i}-${item.label}`} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRightIcon className="h-3 w-3 text-white/30" aria-hidden="true" />}
                {isLast ? (
                  <span aria-current="page" className="text-red-500">{item.label}</span>
                ) : item.href ? (
                  <Link href={item.href} className="transition-colors hover:text-white">{item.label}</Link>
                ) : (
                  <span>{item.label}</span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <h1 className="mt-3 text-2xl md:text-[28px] font-extrabold leading-tight text-white">{title}</h1>
      {subtitle && <p className="mt-2 text-[13.5px] text-[#9ca1b5]">{subtitle}</p>}
      {children && <div className="mt-5">{children}</div>}
    </header>
  );
}

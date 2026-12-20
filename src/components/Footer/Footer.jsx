import Image from "next/image";
import Link from "next/link";
import Logo from "../../../public/logo/Logo.svg";
import { mycountry, mygenres } from "@/apis/mydata";

// Lấy link từ mydata theo slug để tên và đường dẫn luôn khớp với menu
const pickLinks = (list, basePath, ids) =>
  ids
    .map((id) => list.find((item) => item.id === id))
    .filter(Boolean)
    .map((item) => ({ label: `Phim ${item.name}`, href: `${basePath}/${item.id}` }));

const COLUMNS = [
  {
    title: "Danh mục",
    links: [
      { label: "Phim mới cập nhật", href: "/moi-cap-nhat" },
      { label: "Phim bộ", href: "/phim-bo" },
      { label: "Phim lẻ", href: "/phim-le" },
      { label: "Phim hoạt hình", href: "/hoat-hinh" },
    ],
  },
  {
    title: "Quốc gia",
    links: pickLinks(mycountry, "/quoc-gia", ["han-quoc", "trung-quoc", "my", "nhat-ban", "thai-lan"]),
  },
  {
    title: "Thể loại hot",
    links: pickLinks(mygenres, "/theloai", ["hanh-dong", "tinh-cam", "co-trang", "kinh-di", "phim-hai"]),
  },
  {
    title: "StreamVibe",
    links: [
      { label: "Trang chủ", href: "/" },
      { label: "Đăng nhập", href: "/login" },
      { label: "Đăng ký", href: "/register" },
    ],
  },
];

function Footer() {
  return (
    <footer className="mt-10 border-t border-white/[0.04] bg-[#0f111a]">
      <div className="container py-10 lg:py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-12">
          {/* Giới thiệu */}
          <div className="col-span-2 lg:col-span-4 lg:pr-10">
            <Link href="/" className="inline-block">
              <Image src={Logo} alt="StreamVibe" width={150} height={45} className="h-auto w-[150px]" />
            </Link>
            <p className="mt-4 text-[13px] leading-relaxed text-[#aaa]">
              <span className="font-semibold text-red-500">StreamVibe</span> là nơi xem phim trực tuyến
              miễn phí với kho phim bộ, phim lẻ và hoạt hình Vietsub, Thuyết minh được cập nhật mỗi ngày.
              Tìm phim nhanh theo thể loại, quốc gia và xem mượt trên mọi thiết bị.
            </p>
          </div>

          {/* Các cột link */}
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="lg:col-span-2">
              <h3 className="mb-4 text-sm font-semibold text-white">{column.title}</h3>
              <ul className="space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-[13px] text-[#aaa] transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <p className="mt-10 border-t border-white/[0.04] pt-6 text-xs text-white/40">
          © {new Date().getFullYear()} StreamVibe. Dữ liệu phim được cung cấp bởi API Nguồn C.
        </p>
      </div>
    </footer>
  );
}

export default Footer;

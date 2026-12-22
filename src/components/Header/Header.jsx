"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MagnifyingGlassIcon, ChevronDownIcon } from "@heroicons/react/24/solid";
import { UserIcon } from "@heroicons/react/24/outline";
import { LogOut, Menu, X } from "lucide-react";
import Logo from "../../../public/logo/Logo.svg";
import movieAPIs from "@/apis/movieAPIs";
import { mycountry, mygenres } from "@/apis/mydata";
import { useDebounce } from "@/hooks/useDebounce";
import { useAuth } from "@/components/context/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { LibraryButton } from "./LibraryButton";

const NAV_LINKS = [
  { name: "Mới cập nhật", href: "/moi-cap-nhat" },
  { name: "Phim bộ", href: "/phim-bo" },
  { name: "Phim lẻ", href: "/phim-le" },
  { name: "Hoạt hình", href: "/hoat-hinh" },
];

const DROPDOWNS = [
  { title: "Quốc gia", basePath: "/quoc-gia", data: mycountry, width: "w-[440px]" },
  { title: "Thể loại", basePath: "/theloai", data: mygenres, width: "w-[540px]" },
];

export const Header = () => {
  const pathname = usePathname();
  const router = useRouter();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResult, setSearchResult] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchPopupOpen, setIsSearchPopupOpen] = useState(false);
  const [openMobileSection, setOpenMobileSection] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  // Trang chủ: header trong suốt, cuộn xuống thì chuyển sang nền đặc
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  
  const debouncedQuery = useDebounce(searchTerm, 500);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/search?keyword=${encodeURIComponent(searchTerm.trim())}`);
      setSearchTerm("");
      setSearchResult([]);
      setIsSearchPopupOpen(false);
    }
  };

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setSearchResult([]);
      return;
    }
    movieAPIs.searchMovies(debouncedQuery)
      .then(res => setSearchResult(res.data.items))
      .catch(console.error);
  }, [debouncedQuery]);

  // ready = AuthContext đã đọc xong localStorage; trước đó ẩn nút tài khoản để không bị nháy sai trạng thái
  const { user, isAuthenticated, ready, logout } = useAuth();
  const { toast } = useToast();
  const displayName = user?.name || user?.email || "Tài khoản";
  const loginHref = pathname && !["/login", "/register", "/logout", "/forgot-password", "/reset-password"].includes(pathname)
    ? `/login?next=${encodeURIComponent(pathname)}`
    : "/login";

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    toast({
      title: "Đã đăng xuất",
      description: "Đăng nhập lại để có trải nghiệm tốt hơn.",
      duration: 4000,
      className: "bg-green-500 text-[#141414] border-0",
    });
  };
  const isHome = pathname === "/";
  const solidHeader = !isHome || scrolled;

  return (
    <header className={`w-full z-50 ${isHome ? "fixed top-0" : "sticky top-0"}`}>
      {/* Nền header nằm ở lớp riêng: nếu đặt backdrop-blur ngay trên <header>, trình duyệt lấy header
          làm khung cho các phần tử fixed bên trong, khiến menu và ô tìm kiếm mobile bị co về cao vài chục px */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 transition-colors duration-300 ${
          solidHeader
            ? "bg-[#111319]/95 backdrop-blur-md shadow-lg shadow-black/30"
            : "bg-gradient-to-b from-black/80 via-black/40 to-transparent"
        }`}
      />
      <div className="container">
        <div className="flex items-center h-[70px] gap-5">
          {/* Phần 1: logo + thanh tìm kiếm (trái) */}
          <div className="flex items-center gap-5 xl:flex-1 xl:basis-0 xl:min-w-max">
            <Link href="/" className="shrink-0">
              <Image src={Logo} alt="Logo" width={120} height={40} priority />
            </Link>

            {/* Thanh Search PC */}
            <div className="hidden xl:block relative">
              <form onSubmit={handleSubmit} className="relative w-[230px] min-[1280px]:w-[305px]">
                <button type="submit" aria-label="Tìm kiếm" className="absolute left-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white">
                  <MagnifyingGlassIcon className="h-[18px] w-[18px]" />
                </button>
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm kiếm phim, diễn viên..."
                  className="w-full h-[42px] rounded-md bg-white/[0.086] border border-transparent pl-10 pr-[72px] text-[13px] text-white placeholder:text-white/50 outline-none focus:border-white/20 focus:bg-white/[0.12] transition-colors"
                />
                <Link
                  href="/phim-le"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-[26px] flex items-center rounded px-2 text-[11px] font-medium text-white bg-[rgba(122,124,138,0.56)] hover:bg-[rgba(122,124,138,0.8)] transition-colors"
                >
                  Bộ lọc
                </Link>
              </form>

              {searchResult.length > 0 && (
                <ul className="absolute top-full mt-2 bg-[#1a1a1a] w-[350px] rounded-lg shadow-2xl border border-white/10 overflow-hidden z-[60]">
                  {searchResult.slice(0, 6).map(movie => (
                    <li key={movie.slug} onClick={() => { router.push(`/movie/${movie.slug}`); setSearchResult([]); }} className="flex gap-3 p-3 hover:bg-white/5 cursor-pointer items-center border-b border-white/5">
                      <img src={movie.thumb_url || movie.poster_url} className="w-10 h-14 object-cover rounded" alt="" />
                      <span className="text-sm truncate text-white">{movie.title || movie.name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Phần 2: menu điều hướng (giữa) */}
          <ul className="hidden xl:flex items-center gap-3 text-[15px] font-normal">
            {DROPDOWNS.map(dropdown => {
              const isActive = pathname.startsWith(`${dropdown.basePath}/`);
              return (
                <li key={dropdown.title} className="group relative">
                  <button
                    type="button"
                    aria-haspopup="true"
                    className={`flex items-center gap-1.5 px-2 py-[7px] transition-colors ${isActive ? "text-red-500" : "text-white/90 group-hover:text-white"}`}
                  >
                    {dropdown.title}
                    <svg viewBox="0 0 10 6" className="h-[6px] w-[10px] transition-transform duration-200 group-hover:rotate-180" aria-hidden="true">
                      <path d="M0 0h10L5 6z" fill="currentColor" />
                    </svg>
                  </button>

                  {/* pt-3 là "cầu nối" để rê chuột từ nút xuống panel không bị đóng */}
                  <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200 absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
                    <div className={`${dropdown.width} rounded-xl bg-[#181818] border border-white/10 shadow-2xl shadow-black/60 p-3`}>
                      <p className="px-3 pt-1 pb-3 mb-2 border-b border-white/5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                        {dropdown.title}
                      </p>
                      <div className="grid grid-cols-3 gap-1">
                        {dropdown.data.map(item => {
                          const href = `${dropdown.basePath}/${item.id}`;
                          const selected = pathname === href;
                          return (
                            <Link
                              key={item.id}
                              href={href}
                              className={`rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors ${selected ? "bg-red-500/10 text-red-500 font-semibold" : "text-gray-300 hover:bg-white/5 hover:text-white"}`}
                            >
                              {item.name}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}

            {NAV_LINKS.map(link => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`block px-2 py-[7px] transition-colors ${pathname === link.href ? "text-red-500" : "text-white/90 hover:text-white"}`}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>

          {/* Phần 3: tủ phim + nút tài khoản (phải) */}
          <div className="hidden xl:flex flex-1 basis-0 justify-end items-center gap-3">
            <LibraryButton />
            {!ready ? (
              <div className="h-9 w-[120px] rounded-full bg-white/10 animate-pulse" aria-hidden="true" />
            ) : isAuthenticated ? (
              <div className="group relative">
                <button
                  type="button"
                  aria-haspopup="true"
                  className="flex items-center gap-2 h-9 px-4 rounded-full bg-white text-zinc-950 text-[13px] font-semibold hover:bg-white/90 transition-colors shrink-0 max-w-[200px]"
                >
                  <UserIcon className="h-[18px] w-[18px] shrink-0" />
                  <span className="truncate">{displayName}</span>
                </button>
                <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all duration-200 absolute right-0 top-full pt-3 z-50">
                  <div className="w-[220px] rounded-xl bg-[#181818] border border-white/10 shadow-2xl shadow-black/60 p-2">
                    {user?.email && (
                      <p className="px-3 py-2 mb-1 border-b border-white/5 text-xs text-gray-400 truncate">{user.email}</p>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white"
                    >
                      <LogOut className="h-4 w-4" />
                      Đăng xuất
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                href={loginHref}
                className="flex items-center gap-2 h-9 px-4 rounded-full bg-white text-zinc-950 text-[13px] font-semibold hover:bg-white/90 transition-colors shrink-0"
              >
                <UserIcon className="h-[18px] w-[18px]" />
                Thành viên
              </Link>
            )}
          </div>

          {/* Mobile Icons */}
          <div className="xl:hidden flex items-center gap-4 ml-auto">
            <LibraryButton />
            <button onClick={() => setIsSearchPopupOpen(true)} className="p-1" aria-label="Tìm kiếm">
              <MagnifyingGlassIcon className="h-6 w-6 text-white" />
            </button>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-1" aria-label="Menu">
              {isMenuOpen ? <X size={26} className="text-white" /> : <Menu size={26} className="text-white" />}
            </button>
          </div>
        </div>
      </div>

      {/* POPUP SEARCH MOBILE */}
      {isSearchPopupOpen && (
        <div className="fixed inset-0 bg-[#0f0f0f] z-[100] flex flex-col p-6 animate-in fade-in slide-in-from-top duration-300">
          <div className="flex justify-end mb-10">
            <button onClick={() => setIsSearchPopupOpen(false)} className="p-2 bg-white/5 rounded-full">
              <X size={30} className="text-white" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="relative border-b-2 border-primary pb-2">
            <input
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm phim, diễn viên..."
              className="w-full bg-transparent py-4 text-2xl outline-none text-white placeholder:text-gray-600"
            />
            <button type="submit" className="absolute right-0 top-1/2 -translate-y-1/2">
              <MagnifyingGlassIcon className="h-8 w-8 text-primary" />
            </button>
          </form>
          <div className="mt-8 overflow-y-auto no-scrollbar flex-1">
            {searchResult.length > 0 && (
              <ul className="flex flex-col gap-4 pb-10">
                {searchResult.map((movie) => (
                  <li key={movie.id} onClick={() => { router.push(`/movie/${movie.slug}`); setIsSearchPopupOpen(false); }} className="flex items-center gap-4 p-2 bg-white/5 rounded-lg active:scale-95 transition">
                    <img src={movie.poster_url} className="w-12 h-16 object-cover rounded" alt="" />
                    <span className="text-white font-medium">{movie.title || movie.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* MENU MOBILE OVERLAY */}
      {isMenuOpen && (
        <div className="xl:hidden fixed inset-0 top-[70px] bg-[#0f0f0f] z-[90] p-6 overflow-y-auto overscroll-contain animate-in slide-in-from-right duration-300">
          <ul className="flex flex-col gap-6 text-lg font-semibold text-right pb-10">
            {NAV_LINKS.map(link => (
              <li key={link.href} onClick={() => setIsMenuOpen(false)} className="border-b border-white/5 pb-2">
                <Link href={link.href} className={pathname === link.href ? "text-primary" : "text-white"}>
                  {link.name}
                </Link>
              </li>
            ))}

            {DROPDOWNS.map(dropdown => {
              const isOpen = openMobileSection === dropdown.title;
              return (
                <li key={dropdown.title} className="border-b border-white/5 pb-2">
                  <button
                    type="button"
                    onClick={() => setOpenMobileSection(isOpen ? null : dropdown.title)}
                    className="w-full flex items-center justify-end gap-2 text-white"
                  >
                    <ChevronDownIcon className={`h-5 w-5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                    {dropdown.title}
                  </button>
                  {isOpen && (
                    <div className="grid grid-cols-2 gap-2 mt-4 text-left">
                      {dropdown.data.map(item => {
                        const href = `${dropdown.basePath}/${item.id}`;
                        return (
                          <Link
                            key={item.id}
                            href={href}
                            onClick={() => setIsMenuOpen(false)}
                            className={`rounded-md px-3 py-2 text-sm font-medium ${pathname === href ? "bg-red-500/10 text-red-500" : "bg-white/5 text-gray-300"}`}
                          >
                            {item.name}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </li>
              );
            })}

            {ready && (
              <li className="pt-2">
                {isAuthenticated ? (
                  <div className="flex flex-col items-end gap-3">
                    <span className="text-sm font-normal text-gray-400 truncate max-w-full">{displayName}</span>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center gap-2 text-red-500"
                    >
                      <LogOut className="h-5 w-5" />
                      Đăng xuất
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-end gap-3 text-base">
                    <Link href="/register" onClick={() => setIsMenuOpen(false)} className="px-4 py-2 rounded-full border border-white/20 text-white">
                      Đăng ký
                    </Link>
                    <Link href={loginHref} onClick={() => setIsMenuOpen(false)} className="px-4 py-2 rounded-full bg-white text-zinc-950">
                      Đăng nhập
                    </Link>
                  </div>
                )}
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  );
};
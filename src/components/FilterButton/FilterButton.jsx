"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon, FunnelIcon } from "@heroicons/react/24/solid";
import { TopicChips } from "@/components/TopicChips/TopicChips";

/** Nút "Bộ lọc" gọn; bấm vào mở bảng chọn thể loại / quốc gia ngay bên dưới. */
export function FilterButton() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  // Đóng khi bấm ra ngoài hoặc nhấn Esc
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        className={`flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-semibold text-white transition-colors ${
          open ? "border-white/30 bg-white/10" : "border-white/10 bg-white/[0.04] hover:bg-white/10"
        }`}
      >
        <FunnelIcon className="h-4 w-4 text-red-500" />
        Bộ lọc
        <ChevronDownIcon className={`h-4 w-4 text-white/60 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 w-[min(640px,calc(100vw-2rem))] rounded-xl border border-white/10 bg-[#181818] p-5 shadow-2xl shadow-black/60 animate-in fade-in slide-in-from-top-1 duration-200">
          <TopicChips onNavigate={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}

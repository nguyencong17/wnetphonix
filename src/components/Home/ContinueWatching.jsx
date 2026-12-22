"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, PlayIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { useWatchHistory } from "@/hooks/useWatchHistory";
import { resumeHref } from "@/lib/watchHistory";
import { SectionHeading } from "./SectionHeading";

const timeAgo = (timestamp) => {
  const minutes = Math.floor((Date.now() - timestamp) / 60000);
  if (minutes < 1) return "Vừa xem";
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return new Date(timestamp).toLocaleDateString("vi-VN");
};

// Tên tập từ API thường chỉ là số ("3") hoặc "Full"
const episodeLabel = (item) => {
  const name = item.episodeName;
  if (!name) return null;
  return /^\d+$/.test(name) ? `Tập ${name}` : name;
};

function ContinueCard({ item, onRemove }) {
  const image = item.poster_url || item.thumb_url;
  const label = episodeLabel(item);
  const hasProgress = item.totalEpisodes > 1 && item.episodeIndex >= 0;
  const progress = hasProgress ? ((item.episodeIndex + 1) / item.totalEpisodes) * 100 : 0;

  return (
    <div className="group relative">
      <Link href={resumeHref(item)} className="block">
        <div className="relative aspect-video overflow-hidden rounded-lg bg-zinc-800">
          {image && (
            <Image
              src={image}
              alt={item.name}
              fill
              sizes="(max-width: 640px) 70vw, (max-width: 1200px) 33vw, 280px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

          {/* Nút phát hiện khi rê chuột */}
          <div className="absolute inset-0 grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-red-600 text-white shadow-lg shadow-red-900/50">
              <PlayIcon className="h-5 w-5 ml-0.5" />
            </span>
          </div>

          <div className="absolute bottom-3 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-semibold text-white">
            {label && <span className="rounded bg-black/70 px-1.5 py-0.5">{label}</span>}
            {hasProgress && (
              <span className="text-white/70">
                {item.episodeIndex + 1}/{item.totalEpisodes}
              </span>
            )}
          </div>

          {/* Thanh tiến độ theo số tập */}
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
            <div className="h-full bg-red-600" style={{ width: `${hasProgress ? progress : 100}%` }} />
          </div>
        </div>

        <h3 className="mt-2 text-sm font-semibold text-white line-clamp-1 group-hover:text-red-500 transition-colors">
          {item.name}
        </h3>
        <p className="text-xs text-gray-500 line-clamp-1">{timeAgo(item.updatedAt)}</p>
      </Link>

      <button
        type="button"
        onClick={() => onRemove(item.slug)}
        aria-label={`Xoá ${item.name} khỏi danh sách đang xem`}
        title="Xoá khỏi danh sách"
        className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white/80 opacity-100 md:opacity-0 group-hover:opacity-100 hover:bg-black hover:text-white transition"
      >
        <XMarkIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Hàng "Tiếp tục xem" ở trang chủ, chỉ hiện khi đã đăng nhập và có lịch sử. */
export function ContinueWatching() {
  const { ready, userKey, items, remove } = useWatchHistory();
  const scrollerRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateArrows = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [updateArrows, items.length]);

  if (!ready || !userKey || !items.length) return null;

  const scrollBy = (direction) => {
    const el = scrollerRef.current;
    el?.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <section className="container pt-10">
      <SectionHeading title="Tiếp tục xem" />
      <div className="relative">
        <div
          ref={scrollerRef}
          onScroll={updateArrows}
          className="no-scrollbar flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory"
        >
          {items.map((item) => (
            <div
              key={item.slug}
              className="snap-start shrink-0 w-[70%] sm:w-[45%] md:w-[calc((100%-32px)/3)] lg:w-[calc((100%-48px)/4)] xl:w-[calc((100%-64px)/5)]"
            >
              <ContinueCard item={item} onRemove={remove} />
            </div>
          ))}
        </div>

        {canPrev && (
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Xem phim trước"
            className="hidden md:grid place-items-center absolute -left-4 top-[calc((100%-40px)/2)] -translate-y-1/2 h-9 w-9 rounded-full bg-white text-zinc-900 shadow-lg hover:scale-110 transition"
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
        )}
        {canNext && (
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Xem phim tiếp theo"
            className="hidden md:grid place-items-center absolute -right-4 top-[calc((100%-40px)/2)] -translate-y-1/2 h-9 w-9 rounded-full bg-white text-zinc-900 shadow-lg hover:scale-110 transition"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </section>
  );
}

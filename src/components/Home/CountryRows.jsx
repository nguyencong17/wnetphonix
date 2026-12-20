"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid";
import { WideCard } from "./WideCard";

/** Một hàng phim cuộn ngang, có nút mũi tên hai bên. */
function MovieRow({ row }) {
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
  }, [updateArrows]);

  const scrollBy = (direction) => {
    const el = scrollerRef.current;
    el?.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6">
      {/* Tiêu đề bên trái */}
      <div className="lg:w-[180px] shrink-0 flex lg:flex-col items-end lg:items-start justify-between gap-2">
        <h3 className="text-xl lg:text-2xl font-bold leading-tight">
          <span className={row.accent}>{row.title}</span>
          <span className="hidden lg:block text-white">{row.subtitle}</span>
        </h3>
        <Link
          href={row.href}
          className="flex items-center text-sm text-white/60 hover:text-white transition-colors shrink-0"
        >
          Xem toàn bộ <ChevronRightIcon className="h-3.5 w-3.5 ml-0.5" />
        </Link>
      </div>

      {/* Dải phim */}
      <div className="relative min-w-0 flex-1">
        <div
          ref={scrollerRef}
          onScroll={updateArrows}
          className="no-scrollbar flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory"
        >
          {row.movies.map((movie) => (
            <div
              key={movie.slug}
              className="snap-start shrink-0 w-[70%] sm:w-[45%] md:w-[calc((100%-32px)/3)] xl:w-[calc((100%-48px)/4)]"
            >
              <WideCard movie={movie} />
            </div>
          ))}
        </div>

        {canPrev && (
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Xem phim trước"
            className="hidden md:grid place-items-center absolute -left-4 top-[calc((100%-44px)/2)] -translate-y-1/2 h-9 w-9 rounded-full bg-white text-zinc-900 shadow-lg hover:scale-110 transition"
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
        )}
        {canNext && (
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Xem phim tiếp theo"
            className="hidden md:grid place-items-center absolute -right-4 top-[calc((100%-44px)/2)] -translate-y-1/2 h-9 w-9 rounded-full bg-white text-zinc-900 shadow-lg hover:scale-110 transition"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}

/** Khối các hàng phim theo quốc gia ở trang chủ. */
export function CountryRows({ rows }) {
  const visibleRows = rows.filter((r) => r.movies.length > 0);
  if (!visibleRows.length) return null;

  return (
    <section className="container mx-auto px-4 pb-10">
      <div className="rounded-2xl border border-white/5 bg-gradient-to-b from-white/[0.04] to-white/[0.01] p-5 md:p-8 flex flex-col gap-10">
        {visibleRows.map((row) => (
          <MovieRow key={row.href} row={row} />
        ))}
      </div>
    </section>
  );
}

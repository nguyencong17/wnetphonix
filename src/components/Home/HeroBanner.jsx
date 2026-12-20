"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PlayIcon } from "@heroicons/react/24/solid";
import { InformationCircleIcon } from "@heroicons/react/24/outline";

const AUTOPLAY_MS = 7000;

// Mô tả từ API đôi khi chứa thẻ HTML
const stripHtml = (text = "") => text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export function HeroBanner({ movies }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || movies.length < 2) return;
    const timer = setTimeout(() => setActive((i) => (i + 1) % movies.length), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [active, paused, movies.length]);

  if (!movies.length) return null;
  const movie = movies[active];
  const badges = [movie.year, movie.current_episode, movie.language].filter(Boolean);

  return (
    <section
      className="relative w-full h-[78vh] min-h-[520px] max-h-[760px] overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Ảnh nền: render sẵn tất cả để chuyển cảnh mượt */}
      {movies.map((m, i) => (
        <Image
          key={m.slug}
          src={m.poster_url || m.thumb_url}
          alt=""
          fill
          priority={i === 0}
          sizes="100vw"
          quality={85}
          className={`object-cover object-center transition-opacity duration-1000 ${i === active ? "opacity-100" : "opacity-0"}`}
        />
      ))}

      {/* Lớp phủ để chữ dễ đọc (#111319 trùng với --background) */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#111319] via-[#111319]/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#111319] via-transparent to-black/30" />

      <div className="relative h-full container mx-auto px-4 flex items-end pb-12 md:pb-16">
        <div className="w-full flex items-end justify-between gap-8">
          {/* Thông tin phim */}
          <div key={movie.slug} className="max-w-xl animate-in fade-in slide-in-from-bottom-2 duration-700">
            <h2 className="text-3xl md:text-5xl font-extrabold text-white leading-tight line-clamp-2">
              {movie.name}
            </h2>
            {movie.original_name && (
              <p className="mt-2 text-sm md:text-base font-medium text-red-400 line-clamp-1">{movie.original_name}</p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold">
              {movie.quality && (
                <span className="rounded-md bg-white text-zinc-950 px-2 py-1">{movie.quality}</span>
              )}
              {badges.map((b, i) => (
                <span key={`${i}-${b}`} className="rounded-md border border-white/30 bg-black/20 text-white px-2 py-1">
                  {b}
                </span>
              ))}
            </div>

            {movie.description && (
              <p className="mt-4 text-sm leading-relaxed text-white/75 line-clamp-2 md:line-clamp-3">
                {stripHtml(movie.description)}
              </p>
            )}

            <div className="mt-6 flex items-center gap-3">
              <Link
                href={`/movie/${movie.slug}`}
                aria-label={`Xem phim ${movie.name}`}
                className="grid place-items-center h-14 w-14 rounded-full bg-red-600 text-white shadow-lg shadow-red-900/50 hover:bg-red-500 hover:scale-105 transition"
              >
                <PlayIcon className="h-6 w-6 ml-0.5" />
              </Link>
              <Link
                href={`/movie/${movie.slug}`}
                className="flex items-center gap-2 h-11 px-5 rounded-full border border-white/20 bg-white/10 backdrop-blur text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                <InformationCircleIcon className="h-5 w-5" />
                Chi tiết
              </Link>
            </div>
          </div>

          {/* Dải ảnh nhỏ để chọn phim (desktop) */}
          <div className="hidden md:flex gap-2 shrink-0">
            {movies.map((m, i) => (
              <button
                key={m.slug}
                type="button"
                onClick={() => setActive(i)}
                aria-label={m.name}
                className={`relative h-[46px] w-[76px] overflow-hidden rounded-md border-2 transition ${
                  i === active ? "border-white opacity-100" : "border-transparent opacity-50 hover:opacity-90"
                }`}
              >
                <Image src={m.poster_url || m.thumb_url} alt="" fill sizes="76px" className="object-cover" />
              </button>
            ))}
          </div>

          {/* Chấm chuyển phim (mobile) */}
          <div className="md:hidden flex gap-1.5 shrink-0 pb-4">
            {movies.map((m, i) => (
              <button
                key={m.slug}
                type="button"
                onClick={() => setActive(i)}
                aria-label={m.name}
                className={`h-1.5 rounded-full transition-all ${i === active ? "w-5 bg-white" : "w-1.5 bg-white/40"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

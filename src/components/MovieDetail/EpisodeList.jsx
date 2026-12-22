"use client";
import { useEffect, useState } from "react";
import { PlayIcon } from "@heroicons/react/24/solid";
import { episodeLabel } from "./movieDetailUtils";

// Phim nhiều tập: chia thành từng khoảng để lưới nút không dài vô tận
const RANGE_SIZE = 50;

/**
 * Danh sách tập theo từng máy chủ (Vietsub, Thuyết minh...).
 * active / lastWatched: { serverIndex, episodeIndex } | null
 */
export function EpisodeList({ servers, serverIndex, onServerChange, active, lastWatched, onSelect }) {
  const server = servers[serverIndex] || servers[0];
  const items = server?.items || [];
  const ranges = Math.ceil(items.length / RANGE_SIZE);

  // Mở sẵn khoảng chứa tập đang phát (hoặc tập xem dở)
  const focusIndex =
    active?.serverIndex === serverIndex
      ? active.episodeIndex
      : lastWatched?.serverIndex === serverIndex
        ? lastWatched.episodeIndex
        : 0;
  const [range, setRange] = useState(Math.floor(focusIndex / RANGE_SIZE));

  useEffect(() => {
    setRange(Math.floor(focusIndex / RANGE_SIZE));
  }, [focusIndex, serverIndex]);

  if (!items.length) {
    return <p className="text-sm text-zinc-400">Phim chưa có tập nào, vui lòng quay lại sau.</p>;
  }

  const start = range * RANGE_SIZE;
  const visible = items.slice(start, start + RANGE_SIZE);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {/* Chọn máy chủ / ngôn ngữ */}
        {servers.length > 1 &&
          servers.map((s, i) => (
            <button
              key={`${s.server_name}-${i}`}
              type="button"
              onClick={() => onServerChange(i)}
              aria-pressed={i === serverIndex}
              className={`h-9 px-4 rounded-full text-[13px] font-semibold border transition-colors ${
                i === serverIndex
                  ? "bg-white text-zinc-950 border-white"
                  : "border-white/15 text-white/70 hover:text-white hover:border-white/40"
              }`}
            >
              {s.server_name}
              <span className={`ml-1.5 text-xs ${i === serverIndex ? "text-zinc-500" : "text-white/40"}`}>
                {s.items?.length || 0}
              </span>
            </button>
          ))}

        {/* Chọn khoảng tập (phim dài) */}
        {ranges > 1 && (
          <select
            value={range}
            onChange={(e) => setRange(Number(e.target.value))}
            aria-label="Chọn khoảng tập"
            className="h-9 ml-auto rounded-full bg-white/5 border border-white/15 px-3 text-[13px] text-white outline-none focus:border-white/40"
          >
            {Array.from({ length: ranges }, (_, r) => (
              <option key={r} value={r} className="bg-zinc-900">
                Tập {items[r * RANGE_SIZE]?.name} – {items[Math.min((r + 1) * RANGE_SIZE, items.length) - 1]?.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="mt-4 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-6 xl:grid-cols-8 gap-2">
        {visible.map((ep, offset) => {
          const i = start + offset;
          const isActive = active?.serverIndex === serverIndex && active?.episodeIndex === i;
          const isLast = !isActive && lastWatched?.serverIndex === serverIndex && lastWatched?.episodeIndex === i;
          return (
            <button
              key={`${ep.slug || ep.name}-${i}`}
              type="button"
              onClick={() => onSelect(serverIndex, i)}
              aria-current={isActive ? "true" : undefined}
              title={isLast ? "Bạn đang xem dở tập này" : episodeLabel(ep.name)}
              className={`relative h-10 rounded-md text-[13px] font-semibold border transition-colors truncate px-1 ${
                isActive
                  ? "bg-red-600 border-red-600 text-white"
                  : isLast
                    ? "bg-white/10 border-red-500/60 text-white"
                    : "bg-white/[0.04] border-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {isActive ? (
                <span className="inline-flex items-center gap-1">
                  <PlayIcon className="h-3 w-3" />
                  {ep.name}
                </span>
              ) : (
                ep.name
              )}
              {isLast && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-red-500" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, PlayIcon } from "@heroicons/react/24/solid";
import movieAPIs from "@/apis/movieAPIs";
import { useWatchHistory } from "@/hooks/useWatchHistory";
import { SaveMovieButtons } from "@/components/Library/SaveMovieButtons";
import { EpisodeList } from "@/components/MovieDetail/EpisodeList";
import { RelatedMovies } from "@/components/MovieDetail/RelatedMovies";
import { ShareButton } from "@/components/MovieDetail/ShareButton";
import {
  cleanDescription,
  countryHref,
  episodeLabel,
  genreHref,
  genreSlug,
  parseCategories,
} from "@/components/MovieDetail/movieDetailUtils";

const ICON_BUTTON =
  "grid h-12 w-12 place-items-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur transition hover:bg-white/15";

function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-[#0b0c10]">
      <div className="container pt-8 md:pt-16 pb-10 grid grid-cols-[112px_1fr] md:grid-cols-[220px_1fr] lg:grid-cols-[250px_1fr] gap-5 md:gap-10">
        <div className="aspect-[2/3] rounded-xl bg-white/5 animate-pulse" />
        <div className="space-y-4 pt-2">
          <div className="h-4 w-32 rounded bg-white/5 animate-pulse" />
          <div className="h-10 w-3/4 rounded bg-white/5 animate-pulse" />
          <div className="h-4 w-1/2 rounded bg-white/5 animate-pulse" />
          <div className="hidden md:block h-12 w-72 rounded-full bg-white/5 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

/** Một dòng trong bảng thông tin; bỏ qua khi không có dữ liệu. */
function InfoRow({ label, children }) {
  if (!children) return null;
  return (
    <div className="grid grid-cols-[100px_1fr] gap-3 py-3 border-b border-white/5 last:border-0 text-sm">
      <dt className="text-zinc-500">{label}</dt>
      <dd className="text-zinc-200 min-w-0 break-words">{children}</dd>
    </div>
  );
}

function LinkList({ names, toHref }) {
  return names.map((name, i) => {
    const href = toHref(name);
    return (
      <span key={name}>
        {i > 0 && ", "}
        {href ? (
          <Link href={href} className="hover:text-red-400 transition-colors">
            {name}
          </Link>
        ) : (
          name
        )}
      </span>
    );
  });
}

const DetailMovie = ({ params }) => {
  const slug = params.id;
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  // iframe luôn nằm trong DOM (ẩn/hiện bằng CSS) và src được gán qua ref,
  // nên re-render không làm video tải lại.
  const iframeRef = useRef(null);
  const playerRef = useRef(null);
  const currentUrlRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  // Tập đang phát: { serverIndex, episodeIndex }
  const [activeEpisode, setActiveEpisode] = useState(null);
  // Máy chủ đang chọn trong danh sách tập (Vietsub, Thuyết minh...)
  const [serverIndex, setServerIndex] = useState(0);
  // Lịch sử xem lấy từ server nên tập đã xem ở thiết bị khác cũng hiện ở đây
  const { ready: authReady, items: historyItems, save: saveHistory } = useWatchHistory();
  const resumedRef = useRef(false);
  const serverPickedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    movieAPIs
      .getMovieDetail(slug)
      .then((res) => {
        const data = res?.data?.movie || res?.data?.item || res?.movie;
        if (!cancelled) setMovie(data || null);
      })
      .catch((error) => {
        if (!cancelled) console.error("Lỗi khi tải dữ liệu phim:", error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const info = useMemo(() => {
    if (!movie) return null;
    const cats = parseCategories(movie.category);
    return {
      ...cats,
      year: cats.year || (movie.year ? String(movie.year) : ""),
      description: cleanDescription(movie.description),
      servers: (movie.episodes || []).filter((s) => s?.items?.length),
    };
  }, [movie]);

  useEffect(() => {
    if (movie?.name) document.title = movie.original_name ? `${movie.name} (${movie.original_name})` : movie.name;
  }, [movie]);

  const scrollToPlayer = useCallback(() => {
    requestAnimationFrame(() => {
      const top = (playerRef.current?.getBoundingClientRect().top || 0) + window.scrollY - 70;
      window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
    });
  }, []);

  const handleSelectEpisode = useCallback(
    (sIndex, eIndex) => {
      const server = info?.servers[sIndex];
      const episode = server?.items?.[eIndex];
      const url = episode?.embed;
      if (!url) return;
      setServerIndex(sIndex);
      scrollToPlayer();
      if (currentUrlRef.current === url) return;
      currentUrlRef.current = url;
      if (iframeRef.current) iframeRef.current.src = url;

      setActiveEpisode({ serverIndex: sIndex, episodeIndex: eIndex });
      setIsPlaying(true);

      // Ghi vào "Tiếp tục xem" của tài khoản đang đăng nhập (khách thì bỏ qua)
      saveHistory({
        slug,
        name: movie.name,
        original_name: movie.original_name,
        thumb_url: movie.thumb_url,
        poster_url: movie.poster_url,
        serverIndex: sIndex,
        episodeIndex: eIndex,
        episodeName: episode.name,
        episodeSlug: episode.slug || episode.name,
        totalEpisodes: server.items.length,
      });
    },
    [info, movie, slug, saveHistory, scrollToPlayer]
  );

  const findEpisode = useCallback(
    (sIndex, episodeSlug) => {
      const server = info?.servers[sIndex];
      const episodeIndex = server?.items?.findIndex((ep) => (ep.slug || ep.name) === episodeSlug) ?? -1;
      return episodeIndex >= 0 ? { serverIndex: sIndex, episodeIndex } : null;
    },
    [info]
  );

  // Tập đã xem lần trước của tài khoản này (cho nút "Xem tiếp")
  const lastWatched = useMemo(() => {
    const item = historyItems.find((i) => i.slug === slug);
    const found = item && findEpisode(Number(item.serverIndex) || 0, item.episodeSlug);
    return found ? { ...found, episodeName: item.episodeName } : null;
  }, [historyItems, slug, findEpisode]);

  // Mở danh sách tập ở đúng máy chủ đã xem lần trước
  useEffect(() => {
    if (lastWatched && !serverPickedRef.current && !activeEpisode) {
      serverPickedRef.current = true;
      setServerIndex(lastWatched.serverIndex);
    }
  }, [lastWatched, activeEpisode]);

  // Mở từ "Tiếp tục xem" (?tap=...&sv=...) thì tự phát đúng tập đó
  useEffect(() => {
    if (!info || !authReady || resumedRef.current) return;
    resumedRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const episodeSlug = params.get("tap");
    if (!episodeSlug) return;
    const found = findEpisode(Number(params.get("sv")) || 0, episodeSlug);
    if (found) handleSelectEpisode(found.serverIndex, found.episodeIndex);
  }, [info, authReady, findEpisode, handleSelectEpisode]);

  if (loading) return <DetailSkeleton />;
  if (!movie || !info) {
    return (
      <div className="container min-h-[60vh] flex flex-col items-center justify-center text-center py-20">
        <p className="text-xl font-bold text-white">Không tìm thấy phim</p>
        <p className="mt-2 text-sm text-zinc-400">Phim có thể đã bị gỡ hoặc đường dẫn không đúng.</p>
        <Link href="/" className="mt-6 inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-semibold text-zinc-950">
          Về trang chủ
        </Link>
      </div>
    );
  }

  const { servers } = info;
  const hasEpisodes = servers.length > 0;
  const isSeries = info.format === "Phim bộ" || (movie.total_episodes || 0) > 1;
  const activeServer = activeEpisode ? servers[activeEpisode.serverIndex] : null;
  const activeItem = activeServer?.items[activeEpisode.episodeIndex];
  const prevEpisode = activeEpisode && activeEpisode.episodeIndex > 0 ? activeEpisode.episodeIndex - 1 : null;
  const nextEpisode =
    activeEpisode && activeEpisode.episodeIndex < (activeServer?.items.length || 0) - 1 ? activeEpisode.episodeIndex + 1 : null;

  const handlePlayButton = () => {
    if (isPlaying) return scrollToPlayer();
    if (lastWatched) handleSelectEpisode(lastWatched.serverIndex, lastWatched.episodeIndex);
    else handleSelectEpisode(serverIndex, 0);
  };

  const playLabel = isPlaying
    ? "Đang phát"
    : lastWatched && isSeries
      ? `Xem tiếp ${episodeLabel(lastWatched.episodeName)}`
      : "Xem phim";

  const metaItems = [info.year, movie.time, movie.language].filter(Boolean);
  const badges = [info.format, movie.quality, isSeries ? movie.current_episode : null].filter(Boolean);
  const backdrop = movie.poster_url || movie.thumb_url;

  return (
    <div className="min-h-screen bg-[#0b0c10] text-white">
      {/* ── TRÌNH PHÁT ── */}
      <section ref={playerRef} className={isPlaying ? "bg-black" : "hidden"} aria-label="Trình phát video">
        {/* Giới hạn bề rộng theo chiều cao màn hình để video và thanh chuyển tập cùng nằm trong một màn hình */}
        <div className="container px-0 sm:px-4 md:py-6 md:max-w-[calc((100vh-190px)*16/9)]">
          <div className="relative aspect-video w-full overflow-hidden bg-black sm:rounded-xl">
            <iframe
              ref={iframeRef}
              src="about:blank"
              title={movie.name}
              className="absolute inset-0 h-full w-full border-none"
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>

          {activeItem && (
            <div className="flex flex-wrap items-center gap-3 px-4 sm:px-0 py-3 md:pt-4 md:pb-0">
              <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
                <p className="text-xs text-zinc-400">Đang xem · {activeServer.server_name}</p>
                <p className="font-semibold truncate">
                  {movie.name}
                  {isSeries && <span className="text-red-400"> · {episodeLabel(activeItem.name)}</span>}
                </p>
              </div>
              {isSeries && (
                <div className="flex w-full sm:w-auto gap-2">
                  <button
                    type="button"
                    disabled={prevEpisode === null}
                    onClick={() => handleSelectEpisode(activeEpisode.serverIndex, prevEpisode)}
                    className="flex h-10 flex-1 sm:flex-none justify-center items-center gap-1 rounded-full border border-white/15 px-4 text-sm font-semibold transition hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    <ChevronLeftIcon className="h-4 w-4" />
                    Tập trước
                  </button>
                  <button
                    type="button"
                    disabled={nextEpisode === null}
                    onClick={() => handleSelectEpisode(activeEpisode.serverIndex, nextEpisode)}
                    className="flex h-10 flex-1 sm:flex-none justify-center items-center gap-1 rounded-full bg-white px-4 text-sm font-semibold text-zinc-950 transition hover:bg-white/90 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    Tập tiếp
                    <ChevronRightIcon className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── THÔNG TIN PHIM ── */}
      <section className="relative overflow-hidden">
        {backdrop && !isPlaying && (
          <div className="absolute inset-0" aria-hidden="true">
            <Image src={backdrop} alt="" fill priority sizes="100vw" className="object-cover object-top opacity-35" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10] via-[#0b0c10]/80 to-[#0b0c10]/30" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0b0c10]/90 via-[#0b0c10]/40 to-transparent" />
          </div>
        )}

        <div className="container relative pt-6 md:pt-14 pb-8 md:pb-12">
          <div className="grid grid-cols-[112px_1fr] sm:grid-cols-[150px_1fr] md:grid-cols-[220px_1fr] lg:grid-cols-[250px_1fr] gap-x-5 md:gap-x-10 gap-y-6">
            {/* Ảnh poster */}
            <div className="md:row-span-2 relative aspect-[2/3] self-start overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-2xl shadow-black/60">
              {movie.thumb_url && (
                <Image src={movie.thumb_url} alt={movie.name} fill priority sizes="(max-width: 768px) 150px, 250px" className="object-cover" />
              )}
            </div>

            {/* Tên + thông tin nhanh */}
            <div className="min-w-0 self-center md:self-end">
              {badges.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {badges.map((b, i) => (
                    <span
                      key={`${i}-${b}`}
                      className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                        i === 0 ? "bg-red-600 text-white" : "border border-white/25 bg-black/30 text-white"
                      }`}
                    >
                      {b}
                    </span>
                  ))}
                </div>
              )}
              <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight">{movie.name}</h1>
              {movie.original_name && movie.original_name !== movie.name && (
                <p className="mt-1.5 text-sm md:text-lg font-medium text-red-400 line-clamp-2">{movie.original_name}</p>
              )}
              {metaItems.length > 0 && (
                <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] md:text-sm text-zinc-300">
                  {metaItems.map((m, i) => (
                    <span key={`${i}-${m}`} className="flex items-center gap-2">
                      {i > 0 && <span className="h-1 w-1 rounded-full bg-zinc-500" aria-hidden="true" />}
                      {m}
                    </span>
                  ))}
                </p>
              )}
            </div>

            {/* Thể loại, nút thao tác, mô tả */}
            <div className="col-span-2 md:col-span-1 md:col-start-2 min-w-0">
              {info.genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {info.genres.map((g) => {
                    const href = genreHref(g);
                    const cls = "rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-zinc-200";
                    return href ? (
                      <Link key={g} href={href} className={`${cls} hover:border-white/40 hover:text-white transition-colors`}>
                        {g}
                      </Link>
                    ) : (
                      <span key={g} className={cls}>
                        {g}
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handlePlayButton}
                  disabled={!hasEpisodes}
                  className="flex h-12 w-full sm:w-auto items-center justify-center gap-2 whitespace-nowrap rounded-full bg-red-600 px-8 font-bold shadow-lg shadow-red-900/40 transition hover:bg-red-500 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <PlayIcon className="h-5 w-5" />
                  {hasEpisodes ? playLabel : "Chưa có tập"}
                </button>
                <div className="flex gap-3">
                  <SaveMovieButtons
                    movie={{
                      slug,
                      name: movie.name,
                      original_name: movie.original_name,
                      thumb_url: movie.thumb_url,
                      poster_url: movie.poster_url,
                      year: info.year,
                      quality: movie.quality,
                      language: movie.language,
                      current_episode: movie.current_episode,
                    }}
                  />
                  <ShareButton title={movie.name} className={ICON_BUTTON} />
                </div>
              </div>

              {info.description && (
                <div className="mt-6 max-w-3xl">
                  <p className={`whitespace-pre-line text-[15px] leading-relaxed text-zinc-300 ${expanded ? "" : "line-clamp-3"}`}>
                    {info.description}
                  </p>
                  {info.description.length > 220 && (
                    <button
                      type="button"
                      onClick={() => setExpanded((v) => !v)}
                      className="mt-2 text-sm font-semibold text-white/80 hover:text-white"
                    >
                      {expanded ? "Thu gọn" : "Xem thêm"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── TẬP PHIM + THÔNG TIN CHI TIẾT ── */}
      <div className="container pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <section className="lg:col-span-8 min-w-0" aria-labelledby="episodes-heading">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="episodes-heading" className="text-xl md:text-2xl font-bold">
                {isSeries ? "Danh sách tập" : "Chọn bản phát"}
              </h2>
              {isSeries && movie.current_episode && (
                <p className="text-sm text-zinc-400">
                  {movie.current_episode}
                  {movie.total_episodes ? ` / ${movie.total_episodes} tập` : ""}
                </p>
              )}
            </div>
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 md:p-5">
              {!isSeries ? (
                // Phim lẻ: mỗi máy chủ là một bản phát (Vietsub, Thuyết minh...)
                <div className="grid gap-3 sm:grid-cols-2">
                  {servers.map((server, i) => {
                    const isActive = activeEpisode?.serverIndex === i;
                    return (
                      <button
                        key={`${server.server_name}-${i}`}
                        type="button"
                        onClick={() => handleSelectEpisode(i, 0)}
                        aria-current={isActive ? "true" : undefined}
                        className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                          isActive ? "border-red-600 bg-red-600/15" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.08]"
                        }`}
                      >
                        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${isActive ? "bg-red-600" : "bg-white/10"}`}>
                          <PlayIcon className="h-4 w-4 ml-0.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-semibold truncate">{server.server_name}</span>
                          <span className="block text-xs text-zinc-400">
                            {isActive ? "Đang phát" : episodeLabel(server.items[0]?.name) || "Bản đầy đủ"}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <EpisodeList
                  servers={servers}
                  serverIndex={serverIndex}
                  onServerChange={setServerIndex}
                  active={activeEpisode}
                  lastWatched={lastWatched}
                  onSelect={handleSelectEpisode}
                />
              )}
            </div>
          </section>

          <aside className="lg:col-span-4" aria-labelledby="info-heading">
            <h2 id="info-heading" className="mb-4 text-xl md:text-2xl font-bold">
              Thông tin
            </h2>
            <dl className="rounded-2xl border border-white/5 bg-white/[0.02] px-5 py-1">
              <InfoRow label="Trạng thái">{movie.current_episode}</InfoRow>
              <InfoRow label="Số tập">{isSeries && movie.total_episodes ? `${movie.total_episodes} tập` : null}</InfoRow>
              <InfoRow label="Thời lượng">{movie.time}</InfoRow>
              <InfoRow label="Chất lượng">{movie.quality}</InfoRow>
              <InfoRow label="Ngôn ngữ">{movie.language}</InfoRow>
              <InfoRow label="Năm">{info.year}</InfoRow>
              <InfoRow label="Quốc gia">
                {info.countries.length ? <LinkList names={info.countries} toHref={countryHref} /> : null}
              </InfoRow>
              <InfoRow label="Đạo diễn">{movie.director}</InfoRow>
              <InfoRow label="Diễn viên">{(movie.casts || "").trim()}</InfoRow>
            </dl>
          </aside>
        </div>

        <RelatedMovies genre={genreSlug(info.genres[0] || "")} genreName={info.genres[0]} excludeSlug={slug} />
      </div>
    </div>
  );
};

export default DetailMovie;

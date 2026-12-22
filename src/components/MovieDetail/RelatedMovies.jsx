"use client";
import { useEffect, useState } from "react";
import movieAPIs from "@/apis/movieAPIs";
import { Card } from "@/components/Card/Card";
import { SectionHeading } from "@/components/Home/SectionHeading";

// 6 phim: vừa đủ hàng ở lưới 2 / 3 / 6 cột
const COUNT = 6;

/** Phim cùng thể loại; ẩn hẳn nếu không tải được. */
export function RelatedMovies({ genre, genreName, excludeSlug }) {
  const [movies, setMovies] = useState(null);

  useEffect(() => {
    if (!genre) return;
    let cancelled = false;
    movieAPIs
      .getMoviesByCategory(genre)
      .then((res) => {
        if (cancelled) return;
        const items = (res?.data?.items || []).filter((m) => m.slug !== excludeSlug).slice(0, COUNT);
        setMovies(items);
      })
      .catch(() => !cancelled && setMovies([]));
    return () => {
      cancelled = true;
    };
  }, [genre, excludeSlug]);

  if (!genre || (movies && !movies.length)) return null;

  return (
    <section className="mt-14">
      <SectionHeading title={`Có thể bạn thích · ${genreName}`} href={`/theloai/${genre}`} />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {movies
          ? movies.map((m) => <Card key={m.slug} movie={m} />)
          : Array.from({ length: 6 }, (_, i) => <div key={i} className="aspect-[3/4] rounded-xl bg-white/5 animate-pulse" />)}
      </div>
    </section>
  );
}

import { Card } from "@/components/Card/Card";
import { SectionHeading } from "./SectionHeading";

/**
 * Một khối ở trang chủ: tiêu đề + lưới thẻ phim dọc.
 * gridClassName phải là chuỗi class viết sẵn (Tailwind không nhận class ghép từ biến).
 */
export function MovieGridSection({ title, href, movies, gridClassName }) {
  if (!movies.length) return null;

  return (
    <section className="container pb-10">
      <SectionHeading title={title} href={href} />
      <div className={`grid gap-4 ${gridClassName}`}>
        {movies.map((movie) => (
          <Card key={movie.slug} movie={movie} />
        ))}
      </div>
    </section>
  );
}

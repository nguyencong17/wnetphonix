import { Card } from "@/components/Card/Card";
import { SectionHeading } from "./SectionHeading";

/** Lưới phim mới cập nhật ở trang chủ: tối đa 6 thẻ/hàng, 12 phim chia đều cho 2/3/4/6 cột. */
export function NewlyUpdated({ movies }) {
  if (!movies.length) return null;

  return (
    <section className="container pb-10">
      <SectionHeading title="Mới cập nhật" href="/moi-cap-nhat" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {movies.map((movie) => (
          <Card key={movie.slug} movie={movie} />
        ))}
      </div>
    </section>
  );
}

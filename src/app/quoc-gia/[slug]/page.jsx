"use client";
import movieAPIs from "@/apis/movieAPIs";
import { mycountry } from "@/apis/mydata";
import { PagedMovieList } from "@/components/PagedMovieList/PagedMovieList";

export default function QuocGia({ params }) {
  const { slug } = params;
  const name = mycountry.find((c) => c.id === slug)?.name || "Quốc gia";

  return (
    <PagedMovieList
      key={slug}
      title={`Danh sách phim ${name}`}
      breadcrumbs={[{ label: "Quốc gia" }, { label: name }]}
      fetchPage={(page) => movieAPIs.getMoviesByCountry(slug, page)}
    />
  );
}

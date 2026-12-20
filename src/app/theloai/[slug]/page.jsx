"use client";
import movieAPIs from "@/apis/movieAPIs";
import { mygenres } from "@/apis/mydata";
import { PagedMovieList } from "@/components/PagedMovieList/PagedMovieList";

export default function TheLoai({ params }) {
  const { slug } = params;
  const name = mygenres.find((g) => g.id === slug)?.name || "Thể loại";

  return (
    <PagedMovieList
      key={slug}
      title={`Danh sách phim ${name}`}
      breadcrumbs={[{ label: "Thể loại" }, { label: name }]}
      fetchPage={(page) => movieAPIs.getMoviesByCategory(slug, page)}
    />
  );
}

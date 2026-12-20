"use client";
import movieAPIs from "@/apis/movieAPIs";
import { PagedMovieList } from "@/components/PagedMovieList/PagedMovieList";

export default function PhimLe() {
  return (
    <PagedMovieList
      title="Danh sách Phim Lẻ"
      breadcrumbs={[{ label: "Phim lẻ" }]}
      fetchPage={(page) => movieAPIs.getListFilm("phim-le", page)}
    />
  );
}

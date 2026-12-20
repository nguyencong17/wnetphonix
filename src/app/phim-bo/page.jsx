"use client";
import movieAPIs from "@/apis/movieAPIs";
import { PagedMovieList } from "@/components/PagedMovieList/PagedMovieList";

export default function PhimBo() {
  return (
    <PagedMovieList
      title="Danh sách Phim Bộ"
      breadcrumbs={[{ label: "Phim bộ" }]}
      fetchPage={(page) => movieAPIs.getListFilm("phim-bo", page)}
    />
  );
}

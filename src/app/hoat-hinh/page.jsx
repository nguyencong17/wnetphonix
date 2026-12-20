"use client";
import movieAPIs from "@/apis/movieAPIs";
import { PagedMovieList } from "@/components/PagedMovieList/PagedMovieList";

export default function HoatHinh() {
  return (
    <PagedMovieList
      title="Danh sách phim Hoạt Hình"
      breadcrumbs={[{ label: "Hoạt hình" }]}
      fetchPage={(page) => movieAPIs.getListFilm("hoat-hinh", page)}
    />
  );
}

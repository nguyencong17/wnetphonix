"use client";
import movieAPIs from "@/apis/movieAPIs";
import { PagedMovieList } from "@/components/PagedMovieList/PagedMovieList";

export default function HoatHinh() {
  return (
    <PagedMovieList
      title="Hoạt Hình"
      fetchPage={(page) => movieAPIs.getListFilm("hoat-hinh", page)}
    />
  );
}

"use client";
import movieAPIs from "@/apis/movieAPIs";
import { PagedMovieList } from "@/components/PagedMovieList/PagedMovieList";

export default function MoiCapNhat() {
  return <PagedMovieList title="Mới cập nhật" fetchPage={movieAPIs.getNewlyUpdated} />;
}

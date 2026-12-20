"use client";
import movieAPIs from "@/apis/movieAPIs";
import { PagedMovieList } from "@/components/PagedMovieList/PagedMovieList";

export default function MoiCapNhat() {
  return (
    <PagedMovieList
      title="Danh sách phim Mới Cập Nhật"
      breadcrumbs={[{ label: "Mới cập nhật" }]}
      fetchPage={movieAPIs.getNewlyUpdated}
    />
  );
}

"use client";
import { Card } from "@/components/Card/Card";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { uniqueBySlug } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { FilterButton } from "@/components/FilterButton/FilterButton";

// API Nguồn C trả 10 phim mỗi trang; gộp 4 trang API thành 1 trang hiển thị.
const API_PAGES_PER_PAGE = 4;
const ITEMS_PER_PAGE = 40;

/**
 * Trang danh sách phim có phân trang: đầu trang (breadcrumbs, tiêu đề, Bộ lọc) + lưới phim.
 * fetchPage(apiPage) phải trả về response axios của API Nguồn C.
 */
export function PagedMovieList({ title, breadcrumbs, fetchPage }) {
  const [movies, setMovies] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(false);
      try {
        const firstApiPage = (currentPage - 1) * API_PAGES_PER_PAGE + 1;
        const responses = await Promise.all(
          Array.from({ length: API_PAGES_PER_PAGE }, (_, i) =>
            fetchPage(firstApiPage + i),
          ),
        );
        if (cancelled) return;

        const apiTotalPages = responses[0].data?.paginate?.total_page || 1;
        setTotalPages(Math.max(1, Math.ceil(apiTotalPages / API_PAGES_PER_PAGE)));

        setMovies(uniqueBySlug(responses.flatMap((res) => res.data?.items || [])));
      } catch (err) {
        console.error(`Lỗi tải danh sách "${title}":`, err);
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return () => {
      cancelled = true;
    };
    // fetchPage thường là hàm inline nên không đưa vào deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, reloadKey]);

  return (
    <div className="container py-10">
      <PageHeader title={title} breadcrumbs={breadcrumbs}>
        <FilterButton />
      </PageHeader>

      {error ? (
        <div className="text-center py-20 text-gray-400">
          Không tải được danh sách phim.{" "}
          <button
            onClick={() => setReloadKey((k) => k + 1)}
            className="underline hover:text-white"
          >
            Thử lại
          </button>
        </div>
      ) : !loading && movies.length === 0 ? (
        <div className="text-center py-20 text-gray-400">Chưa có phim nào.</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
          {loading
            ? Array.from({ length: ITEMS_PER_PAGE }).map((_, index) => (
                <Skeleton key={index} className="aspect-[3/4] rounded-xl" />
              ))
            : movies.map((movie) => <Card key={movie.slug} movie={movie} />)}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center mt-12 gap-4">
          <button
            disabled={currentPage === 1 || loading}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="px-6 py-2 bg-zinc-800 rounded-md hover:bg-zinc-700 disabled:opacity-30"
          >
            Trước
          </button>
          <span className="flex items-center font-bold text-red-500">
            Trang {currentPage} / {totalPages}
          </span>
          <button
            disabled={currentPage >= totalPages || loading}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="px-6 py-2 bg-zinc-800 rounded-md hover:bg-zinc-700 disabled:opacity-30"
          >
            Sau
          </button>
        </div>
      )}
    </div>
  );
}

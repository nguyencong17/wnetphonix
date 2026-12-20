import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

/** Bỏ phim trùng slug (cùng một phim có thể xuất hiện ở nhiều trang API). */
export function uniqueBySlug(movies) {
  const seen = new Set();
  return movies.filter((movie) => !seen.has(movie.slug) && seen.add(movie.slug));
}

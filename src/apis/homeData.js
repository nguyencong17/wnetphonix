// Dữ liệu trang chủ, lấy phía server (Server Component) và cache 5 phút.
import { API_HOST } from "@/utils/constants";
import { uniqueBySlug } from "@/lib/utils";

const REVALIDATE_SECONDS = 300;
const HERO_COUNT = 6;
const NEWLY_UPDATED_COUNT = 12;
const ANIME_COUNT = 6;

const COUNTRY_ROWS = [
  { slug: "trung-quoc", title: "Trung Quốc", subtitle: "Mới cập nhật", accent: "text-amber-300" },
  { slug: "han-quoc", title: "Hàn Quốc", subtitle: "Mới cập nhật", accent: "text-pink-400" },
  { slug: "my", title: "Âu Mỹ", subtitle: "Mới cập nhật", accent: "text-sky-400" },
];

/** Gọi một endpoint danh sách của API Nguồn C; lỗi thì trả mảng rỗng để trang vẫn hiển thị. */
async function fetchFilms(path) {
  try {
    const res = await fetch(`${API_HOST}films/${path}`, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.items || [];
  } catch (error) {
    console.error(`Lỗi tải "${path}":`, error);
    return [];
  }
}

/** Lấy nhiều trang của cùng một endpoint rồi gộp lại (mỗi trang API chỉ có 10 phim). */
async function fetchPages(path, pageCount) {
  const pages = await Promise.all(
    Array.from({ length: pageCount }, (_, i) => fetchFilms(`${path}?page=${i + 1}`)),
  );
  return uniqueBySlug(pages.flat());
}

/**
 * Hero dùng phim lẻ mới: luôn có ảnh ngang và không trùng với "Mới cập nhật"
 * (danh sách đó gần như toàn phim bộ). Ưu tiên phim ra mắt năm nay hoặc năm trước.
 */
function pickHeroMovies(featureFilms) {
  const minYear = new Date().getFullYear() - 1;
  const withBackdrop = featureFilms.filter((m) => m.poster_url);
  const isRecent = (m) => Number(m.year) >= minYear;

  return [
    ...withBackdrop.filter(isRecent),
    ...withBackdrop.filter((m) => !isRecent(m)),
  ].slice(0, HERO_COUNT);
}

/** Bỏ những phim đã xuất hiện ở các khối phía trên để mỗi khối đều có phim mới. */
const excluding = (movies, shown) => {
  const shownSlugs = new Set(shown.map((m) => m.slug));
  return movies.filter((m) => !shownSlugs.has(m.slug));
};

export async function getHomeData() {
  const [featureFilms, newlyUpdatedList, animeList, ...countryLists] = await Promise.all([
    fetchPages("danh-sach/phim-le", 2),
    fetchPages("phim-moi-cap-nhat", 2),
    fetchPages("danh-sach/hoat-hinh", 2),
    ...COUNTRY_ROWS.map((c) => fetchFilms(`quoc-gia/${c.slug}?page=1`)),
  ]);

  const heroMovies = pickHeroMovies(featureFilms);
  const newlyUpdated = newlyUpdatedList.slice(0, NEWLY_UPDATED_COUNT);

  return {
    heroMovies,
    newlyUpdated,
    // "Chọn lọc": hoạt hình mới nhưng chưa hiện ở hero hay khối Mới cập nhật
    anime: excluding(animeList, [...heroMovies, ...newlyUpdated]).slice(0, ANIME_COUNT),
    countryRows: COUNTRY_ROWS.map(({ slug, ...row }, i) => ({
      ...row,
      href: `/quoc-gia/${slug}`,
      movies: uniqueBySlug(countryLists[i]),
    })),
  };
}

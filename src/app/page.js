import { API_HOST } from "@/utils/constants";
import { HeroBanner } from "@/components/Home/HeroBanner";
import { TopicTiles } from "@/components/Home/TopicTiles";
import { CountryRows } from "@/components/Home/CountryRows";

const HERO_COUNT = 6;

const COUNTRY_ROWS = [
  { slug: "trung-quoc", title: "Trung Quốc", subtitle: "Mới cập nhật", accent: "text-amber-300" },
  { slug: "han-quoc", title: "Hàn Quốc", subtitle: "Mới cập nhật", accent: "text-pink-400" },
  { slug: "my", title: "Âu Mỹ", subtitle: "Mới cập nhật", accent: "text-sky-400" },
];

// Lấy phía server, cache 5 phút: trang chủ không phải gọi API mỗi lượt truy cập
async function fetchFilms(path) {
  try {
    const res = await fetch(`${API_HOST}films/${path}`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.items || [];
  } catch (error) {
    console.error(`Lỗi tải "${path}":`, error);
    return [];
  }
}

// Lọc trùng theo slug (cùng một phim có thể nằm ở nhiều trang API)
const uniqueBySlug = (movies) => {
  const seen = new Set();
  return movies.filter((m) => !seen.has(m.slug) && seen.add(m.slug));
};

export default async function Home() {
  const [newPage1, newPage2, ...countryLists] = await Promise.all([
    fetchFilms("phim-moi-cap-nhat?page=1"),
    fetchFilms("phim-moi-cap-nhat?page=2"),
    ...COUNTRY_ROWS.map((c) => fetchFilms(`quoc-gia/${c.slug}?page=1`)),
  ]);

  // Mỗi trang API chỉ có 10 phim, và không phải phim nào cũng có ảnh ngang
  const heroMovies = uniqueBySlug([...newPage1, ...newPage2])
    .filter((m) => m.poster_url)
    .slice(0, HERO_COUNT);

  const countryRows = COUNTRY_ROWS.map((c, i) => ({
    title: c.title,
    subtitle: c.subtitle,
    accent: c.accent,
    href: `/quoc-gia/${c.slug}`,
    movies: uniqueBySlug(countryLists[i]),
  }));

  return (
    <>
      {heroMovies.length > 0 ? (
        <HeroBanner movies={heroMovies} />
      ) : (
        // Header trang chủ là fixed: chừa chỗ khi không có hero
        <div className="h-[70px]" />
      )}
      <TopicTiles />
      <CountryRows rows={countryRows} />
    </>
  );
}

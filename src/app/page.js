import { API_HOST } from "@/utils/constants";
import { HeroBanner } from "@/components/Home/HeroBanner";
import { TopicTiles } from "@/components/Home/TopicTiles";

const HERO_COUNT = 6;

// Lấy phía server, cache 5 phút: trang chủ không phải gọi API mỗi lượt truy cập
async function getNewlyUpdated(page) {
  try {
    const res = await fetch(`${API_HOST}films/phim-moi-cap-nhat?page=${page}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.items || [];
  } catch (error) {
    console.error("Lỗi tải phim mới cập nhật:", error);
    return [];
  }
}

export default async function Home() {
  // Mỗi trang API chỉ có 10 phim, và không phải phim nào cũng có ảnh ngang
  const pages = await Promise.all([getNewlyUpdated(1), getNewlyUpdated(2)]);
  const seen = new Set();
  const heroMovies = pages
    .flat()
    .filter((m) => m.poster_url && !seen.has(m.slug) && seen.add(m.slug))
    .slice(0, HERO_COUNT);

  return (
    <>
      {heroMovies.length > 0 ? (
        <HeroBanner movies={heroMovies} />
      ) : (
        // Header trang chủ là fixed: chừa chỗ khi không có hero
        <div className="h-[70px]" />
      )}
      <TopicTiles />
    </>
  );
}

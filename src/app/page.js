import { getHomeData } from "@/apis/homeData";
import { HeroBanner } from "@/components/Home/HeroBanner";
import { TopicTiles } from "@/components/Home/TopicTiles";
import { ContinueWatching } from "@/components/Home/ContinueWatching";
import { CountryRows } from "@/components/Home/CountryRows";
import { MovieGridSection } from "@/components/Home/MovieGridSection";

// Không prerender lúc build: máy build của Vercel ở Mỹ, bị API chặn nên sẽ ra trang trống.
// Dữ liệu vẫn được cache 5 phút qua unstable_cache trong getHomeData.
export const dynamic = "force-dynamic";

export default async function Home() {
  const { heroMovies, newlyUpdated, anime, countryRows } = await getHomeData();

  return (
    <>
      {heroMovies.length > 0 ? (
        <HeroBanner movies={heroMovies} />
      ) : (
        // Header trang chủ là fixed: chừa chỗ khi không có hero
        <div className="h-[70px]" />
      )}
      {/* Phim đang xem của tài khoản đăng nhập (đọc ở client, ẩn khi chưa đăng nhập) */}
      <ContinueWatching />
      <TopicTiles />
      <CountryRows rows={countryRows} />
      <MovieGridSection
        title="Mới cập nhật"
        href="/moi-cap-nhat"
        movies={newlyUpdated}
        // 12 phim: chia đều cho 2/3/4/6 cột
        gridClassName="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
      />
      <MovieGridSection
        title="Hoạt hình chọn lọc"
        href="/hoat-hinh"
        movies={anime}
        // 6 phim: 1 hàng trên desktop, chia đều cho 2/3/6 cột
        gridClassName="grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
      />
    </>
  );
}

import { getHomeData } from "@/apis/homeData";
import { HeroBanner } from "@/components/Home/HeroBanner";
import { TopicTiles } from "@/components/Home/TopicTiles";
import { CountryRows } from "@/components/Home/CountryRows";
import { NewlyUpdated } from "@/components/Home/NewlyUpdated";

export default async function Home() {
  const { heroMovies, newlyUpdated, countryRows } = await getHomeData();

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
      <NewlyUpdated movies={newlyUpdated} />
    </>
  );
}

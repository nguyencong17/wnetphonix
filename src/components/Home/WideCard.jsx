import Image from "next/image";
import Link from "next/link";

// Đổi trường language ("Vietsub + Thuyết Minh") thành các nhãn ngắn VS / TM / LT
const languageBadges = (language = "") => {
  const lang = language.toLowerCase();
  return [
    lang.includes("vietsub") && { label: "VS", className: "bg-blue-600" },
    lang.includes("thuyết minh") && { label: "TM", className: "bg-emerald-600" },
    lang.includes("lồng tiếng") && { label: "LT", className: "bg-amber-600" },
  ].filter(Boolean);
};

/** Thẻ phim khổ ngang (16:9) dùng cho các hàng phim ở trang chủ. */
export function WideCard({ movie }) {
  const image = movie.poster_url || movie.thumb_url;

  return (
    <Link href={`/movie/${movie.slug}`} className="group block">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-zinc-800">
        {image && (
          <Image
            src={image}
            alt={movie.name}
            fill
            sizes="(max-width: 640px) 70vw, (max-width: 1200px) 33vw, 280px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />

        <div className="absolute bottom-2 left-2 flex items-center gap-1 text-[10px] font-bold text-white">
          {movie.current_episode && (
            <span className="rounded bg-black/70 px-1.5 py-0.5">{movie.current_episode}</span>
          )}
          {languageBadges(movie.language).map((b) => (
            <span key={b.label} className={`rounded px-1.5 py-0.5 ${b.className}`}>
              {b.label}
            </span>
          ))}
        </div>
      </div>

      <h3 className="mt-2 text-sm font-semibold text-white line-clamp-1 group-hover:text-red-500 transition-colors">
        {movie.name}
      </h3>
      {movie.original_name && (
        <p className="text-xs text-gray-500 line-clamp-1">{movie.original_name}</p>
      )}
    </Link>
  );
}

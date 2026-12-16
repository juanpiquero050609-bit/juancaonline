import { Star, StarHalf } from "lucide-react";

export default function RatingStars({ rating, size = 16 }: { rating: number; size?: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.4;
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500" aria-label={`${rating} de 5 estrellas`}>
      {Array.from({ length: 5 }).map((_, i) =>
        i < full ? (
          <Star key={i} size={size} fill="currentColor" strokeWidth={0} />
        ) : i === full && half ? (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <Star size={size} className="absolute text-slate-300" fill="currentColor" strokeWidth={0} />
            <StarHalf size={size} className="absolute" fill="currentColor" strokeWidth={0} />
          </span>
        ) : (
          <Star key={i} size={size} className="text-slate-300" fill="currentColor" strokeWidth={0} />
        )
      )}
    </span>
  );
}

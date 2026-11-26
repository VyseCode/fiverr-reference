import { StarIcon } from "@/components/Icons";

export function Stars({
  rating,
  count,
  size = "sm",
}: {
  rating: number;
  count?: number;
  size?: "sm" | "md";
}) {
  const starClass = size === "md" ? "h-5 w-5" : "h-4 w-4";
  const filled = Math.round(rating);

  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <StarIcon
            key={index}
            className={`${starClass} ${index < filled ? "text-[#ffb33f]" : "text-[#d5d6d8]"}`}
          />
        ))}
      </span>
      <span className="font-semibold text-[#404145]">
        {rating > 0 ? rating.toFixed(1) : "New"}
      </span>
      {count !== undefined && <span className="text-[#74767e]">({count})</span>}
      <span className="sr-only">{rating.toFixed(1)} out of 5 stars</span>
    </span>
  );
}

import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";

export function CategoryChips({
  active,
  q = "",
}: {
  active?: string;
  q?: string;
}) {
  function href(category?: string) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    const query = params.toString();
    return query ? `/?${query}` : "/";
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href={href()}
        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
          !active
            ? "border-[#404145] bg-[#404145] text-white"
            : "border-[#d5d6d8] bg-white text-[#74767e] hover:border-[#404145] hover:text-[#404145]"
        }`}
      >
        All categories
      </Link>
      {CATEGORIES.map((category) => (
        <Link
          key={category}
          href={href(category)}
          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
            active === category
              ? "border-[#404145] bg-[#404145] text-white"
              : "border-[#d5d6d8] bg-white text-[#74767e] hover:border-[#404145] hover:text-[#404145]"
          }`}
        >
          {category}
        </Link>
      ))}
    </div>
  );
}

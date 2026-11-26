import Link from "next/link";

export function Pagination({
  page,
  pages,
  hrefFor,
}: {
  page: number;
  pages: number;
  hrefFor: (page: number) => string;
}) {
  if (pages <= 1) return null;

  const previous = Math.max(1, page - 1);
  const next = Math.min(pages, page + 1);

  return (
    <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
      <Link
        href={hrefFor(previous)}
        aria-disabled={page === 1}
        tabIndex={page === 1 ? -1 : undefined}
        className={`rounded-full border border-[#d5d6d8] bg-white px-4 py-2 text-sm ${
          page === 1 ? "pointer-events-none opacity-40" : "hover:border-[#1dbf73] hover:text-[#1dbf73]"
        }`}
      >
        Previous
      </Link>
      <span className="px-2 text-sm text-[#74767e]">
        Page {page} of {pages}
      </span>
      <Link
        href={hrefFor(next)}
        aria-disabled={page === pages}
        tabIndex={page === pages ? -1 : undefined}
        className={`rounded-full border border-[#d5d6d8] bg-white px-4 py-2 text-sm ${
          page === pages ? "pointer-events-none opacity-40" : "hover:border-[#1dbf73] hover:text-[#1dbf73]"
        }`}
      >
        Next
      </Link>
    </nav>
  );
}

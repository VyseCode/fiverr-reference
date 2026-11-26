import Link from "next/link";
import { CategoryChips } from "@/components/CategoryChips";
import { GigCard } from "@/components/GigCard";
import { Pagination } from "@/components/Pagination";
import { SearchIcon, StarIcon } from "@/components/Icons";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { first, positiveInt } from "@/lib/params";
import { getGigs } from "@/lib/queries";
import { CATEGORIES } from "@/lib/constants";

export const metadata = { title: "Find freelance services" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const sorts = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "rating", label: "Best rated" },
  { value: "popular", label: "Most ordered" },
];

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = first(params.q);
  const category = first(params.category);
  const tag = first(params.tag);
  const sort = first(params.sort) || "newest";
  const page = positiveInt(params.page);

  const session = await getSession();
  await connectDB();
  const result = await getGigs({
    q,
    category: CATEGORIES.includes(category as (typeof CATEGORIES)[number]) ? category : "",
    tag,
    sort,
    page,
    limit: 12,
    viewerId: session?.userId ?? "",
  });

  function hrefFor(target: number) {
    const search = new URLSearchParams();
    if (q) search.set("q", q);
    if (category) search.set("category", category);
    if (tag) search.set("tag", tag);
    if (sort !== "newest") search.set("sort", sort);
    if (target > 1) search.set("page", String(target));
    const query = search.toString();
    return query ? `/?${query}` : "/";
  }

  const heading = q
    ? `Results for “${q}”`
    : category
      ? `${category} services`
      : "Find the right service for your business";

  return (
    <main>
      {!q && !category && (
        <section className="border-b border-[#e4e4e4] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 text-center sm:py-16">
            <h1 className="mx-auto max-w-3xl text-3xl font-bold leading-tight text-[#404145] sm:text-4xl">
              {heading}
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-[#74767e] sm:text-base">
              Browse thousands of services from independent freelancers. Buy and sell on the same marketplace.
            </p>
            <form action="/" method="get" className="mx-auto mt-6 flex max-w-2xl items-center gap-2 rounded-full border border-[#d5d6d8] bg-white p-1.5 shadow-sm">
              <span className="pl-3 text-[#74767e]"><SearchIcon className="h-5 w-5" /></span>
              <input
                name="q"
                aria-label="Search services"
                placeholder="What service are you looking for?"
                className="min-w-0 flex-1 bg-transparent px-1 text-sm outline-none"
              />
              <button type="submit" className="rounded-full bg-[#1dbf73] px-5 py-2 text-sm font-semibold text-white hover:bg-[#19a463]">
                Search
              </button>
            </form>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs text-[#74767e]">
              <span className="inline-flex items-center gap-1"><StarIcon className="h-3.5 w-3.5 text-[#ffb33f]" /> Verified reviews</span>
              <span>Secure orders</span>
              <span>Fast delivery</span>
            </div>
          </div>
        </section>
      )}

      <div className="mx-auto max-w-7xl px-4 py-8">
        {(q || category) && (
          <div className="mb-5">
            <h1 className="text-2xl font-bold text-[#404145]">{heading}</h1>
            <p className="mt-1 text-sm text-[#74767e]">{result.total} service{result.total === 1 ? "" : "s"} found</p>
          </div>
        )}

        <div className="mb-5">
          <CategoryChips active={category} q={q} />
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#74767e]">
            <span className="font-semibold text-[#404145]">{result.total}</span> services available
          </p>
          <form action="/" method="get" className="flex items-center gap-2">
            {q && <input type="hidden" name="q" value={q} />}
            {category && <input type="hidden" name="category" value={category} />}
            {tag && <input type="hidden" name="tag" value={tag} />}
            <label htmlFor="sort" className="text-sm text-[#74767e]">Sort by</label>
            <select
              id="sort"
              name="sort"
              defaultValue={sort}
              className="rounded-md border border-[#d5d6d8] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1dbf73]"
            >
              {sorts.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <button type="submit" className="rounded-md border border-[#d5d6d8] bg-white px-3 py-1.5 text-sm hover:border-[#1dbf73]">
              Apply
            </button>
          </form>
        </div>

        {result.gigs.length === 0 ? (
          <div className="rounded-lg border border-[#e4e4e4] bg-white p-12 text-center">
            <p className="text-lg font-semibold">No services found</p>
            <p className="mt-2 text-sm text-[#74767e]">Try another search term or browse all categories.</p>
            <Link href="/" className="mt-4 inline-block rounded-full bg-[#1dbf73] px-5 py-2 text-sm font-semibold text-white">
              Browse all gigs
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {result.gigs.map((gig) => (
              <GigCard key={gig.id} gig={gig} signedIn={Boolean(session)} />
            ))}
          </div>
        )}

        <Pagination page={result.page} pages={result.pages} hrefFor={hrefFor} />

        <div className="mt-12 rounded-lg bg-[#232f2a] px-6 py-8 text-center text-white">
          <h2 className="text-xl font-bold">Have a skill to share?</h2>
          <p className="mt-2 text-sm text-[#c7d5ce]">Create a gig and start selling your services today.</p>
          <Link href={session ? "/gigs/new" : "/register"} className="mt-4 inline-block rounded-full bg-[#1dbf73] px-6 py-2.5 text-sm font-semibold text-white">
            {session ? "Create a gig" : "Join as a seller"}
          </Link>
        </div>
      </div>
    </main>
  );
}

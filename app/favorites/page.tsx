import Link from "next/link";
import { redirect } from "next/navigation";
import { GigCard } from "@/components/GigCard";
import { Pagination } from "@/components/Pagination";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { positiveInt } from "@/lib/params";
import { getFavorites } from "@/lib/queries";

export const metadata = { title: "Saved gigs" };

export default async function FavoritesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const query = await searchParams;
  const page = positiveInt(query.page);
  await connectDB();
  const result = await getFavorites(session.userId, page, 12);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold">Saved gigs</h1>
      <p className="mt-1 text-sm text-[#74767e]">
        {result.total} service{result.total === 1 ? "" : "s"} saved for later
      </p>

      {result.gigs.length === 0 ? (
        <div className="mt-6 rounded-lg border border-[#e4e4e4] bg-white p-12 text-center">
          <p className="text-sm text-[#74767e]">You have not saved any gigs yet.</p>
          <Link href="/" className="mt-4 inline-block rounded-full bg-[#1dbf73] px-5 py-2 text-sm font-semibold text-white">
            Explore services
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {result.gigs.map((gig) => (
            <GigCard key={gig.id} gig={gig} signedIn />
          ))}
        </div>
      )}

      <Pagination page={result.page} pages={result.pages} hrefFor={(target) => `/favorites?page=${target}`} />
    </main>
  );
}

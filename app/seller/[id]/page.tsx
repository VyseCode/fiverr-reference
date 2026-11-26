import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { GigCard } from "@/components/GigCard";
import { Stars } from "@/components/Stars";
import { ClockIcon } from "@/components/Icons";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getSellerProfile } from "@/lib/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connectDB();
  const seller = await getSellerProfile(id, "");
  return { title: seller?.name ?? "Seller" };
}

export default async function SellerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  await connectDB();

  const seller = await getSellerProfile(id, session?.userId ?? "");
  if (!seller) notFound();

  const stats = [
    { label: "Gigs", value: seller.gigs.length },
    { label: "Completed orders", value: seller.completedOrders },
    { label: "Reviews", value: seller.reviewsCount },
    { label: "Rating", value: seller.ratingAvg > 0 ? seller.ratingAvg.toFixed(1) : "New" },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <section className="overflow-hidden rounded-lg border border-[#e4e4e4] bg-white">
        <div className="h-28 bg-gradient-to-r from-[#1dbf73] to-[#61d9a3]" />
        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <Avatar name={seller.name} src={seller.avatarUrl} size="xl" className="ring-4 ring-white" />
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold">{seller.name}</h1>
                  <span className="rounded-full bg-[#e3f7ec] px-2.5 py-1 text-xs font-semibold text-[#1b7a45]">
                    {seller.level}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#74767e]">{seller.headline || "Freelancer"}</p>
                <p className="mt-1 text-xs text-[#74767e]">
                  {seller.country || "Worldwide"} · Joined {new Date(seller.joinedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="pb-1">
              <Stars rating={seller.ratingAvg} count={seller.reviewsCount} size="md" />
            </div>
          </div>

          {seller.bio && (
            <p className="mt-6 max-w-3xl text-sm leading-7 text-[#5f6065]">{seller.bio}</p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex flex-wrap gap-6">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-lg font-bold text-[#404145]">{stat.value}</p>
                  <p className="text-xs text-[#74767e]">{stat.label}</p>
                </div>
              ))}
            </div>
            <p className="ml-auto inline-flex items-center gap-1.5 text-xs text-[#74767e]">
              <ClockIcon className="h-4 w-4 text-[#1dbf73]" />
              Responds within {seller.responseTime}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Services by {seller.name}</h2>
          {session?.userId === seller.id && (
            <Link href="/gigs/new" className="rounded-full bg-[#1dbf73] px-4 py-2 text-sm font-semibold text-white hover:bg-[#19a463]">
              Create a gig
            </Link>
          )}
        </div>
        {seller.gigs.length === 0 ? (
          <div className="rounded-lg border border-[#e4e4e4] bg-white p-10 text-center text-sm text-[#74767e]">
            No services listed yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {seller.gigs.map((gig) => (
              <GigCard key={gig.id} gig={gig} signedIn={Boolean(session)} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

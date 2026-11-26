import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { FavoriteButton } from "@/components/FavoriteButton";
import { OrderPanel } from "@/components/OrderPanel";
import { Pagination } from "@/components/Pagination";
import { Stars } from "@/components/Stars";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { positiveInt } from "@/lib/params";
import { getGigDetail, getReviews } from "@/lib/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connectDB();
  const detail = await getGigDetail(id, "");
  return { title: detail?.gig.title ?? "Service" };
}

export default async function GigPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const page = positiveInt(query.reviewsPage);
  const session = await getSession();

  await connectDB();
  const detail = await getGigDetail(id, session?.userId ?? "");
  if (!detail) notFound();

  const { gig, packages, reviews, reviewsTotal, ordered } = detail;
  const reviewsPage = await getReviews(id, page, 5);
  const isOwner = session?.userId === gig.seller.id;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <nav className="mb-4 flex flex-wrap items-center gap-1 text-xs text-[#74767e]">
        <Link href="/" className="hover:text-[#1dbf73]">Home</Link>
        <span>/</span>
        <Link href={`/?category=${encodeURIComponent(gig.category)}`} className="hover:text-[#1dbf73]">
          {gig.category}
        </Link>
        <span>/</span>
        <span className="truncate text-[#404145]">{gig.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold leading-snug text-[#404145] sm:text-3xl">
                {gig.title}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Link href={`/seller/${gig.seller.id}`} className="flex items-center gap-2">
                  <Avatar name={gig.seller.name} src={gig.seller.avatarUrl} size="md" />
                  <div>
                    <p className="text-sm font-semibold hover:text-[#1dbf73]">{gig.seller.name}</p>
                    <p className="text-xs text-[#74767e]">{gig.seller.headline || gig.seller.level}</p>
                  </div>
                </Link>
                <FavoriteButton
                  gigId={gig.id}
                  initialSaved={gig.isFavorite}
                  signedIn={Boolean(session)}
                />
              </div>
            </div>
            <div className="text-right">
              <Stars rating={gig.ratingAvg} count={gig.reviewsCount} size="md" />
              <p className="mt-1 text-xs text-[#74767e]">{gig.ordersCount} orders completed</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#e4e4e4] bg-white">
            {gig.images.length > 0 ? (
              <div className="grid gap-1 sm:grid-cols-2">
                {gig.images.slice(0, 4).map((image, index) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={image}
                    src={image}
                    alt={`${gig.title} image ${index + 1}`}
                    className={`w-full object-cover ${index === 0 && gig.images.length === 1 ? "aspect-[16/9]" : "aspect-[4/3]"}`}
                  />
                ))}
              </div>
            ) : (
              <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-[#e8f7ef] via-[#f8fbfa] to-[#e3f1fb] p-6 text-center">
                <div>
                  <p className="max-w-lg text-xl font-semibold text-[#3f5a4d]">{gig.title}</p>
                  <p className="mt-2 text-sm text-[#6b7d74]">{gig.category}</p>
                </div>
              </div>
            )}
          </div>

          <section className="mt-8 rounded-lg border border-[#e4e4e4] bg-white p-5 sm:p-6">
            <h2 className="text-lg font-bold">About this service</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#5f6065]">
              {gig.description}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {gig.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/?tag=${encodeURIComponent(tag)}`}
                  className="rounded-full bg-[#f1f7f4] px-3 py-1 text-xs text-[#2f6b4f] hover:bg-[#dff0e7]"
                >
                  {tag}
                </Link>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#efefef] pt-5 text-sm sm:grid-cols-4">
              <div><p className="text-xs text-[#74767e]">Category</p><p className="font-semibold">{gig.category}</p></div>
              <div><p className="text-xs text-[#74767e]">Delivery</p><p className="font-semibold">{gig.deliveryDays} days</p></div>
              <div><p className="text-xs text-[#74767e]">Revisions</p><p className="font-semibold">{gig.revisions < 0 ? "Unlimited" : gig.revisions}</p></div>
              <div><p className="text-xs text-[#74767e]">Response time</p><p className="font-semibold">{gig.seller.responseTime}</p></div>
            </div>
          </section>

          <section className="mt-8 rounded-lg border border-[#e4e4e4] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">Reviews</h2>
              <Stars rating={gig.ratingAvg} count={reviewsTotal} />
            </div>

            {reviews.length === 0 ? (
              <p className="mt-4 text-sm text-[#74767e]">No reviews yet. Be the first to order this service.</p>
            ) : (
              <div className="mt-4 divide-y divide-[#efefef]">
                {reviews.map((review) => (
                  <article key={review.id} className="py-4 first:pt-0">
                    <div className="flex items-center gap-3">
                      <Avatar name={review.buyer.name} src={review.buyer.avatarUrl} size="sm" />
                      <div>
                        <p className="text-sm font-semibold">{review.buyer.name}</p>
                        <StarDisplay rating={review.rating} />
                      </div>
                      <span className="ml-auto text-xs text-[#74767e]">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[#5f6065]">{review.comment}</p>
                  </article>
                ))}
              </div>
            )}

            <Pagination
              page={reviewsPage.page}
              pages={reviewsPage.pages}
              hrefFor={(target) => `/gig/${gig.id}?reviewsPage=${target}`}
            />
          </section>

          <section className="mt-8 rounded-lg border border-[#e4e4e4] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-4">
              <Avatar name={gig.seller.name} src={gig.seller.avatarUrl} size="lg" />
              <div>
                <Link href={`/seller/${gig.seller.id}`} className="text-lg font-bold hover:text-[#1dbf73]">
                  {gig.seller.name}
                </Link>
                <p className="text-sm text-[#74767e]">{gig.seller.headline || "Freelancer"}</p>
                <p className="mt-1 text-xs text-[#74767e]">
                  {gig.seller.country || "Worldwide"} · Usually responds in {gig.seller.responseTime}
                </p>
              </div>
            </div>
            <Link href={`/seller/${gig.seller.id}`} className="mt-4 inline-block text-sm font-semibold text-[#1dbf73] hover:underline">
              View seller profile →
            </Link>
          </section>
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <OrderPanel
            gigId={gig.id}
            gigTitle={gig.title}
            packages={packages}
            signedIn={Boolean(session)}
            isOwner={isOwner}
            alreadyOrdered={ordered}
          />
          {isOwner && (
            <Link
              href={`/gigs/${gig.id}/edit`}
              className="mt-3 block rounded-full border border-[#d5d6d8] bg-white py-2.5 text-center text-sm font-semibold hover:border-[#1dbf73]"
            >
              Edit your gig
            </Link>
          )}
        </aside>
      </div>
    </main>
  );
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className={index < rating ? "text-[#ffb33f]" : "text-[#d5d6d8]"}>
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
            <path d="m12 2 2.9 6.3 6.8.8-5 4.7 1.3 6.8L12 17.4l-6 3.2 1.3-6.8-5-4.7 6.8-.8L12 2Z" />
          </svg>
        </span>
      ))}
    </span>
  );
}

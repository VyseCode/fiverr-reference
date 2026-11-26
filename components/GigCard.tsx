import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Stars } from "@/components/Stars";
import type { GigDTO } from "@/lib/types";

export function GigCard({
  gig,
  signedIn = false,
}: {
  gig: GigDTO;
  signedIn?: boolean;
}) {
  return (
    <article className="group overflow-hidden rounded-lg border border-[#e4e4e4] bg-white transition hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#f0f0f0]">
        {gig.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={gig.images[0]}
            alt={gig.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#e8f7ef] via-[#f6fbf8] to-[#e3f1fb] px-4 text-center">
            <span className="line-clamp-3 text-sm font-semibold text-[#5a6b63]">
              {gig.title}
            </span>
          </div>
        )}
        <FavoriteButton
          gigId={gig.id}
          initialSaved={gig.isFavorite}
          signedIn={signedIn}
          className="absolute right-2 top-2"
        />
      </div>

      <div className="p-4">
        <Link href={`/seller/${gig.seller.id}`} className="flex items-center gap-2">
          <Avatar name={gig.seller.name} src={gig.seller.avatarUrl} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#404145]">
              {gig.seller.name}
            </p>
            <p className="truncate text-xs text-[#74767e]">{gig.seller.level}</p>
          </div>
          <span className="ml-auto shrink-0">
            <Stars rating={gig.ratingAvg} count={gig.reviewsCount} />
          </span>
        </Link>

        <Link href={`/gig/${gig.id}`} className="mt-3 block">
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm leading-5 text-[#404145] hover:text-[#1dbf73]">
            {gig.title}
          </h3>
        </Link>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {gig.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#f1f7f4] px-2 py-0.5 text-[11px] text-[#2f6b4f]"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-end justify-between border-t border-[#efefef] pt-3">
          <span className="text-xs text-[#74767e]">{gig.deliveryDays}-day delivery</span>
          <span className="text-sm">
            <span className="text-[#74767e]">From </span>
            <span className="text-lg font-bold text-[#404145]">${gig.price}</span>
          </span>
        </div>
      </div>
    </article>
  );
}

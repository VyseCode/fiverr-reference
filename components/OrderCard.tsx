import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { OrderActions } from "@/components/OrderActions";
import { StatusBadge } from "@/components/StatusBadge";
import type { OrderDTO } from "@/lib/types";

export function OrderCard({
  order,
  perspective,
}: {
  order: OrderDTO;
  perspective: "buyer" | "seller";
}) {
  const counterparty = perspective === "buyer" ? order.seller : order.buyer;
  const profileHref =
    perspective === "buyer" ? `/seller/${order.seller.id}` : `/seller/${order.buyer.id}`;

  return (
    <article className="rounded-lg border border-[#e4e4e4] bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Link href={`/gig/${order.gigId}`} className="shrink-0">
          {order.gigImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={order.gigImage}
              alt={order.gigTitle}
              className="h-24 w-28 rounded-md object-cover"
            />
          ) : (
            <div className="flex h-24 w-28 items-center justify-center rounded-md bg-[#eaf6ef] p-2 text-center text-xs font-semibold text-[#5a6b63]">
              {order.gigTitle}
            </div>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                href={`/gig/${order.gigId}`}
                className="line-clamp-2 font-semibold text-[#404145] hover:text-[#1dbf73]"
              >
                {order.gigTitle}
              </Link>
              <Link href={profileHref} className="mt-1 flex items-center gap-2">
                <Avatar name={counterparty.name} src={counterparty.avatarUrl} size="sm" />
                <span className="text-xs text-[#74767e]">
                  {perspective === "buyer" ? "Seller" : "Buyer"}: {counterparty.name}
                </span>
              </Link>
            </div>
            <StatusBadge status={order.status} />
          </div>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#74767e]">
            <span className="font-semibold capitalize text-[#404145]">{order.tier} package</span>
            <span>${order.price}</span>
            <span>Ordered {new Date(order.createdAt).toLocaleDateString()}</span>
            <span>Due {new Date(order.dueDate).toLocaleDateString()}</span>
          </div>

          {order.requirements && (
            <p className="mt-2 line-clamp-2 text-xs text-[#5f6065]">
              <span className="font-semibold">Brief: </span>
              {order.requirements}
            </p>
          )}
        </div>
      </div>

      <OrderActions order={order} perspective={perspective} />
    </article>
  );
}

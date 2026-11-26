import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderCard } from "@/components/OrderCard";
import { Pagination } from "@/components/Pagination";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { positiveInt } from "@/lib/params";
import { getBuyerDashboard, getOrders } from "@/lib/queries";

export const metadata = { title: "Your orders" };

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const query = await searchParams;
  const page = positiveInt(query.page);
  await connectDB();

  const [dashboard, orders] = await Promise.all([
    getBuyerDashboard(session.userId),
    getOrders({ userId: session.userId, view: "buying", page, limit: 10 }),
  ]);

  const stats = [
    { label: "Total orders", value: dashboard.totalOrders },
    { label: "Purchases", value: dashboard.purchases },
    { label: "Spent", value: `$${dashboard.spent.toLocaleString()}` },
    { label: "Saved gigs", value: dashboard.favorites },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Your orders</h1>
          <p className="mt-1 text-sm text-[#74767e]">Track purchases, manage briefs, and review completed work.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/favorites" className="rounded-full border border-[#d5d6d8] bg-white px-4 py-2 text-sm font-semibold hover:border-[#1dbf73]">
            Saved gigs
          </Link>
          <Link href="/selling" className="rounded-full border border-[#d5d6d8] bg-white px-4 py-2 text-sm font-semibold hover:border-[#1dbf73]">
            Selling dashboard
          </Link>
        </div>
      </div>

      {query.placed && (
        <p className="mt-4 rounded-md bg-[#e3f7ec] px-4 py-3 text-sm text-[#1b7a45]">
          Your order was placed. The seller will review it shortly.
        </p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-[#e4e4e4] bg-white p-4">
            <p className="text-xl font-bold">{stat.value}</p>
            <p className="text-xs text-[#74767e]">{stat.label}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-8 mb-3 text-lg font-bold">Purchase history</h2>
      {orders.orders.length === 0 ? (
        <div className="rounded-lg border border-[#e4e4e4] bg-white p-10 text-center">
          <p className="text-sm text-[#74767e]">You have not placed any orders yet.</p>
          <Link href="/" className="mt-4 inline-block rounded-full bg-[#1dbf73] px-5 py-2 text-sm font-semibold text-white">
            Explore services
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.orders.map((order) => (
            <OrderCard key={order.id} order={order} perspective="buyer" />
          ))}
        </div>
      )}

      <Pagination page={orders.page} pages={orders.pages} hrefFor={(target) => `/orders?page=${target}`} />
    </main>
  );
}

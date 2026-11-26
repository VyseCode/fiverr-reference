import Link from "next/link";
import { redirect } from "next/navigation";
import { GigCard } from "@/components/GigCard";
import { OrderCard } from "@/components/OrderCard";
import { Pagination } from "@/components/Pagination";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { positiveInt } from "@/lib/params";
import { getOrders, getSellerDashboard } from "@/lib/queries";

export const metadata = { title: "Selling dashboard" };

export default async function SellingPage({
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
    getSellerDashboard(session.userId),
    getOrders({ userId: session.userId, view: "selling", page, limit: 10 }),
  ]);

  const stats = [
    { label: "Active gigs", value: dashboard.gigCount },
    { label: "Orders to accept", value: dashboard.incomingOrders },
    { label: "Completed", value: dashboard.completedOrders },
    { label: "Earnings", value: `$${dashboard.earnings.toLocaleString()}` },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Selling dashboard</h1>
          <p className="mt-1 text-sm text-[#74767e]">Manage your services, incoming orders, and earnings.</p>
        </div>
        <Link href="/gigs/new" className="rounded-full bg-[#1dbf73] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#19a463]">
          Create a gig
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-[#e4e4e4] bg-white p-4">
            <p className="text-xl font-bold">{stat.value}</p>
            <p className="text-xs text-[#74767e]">{stat.label}</p>
          </div>
        ))}
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold">Your gigs</h2>
        {dashboard.gigs.length === 0 ? (
          <div className="rounded-lg border border-[#e4e4e4] bg-white p-10 text-center text-sm text-[#74767e]">
            You have no gigs yet. Create your first service to start selling.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dashboard.gigs.map((gig) => (
              <div key={gig.id}>
                <GigCard gig={gig} signedIn />
                <div className="mt-2 flex gap-2">
                  <Link href={`/gigs/${gig.id}/edit`} className="flex-1 rounded-full border border-[#d5d6d8] bg-white py-1.5 text-center text-xs font-semibold hover:border-[#1dbf73]">
                    Edit gig
                  </Link>
                  <Link href={`/gig/${gig.id}`} className="flex-1 rounded-full border border-[#d5d6d8] bg-white py-1.5 text-center text-xs font-semibold hover:border-[#1dbf73]">
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold">Incoming orders</h2>
        {orders.orders.length === 0 ? (
          <div className="rounded-lg border border-[#e4e4e4] bg-white p-10 text-center text-sm text-[#74767e]">
            No incoming orders yet.
          </div>
        ) : (
          <div className="space-y-3">
            {orders.orders.map((order) => (
              <OrderCard key={order.id} order={order} perspective="seller" />
            ))}
          </div>
        )}
      </section>

      <Pagination page={orders.page} pages={orders.pages} hrefFor={(target) => `/selling?page=${target}`} />
    </main>
  );
}

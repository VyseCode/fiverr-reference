import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { GigForm } from "@/components/GigForm";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getGigDetail } from "@/lib/queries";

export const metadata = { title: "Edit gig" };

export default async function EditGigPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;
  await connectDB();
  const detail = await getGigDetail(id, session.userId);
  if (!detail) notFound();
  if (detail.gig.seller.id !== session.userId) redirect(`/gig/${id}`);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <nav className="mb-4 text-xs text-[#74767e]">
        <Link href="/selling" className="hover:text-[#1dbf73]">Selling dashboard</Link> / Edit gig
      </nav>
      <h1 className="mb-1 text-2xl font-bold">Edit your gig</h1>
      <p className="mb-6 text-sm text-[#74767e]">Update your title, description, pricing, and delivery details.</p>
      <GigForm mode="edit" gigId={id} initial={detail.gig} />
    </main>
  );
}

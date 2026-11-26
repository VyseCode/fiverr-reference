import Link from "next/link";
import { redirect } from "next/navigation";
import { GigForm } from "@/components/GigForm";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Create a gig" };

export default async function NewGigPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <nav className="mb-4 text-xs text-[#74767e]">
        <Link href="/selling" className="hover:text-[#1dbf73]">Selling dashboard</Link> / New gig
      </nav>
      <h1 className="mb-1 text-2xl font-bold">Create a new gig</h1>
      <p className="mb-6 text-sm text-[#74767e]">
        Describe your service clearly. Basic, standard, and premium packages are generated from your base price.
      </p>
      <GigForm mode="create" />
    </main>
  );
}

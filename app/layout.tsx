import type { Metadata } from "next";
import { Types } from "mongoose";
import { Navbar } from "@/components/Navbar";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "fiverr — Find the right freelance service",
    template: "%s | fiverr",
  },
  description:
    "A reference marketplace for freelance services: discover gigs, place orders, collaborate, and review sellers.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await getSession();
  let user: { id: string; name: string; avatarUrl: string } | null = null;

  if (session && Types.ObjectId.isValid(session.userId)) {
    await connectDB();
    const doc = await User.findById(session.userId).select("name avatarUrl").lean();
    if (doc) {
      user = {
        id: doc._id.toString(),
        name: doc.name,
        avatarUrl: doc.avatarUrl ?? "",
      };
    }
  }

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f7f7f7] text-[#404145] antialiased">
        <Navbar user={user} />
        {children}
      </body>
    </html>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { GridIcon, LogoutIcon, PlusIcon, SearchIcon } from "@/components/Icons";

type NavbarProps = {
  user: { id: string; name: string; avatarUrl: string } | null;
};

const links = [
  { href: "/", label: "Explore" },
  { href: "/orders", label: "Orders" },
  { href: "/selling", label: "Selling" },
  { href: "/favorites", label: "Saved" },
];

export function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#e4e4e4] bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:gap-8">
        <Link href="/" className="flex shrink-0 items-center text-2xl font-bold tracking-tight text-[#404145]">
          fiverr<span className="text-[#1dbf73]">.</span>
        </Link>

        <form action="/" method="get" className="relative hidden min-w-0 flex-1 sm:block">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#74767e]">
            <SearchIcon className="h-4 w-4" />
          </span>
          <input
            name="q"
            aria-label="Search services"
            placeholder="Search for any service"
            className="w-full rounded-full border border-[#d5d6d8] bg-[#f7f7f7] py-2 pl-9 pr-4 text-sm outline-none placeholder:text-[#74767e] focus:border-[#1dbf73] focus:bg-white"
          />
        </form>

        <nav className="ml-auto flex items-center gap-1 sm:gap-4">
          {links.map(({ href, label }) => {
            if (!user && href !== "/") return null;
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`border-b-2 px-1 py-1 text-sm transition-colors ${
                  active
                    ? "border-[#1dbf73] font-semibold text-[#404145]"
                    : "border-transparent text-[#74767e] hover:text-[#404145]"
                }`}
              >
                {label}
              </Link>
            );
          })}

          {user ? (
            <div className="relative ml-1">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label="Account menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-full border border-[#d5d6d8] p-0.5 pr-2 text-sm hover:border-[#1dbf73]"
              >
                <Avatar name={user.name} src={user.avatarUrl} size="sm" />
                <span className="hidden md:inline">{user.name.split(" ")[0]}</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-lg border border-[#e4e4e4] bg-white py-1 shadow-lg">
                  <div className="border-b border-[#efefef] px-4 py-3">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <Link
                      href={`/seller/${user.id}`}
                      onClick={() => setMenuOpen(false)}
                      className="text-xs text-[#74767e] hover:text-[#1dbf73]"
                    >
                      View your profile
                    </Link>
                  </div>
                  <Link
                    href="/gigs/new"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-[#f7f7f7]"
                  >
                    <PlusIcon className="h-4 w-4" /> Create a gig
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-[#74767e] hover:bg-[#f7f7f7]"
                  >
                    <LogoutIcon className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="ml-2 flex items-center gap-3 text-sm">
              <Link href="/login" className="font-semibold hover:text-[#1dbf73]">
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-[#1dbf73] px-4 py-2 font-semibold text-white hover:bg-[#19a463]"
              >
                Join
              </Link>
            </div>
          )}

          <Link
            href="/"
            aria-label="Explore services"
            className="text-[#74767e] sm:hidden"
          >
            <GridIcon className="h-5 w-5" />
          </Link>
        </nav>
      </div>

      <form action="/" method="get" className="border-t border-[#efefef] px-4 py-2 sm:hidden">
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#74767e]">
            <SearchIcon className="h-4 w-4" />
          </span>
          <input
            name="q"
            aria-label="Search services"
            placeholder="Search for any service"
            className="w-full rounded-full border border-[#d5d6d8] bg-[#f7f7f7] py-2 pl-9 pr-4 text-sm outline-none focus:border-[#1dbf73] focus:bg-white"
          />
        </div>
      </form>
    </header>
  );
}

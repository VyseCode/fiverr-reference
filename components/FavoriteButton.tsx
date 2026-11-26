"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { HeartIcon } from "@/components/Icons";

export function FavoriteButton({
  gigId,
  initialSaved,
  signedIn,
  className = "",
}: {
  gigId: string;
  initialSaved: boolean;
  signedIn: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);

  async function toggle(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (!signedIn) {
      router.push("/login");
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const response = await fetch(
        saved ? `/api/favorites/${gigId}` : "/api/favorites",
        {
          method: saved ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: saved ? undefined : JSON.stringify({ gigId }),
        },
      );
      if (response.ok) setSaved(!saved);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-label={saved ? "Remove from saved" : "Save gig"}
      aria-pressed={saved}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e4e4e4] bg-white/95 shadow-sm transition hover:scale-105 disabled:opacity-60 ${className}`}
    >
      <HeartIcon
        filled={saved}
        className={`h-4 w-4 ${saved ? "text-[#ec4b5b]" : "text-[#74767e]"}`}
      />
    </button>
  );
}

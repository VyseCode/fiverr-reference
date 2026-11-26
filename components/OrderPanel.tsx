"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckIcon, ClockIcon } from "@/components/Icons";
import type { PackageDTO } from "@/lib/types";

export function OrderPanel({
  gigId,
  gigTitle,
  packages,
  signedIn,
  isOwner,
  alreadyOrdered,
}: {
  gigId: string;
  gigTitle: string;
  packages: PackageDTO[];
  signedIn: boolean;
  isOwner: boolean;
  alreadyOrdered: boolean;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<PackageDTO["tier"]>("basic");
  const [requirements, setRequirements] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const current = packages.find((item) => item.tier === selected) ?? packages[0];

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!signedIn) {
      router.push("/login");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gigId, tier: selected, requirements }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not place the order");
        return;
      }
      router.push("/orders?placed=1");
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-[#e4e4e4] bg-white">
        <div className="border-b border-[#efefef] px-4 py-3">
          <h2 className="font-semibold text-[#404145]">Select a package</h2>
          <p className="truncate text-xs text-[#74767e]">{gigTitle}</p>
        </div>

        <div className="divide-y divide-[#efefef]">
          {packages.map((item) => (
            <button
              key={item.tier}
              type="button"
              onClick={() => setSelected(item.tier)}
              className={`flex w-full items-start gap-3 px-4 py-3 text-left transition ${
                selected === item.tier ? "bg-[#f0faf4]" : "hover:bg-[#fafafa]"
              }`}
            >
              <span
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  selected === item.tier ? "border-[#1dbf73] bg-[#1dbf73] text-white" : "border-[#c5c6c9]"
                }`}
              >
                {selected === item.tier && <CheckIcon className="h-3 w-3" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold capitalize">{item.tier}</span>
                  <span className="text-base font-bold">${item.price}</span>
                </span>
                <span className="mt-1 block text-xs text-[#74767e]">
                  {item.deliveryDays}-day delivery ·{" "}
                  {item.revisions < 0 ? "Unlimited" : item.revisions} revisions
                </span>
                <span className="mt-2 block text-xs leading-5 text-[#5f6065]">
                  {item.features.map((feature) => (
                    <span key={feature} className="block">
                      ✓ {feature}
                    </span>
                  ))}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[#e4e4e4] bg-white p-4">
        <label htmlFor="requirements" className="mb-1 block text-sm font-medium">
          Brief for the seller
        </label>
        <textarea
          id="requirements"
          value={requirements}
          onChange={(event) => setRequirements(event.target.value)}
          rows={3}
          maxLength={3000}
          placeholder="Describe what you need, your preferences, and any files or references..."
          className="w-full rounded-md border border-[#d5d6d8] p-2.5 text-sm outline-none focus:border-[#1dbf73] focus:ring-2 focus:ring-[#1dbf73]/20"
        />
        <p className="mt-2 flex items-center gap-1 text-xs text-[#74767e]">
          <ClockIcon className="h-3.5 w-3.5" /> Due about {current.deliveryDays} days after acceptance
        </p>
      </div>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      {isOwner ? (
        <p className="rounded-md bg-[#f7f7f7] px-3 py-2 text-center text-sm text-[#74767e]">
          This is your gig. You cannot order your own service.
        </p>
      ) : alreadyOrdered ? (
        <p className="rounded-md bg-[#f0faf4] px-3 py-2 text-center text-sm text-[#2f6b4f]">
          You already ordered this gig.{" "}
          <a href="/orders" className="font-semibold underline">View your order</a>
        </p>
      ) : (
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#1dbf73] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#19a463] disabled:opacity-60"
        >
          {loading ? "Placing order..." : signedIn ? `Continue with ${current.tier} · $${current.price}` : "Sign in to order"}
        </button>
      )}
    </form>
  );
}

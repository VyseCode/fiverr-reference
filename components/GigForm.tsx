"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CATEGORIES } from "@/lib/constants";
import type { GigDTO } from "@/lib/types";

const inputClass =
  "w-full rounded-md border border-[#d5d6d8] px-3 py-2.5 text-sm outline-none focus:border-[#1dbf73] focus:ring-2 focus:ring-[#1dbf73]/20";

export function GigForm({
  mode,
  gigId,
  initial,
}: {
  mode: "create" | "edit";
  gigId?: string;
  initial?: GigDTO;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const payload = {
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      category: String(form.get("category") ?? ""),
      tags: String(form.get("tags") ?? "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      price: Number(form.get("price")),
      deliveryDays: Number(form.get("deliveryDays")),
      revisions: Number(form.get("revisions")),
      images: String(form.get("images") ?? "")
        .split(",")
        .map((url) => url.trim())
        .filter(Boolean),
    };

    try {
      const response = await fetch(mode === "create" ? "/api/gigs" : `/api/gigs/${gigId}`, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string; gig?: GigDTO };
      if (!response.ok) {
        setError(data.error ?? "Could not save the gig");
        return;
      }
      const target = data.gig?.id ?? gigId;
      router.push(target ? `/gig/${target}` : "/selling");
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-lg border border-[#e4e4e4] bg-white p-5 sm:p-7">
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium">Gig title</label>
        <input
          id="title"
          name="title"
          required
          minLength={5}
          maxLength={120}
          defaultValue={initial?.title}
          placeholder="I will design a modern landing page for your business"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">Description</label>
        <textarea
          id="description"
          name="description"
          required
          minLength={20}
          maxLength={5000}
          rows={6}
          defaultValue={initial?.description}
          placeholder="Describe what you will deliver, your process, and what the buyer gets..."
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-medium">Category</label>
          <select id="category" name="category" defaultValue={initial?.category ?? CATEGORIES[0]} className={inputClass}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tags" className="mb-1 block text-sm font-medium">Tags</label>
          <input
            id="tags"
            name="tags"
            defaultValue={initial?.tags.join(", ")}
            placeholder="react, ui design, figma"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-[#74767e]">Separate tags with commas</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="price" className="mb-1 block text-sm font-medium">Base price ($)</label>
          <input id="price" name="price" type="number" min={1} max={100000} required defaultValue={initial?.price ?? 50} className={inputClass} />
        </div>
        <div>
          <label htmlFor="deliveryDays" className="mb-1 block text-sm font-medium">Delivery days</label>
          <input id="deliveryDays" name="deliveryDays" type="number" min={1} max={90} required defaultValue={initial?.deliveryDays ?? 5} className={inputClass} />
        </div>
        <div>
          <label htmlFor="revisions" className="mb-1 block text-sm font-medium">Revisions</label>
          <input id="revisions" name="revisions" type="number" min={-1} max={100} required defaultValue={initial?.revisions ?? 2} className={inputClass} />
          <p className="mt-1 text-xs text-[#74767e]">-1 means unlimited</p>
        </div>
      </div>

      <div>
        <label htmlFor="images" className="mb-1 block text-sm font-medium">Image URLs</label>
        <input
          id="images"
          name="images"
          defaultValue={initial?.images.join(", ")}
          placeholder="https://example.com/photo.jpg, https://example.com/photo2.jpg"
          className={inputClass}
        />
        <p className="mt-1 text-xs text-[#74767e]">Up to 6 URLs, separated by commas</p>
      </div>

      {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-[#1dbf73] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#19a463] disabled:opacity-60"
        >
          {loading ? "Saving..." : mode === "create" ? "Create gig" : "Save changes"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-[#d5d6d8] px-5 py-2.5 text-sm font-semibold hover:border-[#404145]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

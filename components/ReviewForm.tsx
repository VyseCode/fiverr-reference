"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { StarIcon } from "@/components/Icons";

export function ReviewForm({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, rating, comment }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not submit your review");
        return;
      }
      setComment("");
      router.refresh();
    } catch {
      setError("Could not reach the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-md border border-[#e4e4e4] bg-[#fafafa] p-3">
      <p className="mb-2 text-xs font-semibold text-[#404145]">Rate your experience</p>
      <div className="flex gap-1" role="group" aria-label="Star rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            aria-label={`${value} star${value > 1 ? "s" : ""}`}
            aria-pressed={rating === value}
            className="p-0.5"
          >
            <StarIcon
              className={`h-5 w-5 ${value <= rating ? "text-[#ffb33f]" : "text-[#d5d6d8]"}`}
            />
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        rows={2}
        minLength={3}
        maxLength={2000}
        required
        placeholder="Tell others how it went..."
        className="mt-2 w-full rounded-md border border-[#d5d6d8] bg-white p-2 text-sm outline-none focus:border-[#1dbf73]"
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="mt-2 rounded-full bg-[#404145] px-4 py-1.5 text-xs font-semibold text-white hover:bg-black disabled:opacity-60"
      >
        {loading ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
}

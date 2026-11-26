"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ReviewForm } from "@/components/ReviewForm";
import type { OrderDTO } from "@/lib/types";

export function OrderActions({
  order,
  perspective,
}: {
  order: OrderDTO;
  perspective: "buyer" | "seller";
}) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function act(action: "accept" | "complete" | "cancel") {
    setBusy(action);
    setError("");
    try {
      const response = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Action failed");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy("");
    }
  }

  const button =
    "rounded-full border border-[#d5d6d8] px-4 py-1.5 text-xs font-semibold transition hover:border-[#1dbf73] hover:text-[#1dbf73] disabled:opacity-50";

  return (
    <div className="mt-3 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {perspective === "seller" && order.status === "pending" && (
          <button type="button" disabled={Boolean(busy)} onClick={() => act("accept")} className={`${button} border-[#1dbf73] bg-[#1dbf73] text-white hover:text-white`}>
            {busy === "accept" ? "Working..." : "Accept order"}
          </button>
        )}
        {perspective === "seller" && order.status === "in_progress" && (
          <button type="button" disabled={Boolean(busy)} onClick={() => act("complete")} className={`${button} border-[#1dbf73] bg-[#1dbf73] text-white hover:text-white`}>
            {busy === "complete" ? "Working..." : "Mark complete"}
          </button>
        )}
        {(order.status === "pending" || order.status === "in_progress") && (
          <button type="button" disabled={Boolean(busy)} onClick={() => act("cancel")} className={button}>
            {busy === "cancel" ? "Working..." : "Cancel order"}
          </button>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {perspective === "buyer" && order.status === "completed" && !order.hasReview && (
        <ReviewForm orderId={order.id} />
      )}
      {perspective === "buyer" && order.status === "completed" && order.hasReview && (
        <p className="text-xs text-[#2f6b4f]">You have reviewed this order.</p>
      )}
    </div>
  );
}

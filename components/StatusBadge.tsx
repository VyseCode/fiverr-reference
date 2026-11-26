import type { OrderStatus } from "@/lib/constants";

const styles: Record<OrderStatus, string> = {
  pending: "bg-[#fff4d8] text-[#8a6100]",
  in_progress: "bg-[#e6f1fb] text-[#1b5f9e]",
  completed: "bg-[#e3f7ec] text-[#1b7a45]",
  cancelled: "bg-[#f1f1f1] text-[#74767e]",
};

const labels: Record<OrderStatus, string> = {
  pending: "Awaiting acceptance",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

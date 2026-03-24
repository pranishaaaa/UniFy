import { cn } from "@/lib/utils";

type StatusValue =
  | "pending"
  | "accepted"
  | "rejected"
  | "active"
  | "inactive"
  | string;

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  accepted: "bg-emerald-100 text-emerald-700 border-emerald-200",
  rejected: "bg-rose-100 text-rose-700 border-rose-200",
  active: "bg-emerald-100 text-emerald-700 border-emerald-200",
  inactive: "bg-slate-200 text-slate-700 border-slate-300",
};

export function StatusBadge({ status }: { status: StatusValue }) {
  const normalized = String(status).toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
        statusStyles[normalized] || "bg-slate-100 text-slate-700 border-slate-200",
      )}
    >
      {status}
    </span>
  );
}

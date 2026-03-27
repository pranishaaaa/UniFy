import { cn } from "@/lib/utils";

type StatusValue =
  | "pending"
  | "accepted"
  | "rejected"
  | "active"
  | "inactive"
  | string;

const statusStyles: Record<string, string> = {
  pending:
    "bg-warning/10 text-warning border-warning/25 shadow-[0_0_8px_-2px] shadow-warning/15",
  accepted:
    "bg-success/10 text-success border-success/25 shadow-[0_0_8px_-2px] shadow-success/15",
  rejected:
    "bg-error/10 text-error border-error/25 shadow-[0_0_8px_-2px] shadow-error/15",
  active:
    "bg-success/10 text-success border-success/25 shadow-[0_0_8px_-2px] shadow-success/15",
  inactive:
    "bg-secondary-200/60 text-secondary-600 border-secondary-300/50 dark:bg-secondary-700/40 dark:text-secondary-300 dark:border-secondary-600/40",
};

export function StatusBadge({ status }: { status: StatusValue }) {
  const normalized = String(status).toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors duration-200",
        statusStyles[normalized] ??
          "bg-secondary-100 text-secondary-700 border-secondary-200 dark:bg-secondary-800 dark:text-secondary-300 dark:border-secondary-700",
      )}
    >
      <span
        className={cn(
          "inline-block size-1.5 rounded-full",
          normalized === "pending" && "bg-warning animate-pulse-soft",
          normalized === "accepted" && "bg-success",
          normalized === "rejected" && "bg-error",
          normalized === "active" && "bg-success",
          normalized === "inactive" && "bg-secondary-400",
          !["pending", "accepted", "rejected", "active", "inactive"].includes(
            normalized,
          ) && "bg-secondary-400",
        )}
      />
      {status}
    </span>
  );
}

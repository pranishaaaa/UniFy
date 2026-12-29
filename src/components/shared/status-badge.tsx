import { cn } from "@/lib/utils";

type StatusValue =
  "pending" | "accepted" | "rejected" | "active" | "inactive" | string;

const statusStyles: Record<string, string> = {
  pending: "bg-warning/10 text-warning",
  approved: "bg-success/10 text-success",
  accepted: "bg-success/10 text-success",
  rejected: "bg-error/10 text-error",
  active: "bg-success/10 text-success",
  inactive:
    "bg-secondary-200/60 text-secondary-600 dark:bg-secondary-700/40 dark:text-secondary-300",
};

export function StatusBadge({ status }: { status: StatusValue }) {
  const normalized = String(status).toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors duration-200",
        statusStyles[normalized] ??
          "bg-secondary-100 text-secondary-700 dark:bg-secondary-800 dark:text-secondary-300",
      )}
    >
      <span
        className={cn(
          "inline-block size-1.5 rounded-full",
          normalized === "pending" && "bg-warning",
          ["accepted", "approved"].includes(normalized) && "bg-success",
          normalized === "rejected" && "bg-error",
          normalized === "active" && "bg-success",
          normalized === "inactive" && "bg-secondary-400",
          ![
            "pending",
            "accepted",
            "approved",
            "rejected",
            "active",
            "inactive",
          ].includes(normalized) && "bg-secondary-400",
        )}
      />
      {status}
    </span>
  );
}

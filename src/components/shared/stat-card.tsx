import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Trend = {
  value: number;
  label?: string;
};

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: Trend;
}) {
  return (
    <Card className="rounded-2xl border border-border shadow-sm transition-shadow hover:shadow-md">
      <CardContent className="p-5">
        <div className="mb-3 flex items-start justify-between">
          <p className="text-sm text-muted-foreground">{label}</p>
          <span className="rounded-lg bg-primary/10 p-2 text-primary">
            <Icon className="size-4" />
          </span>
        </div>

        <div className="text-3xl font-semibold tracking-tight text-foreground">{value}</div>

        {trend ? (
          <p
            className={cn(
              "mt-2 text-xs font-medium",
              trend.value > 0 && "text-emerald-600",
              trend.value < 0 && "text-rose-600",
              trend.value === 0 && "text-muted-foreground",
            )}
          >
            {trend.value > 0 ? "↑" : trend.value < 0 ? "↓" : "→"} {Math.abs(trend.value)}%
            {trend.label ? ` ${trend.label}` : " vs last period"}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { LucideIcon } from "lucide-react";
import { motion, useInView } from "motion/react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { fadeInUp } from "@/lib/motion";

type Trend = {
  value: number;
  label?: string;
};

function AnimatedNumber({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const duration = 700;
    const start = performance.now();
    function step(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }, [isInView, target]);

  return <span ref={ref}>{display.toLocaleString()}</span>;
}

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
  const isNumber = typeof value === "number";

  return (
    <motion.div variants={fadeInUp}>
      <Card className="h-full">
        <CardContent className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <Icon className="size-4 text-muted-foreground" />
          </div>

          <div className="text-3xl font-semibold tracking-tight text-foreground">
            {isNumber ? <AnimatedNumber target={value} /> : value}
          </div>

          {trend ? (
            <p
              className={cn(
                "mt-2 text-xs font-medium",
                trend.value > 0 && "text-success",
                trend.value < 0 && "text-error",
                trend.value === 0 && "text-muted-foreground",
              )}
            >
              {trend.value > 0 ? "↑" : trend.value < 0 ? "↓" : "→"}{" "}
              {Math.abs(trend.value)}%
              {trend.label ? ` ${trend.label}` : " vs last period"}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </motion.div>
  );
}

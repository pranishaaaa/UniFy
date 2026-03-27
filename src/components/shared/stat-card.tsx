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
    const duration = 1200;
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
      <Card className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/80 shadow-sm backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 neu-flat">
        {/* Gradient accent strip */}
        <div className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-primary via-accent to-primary opacity-60 transition-opacity duration-300 group-hover:opacity-100" />

        <CardContent className="p-5">
          <div className="mb-3 flex items-start justify-between">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <span className="rounded-xl bg-primary/10 p-2.5 text-primary transition-colors duration-300 group-hover:bg-primary/15">
              <Icon className="size-4" />
            </span>
          </div>

          <div className="text-3xl font-bold tracking-tight text-foreground">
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

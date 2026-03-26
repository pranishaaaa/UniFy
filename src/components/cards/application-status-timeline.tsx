"use client";

import { CheckCircle2, Clock3, CircleDot } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

type Stage = "Submitted" | "Under Review" | "Decision" | "Enrolled";

const STAGES: Stage[] = ["Submitted", "Under Review", "Decision", "Enrolled"];

function normalizeStatus(status: string): Stage {
  const lower = status.toLowerCase();
  if (lower.includes("accept") || lower.includes("decision")) return "Decision";
  if (lower.includes("review") || lower.includes("pending"))
    return "Under Review";
  if (lower.includes("enrolled")) return "Enrolled";
  return "Submitted";
}

export function ApplicationStatusTimeline({ status }: { status: string }) {
  const current = normalizeStatus(status);
  const currentIndex = STAGES.indexOf(current);

  return (
    <ol className="space-y-1">
      {STAGES.map((stage, index) => {
        const complete = index < currentIndex;
        const active = index === currentIndex;
        const isLast = index === STAGES.length - 1;

        return (
          <motion.li
            key={stage}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: index * 0.1 }}
            className="flex gap-3"
          >
            {/* Vertical connector + icon */}
            <div className="flex flex-col items-center">
              <div className="relative">
                {complete ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 20,
                      delay: index * 0.1,
                    }}
                  >
                    <CheckCircle2 className="size-5 text-success" />
                  </motion.div>
                ) : active ? (
                  <div className="relative">
                    <Clock3 className="size-5 text-primary" />
                    <span className="absolute -inset-1 animate-ping rounded-full bg-primary/20" />
                  </div>
                ) : (
                  <CircleDot className="size-5 text-muted-foreground/40" />
                )}
              </div>
              {/* Connector line */}
              {!isLast ? (
                <div
                  className={cn(
                    "mt-1 h-6 w-0.5 rounded-full",
                    complete ? "bg-success/50" : "bg-border",
                  )}
                />
              ) : null}
            </div>

            {/* Label */}
            <div className="pt-0.5">
              <p
                className={cn(
                  "text-sm font-medium transition-colors",
                  complete && "text-success",
                  active && "text-foreground",
                  !complete && !active && "text-muted-foreground/50",
                )}
              >
                {stage}
              </p>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

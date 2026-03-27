"use client";

import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { fadeInUp, scaleIn, staggerContainer } from "@/lib/motion";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-card/40 px-6 py-16 text-center backdrop-blur-sm"
    >
      <motion.span
        variants={scaleIn}
        className="mb-5 rounded-2xl bg-primary/10 p-4 text-primary"
      >
        <Icon className="size-7" />
      </motion.span>
      <motion.h3
        variants={fadeInUp}
        className="text-xl font-semibold text-foreground"
      >
        {title}
      </motion.h3>
      <motion.p
        variants={fadeInUp}
        className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground"
      >
        {description}
      </motion.p>
      {action ? (
        <motion.div variants={fadeInUp} className="mt-6">
          {action}
        </motion.div>
      ) : null}
    </motion.div>
  );
}

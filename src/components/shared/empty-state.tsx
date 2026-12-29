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
      className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center"
    >
      <motion.span
        variants={scaleIn}
        className="mb-4 grid size-11 place-items-center rounded-lg bg-muted text-muted-foreground"
      >
        <Icon className="size-5" />
      </motion.span>
      <motion.h3
        variants={fadeInUp}
        className="text-lg font-semibold tracking-tight text-foreground"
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

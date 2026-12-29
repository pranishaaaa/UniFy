"use client";

import { ReactNode } from "react";
import { motion } from "motion/react";
import { fadeInUp, staggerContainer } from "@/lib/motion";

export function PageHeader({
  title,
  subtitle,
  badge,
  actions,
}: {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <motion.header
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="min-w-0">
        <motion.div
          variants={fadeInUp}
          className="flex flex-wrap items-center gap-x-3 gap-y-1"
        >
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-[2rem]">
            {title}
          </h1>
          {badge}
        </motion.div>
        {subtitle ? (
          <motion.p
            variants={fadeInUp}
            className="mt-1.5 max-w-2xl text-base text-muted-foreground"
          >
            {subtitle}
          </motion.p>
        ) : null}
      </div>
      {actions ? (
        <motion.div
          variants={fadeInUp}
          className="flex shrink-0 flex-wrap items-center gap-2"
        >
          {actions}
        </motion.div>
      ) : null}
    </motion.header>
  );
}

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
      className="relative mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="relative">
        {/* Gradient accent bar */}
        <div className="absolute -left-4 top-1 h-8 w-1 rounded-full bg-linear-to-b from-primary to-accent" />
        <motion.div
          variants={fadeInUp}
          className="mb-2 flex items-center gap-3"
        >
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
          {badge}
        </motion.div>
        {subtitle ? (
          <motion.p
            variants={fadeInUp}
            className="max-w-3xl text-sm leading-relaxed text-muted-foreground"
          >
            {subtitle}
          </motion.p>
        ) : null}
      </div>
      {actions ? (
        <motion.div variants={fadeInUp} className="flex items-center gap-2">
          {actions}
        </motion.div>
      ) : null}
    </motion.header>
  );
}

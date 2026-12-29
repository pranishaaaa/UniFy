"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Screen, type ScreenId } from "@/components/marketing/screen";
import { cn } from "@/lib/utils";

const steps: { id: ScreenId; title: string; text: string; alt: string }[] = [
  {
    id: "search",
    title: "Search",
    text: "Filter by field, degree and country until the list is worth reading.",
    alt: "Program search filtered to master's degrees in data science in the United Kingdom",
  },
  {
    id: "compare",
    title: "Compare",
    text: "Put up to three universities in one table, with the strongest values marked.",
    alt: "Three universities compared by location, programs, degrees and tuition",
  },
  {
    id: "apply",
    title: "Apply",
    text: "One form per program. Your account fills in your contact details.",
    alt: "Application form with personal information, education and submit steps",
  },
  {
    id: "applications",
    title: "Hear back",
    text: "Every application and its decision in one list.",
    alt: "List of applications with accepted, pending and rejected statuses",
  },
];

export function ProductTour() {
  const [active, setActive] = useState(0);
  const current = steps[active];

  return (
    <div className="grid items-center gap-x-14 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <ol>
        {steps.map((step, index) => {
          const open = index === active;
          return (
            <li key={step.id} className="border-t border-white/15">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setActive(index)}
                className="flex w-full items-baseline gap-4 rounded-md py-5 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-primary-300"
              >
                <span
                  className={cn(
                    "text-lg font-semibold transition-colors",
                    open ? "text-primary-300" : "text-white/50",
                  )}
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    "text-2xl font-semibold tracking-tight transition-colors",
                    open ? "text-white" : "text-white/70 hover:text-white",
                  )}
                >
                  {step.title}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {open ? (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="pb-6 pl-7 leading-relaxed text-primary-100">
                      {step.text}
                    </p>
                    <div className="pb-6 lg:hidden">
                      <Screen
                        id={step.id}
                        alt={step.alt}
                        sizes="170vw"
                        className="w-[170%] sm:w-full"
                      />
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
      {/* Bleeds off the right edge so the screen is large enough to read. */}
      <div className="hidden lg:-mr-24 lg:block xl:-mr-40">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <Screen id={current.id} alt={current.alt} sizes="70vw" />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

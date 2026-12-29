import type { Variants, Transition } from "motion/react";

export const easings = {
  smooth: [0.25, 0.1, 0.25, 1] as const,
  bouncy: [0.34, 1.56, 0.64, 1] as const,
  snappy: [0.22, 0.68, 0, 1.04] as const,
} satisfies Record<string, readonly number[]>;

export const springTransition: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 24,
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } },
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: easings.smooth },
  },
};

export const fadeInDown: Variants = {
  hidden: { opacity: 0, y: -6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: easings.smooth },
  },
};

export const fadeInLeft: Variants = {
  hidden: { opacity: 0, x: -6 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: easings.smooth },
  },
};

export const fadeInRight: Variants = {
  hidden: { opacity: 0, x: 6 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: easings.smooth },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.35, ease: easings.smooth },
  },
};

export const scaleOnHover: Variants = {
  rest: { scale: 1 },
  hover: { scale: 1.03, transition: { duration: 0.25, ease: easings.smooth } },
  tap: { scale: 0.98 },
};

export const slideUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: easings.smooth },
  },
};

export const slideDown: Variants = {
  hidden: { opacity: 0, y: -30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: easings.smooth },
  },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0,
    },
  },
};

export const staggerContainerSlow: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0,
    },
  },
};

/** Cards answer hover with a border change in CSS, so no lift or shadow here. */
export const cardHover: Variants = {
  rest: { y: 0 },
  hover: { y: 0 },
};

export const glassFadeIn: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
    backdropFilter: "blur(0px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    backdropFilter: "blur(16px)",
    transition: { duration: 0.5, ease: easings.smooth },
  },
};

export const pageTransition: Variants = {
  initial: { opacity: 0, y: 8 },
  enter: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: easings.smooth },
  },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

export const counterTransition: Transition = {
  duration: 1.2,
  ease: easings.smooth,
};

export const sidebarVariants: Variants = {
  expanded: { width: 288 },
  collapsed: { width: 72 },
};

export const sidebarLabelVariants: Variants = {
  expanded: { opacity: 1, width: "auto", display: "block" },
  collapsed: {
    opacity: 0,
    width: 0,
    display: "none",
    transition: { display: { delay: 0.1 } },
  },
};

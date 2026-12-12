import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

export type RevealRole =
  | "eyebrow"
  | "headline"
  | "description"
  | "stage"
  | "mascot";

const SECTION_VARIANTS: Variants = {
  hidden: {},
  visible: {},
};

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
}

export function SectionReveal({ children, className }: SectionRevealProps) {
  return (
    <motion.div
      variants={SECTION_VARIANTS}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface RevealItemProps {
  role: RevealRole;
  children: ReactNode;
  className?: string;
  /** Мазок кисти для заголовка. Включать только у двух-трёх ключевых секций. */
  brush?: boolean;
}

const FADE: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3, ease: "easeOut" } },
};

/*
  Ключевой заголовок (brush) проявляется мазком кисти (clip-path),
  маскот выпрыгивает с перелётом, всё остальное — просто проявление.
  Никаких blur и одинаковых «выездов снизу» на каждой секции.
*/
const ROLE_VARIANTS: Record<RevealRole, Variants> = {
  eyebrow: FADE,
  description: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.4, delay: 0.25, ease: "easeOut" },
    },
  },
  headline: {
    hidden: { clipPath: "inset(-10% 100% -10% 0%)" },
    visible: {
      clipPath: "inset(-10% 0% -10% 0%)",
      transition: { duration: 0.55, ease: [0.65, 0, 0.35, 1] },
    },
  },
  stage: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.5, delay: 0.15, ease: "easeOut" },
    },
  },
  mascot: {
    hidden: { opacity: 0, y: 40, scaleY: 0.85, scaleX: 1.1 },
    visible: {
      opacity: 1,
      y: 0,
      scaleY: 1,
      scaleX: 1,
      transition: {
        type: "spring",
        stiffness: 520,
        damping: 14,
        mass: 0.8,
        delay: 0.35,
      },
    },
  },
};

export function RevealItem({ role, children, className, brush }: RevealItemProps) {
  const prefersReducedMotion = useReducedMotion();
  const variants =
    prefersReducedMotion || (role === "headline" && !brush)
      ? FADE
      : ROLE_VARIANTS[role];

  return (
    <motion.div
      variants={variants}
      className={className}
      style={role === "mascot" ? { transformOrigin: "50% 100%" } : undefined}
    >
      {children}
    </motion.div>
  );
}

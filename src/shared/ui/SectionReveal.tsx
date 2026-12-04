import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
      viewport={{ once: true, amount: 0.18 }}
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
}

export function RevealItem({ role, children, className }: RevealItemProps) {
  const prefersReducedMotion = useReducedMotion();

  const variants: Variants = prefersReducedMotion
    ? {
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: { duration: 0.25, ease: SMOOTH_EASE },
        },
      }
    : role === "eyebrow"
      ? {
          hidden: { opacity: 0, y: 10 },
          visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0, ease: SMOOTH_EASE },
          },
        }
      : role === "headline"
        ? {
            hidden: { opacity: 0, y: 22, filter: "blur(4px)" },
            visible: {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              transition: { duration: 0.52, delay: 0.06, ease: SMOOTH_EASE },
            },
          }
        : role === "description"
          ? {
              hidden: { opacity: 0, y: 16 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.48, delay: 0.12, ease: SMOOTH_EASE },
              },
            }
          : role === "stage"
            ? {
                hidden: { opacity: 0, y: 20, scale: 0.97 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.54, delay: 0.18, ease: SMOOTH_EASE },
                },
              }
            : {
                hidden: { opacity: 0, x: 18 },
                visible: {
                  opacity: 1,
                  x: 0,
                  transition: { duration: 0.52, delay: 0.26, ease: SMOOTH_EASE },
                },
              };

  return (
    <motion.div variants={variants} className={className}>
      {children}
    </motion.div>
  );
}

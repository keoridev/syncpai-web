import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/shared/lib";

interface PrimaryCtaButtonProps {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  target?: string;
  rel?: string;
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function PrimaryCtaButton({
  href,
  children,
  className,
  onClick,
  target,
  rel,
}: PrimaryCtaButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const [sheenKey, setSheenKey] = useState(0);
  const [hasHovered, setHasHovered] = useState(false);

  const handleMouseEnter = () => {
    if (prefersReducedMotion) return;
    setHasHovered(true);
    setSheenKey((prev) => prev + 1);
  };

  return (
    <motion.a
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2, ease: SMOOTH_EASE }}
      className={cn(
        "relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-[#F25C54] font-medium text-[#F3F5F9] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#FF6F68]",
        className
      )}
    >
      {!prefersReducedMotion && hasHovered && (
        <motion.span
          key={sheenKey}
          aria-hidden="true"
          initial={{ x: "-135%" }}
          animate={{ x: "165%" }}
          transition={{ duration: 0.65, ease: SMOOTH_EASE }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-20 bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-2.5">
        {children}
      </span>
    </motion.a>
  );
}

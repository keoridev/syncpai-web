import type { ReactNode } from "react";
import { cn } from "@/shared/lib";

interface PrimaryCtaButtonProps {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  target?: string;
  rel?: string;
}

/**
 * Кнопка как напечатанная плашка: тушевая обводка и жёсткая тень.
 * При наведении плашка «приподнимается», при нажатии вдавливается в тень —
 * чистый CSS, без блеска и пружин.
 */
export function PrimaryCtaButton({
  href,
  children,
  className,
  onClick,
  target,
  rel,
}: PrimaryCtaButtonProps) {
  return (
    <a
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      className={cn(
        "relative inline-flex items-center justify-center gap-2.5 rounded-md border-2 border-[#0E1318] bg-[#3FE3CF] font-semibold text-[#1E252D]",
        "shadow-[4px_4px_0_0_#0E1318] transition-[transform,box-shadow,background-color] duration-150 ease-out",
        "hover:-translate-x-[2px] hover:-translate-y-[2px] hover:bg-[#74EEDE] hover:shadow-[6px_6px_0_0_#0E1318]",
        "active:translate-x-[4px] active:translate-y-[4px] active:shadow-[0_0_0_0_#0E1318] active:duration-75",
        className
      )}
    >
      {children}
    </a>
  );
}

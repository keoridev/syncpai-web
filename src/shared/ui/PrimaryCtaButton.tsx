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
        "relative inline-flex items-center justify-center gap-2.5 rounded-md border-2 border-[#0B0A1A] bg-[#3EDBC9] font-semibold text-[#17142E]",
        "shadow-[4px_4px_0_0_#0B0A1A] transition-[transform,box-shadow,background-color] duration-150 ease-out",
        "hover:-translate-x-[2px] hover:-translate-y-[2px] hover:bg-[#6BE7D9] hover:shadow-[6px_6px_0_0_#0B0A1A]",
        "active:translate-x-[4px] active:translate-y-[4px] active:shadow-[0_0_0_0_#0B0A1A] active:duration-75",
        className
      )}
    >
      {children}
    </a>
  );
}

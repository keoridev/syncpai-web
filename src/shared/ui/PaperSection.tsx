import type { ReactNode } from "react";
import { cn } from "@/shared/lib";

interface PaperSectionProps {
  id: string;
  /** Цвет бумаги: мята, коралл или тёмная бирюза */
  paper: "mint" | "coral" | "teal";
  children: ReactNode;
  className?: string;
}

/**
 * Секция на цветной бумаге, как вкладки в манга-журналах.
 * Косые края у соседних секций параллельны, между ними остаётся «жёлоб».
 */
export function PaperSection({ id, paper, children, className }: PaperSectionProps) {
  return (
    <section id={id} className={cn("paper", `paper-${paper}`, className)}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

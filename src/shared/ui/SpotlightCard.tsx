import type { ReactNode } from "react";
import { cn } from "@/shared/lib";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

/** Панель манги: тушевая рамка и тень-сдвиг. Без свечения за курсором. */
export function SpotlightCard({ children, className }: SpotlightCardProps) {
  return (
    <div className={cn("ink-panel relative overflow-hidden", className)}>
      {children}
    </div>
  );
}

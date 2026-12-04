import type { ReactNode } from "react";
import { cn } from "@/shared/lib";

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  sheenColor?: string;
}

/**
 * Calm, rock-solid elevated surface container with crisp hairline border
 * transitions (no shaky 3D hover wobble).
 */
export function Tilt3DCard({ children, className }: Tilt3DCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
        className
      )}
    >
      {children}
    </div>
  );
}

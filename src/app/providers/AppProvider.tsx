import { useEffect, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import { setLenisInstance } from "@/shared/lib";

interface AppProviderProps {
  children: ReactNode;
}

function LenisSmoothScroll() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      setLenisInstance(null);
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    setLenisInstance(lenis);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      setLenisInstance(null);
      lenis.destroy();
    };
  }, []);

  return null;
}

export function AppProvider({ children }: AppProviderProps) {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <LenisSmoothScroll />
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#13161F",
              color: "#F3F5F9",
              border: "1px solid rgba(255, 255, 255, 0.08)",
            },
          }}
        />
      </BrowserRouter>
    </MotionConfig>
  );
}

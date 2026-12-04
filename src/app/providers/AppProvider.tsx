import type { ReactNode } from "react";
import { HeroUIProvider } from "@heroui/react";
import { MotionConfig } from "framer-motion";
import { BrowserRouter, useHref, useNavigate } from "react-router-dom";
import { Toaster } from "sonner";

interface AppProviderProps {
  children: ReactNode;
}

function HeroUIWithRouter({ children }: AppProviderProps) {
  const navigate = useNavigate();

  return (
    <HeroUIProvider navigate={navigate} useHref={useHref}>
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#141821",
            color: "#F4F6FB",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          },
        }}
      />
    </HeroUIProvider>
  );
}

export function AppProvider({ children }: AppProviderProps) {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <HeroUIWithRouter>{children}</HeroUIWithRouter>
      </BrowserRouter>
    </MotionConfig>
  );
}

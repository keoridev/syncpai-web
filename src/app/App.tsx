import { useEffect } from "react";
import { AppProvider } from "@/app/providers";
import { AppRouter } from "@/app/router";

if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

export function App() {
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }

    window.scrollTo(0, 0);
  }, []);

  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}

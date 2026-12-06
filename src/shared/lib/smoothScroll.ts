import Lenis from "lenis";

let lenisInstance: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null) {
  lenisInstance = instance;
}

export function scrollToSectionById(targetId: string) {
  if (typeof window === "undefined") return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (targetId === "top") {
    if (lenisInstance && !prefersReducedMotion) {
      lenisInstance.scrollTo(0, { duration: 1.0 });
    } else {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
    return;
  }

  const element = document.getElementById(targetId);
  if (!element) return;

  if (lenisInstance && !prefersReducedMotion) {
    lenisInstance.scrollTo(element, { offset: -64, duration: 1.05 });
  } else {
    element.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }
}

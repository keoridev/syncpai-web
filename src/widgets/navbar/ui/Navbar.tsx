import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Menu, X } from "lucide-react";
import { PrimaryCtaButton, SyncPaiLogo } from "@/shared/ui";

interface NavbarProps {
  latestVersion: string;
  primaryDownloadUrl: string;
  primaryLabel: string;
}

const NAV_LINKS = [
  { id: "watch-together", href: "#watch-together", label: "Watch Together" },
  { id: "capabilities", href: "#capabilities", label: "Возможности" },
  { id: "download", href: "#download", label: "Скачать" },
  { id: "install", href: "#install", label: "Установка" },
  { id: "faq", href: "#faq", label: "FAQ" },
  { id: "changelog", href: "#changelog", label: "Обновления" },
];

export function Navbar({
  latestVersion,
  primaryDownloadUrl,
  primaryLabel,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  useEffect(() => {
    const elements = NAV_LINKS.map((link) =>
      document.getElementById(link.id)
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const ratios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.intersectionRatio);
        }

        let bestId = "";
        let bestRatio = 0;
        for (const [id, ratio] of ratios.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestRatio > 0.08) {
          setActiveSection(bestId);
        } else if (window.scrollY < 260) {
          setActiveSection("");
        }
      },
      {
        rootMargin: "-18% 0px -45% 0px",
        threshold: [0, 0.1, 0.25, 0.5, 0.75],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (
    event: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    event.preventDefault();
    setMobileOpen(false);

    if (targetId === "top") {
      setActiveSection("");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setActiveSection(targetId);
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#0C0E13]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={(e) => scrollToSection(e, "top")}
          className="flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C54]"
        >
          <SyncPaiLogo className="h-8 w-8 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-[#F3F5F9]">
            SyncPai
          </span>
          <span className="font-mono-code hidden rounded-md border border-white/[0.08] bg-[#13161F] px-2 py-0.5 text-[11px] font-medium text-[#8E96A8] sm:inline-flex">
            {latestVersion}
          </span>
        </a>

        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="Основная навигация"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => scrollToSection(e, link.id)}
                className={`relative py-1.5 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "text-[#F3F5F9]"
                    : "text-[#8E96A8] hover:text-[#F3F5F9]"
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="navActiveDot"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 32,
                    }}
                    className="absolute right-0 -bottom-0.5 left-0 h-[2px] rounded-full bg-[#F25C54]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <PrimaryCtaButton
            href={primaryDownloadUrl}
            className="hidden px-4 py-2 text-sm sm:inline-flex"
          >
            <Download className="h-4 w-4" />
            <span>{primaryLabel}</span>
          </PrimaryCtaButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#13161F] text-[#F3F5F9] transition-colors duration-200 hover:border-white/[0.16] hover:bg-[#1A1E29] md:hidden"
            aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/[0.08] bg-[#0C0E13] md:hidden"
          >
            <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => scrollToSection(e, link.id)}
                    className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? "bg-[#13161F] text-[#F3F5F9]"
                        : "text-[#8E96A8] hover:bg-[#13161F] hover:text-[#F3F5F9]"
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
              <PrimaryCtaButton
                href={primaryDownloadUrl}
                onClick={() => setMobileOpen(false)}
                className="mt-2 w-full px-4 py-3 text-sm"
              >
                <Download className="h-4 w-4" />
                <span>Скачать APK</span>
              </PrimaryCtaButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

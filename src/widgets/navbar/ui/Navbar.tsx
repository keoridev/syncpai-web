import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Menu, X } from "lucide-react";
import { SyncPaiLogo } from "@/shared/ui";

interface NavbarProps {
  latestVersion: string;
  primaryDownloadUrl: string;
  primaryLabel: string;
}

const NAV_LINKS = [
  { href: "#watch-together", label: "Watch Together" },
  { href: "#capabilities", label: "Возможности" },
  { href: "#download", label: "Скачать" },
  { href: "#install", label: "Установка" },
  { href: "#changelog", label: "Обновления" },
];

export function Navbar({
  latestVersion,
  primaryDownloadUrl,
  primaryLabel,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#0C0E13]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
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
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#8E96A8] transition-colors duration-250 hover:text-[#F3F5F9]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <motion.a
            href={primaryDownloadUrl}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="hidden items-center gap-2 rounded-xl bg-[#F25C54] px-4 py-2 text-sm font-medium text-[#F3F5F9] transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#FF6F68] sm:inline-flex"
          >
            <Download className="h-4 w-4" />
            <span>{primaryLabel}</span>
          </motion.a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#13161F] text-[#F3F5F9] transition-colors hover:border-white/[0.16] hover:bg-[#1A1E29] md:hidden"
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
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#8E96A8] transition-colors hover:bg-[#13161F] hover:text-[#F3F5F9]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={primaryDownloadUrl}
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#F25C54] px-4 py-3 text-sm font-medium text-[#F3F5F9] transition-colors hover:bg-[#FF6F68]"
              >
                <Download className="h-4 w-4" />
                <span>{primaryLabel}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

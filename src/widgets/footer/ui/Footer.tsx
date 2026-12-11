import { useState } from "react";
import type { ReleasesMap } from "@/shared/api";
import { scrollToSectionById } from "@/shared/lib";
import { AndroidIcon, SyncPaiLogo, WindowsIcon } from "@/shared/ui";
import { LegalModal, type LegalDocId } from "./LegalModal";

interface FooterProps {
  releases: ReleasesMap;
}

const FOOTER_LINKS = [
  { id: "watch-together", label: "Watch Together" },
  { id: "capabilities", label: "Возможности" },
  { id: "install", label: "Установка" },
  { id: "faq", label: "FAQ" },
  { id: "changelog", label: "Обновления" },
];

const LEGAL_LINKS: Array<{ id: LegalDocId; label: string }> = [
  { id: "dmca", label: "Правообладателям (DMCA)" },
  { id: "terms", label: "Пользовательское соглашение" },
  { id: "privacy", label: "Политика конфиденциальности" },
];

export function Footer({ releases }: FooterProps) {
  const [activeDoc, setActiveDoc] = useState<LegalDocId | null>(null);

  const handleScroll = (
    event: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    event.preventDefault();
    scrollToSectionById(targetId);
  };

  return (
    <footer className="bg-[#17142E] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-white/[0.08] pb-8 md:flex-row md:items-center">
          <div>
            <a
              href="#top"
              onClick={(e) => handleScroll(e, "top")}
              className="inline-flex items-center gap-2.5"
            >
              <SyncPaiLogo className="h-8 w-8" />
              <span className="font-display text-lg font-bold tracking-tight text-[#EDEAF6]">
                SyncPai
              </span>
            </a>
            <p className="mt-2.5 max-w-sm text-sm text-[#A29DC2]">
              Приложение для просмотра аниме, чтения манги и синхронных комнат с
              друзьями на Android и Windows.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={releases.windows.downloadUrl}
              className="inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-[#211D3F] px-4 py-2.5 text-xs font-medium text-[#EDEAF6] transition-colors duration-200 hover:border-white/[0.16] hover:bg-[#2B2650]"
            >
              <WindowsIcon className="h-4 w-4 text-[#A29DC2]" />
              <span>Windows {releases.windows.latestVersion}</span>
            </a>
            <a
              href={releases.android.downloadUrl}
              className="inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-[#211D3F] px-4 py-2.5 text-xs font-medium text-[#EDEAF6] transition-colors duration-200 hover:border-white/[0.16] hover:bg-[#2B2650]"
            >
              <AndroidIcon className="h-4 w-4 text-[#A29DC2]" />
              <span>Android {releases.android.latestVersion}</span>
            </a>
          </div>
        </div>

        {/* Navigation & Legal Links */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-b border-white/[0.08] pb-6 text-xs text-[#A29DC2] lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => handleScroll(e, link.id)}
                className="transition-colors hover:text-[#EDEAF6]"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {LEGAL_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveDoc(item.id)}
                className="text-left transition-colors hover:text-[#EDEAF6]"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Subtle Software Client / DMCA Disclaimer */}
        <div className="mt-5 flex flex-col justify-between gap-3 text-[11px] leading-relaxed text-[#A29DC2]/80 sm:flex-row sm:items-end">
          <p className="max-w-3xl">
            SyncPai — программный клиент, который не размещает и не хранит
            видеофайлы или страницы манги на собственных серверах. Все
            медиаматериалы принадлежат их законным правообладателям. Обращения
            по вопросам авторских прав принимаются на{" "}
            <a
              href="mailto:legal@syncpai.app"
              className="text-[#EDEAF6]/85 underline decoration-white/20 underline-offset-2 hover:text-[#EDEAF6]"
            >
              legal@syncpai.app
            </a>
            .
          </p>
          <p className="shrink-0">© {new Date().getFullYear()} SyncPai, 16+</p>
        </div>
      </div>

      <LegalModal docId={activeDoc} onClose={() => setActiveDoc(null)} />
    </footer>
  );
}

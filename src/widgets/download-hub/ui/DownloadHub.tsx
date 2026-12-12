import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Download } from "lucide-react";
import { toast } from "sonner";
import {
  formatReleaseDateRu,
  type PlatformRelease,
  type ReleasesMap,
} from "@/shared/api";
import type { VisitorOS } from "@/shared/lib";
import {
  AndroidIcon,
  PrimaryCtaButton,
  RevealItem,
  SectionReveal,
  SpotlightCard,
  WindowsIcon,
} from "@/shared/ui";

interface DownloadHubProps {
  os: VisitorOS;
  releases: ReleasesMap;
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function DownloadHub({ os, releases }: DownloadHubProps) {
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);

  const panels: Array<{
    release: PlatformRelease;
    title: string;
    subtitle: string;
    ctaLabel: string;
    artifactName: string;
    requirement: string;
    recommended: boolean;
  }> = [
    {
      release: releases.windows,
      title: "SyncPai для Windows",
      subtitle:
        "Установщик для компьютеров и ноутбуков с плавным воспроизведением Full HD.",
      ctaLabel: "Скачать для Windows (.exe)",
      artifactName: "SyncPai-Setup.exe",
      requirement: "Windows 10 / 11 (64-bit)",
      recommended: os !== "android",
    },
    {
      release: releases.android,
      title: "SyncPai для Android",
      subtitle:
        "Быстрое приложение для смартфонов и планшетов с автоматическими обновлениями.",
      ctaLabel: "Скачать APK для Android",
      artifactName: "SyncPai-arm64.apk",
      requirement: "Android 8.0 и выше",
      recommended: os === "android",
    },
  ];

  const orderedPanels =
    os === "android" ? [panels[1], panels[0]] : [panels[0], panels[1]];

  const handleCopyChecksum = async (platform: string, checksum: string) => {
    try {
      await navigator.clipboard.writeText(checksum);
      setCopiedPlatform(platform);
      toast.success("SHA-256 скопирован");
      window.setTimeout(() => {
        setCopiedPlatform((prev) => (prev === platform ? null : prev));
      }, 1800);
    } catch {
      toast.error("Не удалось скопировать контрольную сумму");
    }
  };

  return (
    <section
      id="download"
      className="relative border-b border-white/[0.08] py-20 sm:py-28"
    >
      <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <RevealItem role="headline" brush>
            <h2 className="font-display text-3xl font-bold text-[#F3ECE6] sm:text-5xl">
              Скачать SyncPai
            </h2>
          </RevealItem>
          <RevealItem role="description">
            <p className="mt-3 text-base text-[#9AABB8] sm:text-lg">
              Выбери свою платформу — свежие релизы подтягиваются автоматически,
              а дальнейшие обновления приходят прямо внутри приложения.
            </p>
          </RevealItem>
        </div>

        <RevealItem role="stage">
          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {orderedPanels.map((panel) => {
              const isAndroidPanel = panel.release.platform === "android";
              const isCopied = copiedPlatform === panel.release.platform;

              return (
                <SpotlightCard
                  key={panel.release.platform}
                  className={`flex h-full flex-col justify-between rounded-md border bg-[#29323C] p-7 sm:p-9 ${
                    panel.recommended
                      ? "border-[#3FE3CF]/45"
                      : "border-white/[0.08] hover:border-white/[0.16]"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        {isAndroidPanel ? (
                          <AndroidIcon className="h-7 w-7 text-[#F3ECE6]" />
                        ) : (
                          <WindowsIcon className="h-7 w-7 text-[#F3ECE6]" />
                        )}
                        <div>
                          <h3 className="font-display text-2xl font-bold text-[#F3ECE6]">
                            {panel.title}
                          </h3>
                          <p className="text-xs text-[#9AABB8]">
                            {panel.requirement}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {panel.recommended && (
                          <span className="rounded-full border border-white/[0.08] bg-[#35414D] px-3 py-1 text-xs font-medium text-[#F3ECE6]">
                            Рекомендуем
                          </span>
                        )}
                        <span className="font-mono-code text-sm font-medium text-[#9AABB8]">
                          {panel.release.latestVersion}
                        </span>
                      </div>
                    </div>

                    <p className="mt-5 text-sm leading-relaxed text-[#9AABB8] sm:text-base">
                      {panel.subtitle}
                    </p>

                    <dl className="mt-7 divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
                      <div className="flex items-center justify-between py-3">
                        <dt className="text-[#9AABB8]">Файл</dt>
                        <dd className="font-mono-code text-xs text-[#F3ECE6]">
                          {panel.artifactName}
                        </dd>
                      </div>
                      {panel.release.releaseDate && (
                      <div className="flex items-center justify-between py-3">
                        <dt className="text-[#9AABB8]">Дата релиза</dt>
                        <dd className="font-medium text-[#F3ECE6]">
                          {formatReleaseDateRu(panel.release.releaseDate)}
                        </dd>
                      </div>
                      )}
                      {panel.release.fileSize && (
                      <div className="flex items-center justify-between py-3">
                        <dt className="text-[#9AABB8]">Размер</dt>
                        <dd className="font-mono-code text-xs text-[#F3ECE6]">
                          {panel.release.fileSize}
                        </dd>
                      </div>
                      )}
                      {panel.release.checksum && (
                      <div className="flex items-center justify-between py-3">
                        <dt className="text-[#9AABB8]">SHA-256</dt>
                        <dd>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyChecksum(
                                panel.release.platform,
                                panel.release.checksum
                              )
                            }
                            className="font-mono-code inline-flex items-center gap-1.5 text-xs text-[#9AABB8] transition-colors duration-200 hover:text-[#F3ECE6]"
                          >
                            <span>
                              {panel.release.checksum.slice(0, 14)}...
                            </span>
                            {isCopied ? (
                              <Check className="h-3.5 w-3.5 text-[#F3ECE6]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </dd>
                      </div>
                      )}
                    </dl>
                  </div>

                  <div className="mt-8">
                    {panel.recommended ? (
                      <PrimaryCtaButton
                        href={panel.release.downloadUrl}
                        className="w-full px-6 py-4 text-sm sm:text-base"
                      >
                        <Download className="h-4 w-4" />
                        <span>{panel.ctaLabel}</span>
                      </PrimaryCtaButton>
                    ) : (
                      <motion.a
                        href={panel.release.downloadUrl}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                        className="inline-flex w-full items-center justify-center gap-2.5 rounded-md border border-white/[0.08] bg-[#35414D] px-6 py-4 text-sm font-medium text-[#F3ECE6] transition-colors duration-200 hover:border-white/[0.16] hover:bg-[#3F4C59] sm:text-base"
                      >
                        <Download className="h-4 w-4" />
                        <span>{panel.ctaLabel}</span>
                      </motion.a>
                    )}
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </RevealItem>
      </SectionReveal>
    </section>
  );
}

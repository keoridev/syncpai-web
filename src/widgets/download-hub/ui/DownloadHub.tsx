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
import { AndroidIcon, Tilt3DCard, WindowsIcon } from "@/shared/ui";

interface DownloadHubProps {
  os: VisitorOS;
  releases: ReleasesMap;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
      toast.success("Контрольная сумма скопирована");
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
      className="relative border-b border-white/[0.07] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#F4F6FB] sm:text-5xl">
            Скачать SyncPai
          </h2>
          <p className="mt-3 text-base text-[#96A0B5] sm:text-lg">
            Выбери свою платформу — свежие релизы подтягиваются автоматически, а
            дальнейшие обновления приходят прямо внутри приложения.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {orderedPanels.map((panel, index) => {
            const isAndroidPanel = panel.release.platform === "android";
            const isCopied = copiedPlatform === panel.release.platform;

            return (
              <motion.div
                key={panel.release.platform}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                  ease: EASE_OUT_EXPO,
                }}
              >
                <Tilt3DCard
                  maxTilt={5}
                  sheenColor={
                    panel.recommended
                      ? "rgba(242, 107, 91, 0.16)"
                      : "rgba(46, 230, 197, 0.13)"
                  }
                  className={`flex h-full flex-col justify-between rounded-2xl border p-7 sm:p-9 ${
                    panel.recommended
                      ? "border-[#F26B5B]/45 bg-[#131720]"
                      : "border-white/[0.08] bg-[#131720]/75"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        {isAndroidPanel ? (
                          <AndroidIcon className="h-7 w-7 text-[#F26B5B]" />
                        ) : (
                          <WindowsIcon className="h-7 w-7 text-[#2EE6C5]" />
                        )}
                        <div>
                          <h3 className="font-display text-2xl font-bold text-[#F4F6FB]">
                            {panel.title}
                          </h3>
                          <p className="text-xs text-[#96A0B5]">
                            {panel.requirement}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {panel.recommended && (
                          <span className="rounded-full bg-[#F26B5B]/15 px-3 py-1 text-xs font-semibold text-[#F26B5B]">
                            Рекомендуем
                          </span>
                        )}
                        <span className="font-mono-code text-sm font-semibold text-[#2EE6C5]">
                          {panel.release.latestVersion}
                        </span>
                      </div>
                    </div>

                    <p className="mt-5 text-sm leading-relaxed text-[#96A0B5] sm:text-base">
                      {panel.subtitle}
                    </p>

                    <dl className="mt-7 divide-y divide-white/[0.07] border-y border-white/[0.07] text-sm">
                      <div className="flex items-center justify-between py-3">
                        <dt className="text-[#96A0B5]">Файл</dt>
                        <dd className="font-mono-code text-xs text-[#F4F6FB]">
                          {panel.artifactName}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between py-3">
                        <dt className="text-[#96A0B5]">Дата релиза</dt>
                        <dd className="font-medium text-[#F4F6FB]">
                          {formatReleaseDateRu(panel.release.releaseDate)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between py-3">
                        <dt className="text-[#96A0B5]">Размер</dt>
                        <dd className="font-mono-code text-xs text-[#F4F6FB]">
                          {panel.release.fileSize}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between py-3">
                        <dt className="text-[#96A0B5]">SHA-256</dt>
                        <dd>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyChecksum(
                                panel.release.platform,
                                panel.release.checksum
                              )
                            }
                            className="font-mono-code inline-flex items-center gap-1.5 text-xs text-[#2EE6C5] transition-colors hover:text-[#F4F6FB]"
                          >
                            <span>
                              {panel.release.checksum.slice(0, 14)}...
                            </span>
                            {isCopied ? (
                              <Check className="h-3.5 w-3.5 text-[#F26B5B]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-8">
                    <motion.a
                      href={panel.release.downloadUrl}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className={`inline-flex w-full items-center justify-center gap-2.5 rounded-xl px-6 py-4 text-sm font-semibold transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-base ${
                        panel.recommended
                          ? "border border-[#FF8E80]/25 bg-[#F26B5B] text-[#F4F6FB] hover:border-[#FF9F92]/50 hover:bg-[#FF7F70]"
                          : "border border-white/[0.12] bg-[#1B202C] text-[#F4F6FB] hover:border-[#2EE6C5]/50 hover:bg-[#222837]"
                      }`}
                    >
                      <Download className="h-4 w-4" />
                      <span>{panel.ctaLabel}</span>
                    </motion.a>
                  </div>
                </Tilt3DCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

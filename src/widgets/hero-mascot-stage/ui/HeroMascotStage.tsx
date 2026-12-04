import { useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, Download, Play, Volume2 } from "lucide-react";
import type { ReleasesMap } from "@/shared/api";
import { BRAND_ASSETS } from "@/shared/assets";
import type { VisitorOS } from "@/shared/lib";
import {
  AndroidIcon,
  PaiMascot,
  PrimaryCtaButton,
  SpotlightCard,
  WindowsIcon,
} from "@/shared/ui";

interface HeroMascotStageProps {
  os: VisitorOS;
  releases: ReleasesMap;
}

const EPISODES = [
  { num: 6, title: "Герой деревни", duration: "24:10" },
  { num: 7, title: "Как в сказке", duration: "24:10" },
  { num: 8, title: "Фрирен-истребительница", duration: "24:10" },
  { num: 9, title: "Аура Гильотина", duration: "24:10" },
];

const ROOM_FRIENDS = [
  { name: "Кира", initials: "КР" },
  { name: "Рен", initials: "РН" },
];

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroMascotStage({ os, releases }: HeroMascotStageProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [selectedEpisode, setSelectedEpisode] = useState<number>(8);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const playerParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : -24]
  );
  const mascotParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : -46]
  );
  const stickerParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : -60]
  );

  const isAndroid = os === "android";
  const primaryRelease = isAndroid ? releases.android : releases.windows;
  const secondaryRelease = isAndroid ? releases.windows : releases.android;

  const primaryCtaText = isAndroid
    ? "Скачать APK для Android"
    : "Скачать для Windows (.exe)";
  const secondaryCtaText = isAndroid
    ? "Версия для Windows (.exe)"
    : "Скачать APK для Android";

  const activeEpisodeData =
    EPISODES.find((ep) => ep.num === selectedEpisode) ?? EPISODES[2];

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-[88vh] items-center overflow-x-clip py-14 sm:py-16 lg:py-20"
    >
      {/* Subtle Monochrome + Warm Coral Radial Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(560px circle at 74% 48%, rgba(242, 92, 84, 0.08), transparent 65%), radial-gradient(640px circle at 24% 28%, rgba(255, 255, 255, 0.03), transparent 62%)",
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Column */}
        <div className="lg:col-span-6">
          <motion.p
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0, ease: SMOOTH_EASE }}
            className="mb-4 flex items-center gap-2.5 text-sm font-medium text-[#8E96A8]"
          >
            <span>SyncPai для Android и Windows</span>
            <span className="h-3 w-px bg-white/[0.14]" />
            <span className="font-mono-code text-xs text-[#F3F5F9]">
              {primaryRelease.latestVersion}
            </span>
          </motion.p>

          <h1 className="font-display max-w-[15ch] text-[clamp(2.35rem,4.4vw,3.75rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#F3F5F9]">
            {["Смотри аниме", "и читай мангу"].map((line, idx) => (
              <span key={line} className="block overflow-hidden pb-0.5">
                <motion.span
                  className="block"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { y: 24, opacity: 0, filter: "blur(4px)" }
                  }
                  animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.54,
                    delay: 0.06 + idx * 0.07,
                    ease: SMOOTH_EASE,
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
            <span className="block overflow-hidden pb-0.5">
              <motion.span
                className="block"
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { y: 24, opacity: 0, filter: "blur(4px)" }
                }
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                transition={{
                  duration: 0.54,
                  delay: 0.2,
                  ease: SMOOTH_EASE,
                }}
              >
                вместе <span className="text-[#F25C54]">с друзьями</span>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.24, ease: SMOOTH_EASE }}
            className="mt-5 max-w-lg text-base leading-relaxed text-[#8E96A8] sm:text-lg"
          >
            Любимые тайтлы в Full HD, удобная читалка манги и синхронные комнаты
            с общим чатом и стикерами Пай-тян — бесплатно и без рекламы.
          </motion.p>

          {/* Primary Coral CTA + Secondary Link with Arrow Nudge */}
          <motion.div
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.3, ease: SMOOTH_EASE }}
            className="mt-8 flex flex-col items-start gap-3.5 sm:flex-row sm:flex-wrap sm:items-center"
          >
            <PrimaryCtaButton
              href={primaryRelease.downloadUrl}
              className="px-6 py-3.5 text-sm sm:text-base"
            >
              {isAndroid ? (
                <AndroidIcon className="h-5 w-5 shrink-0" />
              ) : (
                <WindowsIcon className="h-5 w-5 shrink-0" />
              )}
              <span>{primaryCtaText}</span>
              <Download className="h-4 w-4 shrink-0 opacity-90" />
            </PrimaryCtaButton>

            <a
              href={secondaryRelease.downloadUrl}
              className="group inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#13161F] px-4 py-3.5 text-sm font-medium text-[#8E96A8] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.16] hover:bg-[#1A1E29] hover:text-[#F3F5F9]"
            >
              {isAndroid ? (
                <WindowsIcon className="h-4 w-4 text-[#F3F5F9]" />
              ) : (
                <AndroidIcon className="h-4 w-4 text-[#F3F5F9]" />
              )}
              <span>{secondaryCtaText}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]" />
            </a>
          </motion.div>

          {/* Neutral Metrics Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.38, ease: SMOOTH_EASE }}
            className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/[0.08] pt-5"
          >
            <div>
              <p className="font-mono-code text-sm font-semibold text-[#F3F5F9]">
                &lt; 35 мс
              </p>
              <p className="text-xs text-[#8E96A8]">синхрон комнат</p>
            </div>
            <div>
              <p className="font-mono-code text-sm font-semibold text-[#F3F5F9]">
                Full HD
              </p>
              <p className="text-xs text-[#8E96A8]">плавный плеер</p>
            </div>
            <div>
              <p className="font-mono-code text-sm font-semibold text-[#F3F5F9]">
                0 рекламы
              </p>
              <p className="text-xs text-[#8E96A8]">чистый интерфейс</p>
            </div>
          </motion.div>
        </div>

        {/* Right Column: SpotlightCard Player + Gliding Pai-chan */}
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 20, scale: 0.97 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.56, delay: 0.18, ease: SMOOTH_EASE }}
          className="lg:col-span-6"
        >
          <div className="relative mx-auto max-w-[560px] overflow-visible pb-10 sm:pr-10">
            <motion.div
              style={{ y: stickerParallaxY }}
              animate={prefersReducedMotion ? undefined : { y: [-5, 5, -5] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -top-6 -left-5 z-30 hidden h-16 w-16 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#13161F] p-1 sm:block"
            >
              <img
                src={BRAND_ASSETS.stickers.hype}
                alt="Стикер Пай-тян"
                className="h-full w-full rounded-xl object-cover"
                draggable={false}
              />
            </motion.div>

            <motion.div style={{ y: playerParallaxY }}>
              <SpotlightCard className="rounded-2xl border border-white/[0.08] bg-[#13161F] p-4 hover:border-white/[0.16] sm:p-5">
                <div className="flex items-center justify-between gap-3 pb-3.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#F3F5F9]" />
                    <span className="text-xs font-medium text-[#F3F5F9]">
                      Смотрят вместе · 14:28
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {ROOM_FRIENDS.map((friend) => (
                        <span
                          key={friend.name}
                          className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#13161F] bg-[#1A1E29] text-[10px] font-semibold text-[#F3F5F9]"
                        >
                          {friend.initials}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs text-[#8E96A8]">Кира и Рен</span>
                  </div>
                </div>

                <div
                  className="relative flex aspect-[16/9] w-full flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] p-4"
                  style={{
                    background:
                      "radial-gradient(360px circle at 22% 24%, rgba(255, 255, 255, 0.05), transparent 62%), radial-gradient(320px circle at 80% 76%, rgba(242, 92, 84, 0.12), transparent 64%), linear-gradient(160deg, #1A1E29 0%, #0C0E13 100%)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-md border border-white/[0.08] bg-[#0C0E13]/85 px-2.5 py-1 text-[11px] font-medium text-[#F3F5F9]">
                      Серия {activeEpisodeData.num} · {activeEpisodeData.title}
                    </span>
                    <span className="font-mono-code rounded-md border border-white/[0.08] bg-[#0C0E13]/85 px-2 py-1 text-[10px] font-medium text-[#8E96A8]">
                      Full HD
                    </span>
                  </div>

                  <div className="my-auto flex items-center gap-3.5 py-2">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F25C54] text-[#F3F5F9]">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold text-[#F3F5F9] sm:text-lg">
                        Фрирен, провожающая в последний путь
                      </p>
                      <p className="text-xs text-[#8E96A8]">
                        Озвучка AniLibria · Русские субтитры
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.12]">
                      <div className="h-full w-[60%] rounded-full bg-[#F25C54]" />
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono-code text-[#F3F5F9]">
                        14:28{" "}
                        <span className="text-[#8E96A8]">
                          / {activeEpisodeData.duration}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#8E96A8]">
                        <Volume2 className="h-3.5 w-3.5 text-[#F3F5F9]" />
                        <span>Синхронный звук</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Smooth 200ms Episode Pills */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5 sm:pr-32">
                  <span className="text-xs text-[#8E96A8]">Эпизоды</span>
                  <div className="flex flex-wrap gap-1.5">
                    {EPISODES.map((ep) => {
                      const active = ep.num === selectedEpisode;
                      return (
                        <motion.button
                          key={ep.num}
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedEpisode(ep.num)}
                          className={`relative rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-200 ${
                            active
                              ? "border-[#F25C54] text-[#F3F5F9]"
                              : "border-transparent text-[#8E96A8] hover:border-white/[0.14] hover:bg-[#1A1E29] hover:text-[#F3F5F9]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="heroEpisodePill"
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 34,
                              }}
                              className="absolute inset-0 -z-10 rounded-lg bg-[#F25C54]"
                            />
                          )}
                          <span className="relative z-10">Серия {ep.num}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>

            {/* Pai-chan glides in at delay 0.26 before serene 6s idle float */}
            <motion.div
              style={{ y: mascotParallaxY }}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: 18 }
              }
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.54, delay: 0.26, ease: SMOOTH_EASE }}
              className="pointer-events-none absolute -right-2 -bottom-14 z-30 hidden w-44 overflow-visible sm:block sm:-right-8 sm:-bottom-14 sm:w-48 lg:-right-12 lg:-bottom-16 lg:w-56"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 -z-10 rounded-full blur-2xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(242,92,84,0.16) 0%, transparent 72%)",
                }}
              />
              <motion.div
                animate={prefersReducedMotion ? undefined : { y: [-6, 6, -6] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <PaiMascot variant="hero" className="h-auto w-full" />
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

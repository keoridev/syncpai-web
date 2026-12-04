import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Download, Play, Volume2 } from "lucide-react";
import type { ReleasesMap } from "@/shared/api";
import { BRAND_ASSETS } from "@/shared/assets";
import type { VisitorOS } from "@/shared/lib";
import { AndroidIcon, PaiMascot, Tilt3DCard, WindowsIcon } from "@/shared/ui";

interface HeroMascotStageProps {
  os: VisitorOS;
  releases: ReleasesMap;
}

const HEADLINE_LINES = [
  "Смотри аниме",
  "и читай мангу",
  "вместе с друзьями",
];

const EPISODES = [
  { num: 6, title: "Герой деревни", duration: "24:10" },
  { num: 7, title: "Как в сказке", duration: "24:10" },
  { num: 8, title: "Фрирен-истребительница", duration: "24:10" },
  { num: 9, title: "Аура Гильотина", duration: "24:10" },
];

const ROOM_FRIENDS = [
  { name: "Кира", initials: "КР", color: "#F26B5B" },
  { name: "Рен", initials: "РН", color: "#2EE6C5" },
];

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroMascotStage({ os, releases }: HeroMascotStageProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selectedEpisode, setSelectedEpisode] = useState<number>(8);

  // Serene scroll-driven depth parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const playerParallaxY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const mascotParallaxY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const stickerParallaxY = useTransform(scrollYProgress, [0, 1], [0, -64]);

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
      className="relative flex min-h-[92vh] items-center overflow-x-clip py-14 sm:py-16 lg:py-20"
    >
      {/* Real Banner Backdrop + Deep Obsidian Vignette + Pai-chan Aura */}
      <motion.div
        aria-hidden="true"
        style={{ y: bgY }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <img
          src={BRAND_ASSETS.bannerHacker}
          alt=""
          className="h-full w-full scale-105 object-cover object-center opacity-[0.22]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(58% 64% at 75% 46%, rgba(46, 230, 197, 0.14), transparent 60%), radial-gradient(46% 52% at 64% 66%, rgba(242, 107, 91, 0.14), transparent 62%), radial-gradient(76% 76% at 48% 50%, rgba(11, 13, 18, 0.52) 0%, #0B0D12 84%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0B0D12] to-transparent" />
      </motion.div>

      {/* Open Asymmetric Foreground Stage */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Column: Masked Headline + Rock-Solid Weighted CTA */}
        <div className="lg:col-span-6">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: SMOOTH_EASE }}
            className="mb-4 flex items-center gap-3 text-sm font-medium text-[#96A0B5]"
          >
            <span className="h-2 w-2 rounded-full bg-[#2EE6C5]" />
            <span>SyncPai для Android и Windows</span>
            <span className="font-mono-code text-xs text-[#F26B5B]">
              {primaryRelease.latestVersion}
            </span>
          </motion.p>

          <h1 className="font-display max-w-[15ch] text-[clamp(2.35rem,4.5vw,3.9rem)] font-extrabold leading-[1.05] tracking-tight text-[#F4F6FB]">
            {HEADLINE_LINES.map((line, idx) => (
              <span key={line} className="block overflow-hidden pb-1">
                <motion.span
                  className={
                    idx === 2
                      ? "pai-gradient-text block"
                      : "block text-[#F4F6FB]"
                  }
                  initial={{
                    y: "110%",
                    opacity: 0,
                    clipPath: "inset(0 0 100% 0)",
                  }}
                  animate={{
                    y: "0%",
                    opacity: 1,
                    clipPath: "inset(0 0 0% 0)",
                  }}
                  transition={{
                    duration: 0.7,
                    delay: 0.08 + idx * 0.1,
                    ease: SMOOTH_EASE,
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.34, ease: SMOOTH_EASE }}
            className="mt-5 max-w-lg text-base leading-relaxed text-[#96A0B5] sm:text-lg"
          >
            Любимые тайтлы в Full HD, удобная читалка манги и синхронные комнаты
            с общим чатом и стикерами Пай-тян — бесплатно и без рекламы.
          </motion.p>

          {/* Rock-Solid Primary CTA + Clean Secondary Link */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.44, ease: SMOOTH_EASE }}
            className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center"
          >
            <motion.a
              href={primaryRelease.downloadUrl}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.25, ease: SMOOTH_EASE }}
              className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#FF8E80]/30 bg-[#F26B5B] px-6 py-4 text-sm font-semibold text-[#F4F6FB] transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#FF9F92]/50 hover:bg-[#FF7F70] sm:text-base"
            >
              {isAndroid ? (
                <AndroidIcon className="h-5 w-5 shrink-0" />
              ) : (
                <WindowsIcon className="h-5 w-5 shrink-0" />
              )}
              <span>{primaryCtaText}</span>
              <Download className="h-4 w-4 shrink-0 opacity-90" />
            </motion.a>

            <a
              href={secondaryRelease.downloadUrl}
              className="inline-flex items-center gap-2 rounded-xl border border-transparent px-3 py-2 text-sm font-medium text-[#96A0B5] transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.1] hover:bg-white/[0.03] hover:text-[#F4F6FB]"
            >
              {isAndroid ? (
                <WindowsIcon className="h-4 w-4 text-[#2EE6C5]" />
              ) : (
                <AndroidIcon className="h-4 w-4 text-[#2EE6C5]" />
              )}
              <span>{secondaryCtaText}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </motion.div>

          {/* Live Metrics Strip */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.54, ease: SMOOTH_EASE }}
            className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/[0.07] pt-5"
          >
            <div>
              <p className="font-mono-code text-sm font-semibold text-[#2EE6C5]">
                &lt; 35 мс
              </p>
              <p className="text-xs text-[#96A0B5]">синхрон комнат</p>
            </div>
            <div>
              <p className="font-mono-code text-sm font-semibold text-[#F4F6FB]">
                Full HD
              </p>
              <p className="text-xs text-[#96A0B5]">плавный плеер</p>
            </div>
            <div>
              <p className="font-mono-code text-sm font-semibold text-[#F26B5B]">
                0 рекламы
              </p>
              <p className="text-xs text-[#96A0B5]">чистый интерфейс</p>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Serene Glass Player + Unclipped Pai-chan */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.18, ease: SMOOTH_EASE }}
          className="lg:col-span-6"
        >
          <div className="relative mx-auto max-w-[560px] overflow-visible pb-10 sm:pr-10">
            {/* Serene Floating Sticker */}
            <motion.div
              style={{ y: stickerParallaxY }}
              animate={{ y: [-5, 5, -5] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -top-6 -left-5 z-30 hidden h-16 w-16 overflow-hidden rounded-2xl border border-white/[0.14] bg-[#131720] p-1 sm:block"
            >
              <img
                src={BRAND_ASSETS.stickers.hype}
                alt="Стикер Пай-тян"
                className="h-full w-full rounded-xl object-cover"
                draggable={false}
              />
            </motion.div>

            {/* Rock-Solid Dark-Glass Player Window */}
            <motion.div style={{ y: playerParallaxY }}>
              <Tilt3DCard className="rounded-2xl border border-white/[0.1] bg-[#131720]/88 p-4 backdrop-blur-xl hover:border-white/[0.16] sm:p-5">
                <div className="flex items-center justify-between gap-3 pb-3.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#2EE6C5]" />
                    <span className="text-xs font-medium text-[#F4F6FB]">
                      Смотрят вместе · 14:28
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {ROOM_FRIENDS.map((friend) => (
                        <span
                          key={friend.name}
                          className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#131720] text-[10px] font-bold text-[#0B0D12]"
                          style={{ backgroundColor: friend.color }}
                        >
                          {friend.initials}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs text-[#96A0B5]">Кира и Рен</span>
                  </div>
                </div>

                {/* Active Player Viewport */}
                <div className="relative flex aspect-[16/9] w-full flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] p-4">
                  <img
                    src={BRAND_ASSETS.bannerHacker}
                    alt="Кадр плеера SyncPai"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-55"
                    draggable={false}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D12]/92 via-[#0B0D12]/35 to-[#0B0D12]/60"
                  />

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="rounded-md bg-[#0B0D12]/75 px-2.5 py-1 text-[11px] font-medium text-[#F4F6FB] backdrop-blur-sm">
                      Серия {activeEpisodeData.num} · {activeEpisodeData.title}
                    </span>
                    <span className="font-mono-code rounded-md bg-[#0B0D12]/75 px-2 py-1 text-[10px] font-semibold text-[#2EE6C5] backdrop-blur-sm">
                      Full HD
                    </span>
                  </div>

                  <div className="relative z-10 my-auto flex items-center gap-3.5 py-2">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F26B5B] text-[#F4F6FB]">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold text-[#F4F6FB] sm:text-lg">
                        Фрирен, провожающая в последний путь
                      </p>
                      <p className="text-xs text-[#96A0B5]">
                        Озвучка AniLibria · Русские субтитры
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 space-y-1.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.16]">
                      <div
                        className="h-full w-[60%] rounded-full"
                        style={{
                          background:
                            "linear-gradient(90deg, #F26B5B 0%, #2EE6C5 100%)",
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono-code text-[#F4F6FB]">
                        14:28{" "}
                        <span className="text-[#96A0B5]">
                          / {activeEpisodeData.duration}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#96A0B5]">
                        <Volume2 className="h-3.5 w-3.5 text-[#2EE6C5]" />
                        <span>Синхронный звук</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Clean Episode Strip (unobstructed) */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3.5 sm:pr-32">
                  <span className="text-xs text-[#96A0B5]">Эпизоды</span>
                  <div className="flex flex-wrap gap-1.5">
                    {EPISODES.map((ep) => {
                      const active = ep.num === selectedEpisode;
                      return (
                        <motion.button
                          key={ep.num}
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedEpisode(ep.num)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            active
                              ? "border-[#F26B5B] bg-[#F26B5B] text-[#F4F6FB]"
                              : "border-transparent text-[#96A0B5] hover:border-white/[0.1] hover:bg-white/[0.05] hover:text-[#F4F6FB]"
                          }`}
                        >
                          Серия {ep.num}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </Tilt3DCard>
            </motion.div>

            {/* Serene Ambient Floating Pai-chan (6s easeInOut, zero wobble) */}
            <motion.div
              style={{ y: mascotParallaxY }}
              className="pointer-events-none absolute -right-2 -bottom-14 z-30 hidden w-44 overflow-visible sm:block sm:-right-8 sm:-bottom-14 sm:w-48 lg:-right-12 lg:-bottom-16 lg:w-56"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 -z-10 rounded-full blur-2xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(46,230,197,0.26) 0%, rgba(242,107,91,0.2) 55%, transparent 75%)",
                }}
              />
              <motion.div
                animate={{ y: [-6, 6, -6] }}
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

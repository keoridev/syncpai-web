import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Download, Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { ReleasesMap } from "@/shared/api";
import { BRAND_ASSETS } from "@/shared/assets";
import type { VisitorOS } from "@/shared/lib";
import {
  AndroidIcon,
  PaiMascot,
  PrimaryCtaButton,
  WindowsIcon,
  YouTubeAnimeBackdrop,
  type YouTubeAnimePlayerHandle,
} from "@/shared/ui";

interface HeroMascotStageProps {
  os: VisitorOS;
  releases: ReleasesMap;
}

// TOHO animation — 『葬送のフリーレン』ノンクレジットOP (YOASOBI「勇者」)
const FRIEREN_OP_VIDEO_ID = "QoGM9hCxr4k";

const EPISODES = [
  { num: 6, title: "Герой деревни", seekSec: 4 },
  { num: 7, title: "Как в сказке", seekSec: 26 },
  { num: 8, title: "Фрирен-истребительница", seekSec: 52 },
  { num: 9, title: "Аура Гильотина", seekSec: 68 },
];

/*
  Страница манги 600×560. Три панели с косыми краями, как в настоящей раскладке.
  Те же точки используются и для clip-path, и для SVG-рамок, чтобы контур
  ложился ровно по краю панели.
*/
const PAGE_W = 600;
const PAGE_H = 560;
const PANELS = {
  player: [
    [0, 0],
    [600, 0],
    [600, 262],
    [0, 300],
  ],
  chat: [
    [0, 320],
    [318, 308],
    [296, 560],
    [0, 560],
  ],
  pai: [
    [338, 306],
    [600, 282],
    [600, 560],
    [316, 560],
  ],
} as const;

type PanelId = keyof typeof PANELS;

const toClip = (pts: readonly (readonly number[])[]) =>
  `polygon(${pts
    .map(([x, y]) => `${((x / PAGE_W) * 100).toFixed(2)}% ${((y / PAGE_H) * 100).toFixed(2)}%`)
    .join(", ")})`;

const toPath = (pts: readonly (readonly number[])[]) =>
  `M${pts.map(([x, y]) => `${x} ${y}`).join(" L")} Z`;

// Хронология одной сцены загрузки (секунды)
const T = {
  frames: 0.25,
  frameStep: 0.18,
  paiJump: 1.05,
  chat: 1.5,
};

function fmt(sec: number) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

export function HeroMascotStage({ os, releases }: HeroMascotStageProps) {
  const reduced = useReducedMotion();
  const [selectedEpisode, setSelectedEpisode] = useState(8);
  const [seconds, setSeconds] = useState(868);
  const [chatStep, setChatStep] = useState(reduced ? 3 : 0);
  const [isPlaying, setIsPlaying] = useState(!reduced);
  const [isMuted, setIsMuted] = useState(true);

  const playerRef = useRef<YouTubeAnimePlayerHandle | null>(null);

  const isAndroid = os === "android";
  const primaryRelease = isAndroid ? releases.android : releases.windows;
  const secondaryRelease = isAndroid ? releases.windows : releases.android;

  const episode = EPISODES.find((ep) => ep.num === selectedEpisode) ?? EPISODES[2];

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      playerRef.current?.pause();
    } else {
      setIsPlaying(true);
      playerRef.current?.play();
    }
  };

  const handleToggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      setIsPlaying(true);
      playerRef.current?.unMute();
    } else {
      setIsMuted(true);
      playerRef.current?.mute();
    }
  };

  const handleSelectEpisode = (ep: (typeof EPISODES)[number]) => {
    setSelectedEpisode(ep.num);
    setIsPlaying(true);
    playerRef.current?.seekTo(ep.seekSec);
  };

  // Таймкод в плеере идёт по-настоящему, пока видео играет
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(
      () => setSeconds((s) => (s >= 1450 ? 868 : s + 1)),
      1000
    );
    return () => window.clearInterval(id);
  }, [isPlaying]);

  // Маленький диалог в нижней панели: «печатает…» → реплика → ответ
  useEffect(() => {
    if (reduced) return;
    const timers = [
      window.setTimeout(() => setChatStep(1), T.chat * 1000),
      window.setTimeout(() => setChatStep(2), T.chat * 1000 + 900),
      window.setTimeout(() => setChatStep(3), T.chat * 1000 + 2300),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [reduced]);

  // Пай-тян чуть наклоняется в сторону курсора
  const pageRef = useRef<HTMLDivElement | null>(null);
  const pointerX = useMotionValue(0);
  const lean = useSpring(useTransform(pointerX, [-1, 1], [-4, 4]), {
    stiffness: 120,
    damping: 14,
  });
  const handlePointer = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = pageRef.current?.getBoundingClientRect();
    if (!r) return;
    pointerX.set(((e.clientX - r.left) / r.width) * 2 - 1);
  };

  const frameDelay = (id: PanelId) =>
    T.frames + (["player", "chat", "pai"] as PanelId[]).indexOf(id) * T.frameStep;

  return (
    <section
      id="top"
      className="relative overflow-x-clip pt-12 pb-16 sm:pt-16 lg:pt-20 lg:pb-24"
      onPointerMove={handlePointer}
    >
      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Текст */}
        <div className="lg:col-span-5">
          <p className="mb-6 text-sm text-[#9AABB8]">
            SyncPai для Android и Windows, версия{" "}
            <span className="font-mono-code text-[#F3ECE6]">
              {primaryRelease.latestVersion}
            </span>
          </p>

          <h1 className="font-display text-[clamp(2rem,3.35vw,3.05rem)] leading-[1.1] whitespace-nowrap text-[#F3ECE6]">
            {["Смотри аниме,", "читай мангу,", "зови друзей."].map((line, i) => (
              <motion.span
                key={line}
                className="block origin-left"
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.18, rotate: -2.5 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={
                  reduced
                    ? { duration: 0.3 }
                    : { type: "spring", stiffness: 700, damping: 26, delay: i * 0.09 }
                }
              >
                {line}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.45 }}
            className="mt-6 max-w-md text-base leading-relaxed text-[#9AABB8] sm:text-lg"
          >
            Тайтлы в Full HD, читалка манги и комнаты, где пауза и перемотка
            происходят у всех сразу. Бесплатно и без рекламы.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.55 }}
            className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center"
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
              <span>{isAndroid ? "Скачать APK" : "Скачать для Windows"}</span>
              <Download className="h-4 w-4 shrink-0" />
            </PrimaryCtaButton>

            <a
              href={secondaryRelease.downloadUrl}
              className="inline-flex items-center gap-2 py-2 text-sm font-medium text-[#9AABB8] underline decoration-[#9AABB8]/40 decoration-wavy decoration-1 underline-offset-[6px] transition-colors hover:text-[#F3ECE6] hover:decoration-[#3FE3CF]"
            >
              {isAndroid ? (
                <WindowsIcon className="h-4 w-4" />
              ) : (
                <AndroidIcon className="h-4 w-4" />
              )}
              <span>{isAndroid ? "или версия для Windows" : "или APK для Android"}</span>
            </a>
          </motion.div>

          {os !== "android" && os !== "windows" && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.7 }}
              className="mt-5 max-w-md border-l-2 border-[#FF8A80] pl-3 text-sm leading-relaxed text-[#9AABB8]"
            >
              {os === "apple"
                ? "На iPhone и Mac SyncPai пока не работает. Есть версии для Android и Windows: ссылку можно открыть на другом устройстве."
                : "SyncPai пока есть только для Android и Windows."}
            </motion.p>
          )}
        </div>

        {/* Страница манги */}
        <div className="lg:col-span-7">
          <motion.div
            ref={pageRef}
            className="relative mx-auto w-full max-w-[600px]"
            style={{ aspectRatio: `${PAGE_W} / ${PAGE_H}` }}
            // лёгкая «тряска камеры» в момент, когда Пай-тян приземляется
            animate={reduced ? undefined : { x: [0, 0, -4, 4, -2, 0], y: [0, 0, 3, -2, 1, 0] }}
            transition={{ duration: 0.32, delay: T.paiJump + 0.22, times: [0, 0.01, 0.3, 0.55, 0.8, 1] }}
          >
            {/* Панель 1 — плеер с реальным опенингом */}
            <Panel id="player" delay={frameDelay("player")} reduced={!!reduced}>
              {/* Фоллбек-фон */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(170deg, #0A4654 0%, #29323C 58%, #1E252D 100%)",
                }}
              />

              {/* Реальный аниме-опенинг Фрирен без титров (TOHO animation) */}
              <div className="absolute inset-x-0 top-0 h-[54%] overflow-hidden">
                <YouTubeAnimeBackdrop
                  ref={playerRef}
                  playerId="hero-frieren"
                  videoId={FRIEREN_OP_VIDEO_ID}
                  title="Фрирен, провожающая в последний путь — опенинг"
                  startSeconds={4}
                  autoPlay={!reduced}
                  frameClassName="absolute top-1/2 left-1/2 aspect-video w-[122%] -translate-x-1/2 -translate-y-1/2"
                  onPlayingChange={setIsPlaying}
                  onMutedChange={setIsMuted}
                />
                {/* Только тонкая подложка у верхнего и нижнего края — центр кадра полностью открыт */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(14,19,24,0.48) 0%, rgba(14,19,24,0) 26%, rgba(14,19,24,0) 62%, rgba(14,19,24,0.78) 100%)",
                  }}
                />
              </div>

              {/* Интерфейс плеера поверх видео */}
              <div className="absolute inset-x-0 top-0 z-10 flex h-[46%] flex-col justify-between p-[3.5%]">
                <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={episode.num}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 6 }}
                      transition={{ duration: 0.18 }}
                      className="truncate rounded bg-[#0E1318]/70 px-2 py-0.5 text-[#F3ECE6] backdrop-blur-xs"
                    >
                      Серия {episode.num}: {episode.title}
                    </motion.span>
                  </AnimatePresence>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded bg-[#0E1318]/70 px-2 py-0.5 text-[#F3ECE6] backdrop-blur-xs">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isPlaying ? "animate-pulse bg-[#3FE3CF]" : "bg-[#9AABB8]"
                      }`}
                    />
                    Кира и Рен смотрят с тобой
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label={isPlaying ? "Поставить на паузу" : "Воспроизвести опенинг"}
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0E1318] bg-[#3FE3CF] text-[#1E252D] shadow-[2px_2px_0_0_#0E1318] transition-transform hover:scale-105 active:scale-95 sm:h-9 sm:w-9"
                    >
                      {isPlaying ? (
                        <Pause className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={isMuted ? "Включить звук" : "Выключить звук"}
                      className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#F3ECE6]/25 bg-[#0E1318]/75 px-2.5 text-[11px] font-medium text-[#F3ECE6] backdrop-blur-xs transition-colors hover:border-[#3FE3CF] hover:text-[#3FE3CF]"
                    >
                      {isMuted ? (
                        <>
                          <VolumeX className="h-3.5 w-3.5" />
                          <span>Звук</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5 text-[#3FE3CF]" />
                          <span>Со звуком</span>
                        </>
                      )}
                    </button>

                    <p className="font-display truncate text-xs leading-tight text-[#F3ECE6] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] sm:text-sm">
                      Фрирен · OP 1 «Yuusha»
                    </p>
                  </div>

                  <div className="w-[86%]">
                    <div className="h-[3px] w-full bg-[#F3ECE6]/25">
                      <div
                        className="h-full bg-[#3FE3CF] transition-[width] duration-1000 ease-linear"
                        style={{ width: `${(seconds / 1450) * 100}%` }}
                      />
                    </div>
                    <p className="font-mono-code mt-1 text-[10px] text-[#D2DCE4] drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] sm:text-[11px]">
                      <span className="text-[#F3ECE6]">{fmt(seconds)}</span> из 24:10
                    </p>
                  </div>
                </div>
              </div>
            </Panel>

            {/* Панель 2 — чат пузырями */}
            <Panel id="chat" delay={frameDelay("chat")} reduced={!!reduced}>
              <div className="absolute inset-0 bg-[#29323C]" />
              <div className="absolute top-[60%] right-[52%] bottom-[4%] left-[4%] flex flex-col justify-end gap-2 pl-2">
                <AnimatePresence>
                  {chatStep === 1 && (
                    <Bubble key="typing" who="Кира">
                      <TypingDots />
                    </Bubble>
                  )}
                  {chatStep >= 2 && (
                    <Bubble key="kira" who="Кира">
                      Готовы к 14:28? Сейчас будет сцена!
                    </Bubble>
                  )}
                  {chatStep >= 3 && (
                    <Bubble key="ren" who="Рен" sticker={BRAND_ASSETS.stickers.hype}>
                      Да!!
                    </Bubble>
                  )}
                </AnimatePresence>
              </div>
            </Panel>

            {/* Панель 3 — фон для Пай-тян */}
            <Panel id="pai" delay={frameDelay("pai")} reduced={!!reduced}>
              <div className="absolute inset-0 bg-[#0A4654]" />
              <motion.div
                className="absolute top-[50%] right-0 bottom-0 left-[52%]"
                initial={{ opacity: 0 }}
                animate={reduced ? { opacity: 0.6 } : { opacity: [0, 1, 0.55] }}
                transition={{ duration: 1.1, delay: T.paiJump, times: [0, 0.2, 1] }}
              >
                <div
                  className={`speedlines absolute -inset-[30%] ${reduced ? "" : "speedlines-live"}`}
                  style={{ transformOrigin: "50% 60%" }}
                />
              </motion.div>
            </Panel>

            {/* Контуры панелей рисуются «пером» */}
            <svg
              viewBox={`0 0 ${PAGE_W} ${PAGE_H}`}
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              aria-hidden="true"
            >
              {(Object.keys(PANELS) as PanelId[]).map((id) => (
                <motion.path
                  key={id}
                  d={toPath(PANELS[id])}
                  fill="none"
                  stroke="#F3ECE6"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, delay: frameDelay(id), ease: [0.6, 0, 0.3, 1] }}
                />
              ))}
            </svg>

            {/* Пай-тян выпрыгивает из нижней правой панели, ломая рамку */}
            <motion.div
              className="pointer-events-none absolute -right-[5%] -bottom-[2%] z-20 w-[54%]"
              style={{ transformOrigin: "50% 100%" }}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: "40%", scaleX: 1.2, scaleY: 0.7 }}
              animate={
                reduced
                  ? { opacity: 1 }
                  : {
                      opacity: [0, 1, 1, 1, 1],
                      y: ["40%", "-14%", "2%", "0%", "0%"],
                      scaleX: [1.2, 0.88, 1.12, 0.97, 1],
                      scaleY: [0.7, 1.16, 0.88, 1.03, 1],
                    }
              }
              transition={{
                duration: 0.7,
                delay: T.paiJump,
                times: [0, 0.4, 0.62, 0.82, 1],
                ease: "easeOut",
              }}
            >
              <motion.div style={{ rotate: lean, transformOrigin: "50% 100%" }}>
                <PaiMascot variant="hero" className="h-auto w-full drop-shadow-[6px_6px_0_#0E1318]" />
              </motion.div>
            </motion.div>

            {/* Звук удара — как надпись в манге */}
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute top-[44%] right-[36%] z-30 font-display text-[clamp(1.4rem,3.4vw,2.4rem)] text-[#FF8A80] select-none"
              style={{
                WebkitTextStroke: "2px #0E1318",
                paintOrder: "stroke fill",
              }}
              initial={{ opacity: 0, scale: 0, rotate: -24 }}
              animate={
                reduced
                  ? { opacity: 1, scale: 1, rotate: -12 }
                  : { opacity: 1, scale: [0, 1.35, 1], rotate: [-24, -8, -12] }
              }
              transition={{ duration: 0.4, delay: T.paiJump + 0.22, ease: "easeOut" }}
            >
              ジャーン!
            </motion.span>
          </motion.div>

          {/* Переключатель серий под страницей */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 1.2 }}
            className="mx-auto mt-6 flex max-w-[600px] flex-wrap items-center gap-2 text-xs"
          >
            <span className="mr-1 text-[#9AABB8]">Переключи серию:</span>
            {EPISODES.map((ep) => {
              const active = ep.num === selectedEpisode;
              return (
                <button
                  key={ep.num}
                  type="button"
                  onClick={() => handleSelectEpisode(ep)}
                  aria-pressed={active}
                  className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border-2 px-3 font-medium transition-[transform,box-shadow,background-color,color] duration-150 ${
                    active
                      ? "-translate-x-[2px] -translate-y-[2px] border-[#0E1318] bg-[#F3ECE6] text-[#1E252D] shadow-[3px_3px_0_0_#FF8A80]"
                      : "border-[#F3ECE6]/15 text-[#9AABB8] hover:border-[#F3ECE6]/40 hover:text-[#F3ECE6]"
                  }`}
                >
                  {ep.num}
                </button>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Panel({
  id,
  delay,
  reduced,
  children,
}: {
  id: PanelId;
  delay: number;
  reduced: boolean;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{ clipPath: toClip(PANELS[id]) }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduced ? 0.2 : 0.35, delay: reduced ? 0 : delay + 0.35 }}
    >
      {children}
    </motion.div>
  );
}

function Bubble({
  who,
  sticker,
  children,
}: {
  who: string;
  sticker?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
      transition={{ type: "spring", stiffness: 600, damping: 20 }}
      style={{ transformOrigin: "0% 100%" }}
      className="flex items-end gap-1.5"
    >
      <div className="speech max-w-full px-3 py-1.5 text-[11px] leading-snug font-medium sm:text-[13px]">
        <span className="mr-1 font-bold">{who}:</span>
        {children}
      </div>
      {sticker && (
        <motion.img
          src={sticker}
          alt=""
          draggable={false}
          initial={{ rotate: -30, scale: 0 }}
          animate={{ rotate: 8, scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 12, delay: 0.15 }}
          className="h-8 w-8 shrink-0 rounded-md border-2 border-[#0E1318] object-cover sm:h-10 sm:w-10"
        />
      )}
    </motion.div>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-[3px] align-middle">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-[#1E252D]"
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.12 }}
        />
      ))}
    </span>
  );
}

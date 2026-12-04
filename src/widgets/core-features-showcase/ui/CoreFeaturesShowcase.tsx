import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Film,
  Heart,
  SlidersHorizontal,
  Sparkles,
  Users,
} from "lucide-react";
import { BRAND_ASSETS } from "@/shared/assets";
import { PaiMascot, type PaiMascotVariant } from "@/shared/ui";

type VideoFeatureId =
  | "player"
  | "manga"
  | "room"
  | "profile"
  | "bounty";

interface VideoFeatureTab {
  id: VideoFeatureId;
  tabLabel: string;
  headline: string;
  description: string;
  videoSrc: string;
  mascot: PaiMascotVariant;
  icon: typeof SlidersHorizontal;
  accent: string;
}

const VIDEO_FEATURES: VideoFeatureTab[] = [
  {
    id: "player",
    tabLabel: "Плеер под тебя",
    headline: "Свайпы яркости и громкости, настройка кнопок под себя",
    description:
      "Меняй яркость и звук свайпами по экрану и расставляй кнопки плеера так, как удобно именно тебе.",
    videoSrc: "/demos/player-gestures.webm",
    mascot: "happy",
    icon: SlidersHorizontal,
    accent: "#F26B5B",
  },
  {
    id: "manga",
    tabLabel: "Из аниме — сразу в мангу",
    headline: "Досмотрел сезон — читай продолжение в том же окне",
    description:
      "Не нужно искать главу на сторонних сайтах: открывай мангу прямо из карточки тайтла и продолжай сюжет без пауз.",
    videoSrc: "/demos/anime-to-manga.webm",
    mascot: "mangaReading",
    icon: BookOpen,
    accent: "#2EE6C5",
  },
  {
    id: "room",
    tabLabel: "Комната с другом без мороки",
    headline: "Смотрите вместе, секунда в секунду",
    description:
      "Создай комнату в один клик, скинь ссылку другу — пауза, перемотка и стикеры Пай-тян синхронизируются мгновенно.",
    videoSrc: "/demos/watch-together.webm",
    mascot: "watch",
    icon: Users,
    accent: "#F26B5B",
  },
  {
    id: "profile",
    tabLabel: "Профиль, история и витрина артов",
    headline: "Вся история просмотров, Duo-профиль и витрина иллюстраций",
    description:
      "Сохраняй каждый просмотренный тайтл, оформляй персональную витрину любимых артов и делись профилем с друзьями.",
    videoSrc: "/demos/profile-showcase.webm",
    mascot: "syncSuccess",
    icon: Heart,
    accent: "#2EE6C5",
  },
  {
    id: "bounty",
    tabLabel: "Заказ фич за донат",
    headline: "Нужна особая функция? Закажи её напрямую",
    description:
      "Предлагай свои идеи и поддерживай разработку рублём — самые востребованные фичи попадают в следующие обновления SyncPai.",
    videoSrc: "/demos/feature-bounty.webm",
    mascot: "mangaHype",
    icon: Sparkles,
    accent: "#F26B5B",
  },
];

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function VideoStagePlayer({ feature }: { feature: VideoFeatureTab }) {
  const [videoFailed, setVideoFailed] = useState(false);

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0B0D12]">
      {!videoFailed ? (
        <video
          key={feature.videoSrc}
          src={feature.videoSrc}
          autoPlay
          loop
          muted
          playsInline
          onError={() => setVideoFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        /* Graceful Static Fallback using real assets/banners/ + Pai-chan */
        <div className="relative flex h-full w-full flex-col justify-between p-5 sm:p-7">
          <img
            src={BRAND_ASSETS.bannerHacker}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40"
            draggable={false}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0B0D12]/95 via-[#0B0D12]/65 to-[#0B0D12]/35"
          />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#0B0D12]/80 px-3 py-1 text-xs font-medium text-[#F4F6FB] backdrop-blur-sm">
              <Film className="h-3.5 w-3.5 text-[#2EE6C5]" />
              <span>{feature.tabLabel}</span>
            </span>
            <span className="font-mono-code rounded-md border border-white/[0.08] bg-[#0B0D12]/80 px-2.5 py-1 text-[11px] text-[#96A0B5]">
              {feature.videoSrc.replace("/demos/", "")}
            </span>
          </div>

          <div className="relative z-10 my-auto flex flex-col items-center gap-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-md text-center sm:text-left">
              <p className="font-display text-xl font-bold leading-snug text-[#F4F6FB] sm:text-2xl">
                {feature.headline}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[#96A0B5] sm:text-sm">
                {feature.description}
              </p>
            </div>

            <motion.div
              animate={{ y: [-5, 5, -5] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="h-32 w-32 shrink-0 sm:h-40 sm:w-40"
            >
              <PaiMascot variant={feature.mascot} className="h-full w-full" />
            </motion.div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs text-[#96A0B5]">
            <span>Демо-запись интерфейса SyncPai</span>
            <span className="font-mono-code text-[#2EE6C5]">Full HD</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function CoreFeaturesShowcase() {
  const [activeId, setActiveId] = useState<VideoFeatureId>("player");
  const current =
    VIDEO_FEATURES.find((item) => item.id === activeId) ?? VIDEO_FEATURES[0];

  return (
    <section
      id="capabilities"
      className="relative border-b border-white/[0.07] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#F4F6FB] sm:text-5xl">
            Всё, что умеет <span className="pai-gradient-text">SyncPai</span>
          </h2>
          <p className="mt-3 text-base text-[#96A0B5] sm:text-lg">
            Выбери нужную возможность — посмотри, как работают жесты плеера,
            переход в мангу, совместные комнаты, витрина артов и заказ новых
            функций.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left: 5 Rock-Solid Feature Tabs */}
          <div
            role="tablist"
            aria-label="Возможности SyncPai"
            className="space-y-2.5 lg:col-span-5"
          >
            {VIDEO_FEATURES.map((feature) => {
              const Icon = feature.icon;
              const isSelected = feature.id === activeId;

              return (
                <motion.button
                  key={feature.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                  onClick={() => setActiveId(feature.id)}
                  className={`w-full rounded-2xl border px-4 py-4 text-left transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-5 ${
                    isSelected
                      ? "border-[#F26B5B]/55 bg-[#131720]"
                      : "border-white/[0.07] bg-transparent hover:border-white/[0.16] hover:bg-[#131720]/60"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#0B0D12]"
                      style={{
                        color: isSelected ? feature.accent : "#96A0B5",
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-display text-base font-bold text-[#F4F6FB]">
                      {feature.tabLabel}
                    </span>
                  </div>

                  {isSelected && (
                    <motion.p
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                      className="mt-2.5 pl-11 text-xs leading-relaxed text-[#96A0B5] sm:text-sm"
                    >
                      {feature.description}
                    </motion.p>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Right: Video Showcase Theater */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                className="rounded-2xl border border-white/[0.08] bg-[#131720] p-4 sm:p-6"
              >
                <VideoStagePlayer feature={current} />

                <div className="mt-5 border-t border-white/[0.07] pt-4">
                  <h3 className="font-display text-lg font-bold text-[#F4F6FB] sm:text-xl">
                    {current.headline}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#96A0B5]">
                    {current.description}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

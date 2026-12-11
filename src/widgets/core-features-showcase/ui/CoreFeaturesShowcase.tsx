import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  Check,
  Copy,
  Film,
  Heart,
  SlidersHorizontal,
  Sparkles,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  PaiMascot,
  RevealItem,
  SectionReveal,
  SpotlightCard,
  type PaiMascotVariant,
} from "@/shared/ui";

type VideoFeatureId = "player" | "manga" | "room" | "profile" | "bounty";

interface VideoFeatureTab {
  id: VideoFeatureId;
  tabLabel: string;
  headline: string;
  description: string;
  videoSrc: string;
  mascot: PaiMascotVariant;
  icon: typeof SlidersHorizontal;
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
  },
];

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function InteractivePreviewControls({ featureId }: { featureId: VideoFeatureId }) {
  // Player controls state
  const [playerMode, setPlayerMode] = useState<"brightness" | "volume" | "skip">(
    "brightness"
  );
  // Manga jump & reader state
  const [mangaJumped, setMangaJumped] = useState(false);
  const [readerMode, setReaderMode] = useState<"vertical" | "paged">("vertical");
  // Room state
  const [roomCopied, setRoomCopied] = useState(false);
  const [roomPaused, setRoomPaused] = useState(false);
  // Profile state
  const [profileTab, setProfileTab] = useState<"showcase" | "history" | "duo">(
    "showcase"
  );
  // Bounty votes state
  const [votes, setVotes] = useState(142);
  const [voted, setVoted] = useState(false);

  if (featureId === "player") {
    const statusMap = {
      brightness: { label: "Яркость экрана", value: "78%", percent: 78 },
      volume: { label: "Громкость плеера", value: "64%", percent: 64 },
      skip: { label: "Пропуск опенинга", value: "+85 сек", percent: 100 },
    };
    const current = statusMap[playerMode];

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "brightness", label: "Свайп яркости" },
              { id: "volume", label: "Свайп громкости" },
              { id: "skip", label: "Пропуск OP" },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setPlayerMode(pill.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                playerMode === pill.id
                  ? "border-[#3FE3CF] bg-[#3FE3CF] text-[#1E252D]"
                  : "border-white/[0.08] bg-[#1E252D] text-[#9AABB8] hover:border-white/[0.16] hover:text-[#F3ECE6]"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="rounded-md border border-white/[0.08] bg-[#1E252D] px-3.5 py-2.5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-[#9AABB8]">{current.label}</span>
            <span className="font-mono-code font-medium text-[#F3ECE6]">
              {current.value}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
            <motion.div
              animate={{ width: `${current.percent}%` }}
              transition={{ duration: 0.28, ease: SMOOTH_EASE }}
              className="h-full rounded-full bg-[#3FE3CF]"
            />
          </div>
        </div>
      </div>
    );
  }

  if (featureId === "manga") {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMangaJumped((prev) => !prev)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
              mangaJumped
                ? "border-[#3FE3CF] bg-[#3FE3CF] text-[#1E252D]"
                : "border-white/[0.08] bg-[#1E252D] text-[#F3ECE6] hover:border-white/[0.16]"
            }`}
          >
            {mangaJumped
              ? "Открыта глава 61 (после финала)"
              : "Перейти к главе 61"}
          </button>

          <button
            type="button"
            onClick={() =>
              setReaderMode((prev) =>
                prev === "vertical" ? "paged" : "vertical"
              )
            }
            className="rounded-lg border border-white/[0.08] bg-[#1E252D] px-3 py-1.5 text-xs font-medium text-[#9AABB8] transition-colors duration-200 hover:border-white/[0.16] hover:text-[#F3ECE6]"
          >
            Режим: {readerMode === "vertical" ? "Вертикально" : "Постранично"}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-md border border-white/[0.08] bg-[#1E252D] px-3.5 py-2.5 text-xs">
          <span className="text-[#F3ECE6]">
            {mangaJumped
              ? "Читалка манги, Глава 61, стр. 1 / 22"
              : "Серия 28 завершена, Готов переход к манге"}
          </span>
          <span className="text-[#9AABB8]">
            {readerMode === "vertical" ? "Лента" : "Страницы"}
          </span>
        </div>
      </div>
    );
  }

  if (featureId === "room") {
    const handleCopyRoom = async () => {
      try {
        await navigator.clipboard.writeText("https://syncpai.app/room/KIRA-88");
        setRoomCopied(true);
        toast.success("Ссылка на комнату скопирована");
        window.setTimeout(() => setRoomCopied(false), 1800);
      } catch {
        toast.error("Не удалось скопировать ссылку");
      }
    };

    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/[0.08] bg-[#1E252D] px-3.5 py-2.5">
        <span className="font-mono-code text-xs text-[#F3ECE6]">
          syncpai.app/room/KIRA-88, {roomPaused ? "Пауза" : "Синхронно"}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setRoomPaused((p) => !p)}
            className="rounded-lg border border-white/[0.08] bg-[#29323C] px-2.5 py-1 text-xs font-medium text-[#9AABB8] transition-colors hover:border-white/[0.16] hover:text-[#F3ECE6]"
          >
            {roomPaused ? "Возобновить" : "Пауза"}
          </button>
          <button
            type="button"
            onClick={handleCopyRoom}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3FE3CF] px-2.5 py-1 text-xs font-medium text-[#1E252D] transition-colors hover:bg-[#74EEDE]"
          >
            {roomCopied ? (
              <Check className="h-3 w-3" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            <span>{roomCopied ? "Скопировано" : "Копировать"}</span>
          </button>
        </div>
      </div>
    );
  }

  if (featureId === "profile") {
    const info = {
      showcase: "Закреплено 4 любимых арта, Публичная витрина открыта",
      history: "128 просмотренных серий, Прогресс синхронизирован",
      duo: "Duo-связка: Кира × Рен, 142 дня вместе",
    }[profileTab];

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "showcase", label: "Витрина артов" },
              { id: "history", label: "История" },
              { id: "duo", label: "Duo-профиль" },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setProfileTab(pill.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                profileTab === pill.id
                  ? "border-[#3FE3CF] bg-[#3FE3CF] text-[#1E252D]"
                  : "border-white/[0.08] bg-[#1E252D] text-[#9AABB8] hover:border-white/[0.16] hover:text-[#F3ECE6]"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
        <p className="rounded-md border border-white/[0.08] bg-[#1E252D] px-3.5 py-2.5 text-xs text-[#F3ECE6]">
          {info}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/[0.08] bg-[#1E252D] px-3.5 py-2.5">
      <div className="text-xs">
        <span className="font-medium text-[#F3ECE6]">
          Режим «Картинка в картинке»
        </span>
        <span className="ml-2 text-[#9AABB8]">{votes} голосов</span>
      </div>
      <button
        type="button"
        onClick={() => {
          if (voted) return;
          setVoted(true);
          setVotes((v) => v + 1);
          toast.success("Голос за идею учтён");
        }}
        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
          voted
            ? "border border-white/[0.08] bg-[#29323C] text-[#9AABB8]"
            : "bg-[#3FE3CF] text-[#1E252D] hover:bg-[#74EEDE]"
        }`}
      >
        {voted ? "Голос учтён" : "Поддержать идею"}
      </button>
    </div>
  );
}

function VideoStagePlayer({ feature }: { feature: VideoFeatureTab }) {
  const [videoFailed, setVideoFailed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-md border border-white/[0.08] bg-[#1E252D]">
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
        <div
          className="relative flex h-full w-full flex-col justify-between p-5 sm:p-7"
          style={{
            background:
              "radial-gradient(360px circle at 82% 76%, rgba(63, 227, 207, 0.1), transparent 65%), linear-gradient(160deg, #35414D 0%, #1E252D 100%)",
          }}
        >
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#29323C] px-3 py-1 text-xs font-medium text-[#9AABB8]">
              <Film className="h-3.5 w-3.5 text-[#F3ECE6]" />
              <span>Превью функции</span>
            </span>
            <span className="text-xs font-medium text-[#9AABB8]">
              {feature.tabLabel}
            </span>
          </div>

          <div className="relative z-10 my-auto flex flex-col items-center gap-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-md text-center sm:text-left">
              <h3 className="font-display text-xl font-bold leading-snug text-[#F3ECE6] sm:text-2xl">
                {feature.headline}
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[#9AABB8] sm:text-sm">
                {feature.description}
              </p>
            </div>

            <motion.div
              animate={prefersReducedMotion ? undefined : undefined}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="h-32 w-32 shrink-0 sm:h-40 sm:w-40"
            >
              <PaiMascot variant={feature.mascot} className="h-full w-full" />
            </motion.div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs text-[#9AABB8]">
            <span>SyncPai, Android и Windows</span>
            <span className="font-mono-code text-[#F3ECE6]">Full HD</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function CoreFeaturesShowcase() {
  const [activeId, setActiveId] = useState<VideoFeatureId>("player");
  const prefersReducedMotion = useReducedMotion();
  const current =
    VIDEO_FEATURES.find((item) => item.id === activeId) ?? VIDEO_FEATURES[0];

  return (
    <section
      id="capabilities"
      className="relative border-b border-white/[0.08] py-20 sm:py-28"
    >
      <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <RevealItem role="headline">
            <h2 className="font-display text-3xl font-bold text-[#F3ECE6] sm:text-5xl">
              Всё, что умеет SyncPai
            </h2>
          </RevealItem>
          <RevealItem role="description">
            <p className="mt-3 text-base text-[#9AABB8] sm:text-lg">
              Выбери нужную возможность и протестируй интерактивные режимы прямо
              в окне превью.
            </p>
          </RevealItem>
        </div>

        <RevealItem role="stage">
          <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left: 5 Tabs with Smooth Shared-Element layoutId Indicator */}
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
                    transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                    onClick={() => setActiveId(feature.id)}
                    className={`relative w-full overflow-hidden rounded-md border px-4 py-4 text-left transition-colors duration-200 sm:px-5 ${
                      isSelected
                        ? "border-white/[0.12] text-[#F3ECE6]"
                        : "border-white/[0.08] bg-transparent text-[#9AABB8] hover:border-white/[0.16] hover:bg-[#29323C]/55 hover:text-[#F3ECE6]"
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="activeFeatureIndicator"
                        transition={{
                          type: "spring",
                          stiffness: 360,
                          damping: 32,
                        }}
                        className="pointer-events-none absolute inset-0 rounded-md bg-[#29323C]"
                      >
                        <span className="absolute top-3 bottom-3 left-0 w-[3px] rounded-r-full bg-[#3FE3CF]" />
                      </motion.div>
                    )}

                    <div className="relative z-10 flex items-center gap-3">
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors duration-200 ${
                          isSelected
                            ? "border-[#3FE3CF]/40 bg-[#3FE3CF]/12 text-[#3FE3CF]"
                            : "border-white/[0.08] bg-[#29323C] text-[#9AABB8]"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-display text-base font-bold text-[#F3ECE6]">
                        {feature.tabLabel}
                      </span>
                    </div>

                    {isSelected && (
                      <motion.p
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                        className="relative z-10 mt-2.5 pl-11 text-xs leading-relaxed text-[#9AABB8] sm:text-sm"
                      >
                        {feature.description}
                      </motion.p>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Right: SpotlightCard Interactive Preview (Zero Duplicate Copy) */}
            <div className="lg:col-span-7">
              <SpotlightCard className="rounded-md border border-white/[0.08] bg-[#29323C] p-4 hover:border-white/[0.16] sm:p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 1, clipPath: "polygon(108% 0, 108% 0, 100% 100%, 100% 100%)" }
                    }
                    // смена панели — косой «перелист», как переход между кадрами манги
                    animate={{ opacity: 1, clipPath: "polygon(0 0, 108% 0, 100% 100%, -8% 100%)" }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 1, clipPath: "polygon(0 0, 0 0, -8% 100%, -8% 100%)" }
                    }
                    transition={{ duration: 0.32, ease: [0.7, 0, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <VideoStagePlayer feature={current} />
                    <InteractivePreviewControls featureId={current.id} />
                  </motion.div>
                </AnimatePresence>
              </SpotlightCard>
            </div>
          </div>
        </RevealItem>
      </SectionReveal>
    </section>
  );
}

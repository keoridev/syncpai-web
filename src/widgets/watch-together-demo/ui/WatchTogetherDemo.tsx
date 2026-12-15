import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  Activity,
  Pause,
  Play,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import { BRAND_ASSETS } from "@/shared/assets";
import {
  PaiMascot,
  RevealItem,
  SectionReveal,
  SpotlightCard,
  YouTubeAnimeBackdrop,
  type YouTubeAnimePlayerHandle,
} from "@/shared/ui";

// KADOKAWAanime — TVアニメ「ダンジョン飯」ノンクレジットOP（「Sleep Walking Orchestra」）
const DUNGEON_MESHI_OP_VIDEO_ID = "60_2zt9l3Yk";

interface ChatMessage {
  id: string;
  kind?: "message" | "event";
  user: string;
  initials: string;
  platform: string;
  text: string;
  timecode: string;
}

type StickerKey = "hype" | "love" | "laugh" | "shock" | "cry";

interface FloatingReactionBadge {
  id: number;
  sticker: StickerKey;
  label: string;
  driftX: number;
}

const STICKER_BUTTONS: Array<{ key: StickerKey; label: string }> = [
  { key: "hype", label: "Восторг" },
  { key: "love", label: "Обожаю" },
  { key: "laugh", label: "Смешно" },
  { key: "shock", label: "Шок" },
  { key: "cry", label: "Трогательно" },
];

const SCRIPTED_MESSAGES: Omit<ChatMessage, "id">[] = [
  {
    kind: "message",
    user: "Кира",
    initials: "КР",
    platform: "Windows",
    text: "Готовы к 14:28? Сейчас будет самая сильная сцена серии.",
    timecode: "14:28",
  },
  {
    kind: "message",
    user: "Мика",
    initials: "МК",
    platform: "Windows",
    text: "Да! Картинка в Full HD идёт идеально плавно.",
    timecode: "14:30",
  },
  {
    kind: "message",
    user: "Рен",
    initials: "РН",
    platform: "Android",
    text: "У меня на телефоне таймкод совпал ровно секунда в секунду.",
    timecode: "14:33",
  },
  {
    kind: "message",
    user: "Аой",
    initials: "АО",
    platform: "Android",
    text: "Не ставьте на паузу, музыка сейчас просто невероятная!",
    timecode: "14:36",
  },
  {
    kind: "message",
    user: "Кира",
    initials: "КР",
    platform: "Windows",
    text: "Следующая серия уже в очереди — переключимся автоматически.",
    timecode: "14:40",
  },
];

const FRIENDS = [
  { name: "Кира", initials: "КР", device: "Windows" },
  { name: "Мика", initials: "МК", device: "Windows" },
  { name: "Рен", initials: "РН", device: "Android" },
  { name: "Аой", initials: "АО", device: "Android" },
];

function formatTimecode(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function WatchTogetherDemo() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const mascotParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [16, -20]
  );

  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const [isMuted, setIsMuted] = useState(true);
  const [seconds, setSeconds] = useState(868);
  const playerRef = useRef<YouTubeAnimePlayerHandle | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { ...SCRIPTED_MESSAGES[0], id: "init-0" },
    { ...SCRIPTED_MESSAGES[1], id: "init-1" },
  ]);
  const [reactionBadges, setReactionBadges] = useState<FloatingReactionBadge[]>(
    []
  );

  const msgCursor = useRef(2);
  const reactionCounter = useRef(0);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSeconds((prev) => (prev >= 1450 ? 868 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next =
        SCRIPTED_MESSAGES[msgCursor.current % SCRIPTED_MESSAGES.length];
      const uniqueId = `auto-${msgCursor.current}`;
      msgCursor.current += 1;

      setMessages((prev) => [...prev.slice(-3), { ...next, id: uniqueId }]);
    }, 4200);

    return () => window.clearInterval(timer);
  }, []);

  const pushRoomEvent = (text: string, timecodeOverride?: string) => {
    const tc = timecodeOverride ?? formatTimecode(seconds);
    setMessages((prev) => [
      ...prev.slice(-3),
      {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind: "event",
        user: "Комната",
        initials: "СБ",
        platform: "Синхрон",
        text,
        timecode: tc,
      },
    ]);
  };

  const handleTogglePlay = () => {
    const tc = formatTimecode(seconds);
    const nextPlaying = !isPlaying;
    setIsPlaying(nextPlaying);
    if (nextPlaying) {
      playerRef.current?.play();
    } else {
      playerRef.current?.pause();
    }
    pushRoomEvent(
      nextPlaying
        ? `Вы возобновили просмотр для всех с ${tc}`
        : `Вы поставили серию на паузу на ${tc}`,
      tc
    );
  };

  const handleResetTo1428 = () => {
    setSeconds(868);
    setIsPlaying(true);
    playerRef.current?.seekTo(54);
    pushRoomEvent("Таймкод синхронизирован на 14:28 для всех", "14:28");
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

  const spawnReaction = (sticker: StickerKey, label: string) => {
    const id = ++reactionCounter.current;
    const driftX = ((id * 53) % 140) - 70;

    setReactionBadges((prev) => [
      ...prev.slice(-4),
      { id, sticker, label, driftX },
    ]);

    window.setTimeout(() => {
      setReactionBadges((prev) => prev.filter((item) => item.id !== id));
    }, 1700);
  };

  const handleSendUserMessage = () => {
    const tc = formatTimecode(seconds);
    setMessages((prev) => [
      ...prev.slice(-3),
      {
        id: `user-${Date.now()}`,
        kind: "message",
        user: "Вы",
        initials: "ВЫ",
        platform: "этого устройства",
        text: `Синхронно на ${tc} — идеальный момент!`,
        timecode: tc,
      },
    ]);
    spawnReaction("hype", "Восторг");
  };

  const progressPercent = Math.min(100, (seconds / 1450) * 100);

  return (
    <section
      ref={sectionRef}
      id="watch-together"
      className="relative overflow-x-clip border-b border-white/[0.08] py-20 sm:py-28"
    >
      <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <RevealItem role="headline" brush>
              <h2 className="font-display text-3xl font-bold text-[#F3ECE6] sm:text-5xl">
                Смотрите вместе, секунда в секунду
              </h2>
            </RevealItem>
            <RevealItem role="description">
              <p className="mt-4 text-base leading-relaxed text-[#9AABB8] sm:text-lg">
                Создай комнату за пару секунд и позови друзей. Пауза, перемотка,
                смена серии, чат и стикеры Пай-тян работают синхронно на Android
                и Windows.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                {FRIENDS.map((friend) => (
                  <div
                    key={friend.name}
                    className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#29323C] py-1 pr-3 pl-1.5"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/[0.1] bg-[#35414D] text-[10px] font-semibold text-[#F3ECE6]">
                      {friend.initials}
                    </span>
                    <span className="text-xs font-medium text-[#F3ECE6]">
                      {friend.name}
                    </span>
                    <span className="text-[11px] text-[#9AABB8]">
                      {friend.device}
                    </span>
                  </div>
                ))}
              </div>
            </RevealItem>
          </div>

          <RevealItem
            role="mascot"
            className="hidden w-36 shrink-0 self-end lg:block xl:w-40"
          >
            <motion.div style={{ y: mascotParallaxY }}>
              <motion.div
              >
                <div className="mascot-plate"><PaiMascot variant="watch" className="h-auto w-full" /></div>
              </motion.div>
            </motion.div>
          </RevealItem>
        </div>

        <RevealItem role="stage">
          <div className="relative mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Watch Together SpotlightCard Player */}
            <div className="relative lg:col-span-7">
              <SpotlightCard className="overflow-hidden rounded-md border border-white/[0.08] bg-[#29323C] hover:border-white/[0.16]">
                <div
                  className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden p-4 sm:p-5"
                  style={{
                    background:
                      "radial-gradient(380px circle at 80% 74%, rgba(63, 227, 207, 0.1), transparent 65%), linear-gradient(160deg, #35414D 0%, #1E252D 100%)",
                  }}
                >
                  {/* Реальное аниме «Подземелье вкусностей» (KADOKAWAanime Creditless OP) */}
                  <YouTubeAnimeBackdrop
                    ref={playerRef}
                    playerId="watch-dungeon-meshi"
                    videoId={DUNGEON_MESHI_OP_VIDEO_ID}
                    title="Подземелье вкусностей — совместный просмотр"
                    startSeconds={4}
                    autoPlay={!prefersReducedMotion}
                    frameClassName="absolute top-1/2 left-1/2 aspect-video w-[124%] -translate-x-1/2 -translate-y-1/2"
                    onPlayingChange={setIsPlaying}
                    onMutedChange={setIsMuted}
                  />

                  {/* Тонкая краевая подложка — центр кадра полностью открыт для аниме */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(14,19,24,0.52) 0%, rgba(14,19,24,0) 24%, rgba(14,19,24,0) 60%, rgba(14,19,24,0.84) 100%)",
                    }}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 rounded-md bg-[#0E1318]/75 px-2.5 py-1 backdrop-blur-xs">
                      <span
                        className={`h-2 w-2 rounded-full transition-colors duration-200 ${
                          isPlaying
                            ? "animate-pulse bg-[#3FE3CF]"
                            : "bg-[#9AABB8]"
                        }`}
                      />
                      <span className="text-xs font-medium text-[#F3ECE6]">
                        {isPlaying
                          ? "Идёт просмотр, в комнате четверо"
                          : "На паузе, в комнате четверо"}
                      </span>
                    </div>
                    <span className="font-mono-code rounded-md border border-white/[0.12] bg-[#0E1318]/75 px-2.5 py-1 text-[11px] text-[#F3ECE6] backdrop-blur-xs">
                      Full HD
                    </span>
                  </div>

                  {/* Floating Reaction Badges Layer */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-16 z-20 flex justify-center">
                    <AnimatePresence>
                      {reactionBadges.map((item) => (
                        <motion.div
                          key={item.id}
                          initial={{
                            opacity: 0,
                            y: 16,
                            x: item.driftX * 0.4,
                            scale: 0.85,
                          }}
                          animate={{
                            opacity: [0, 1, 1, 0],
                            y: -120,
                            x: item.driftX,
                            scale: [0.9, 1, 1, 0.94],
                          }}
                          exit={{ opacity: 0 }}
                          transition={{
                            duration: 1.6,
                            ease: [0.22, 1, 0.36, 1],
                            times: [0, 0.14, 0.76, 1],
                          }}
                          className="absolute inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#29323C]/95 py-1 pr-3 pl-1.5 backdrop-blur-md"
                        >
                          <img
                            src={BRAND_ASSETS.stickers[item.sticker]}
                            alt=""
                            className="h-7 w-7 rounded-full object-cover"
                            draggable={false}
                          />
                          <span className="text-xs font-medium text-[#F3ECE6]">
                            {item.label}
                          </span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Компактная нижняя панель с названием и прогрессом — не перекрывает аниме */}
                  <div className="relative z-10 space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-[#F3ECE6] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:text-xl">
                        Подземелье вкусностей
                      </h3>
                      <span className="text-xs font-medium text-[#D2DCE4] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                        Серия 8 · OP 1 «Sleep Walking Orchestra»
                      </span>
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between font-mono-code text-xs drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                        <span className="text-[#F3ECE6]">
                          {formatTimecode(seconds)}
                        </span>
                        <span className="text-[#D2DCE4]">24:10</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.22]">
                        <motion.div
                          animate={{ width: `${progressPercent}%` }}
                          transition={{ duration: 0.35, ease: "linear" }}
                          className="h-full rounded-full bg-[#3FE3CF]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Controls + Sound Toggle + 5 Distinct Clickable Reaction Pills */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#29323C] px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      onClick={handleTogglePlay}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#3FE3CF] min-h-10 px-3.5 py-2 text-xs font-medium text-[#1E252D] transition-colors duration-200 hover:bg-[#74EEDE]"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          <span>Пауза для всех</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" />
                          <span>Продолжить</span>
                        </>
                      )}
                    </motion.button>

                    <button
                      type="button"
                      onClick={handleResetTo1428}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md min-h-10 px-3 py-2 text-xs font-medium text-[#9AABB8] transition-colors duration-200 hover:bg-[#35414D] hover:text-[#F3ECE6]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>К 14:28</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={isMuted ? "Включить звук" : "Выключить звук"}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#1E252D] min-h-10 px-3 py-2 text-xs font-medium text-[#F3ECE6] transition-colors duration-200 hover:border-[#3FE3CF]/60 hover:text-[#3FE3CF]"
                    >
                      {isMuted ? (
                        <>
                          <VolumeX className="h-3.5 w-3.5 text-[#9AABB8]" />
                          <span>Звук</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5 text-[#3FE3CF]" />
                          <span>Со звуком</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {STICKER_BUTTONS.map((btn) => (
                      <motion.button
                        key={btn.key}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        onClick={() => spawnReaction(btn.key, btn.label)}
                        title={btn.label}
                        aria-label={`Отправить реакцию: ${btn.label}`}
                        className="h-10 w-10 overflow-hidden rounded-md border border-white/[0.08] bg-[#1E252D] p-0.5 transition-colors duration-200 hover:border-white/[0.16] hover:bg-[#35414D]"
                      >
                        <img
                          src={BRAND_ASSETS.stickers[btn.key]}
                          alt={btn.label}
                          className="h-full w-full rounded-lg object-cover"
                          draggable={false}
                        />
                      </motion.button>
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            </div>

            {/* Open Live Chat Column with Room Event Lines */}
            <div className="flex flex-col justify-between lg:col-span-5 lg:border-l lg:border-white/[0.08] lg:pl-8">
              <div>
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                  <h3 className="font-display text-lg font-bold text-[#F3ECE6]">
                    Живой чат комнаты
                  </h3>
                  <span className="font-mono-code text-xs text-[#9AABB8]">
                    {formatTimecode(seconds)}
                  </span>
                </div>

                <div className="mt-4 space-y-3.5">
                  <AnimatePresence initial={false} mode="popLayout">
                    {messages.map((msg) =>
                      msg.kind === "event" ? (
                        <motion.div
                          key={msg.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{
                            duration: 0.22,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="speech-event flex items-center justify-between gap-2 px-3 py-2 text-xs text-[#9AABB8]"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Activity className="h-3.5 w-3.5 shrink-0 text-[#3FE3CF]" />
                            <span className="text-[#F3ECE6]">{msg.text}</span>
                          </span>
                          <span className="font-mono-code shrink-0 text-[11px] text-[#9AABB8]">
                            {msg.timecode}
                          </span>
                        </motion.div>
                      ) : (
                        <motion.div
                          key={msg.id}
                          layout
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.5 }
                          }
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
                          transition={{ type: "spring", stiffness: 520, damping: 22 }}
                          style={{ transformOrigin: "0% 100%" }}
                          className="flex items-end gap-3"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#0E1318] bg-[#3FE3CF] text-[11px] font-bold text-[#1E252D]">
                            {msg.initials}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="mb-1 pl-1 text-xs text-[#9AABB8]">
                              <span className="font-semibold text-[#F3ECE6]">{msg.user}</span>{" "}
                              с {msg.platform}, на {msg.timecode}
                            </p>
                            <p className="speech inline-block px-3.5 py-2 text-sm leading-snug font-medium">
                              {msg.text}
                            </p>
                          </div>
                        </motion.div>
                      )
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                onClick={handleSendUserMessage}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md border border-white/[0.08] bg-[#29323C] px-4 py-3 text-sm font-medium text-[#F3ECE6] transition-colors duration-200 hover:border-white/[0.16] hover:bg-[#35414D]"
              >
                <Send className="h-4 w-4 text-[#9AABB8]" />
                <span>Отправить сообщение и реакцию</span>
              </motion.button>
            </div>
          </div>
        </RevealItem>
      </SectionReveal>
    </section>
  );
}

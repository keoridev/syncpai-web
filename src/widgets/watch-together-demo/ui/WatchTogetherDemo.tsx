import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Pause, Play, RotateCcw, Send } from "lucide-react";
import { BRAND_ASSETS } from "@/shared/assets";
import { PaiMascot, Tilt3DCard } from "@/shared/ui";

interface ChatMessage {
  id: string;
  user: string;
  initials: string;
  platform: string;
  text: string;
  timecode: string;
  accent: string;
  avatarBg: string;
}

type StickerKey = "hype" | "love" | "laugh" | "shock" | "cry";

interface FloatingSticker {
  id: number;
  sticker: StickerKey;
  driftX: number;
  rotate: number;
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
    user: "Кира",
    initials: "КР",
    platform: "Windows",
    text: "Готовы к 14:28? Сейчас будет самая сильная сцена серии.",
    timecode: "14:28",
    accent: "#F26B5B",
    avatarBg: "#F26B5B",
  },
  {
    user: "Мика",
    initials: "МК",
    platform: "Windows",
    text: "Да! Картинка в Full HD идёт идеально плавно.",
    timecode: "14:30",
    accent: "#2EE6C5",
    avatarBg: "#2EE6C5",
  },
  {
    user: "Рен",
    initials: "РН",
    platform: "Android",
    text: "У меня на телефоне таймкод совпал ровно секунда в секунду.",
    timecode: "14:33",
    accent: "#7C8CFF",
    avatarBg: "#7C8CFF",
  },
  {
    user: "Аой",
    initials: "АО",
    platform: "Android",
    text: "Не ставьте на паузу, музыка сейчас просто невероятная!",
    timecode: "14:36",
    accent: "#F59E0B",
    avatarBg: "#F59E0B",
  },
  {
    user: "Кира",
    initials: "КР",
    platform: "Windows",
    text: "Следующая серия уже в очереди — переключимся автоматически.",
    timecode: "14:40",
    accent: "#F26B5B",
    avatarBg: "#F26B5B",
  },
];

const FRIENDS = [
  { name: "Кира", initials: "КР", device: "Windows", color: "#F26B5B" },
  { name: "Мика", initials: "МК", device: "Windows", color: "#2EE6C5" },
  { name: "Рен", initials: "РН", device: "Android", color: "#7C8CFF" },
  { name: "Аой", initials: "АО", device: "Android", color: "#F59E0B" },
];

function formatTimecode(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function WatchTogetherDemo() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const mascotParallaxY = useTransform(scrollYProgress, [0, 1], [16, -20]);
  const mascotRotate = useTransform(scrollYProgress, [0, 1], [-3, 3]);

  const [isPlaying, setIsPlaying] = useState(true);
  const [seconds, setSeconds] = useState(868); // 14:28
  const [messages, setMessages] = useState<ChatMessage[]>([
    { ...SCRIPTED_MESSAGES[0], id: "init-0" },
    { ...SCRIPTED_MESSAGES[1], id: "init-1" },
  ]);
  const [floatingStickers, setFloatingStickers] = useState<FloatingSticker[]>(
    []
  );

  const msgCursor = useRef(2);
  const stickerCounter = useRef(0);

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
    }, 3400);

    return () => window.clearInterval(timer);
  }, []);

  const spawnStickerBurst = (sticker: StickerKey) => {
    const base = ++stickerCounter.current;
    const batch: FloatingSticker[] = [0, 1].map((offset) => ({
      id: base * 10 + offset,
      sticker,
      driftX: (((base + offset * 3) * 47) % 160) - 80,
      rotate: (((base + offset) * 23) % 34) - 17,
    }));

    setFloatingStickers((prev) => [...prev.slice(-10), ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((item) => item.id));
      setFloatingStickers((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 1650);
  };

  const handleSendUserMessage = () => {
    setMessages((prev) => [
      ...prev.slice(-3),
      {
        id: `user-${Date.now()}`,
        user: "Вы",
        initials: "ВЫ",
        platform: "Сейчас",
        text: `Синхронно на ${formatTimecode(seconds)} — идеальный момент!`,
        timecode: formatTimecode(seconds),
        accent: "#F26B5B",
        avatarBg: "#E879F9",
      },
    ]);
    spawnStickerBurst("hype");
  };

  const progressPercent = Math.min(100, (seconds / 1450) * 100);

  return (
    <section
      ref={sectionRef}
      id="watch-together"
      className="relative overflow-x-clip border-b border-white/[0.07] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Open Editorial Header + Unobstructed Pai-chan Floating Right */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#F4F6FB] sm:text-5xl">
              Смотрите вместе,{" "}
              <span className="pai-gradient-text">секунда в секунду</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#96A0B5] sm:text-lg">
              Создай комнату за пару секунд и позови друзей. Пауза, перемотка,
              смена серии, чат и стикеры Пай-тян работают синхронно на Android и
              Windows.
            </p>

            {/* Live Pulsing Friends Strip with Distinct Colored Avatars */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {FRIENDS.map((friend, i) => (
                <div
                  key={friend.name}
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#131720] py-1 pr-3 pl-1.5"
                >
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-[#0B0D12]"
                    style={{ backgroundColor: friend.color }}
                  >
                    {friend.initials}
                  </span>
                  <span className="text-xs font-medium text-[#F4F6FB]">
                    {friend.name}
                  </span>
                  <motion.span
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{
                      duration: 2,
                      delay: i * 0.35,
                      repeat: Infinity,
                    }}
                    className="h-1.5 w-1.5 rounded-full bg-[#2EE6C5]"
                  />
                  <span className="text-[11px] text-[#96A0B5]">
                    {friend.device}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Pai-chan Placed Cleanly Beside Header — Zero Overlap on Controls */}
          <motion.div
            style={{ y: mascotParallaxY, rotate: mascotRotate }}
            className="hidden w-36 shrink-0 self-end lg:block xl:w-40"
          >
            <motion.div
              animate={{ y: [-5, 5, -5] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <PaiMascot variant="watch" className="h-auto w-full" />
            </motion.div>
          </motion.div>
        </div>

        {/* Full-Width Interactive Synced Room Stage */}
        <div className="relative mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* 3D Tilt Player — 100% Unobstructed Controls & Timeline */}
          <div className="relative lg:col-span-7">
            <Tilt3DCard
              maxTilt={5}
              sheenColor="rgba(242, 107, 91, 0.14)"
              className="rounded-2xl border border-white/[0.09] bg-[#131720]"
            >
              {/* Video Surface */}
              <div
                className="relative flex aspect-[16/10] w-full flex-col justify-between p-5 sm:p-6"
                style={{
                  background:
                    "radial-gradient(420px circle at 25% 30%, rgba(46, 230, 197, 0.16), transparent 62%), radial-gradient(380px circle at 80% 72%, rgba(242, 107, 91, 0.18), transparent 65%), linear-gradient(155deg, #161C29 0%, #0B0D12 100%)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-[#2EE6C5]" />
                    <span className="text-xs font-medium text-[#F4F6FB]">
                      Вечерний просмотр · 4 участника
                    </span>
                  </div>
                  <span className="font-mono-code rounded-md bg-[#0B0D12]/80 px-2.5 py-1 text-[11px] text-[#2EE6C5]">
                    Full HD
                  </span>
                </div>

                <div className="my-auto py-4">
                  <p className="text-xs font-medium text-[#F26B5B]">
                    Серия 8 · Озвучка AniLibria
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-[#F4F6FB] sm:text-3xl">
                    Подземелье вкусностей
                  </h3>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-[#96A0B5] sm:text-sm">
                    {isPlaying
                      ? "Таймкод идёт в реальном времени — нажми на любой стикер Пай-тян снизу, чтобы отправить реакцию в комнату."
                      : "Комната на паузе — воспроизведение остановилось у всех четырёх участников одновременно."}
                  </p>
                </div>

                {/* Floating Real Pai-chan Sticker Burst Layer */}
                <div className="pointer-events-none absolute inset-x-0 bottom-14 flex justify-center">
                  <AnimatePresence>
                    {floatingStickers.map((item) => (
                      <motion.div
                        key={item.id}
                        initial={{
                          opacity: 0,
                          y: 20,
                          x: item.driftX * 0.35,
                          scale: 0.35,
                          rotate: 0,
                        }}
                        animate={{
                          opacity: [0, 1, 1, 0],
                          y: -175,
                          x: item.driftX,
                          scale: [0.45, 1.15, 1.0, 0.8],
                          rotate: item.rotate,
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                          y: { type: "spring", stiffness: 52, damping: 11 },
                          x: { type: "spring", stiffness: 60, damping: 14 },
                          scale: { duration: 1.5 },
                          opacity: { duration: 1.5, times: [0, 0.14, 0.72, 1] },
                        }}
                        className="absolute h-16 w-16 overflow-hidden rounded-2xl border border-white/[0.16] bg-[#131720] p-1"
                      >
                        <img
                          src={BRAND_ASSETS.stickers[item.sticker]}
                          alt=""
                          className="h-full w-full rounded-xl object-cover"
                          draggable={false}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Live Ticking Progress Bar */}
                <div>
                  <div className="mb-2 flex items-center justify-between font-mono-code text-xs">
                    <span className="text-[#F4F6FB]">
                      {formatTimecode(seconds)}
                    </span>
                    <span className="text-[#96A0B5]">24:10</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.14]">
                    <motion.div
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.35, ease: "linear" }}
                      className="h-full rounded-full"
                      style={{
                        background:
                          "linear-gradient(90deg, #F26B5B 0%, #2EE6C5 100%)",
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Controls + 5 Distinct Sticker Reaction Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-[#131720] px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => setIsPlaying((prev) => !prev)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#FF8E80]/25 bg-[#F26B5B] px-4 py-2 text-xs font-semibold text-[#F4F6FB] transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#FF9F92]/50 hover:bg-[#FF7F70]"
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
                    onClick={() => {
                      setSeconds(868);
                      setIsPlaying(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-[#96A0B5] transition-colors hover:bg-white/[0.05] hover:text-[#F4F6FB]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>К 14:28</span>
                  </button>
                </div>

                {/* 5 Distinct Sticker Files Mapped 1-to-1 */}
                <div className="flex items-center gap-1.5">
                  {STICKER_BUTTONS.map((btn) => (
                    <motion.button
                      key={btn.key}
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => spawnStickerBurst(btn.key)}
                      title={btn.label}
                      aria-label={`Отправить стикер: ${btn.label}`}
                      className="h-9 w-9 overflow-hidden rounded-xl border border-white/[0.12] bg-[#0B0D12] p-0.5 transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#2EE6C5]/75 hover:bg-[#1B202C]"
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
            </Tilt3DCard>
          </div>

          {/* Open Live Chat Column with Distinct Colored Initials Avatars */}
          <div className="flex flex-col justify-between lg:col-span-5 lg:border-l lg:border-white/[0.07] lg:pl-8">
            <div>
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
                <h3 className="font-display text-lg font-bold text-[#F4F6FB]">
                  Живой чат комнаты
                </h3>
                <span className="font-mono-code text-xs text-[#2EE6C5]">
                  {formatTimecode(seconds)}
                </span>
              </div>

              <div className="mt-4 space-y-4">
                <AnimatePresence initial={false} mode="popLayout">
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      layout
                      initial={{ opacity: 0, y: 18, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 24,
                      }}
                      className="flex items-start gap-3 border-b border-white/[0.06] pb-3.5 last:border-b-0"
                    >
                      <span
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-[#0B0D12]"
                        style={{ backgroundColor: msg.avatarBg }}
                      >
                        {msg.initials}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className="text-sm font-semibold"
                              style={{ color: msg.accent }}
                            >
                              {msg.user}
                            </span>
                            <span className="text-xs text-[#96A0B5]">
                              · {msg.platform}
                            </span>
                          </div>
                          <span className="font-mono-code text-[11px] text-[#96A0B5]">
                            {msg.timecode}
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-[#F4F6FB]/90">
                          {msg.text}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={handleSendUserMessage}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#131720] px-4 py-3 text-sm font-semibold text-[#F4F6FB] transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#F26B5B]/60 hover:bg-[#1B202C]"
            >
              <Send className="h-4 w-4 text-[#F26B5B]" />
              <span>Отправить сообщение и реакцию</span>
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
}

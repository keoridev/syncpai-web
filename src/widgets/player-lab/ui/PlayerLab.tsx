import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FastForward,
  Lock,
  Move,
  Pause,
  PictureInPicture2,
  Play,
  Subtitles,
  Sun,
  Volume2,
  type LucideIcon,
} from "lucide-react";
import { BRAND_ASSETS } from "@/shared/assets";
import { awardMedal } from "@/shared/lib";

type Side = "brightness" | "volume";

const DURATION = 1450;
const OPENING_END = 95;

const FLOATING_BUTTONS: Array<{
  id: string;
  label: string;
  Icon: LucideIcon;
  className: string;
}> = [
  { id: "subs", label: "Субтитры", Icon: Subtitles, className: "top-[14%] right-[4%]" },
  { id: "pip", label: "Картинка в картинке", Icon: PictureInPicture2, className: "top-[14%] right-[16%]" },
  { id: "lock", label: "Блокировка экрана", Icon: Lock, className: "top-[14%] left-[4%]" },
];

function formatTime(total: number): string {
  const s = Math.round(total);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function paiReaction(brightness: number, volume: number): string | null {
  if (brightness < 15) return "Кто выключил свет?";
  if (volume > 90) return "Соседи уже стучат!";
  if (volume === 0) return "Режим «все спят»";
  return null;
}

export function PlayerLab() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [brightness, setBrightness] = useState(80);
  const [volume, setVolume] = useState(45);
  const [seconds, setSeconds] = useState(12);
  const [playing, setPlaying] = useState(true);
  const [arranging, setArranging] = useState(false);
  const [layoutKey, setLayoutKey] = useState(0);
  const [activeSide, setActiveSide] = useState<Side | null>(null);
  const [seekFlash, setSeekFlash] = useState<{ id: number; dir: 1 | -1 } | null>(null);

  const gesture = useRef<{
    side: Side;
    startY: number;
    startValue: number;
    moved: boolean;
  } | null>(null);
  const lastTap = useRef<{ time: number; dir: 1 | -1 } | null>(null);
  const hideTimer = useRef(0);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () => setSeconds((s) => (s >= DURATION ? 0 : s + 1)),
      1000
    );
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  const setSide = (side: Side, value: number) => {
    const next = Math.round(Math.min(100, Math.max(0, value)));
    if (side === "brightness") setBrightness(next);
    else setVolume(next);
    setActiveSide(side);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setActiveSide(null), 900);
  };

  const seek = (dir: 1 | -1) => {
    setSeconds((s) => Math.min(DURATION, Math.max(0, s + dir * 10)));
    setSeekFlash({ id: Date.now(), dir });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (arranging) return;
    const box = e.currentTarget.getBoundingClientRect();
    const isLeft = e.clientX < box.left + box.width / 2;
    gesture.current = {
      side: isLeft ? "brightness" : "volume",
      startY: e.clientY,
      startValue: isLeft ? brightness : volume,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g) return;
    const delta = g.startY - e.clientY;
    if (!g.moved && Math.abs(delta) < 6) return;
    g.moved = true;
    const height = e.currentTarget.clientHeight;
    setSide(g.side, g.startValue + (delta / (height * 0.7)) * 100);
  };

  const handlePointerUp = () => {
    const g = gesture.current;
    gesture.current = null;
    if (!g || g.moved) return;
    const dir = g.side === "brightness" ? -1 : 1;
    const now = Date.now();
    if (lastTap.current?.dir === dir && now - lastTap.current.time < 320) {
      seek(dir);
      lastTap.current = null;
    } else {
      lastTap.current = { time: now, dir };
    }
  };

  const skipOpening = () => {
    setSeconds(OPENING_END);
    awardMedal("op_skipper");
  };

  const reaction = paiReaction(brightness, volume);
  const inOpening = seconds < OPENING_END;

  return (
    <section id="player" className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[1.15fr_1fr] lg:items-end">
          <h2 className="text-4xl text-[#F3ECE6] sm:text-6xl">
            Плеер без лишних кнопок
          </h2>
          <p className="max-w-md text-base leading-relaxed text-[#9AABB8]">
            Попробуй: веди вверх и вниз по левой половине, чтобы менять яркость,
            по правой — громкость. Двойное нажатие перематывает на 10 секунд.
          </p>
        </div>

        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            gesture.current = null;
          }}
          className="ink-panel relative mt-12 aspect-[4/3] w-full overflow-hidden rounded-xl bg-black select-none sm:aspect-[2/1]"
          style={{ touchAction: "none", cursor: arranging ? "default" : "ns-resize" }}
        >
          <img
            src={BRAND_ASSETS.bannerHacker}
            alt="Кадр: Пай-тян смотрит на ночной город"
            draggable={false}
            loading="lazy"
            className="absolute inset-0 h-full w-full origin-bottom scale-[1.14] object-cover object-[72%_100%]"
            style={{ filter: `brightness(${0.12 + (brightness / 100) * 1.1})` }}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0E1318] to-transparent" />

          <AnimatePresence>
            {reaction && (
              <motion.p
                key={reaction}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ type: "spring", stiffness: 520, damping: 22 }}
                className="pointer-events-none absolute top-[32%] left-[34%] rounded-[50%] border-2 border-[#0E1318] bg-[#F3ECE6] px-6 py-4 text-sm font-bold text-[#0E1318] sm:text-lg"
              >
                {reaction}
              </motion.p>
            )}
          </AnimatePresence>

          {(["brightness", "volume"] as const).map((side) => {
            const value = side === "brightness" ? brightness : volume;
            const Icon = side === "brightness" ? Sun : Volume2;
            return (
              <div
                key={side}
                className={`pointer-events-none absolute top-1/2 flex h-[46%] -translate-y-1/2 flex-col items-center gap-2 transition-opacity duration-200 ${
                  side === "brightness" ? "left-[5%]" : "right-[5%]"
                } ${activeSide === side ? "opacity-100" : "opacity-0"}`}
              >
                <span className="text-sm font-bold text-white tabular-nums">{value}</span>
                <span className="relative w-2 flex-1 overflow-hidden rounded-full bg-white/30">
                  <span
                    className="absolute inset-x-0 bottom-0 bg-[#3FE3CF]"
                    style={{ height: `${value}%` }}
                  />
                </span>
                <Icon className="h-5 w-5 text-white" />
              </div>
            );
          })}

          {seekFlash && (
            <motion.span
              key={seekFlash.id}
              initial={{ opacity: 1, scale: 0.8 }}
              animate={{ opacity: 0, scale: 1.25 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className={`pointer-events-none absolute top-[42%] text-3xl text-white sm:text-5xl ${
                seekFlash.dir > 0 ? "right-[18%]" : "left-[18%]"
              }`}
              style={{ fontFamily: "var(--font-display)" }}
            >
              {seekFlash.dir > 0 ? "+10" : "−10"}
            </motion.span>
          )}

          {FLOATING_BUTTONS.map(({ id, label, Icon, className }) => (
            <motion.span
              key={`${id}-${layoutKey}`}
              title={label}
              drag={arranging}
              dragConstraints={stageRef}
              dragMomentum={false}
              dragElastic={0}
              whileDrag={{ scale: 1.15 }}
              className={`absolute z-10 flex h-11 w-11 items-center justify-center rounded-full text-white ${className} ${
                arranging
                  ? "cursor-grab border-2 border-dashed border-[#3FE3CF] bg-[#0E1318]/85 active:cursor-grabbing"
                  : "pointer-events-none bg-[#0E1318]/60"
              }`}
            >
              <Icon className="h-5 w-5" />
            </motion.span>
          ))}

          {inOpening && !arranging && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={skipOpening}
              className="absolute right-[4%] bottom-[22%] z-10 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border-2 border-[#0E1318] bg-[#F3ECE6] px-4 text-sm font-semibold text-[#0E1318] hover:bg-white"
            >
              <FastForward className="h-4 w-4" />
              Пропустить опенинг
            </button>
          )}

          <div className="absolute inset-x-[4%] bottom-[5%] flex items-center gap-3 text-sm font-semibold text-white tabular-nums sm:gap-4">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Пауза" : "Смотреть"}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#3FE3CF] text-[#0E1318]"
            >
              {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </button>
            <span>{formatTime(seconds)}</span>
            <span className="relative h-1.5 flex-1 rounded-full bg-white/30">
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-[#FF8A80]"
                style={{ width: `${(OPENING_END / DURATION) * 100}%` }}
              />
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-[#3FE3CF]"
                style={{ width: `${(seconds / DURATION) * 100}%` }}
              />
            </span>
            <span>{formatTime(DURATION)}</span>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-5">
          <label className="flex min-w-52 flex-1 items-center gap-3 text-sm text-[#F3ECE6]">
            <Sun className="h-5 w-5 shrink-0" />
            <span className="sr-only">Яркость</span>
            <input
              type="range"
              min={0}
              max={100}
              value={brightness}
              onChange={(e) => setSide("brightness", Number(e.target.value))}
              className="h-10 w-full cursor-pointer accent-[#3FE3CF]"
            />
          </label>
          <label className="flex min-w-52 flex-1 items-center gap-3 text-sm text-[#F3ECE6]">
            <Volume2 className="h-5 w-5 shrink-0" />
            <span className="sr-only">Громкость</span>
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => setSide("volume", Number(e.target.value))}
              className="h-10 w-full cursor-pointer accent-[#3FE3CF]"
            />
          </label>
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-pressed={arranging}
              onClick={() => setArranging((v) => !v)}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border-2 px-4 text-sm font-semibold transition-colors ${
                arranging
                  ? "border-[#3FE3CF] bg-[#3FE3CF] text-[#0E1318]"
                  : "border-[#F3ECE6]/40 text-[#F3ECE6] hover:border-[#F3ECE6]"
              }`}
            >
              <Move className="h-4 w-4" />
              {arranging ? "Готово" : "Передвинуть кнопки"}
            </button>
            {arranging && (
              <button
                type="button"
                onClick={() => setLayoutKey((k) => k + 1)}
                className="min-h-11 cursor-pointer text-sm text-[#9AABB8] underline underline-offset-4 hover:text-[#F3ECE6]"
              >
                Вернуть на место
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

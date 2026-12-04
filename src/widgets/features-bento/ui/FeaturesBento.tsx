import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  BookOpen,
  Calendar,
  Flame,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { BRAND_ASSETS } from "@/shared/assets";
import { PaiMascot, type PaiMascotVariant } from "@/shared/ui";

type ShowcaseMode = "ongoings" | "schedule" | "manga";

const MODES: Array<{
  id: ShowcaseMode;
  label: string;
  heading: string;
  description: string;
  mascot: PaiMascotVariant;
  icon: typeof Flame;
}> = [
  {
    id: "ongoings",
    label: "Онгоинги",
    heading: "Свежие серии выходят без задержек",
    description:
      "Умный поиск по базе Shikimori, выбор озвучки и субтитров, автоматическое сохранение серии и момента остановки.",
    mascot: "mangaHype",
    icon: Flame,
  },
  {
    id: "schedule",
    label: "Расписание",
    heading: "Календарь выхода новых серий на неделю",
    description:
      "Отмечай любимые тайтлы, следи за календарём онгоингов, собирай коллекции и держи стрик просмотра.",
    mascot: "mangaCurious",
    icon: Calendar,
  },
  {
    id: "manga",
    label: "Манга-режим",
    heading: "Чистая читалка без лишних элементов",
    description:
      "Плавная вертикальная лента для вебтунов или постраничное чтение манги с быстрой предзагрузкой следующих глав.",
    mascot: "mangaReading",
    icon: BookOpen,
  },
];

const PREVIEW_CARDS: Record<
  ShowcaseMode,
  Array<{
    title: string;
    meta: string;
    tag: string;
    accent: string;
    tilt: number;
    badgeSrc: string;
  }>
> = {
  ongoings: [
    {
      title: "Фрирен, провожающая в последний путь",
      meta: "Серия 28 · Озвучка AniLibria",
      tag: "9.1",
      accent: "#F26B5B",
      tilt: -3,
      badgeSrc: BRAND_ASSETS.badges[0].src,
    },
    {
      title: "Монолог фармацевта",
      meta: "Серия 24 · Субтитры + Озвучка",
      tag: "8.9",
      accent: "#2EE6C5",
      tilt: 2.5,
      badgeSrc: BRAND_ASSETS.badges[1].src,
    },
    {
      title: "Дандадан",
      meta: "Серия 12 · Full HD",
      tag: "8.8",
      accent: "#F26B5B",
      tilt: -1.5,
      badgeSrc: BRAND_ASSETS.badges[2].src,
    },
  ],
  schedule: [
    {
      title: "Пятница · 21:00",
      meta: "Фрирен — новая серия в озвучке",
      tag: "Сегодня",
      accent: "#F26B5B",
      tilt: -2.5,
      badgeSrc: BRAND_ASSETS.badges[3].src,
    },
    {
      title: "Суббота · 19:30",
      meta: "Монолог фармацевта — серия 25",
      tag: "Завтра",
      accent: "#2EE6C5",
      tilt: 2,
      badgeSrc: BRAND_ASSETS.badges[4].src,
    },
    {
      title: "Воскресенье · 18:00",
      meta: "Поднятие уровня в одиночку — финал арки",
      tag: "Скоро",
      accent: "#F26B5B",
      tilt: -1.5,
      badgeSrc: BRAND_ASSETS.badges[5].src,
    },
  ],
  manga: [
    {
      title: "Берсерк · Том 34",
      meta: "Постраничный режим · Без сжатия",
      tag: "Глава 301",
      accent: "#2EE6C5",
      tilt: -3,
      badgeSrc: BRAND_ASSETS.badges[1].src,
    },
    {
      title: "Человек-бензопила · Часть 2",
      meta: "Вертикальный скролл · Автопредзагрузка",
      tag: "Глава 184",
      accent: "#F26B5B",
      tilt: 2.5,
      badgeSrc: BRAND_ASSETS.badges[2].src,
    },
    {
      title: "Сага о Винланде",
      meta: "Закладка сохранена на странице 18",
      tag: "Глава 212",
      accent: "#2EE6C5",
      tilt: -1.5,
      badgeSrc: BRAND_ASSETS.badges[3].src,
    },
  ],
};

function AnimatedCounter({
  target,
  prefix = "",
  suffix = "",
}: {
  target: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (target === 0) {
      setValue(0);
      return;
    }

    const duration = 900;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, target]);

  return (
    <span ref={ref} className="font-mono-code">
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function FeaturesBento() {
  const bandBRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: bandBRef,
    offset: ["start end", "end start"],
  });
  const mangaMascotY = useTransform(scrollYProgress, [0, 1], [34, -38]);
  const mangaMascotRotate = useTransform(scrollYProgress, [0, 1], [4, -4]);

  const [activeMode, setActiveMode] = useState<ShowcaseMode>("manga");
  const currentMode = MODES.find((m) => m.id === activeMode) ?? MODES[2];
  const cards = PREVIEW_CARDS[activeMode];

  return (
    <div id="features">
      {/* BAND B: Каталог Аниме + Читалка Манги — Asymmetric Editorial Split */}
      <section
        ref={bandBRef}
        className="relative overflow-x-clip border-b border-white/[0.07] py-20 sm:py-28"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          {/* Left: Oversized Typography + Quick Mode Switches */}
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#F4F6FB] sm:text-5xl">
              Каталог аниме и читалка манги в одном окне
            </h2>

            <div
              role="tablist"
              aria-label="Режимы каталога и читалки"
              className="mt-8 flex flex-wrap items-center gap-2 border-b border-white/[0.07] pb-5"
            >
              {MODES.map((mode) => {
                const Icon = mode.icon;
                const isSelected = mode.id === activeMode;
                return (
                  <button
                    key={mode.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => setActiveMode(mode.id)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      isSelected
                        ? "bg-[#F26B5B] text-[#F4F6FB]"
                        : "text-[#96A0B5] hover:bg-white/[0.05] hover:text-[#F4F6FB]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{mode.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentMode.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                className="mt-6"
              >
                <h3 className="font-display text-xl font-bold text-[#F4F6FB] sm:text-2xl">
                  {currentMode.heading}
                </h3>
                <p className="mt-3 max-w-lg text-base leading-relaxed text-[#96A0B5]">
                  {currentMode.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: Interactive Tilted Cards + Banner Strip + Dynamic Manga Pai-chan */}
          <div className="relative overflow-visible lg:col-span-6">
            <div className="relative mx-auto max-w-md space-y-4 py-4">
              {/* Atmospheric Banner Backdrop Card */}
              <div className="relative h-28 overflow-hidden rounded-2xl border border-white/[0.09]">
                <img
                  src={BRAND_ASSETS.bannerHacker}
                  alt="Атмосфера SyncPai"
                  className="h-full w-full object-cover object-center opacity-75"
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D12]/90 via-[#0B0D12]/40 to-transparent" />
                <div className="absolute inset-y-0 left-5 flex flex-col justify-center">
                  <span className="text-xs font-medium text-[#2EE6C5]">
                    Твоя личная библиотека
                  </span>
                  <p className="font-display text-lg font-bold text-[#F4F6FB]">
                    Shikimori + AniLibria
                  </p>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMode}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
                  className="space-y-3.5"
                >
                  {cards.map((card, idx) => (
                    <motion.div
                      key={card.title}
                      initial={{ opacity: 0, x: idx % 2 === 0 ? -18 : 18 }}
                      animate={{ opacity: 1, x: 0, rotate: card.tilt }}
                      whileHover={{ rotate: 0, scale: 1.025 }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.06,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.09] bg-[#131720] px-4 py-3.5"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <img
                          src={card.badgeSrc}
                          alt=""
                          className="h-11 w-11 shrink-0 rounded-full object-cover"
                          draggable={false}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-display text-base font-bold text-[#F4F6FB]">
                            {card.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#96A0B5]">
                            {card.meta}
                          </p>
                        </div>
                      </div>
                      <span
                        className="font-mono-code shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: `${card.accent}22`,
                          color: card.accent,
                        }}
                      >
                        {card.tag}
                      </span>
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>

              {/* Real Manga Pai-chan Peeking from Bottom-Right with Scroll Parallax */}
              <motion.div
                style={{ y: mangaMascotY, rotate: mangaMascotRotate }}
                className="pointer-events-none absolute -right-8 -bottom-12 z-20 hidden w-44 overflow-visible sm:block lg:-right-12 lg:w-48"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentMode.mascot}
                    initial={{ opacity: 0, scale: 0.88, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -10 }}
                    transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                  >
                    <PaiMascot
                      variant={currentMode.mascot}
                      className="h-auto w-full drop-shadow-[0_12px_28px_rgba(0,0,0,0.65)]"
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND C: Профили, Duo, Ачивки и Автообновления — 3 Borderless Columns + Real Badges */}
      <section className="relative border-b border-white/[0.07] py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#F4F6FB] sm:text-4xl">
                Профили, ачивки и обновления без усилий
              </h2>
              <p className="mt-3 text-base text-[#96A0B5]">
                Оформляй витрину любимых тайтлов, открывай редкие медали за
                просмотры и получай свежие версии в один клик.
              </p>
            </div>

            {/* Real Achievement Badges Showcase Row */}
            <div className="flex flex-wrap items-center gap-2.5">
              {BRAND_ASSETS.badges.map((badge) => (
                <motion.div
                  key={badge.id}
                  whileHover={{ y: -5, scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 360, damping: 18 }}
                  title={badge.title}
                  className="group relative h-12 w-12 overflow-hidden rounded-full border border-white/[0.1] bg-[#131720]"
                >
                  <img
                    src={badge.src}
                    alt={badge.title}
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                </motion.div>
              ))}
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 divide-y divide-white/[0.07] md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="pb-8 md:pr-8 md:pb-0">
              <Users className="h-5 w-5 text-[#F26B5B]" />
              <p className="mt-5 text-4xl font-bold tracking-tight text-[#F4F6FB] sm:text-5xl">
                <AnimatedCounter target={35} prefix="< " suffix=" мс" />
              </p>
              <h3 className="mt-4 font-display text-lg font-bold text-[#F4F6FB]">
                Профили и Duo-связки
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#96A0B5]">
                Парные карточки друзей, витрина любимых тайтлов, стена
                комментариев и мгновенный статус просмотра в реальном времени.
              </p>
            </div>

            <div className="py-8 md:px-8 md:py-0">
              <ShieldCheck className="h-5 w-5 text-[#2EE6C5]" />
              <p className="mt-5 text-4xl font-bold tracking-tight text-[#F4F6FB] sm:text-5xl">
                <AnimatedCounter target={0} />
              </p>
              <h3 className="mt-4 font-display text-lg font-bold text-[#F4F6FB]">
                Рекламы и лишнего шума
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#96A0B5]">
                Никаких баннеров, всплывающих окон и десятков тяжёлых вкладок
                браузера — только аниме, манга, медали и календарь серий.
              </p>
            </div>

            <div className="pt-8 md:pt-0 md:pl-8">
              <RefreshCw className="h-5 w-5 text-[#F26B5B]" />
              <p className="mt-5 text-4xl font-bold tracking-tight text-[#F4F6FB] sm:text-5xl">
                <AnimatedCounter target={1} suffix=" клик" />
              </p>
              <h3 className="mt-4 font-display text-lg font-bold text-[#F4F6FB]">
                Автообновления из коробки
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#96A0B5]">
                SyncPai сам проверяет выход свежих версий и обновляется внутри
                приложения — на Android и Windows.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

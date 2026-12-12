import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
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
import {
  PaiMascot,
  RevealItem,
  SectionReveal,
  type PaiMascotVariant,
} from "@/shared/ui";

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
      "Умный поиск по огромной базе тайтлов, выбор озвучки и субтитров, автоматическое сохранение серии и момента остановки.",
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
    badgeSrc: string;
  }>
> = {
  ongoings: [
    {
      title: "Фрирен, провожающая в последний путь",
      meta: "Серия 28, Выбор озвучки и субтитров",
      tag: "9.1",
      badgeSrc: BRAND_ASSETS.badges[0].src,
    },
    {
      title: "Монолог фармацевта",
      meta: "Серия 24, Субтитры + Озвучка",
      tag: "8.9",
      badgeSrc: BRAND_ASSETS.badges[1].src,
    },
    {
      title: "Дандадан",
      meta: "Серия 12, Full HD",
      tag: "8.8",
      badgeSrc: BRAND_ASSETS.badges[2].src,
    },
  ],
  schedule: [
    {
      title: "Пятница, 21:00",
      meta: "Фрирен — новая серия в озвучке",
      tag: "Сегодня",
      badgeSrc: BRAND_ASSETS.badges[3].src,
    },
    {
      title: "Суббота, 19:30",
      meta: "Монолог фармацевта — серия 25",
      tag: "Завтра",
      badgeSrc: BRAND_ASSETS.badges[4].src,
    },
    {
      title: "Воскресенье, 18:00",
      meta: "Поднятие уровня в одиночку — финал арки",
      tag: "Скоро",
      badgeSrc: BRAND_ASSETS.badges[5].src,
    },
  ],
  manga: [
    {
      title: "Берсерк, Том 34",
      meta: "Постраничный режим, Без сжатия",
      tag: "Глава 301",
      badgeSrc: BRAND_ASSETS.badges[1].src,
    },
    {
      title: "Человек-бензопила, Часть 2",
      meta: "Вертикальный скролл, Автопредзагрузка",
      tag: "Глава 184",
      badgeSrc: BRAND_ASSETS.badges[2].src,
    },
    {
      title: "Сага о Винланде",
      meta: "Закладка сохранена на странице 18",
      tag: "Глава 212",
      badgeSrc: BRAND_ASSETS.badges[3].src,
    },
  ],
};

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function FeaturesBento() {
  const bandBRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: bandBRef,
    offset: ["start end", "end start"],
  });
  const mangaMascotY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [26, -30]
  );

  const [activeMode, setActiveMode] = useState<ShowcaseMode>("manga");
  const currentMode = MODES.find((m) => m.id === activeMode) ?? MODES[2];
  const cards = PREVIEW_CARDS[activeMode];

  return (
    <div id="features">
      {/* BAND B: Каталог Аниме + Читалка Манги */}
      <section
        ref={bandBRef}
        className="relative overflow-x-clip border-b border-white/[0.08] py-20 sm:py-28"
      >
        <SectionReveal className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="lg:col-span-6">
            <RevealItem role="headline" brush>
              <h2 className="font-display text-3xl font-bold leading-[1.12] text-[#F3ECE6] sm:text-5xl">
                Каталог аниме и читалка манги в одном окне
              </h2>
            </RevealItem>

            <RevealItem role="description">
              <div
                role="tablist"
                aria-label="Режимы каталога и читалки"
                className="mt-8 flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-5"
              >
                {MODES.map((mode) => {
                  const Icon = mode.icon;
                  const isSelected = mode.id === activeMode;
                  return (
                    <motion.button
                      key={mode.id}
                      role="tab"
                      type="button"
                      aria-selected={isSelected}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveMode(mode.id)}
                      className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                        isSelected
                          ? "text-[#1E252D]"
                          : "text-[#9AABB8] hover:bg-[#35414D] hover:text-[#F3ECE6]"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="catalogModePill"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-full bg-[#3FE3CF]"
                        />
                      )}
                      <Icon className="relative z-10 h-4 w-4" />
                      <span className="relative z-10">{mode.label}</span>
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentMode.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                  className="mt-6"
                >
                  <h3 className="font-display text-xl font-bold text-[#F3ECE6] sm:text-2xl">
                    {currentMode.heading}
                  </h3>
                  <p className="mt-3 max-w-lg text-base leading-relaxed text-[#9AABB8]">
                    {currentMode.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </RevealItem>
          </div>

          <div className="relative overflow-visible lg:col-span-6">
            <RevealItem role="stage">
              <div className="relative mx-auto max-w-md space-y-3.5 py-4">
                <div className="rounded-md border border-white/[0.08] bg-[#29323C] px-5 py-4">
                  <span className="text-xs font-medium text-[#9AABB8]">
                    Твоя личная библиотека
                  </span>
                  <p className="mt-1 font-display text-lg font-bold text-[#F3ECE6]">
                    Полный каталог аниме и манги
                  </p>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeMode}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                    className="space-y-3"
                  >
                    {cards.map((card, idx) => (
                      <motion.div
                        key={card.title}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.24,
                          delay: idx * 0.04,
                          ease: SMOOTH_EASE,
                        }}
                        className="flex items-center justify-between gap-4 rounded-md border border-white/[0.08] bg-[#29323C] px-4 py-3.5 transition-colors duration-200 hover:border-white/[0.16] hover:bg-[#35414D]"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <img
                            src={card.badgeSrc}
                            alt=""
                            className="h-11 w-11 shrink-0 rounded-full object-cover"
                            draggable={false}
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display text-base font-bold text-[#F3ECE6]">
                              {card.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#9AABB8]">
                              {card.meta}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-code shrink-0 rounded-lg border border-white/[0.08] bg-[#35414D] px-2.5 py-1 text-xs font-medium text-[#F3ECE6]">
                          {card.tag}
                        </span>
                      </motion.div>
                    ))}
                  </motion.div>
                </AnimatePresence>

                <RevealItem
                  role="mascot"
                  className="pointer-events-none absolute -right-8 -bottom-12 z-20 hidden w-44 overflow-visible sm:block lg:-right-12 lg:w-48"
                >
                  <motion.div style={{ y: mangaMascotY }}>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentMode.mascot}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                      >
                        <div className="mascot-plate">
                          <PaiMascot variant={currentMode.mascot} className="h-auto w-full" />
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </motion.div>
                </RevealItem>
              </div>
            </RevealItem>
          </div>
        </SectionReveal>
      </section>

      {/* BAND C: Профили, ачивки и обновления */}
      <section className="relative border-b border-white/[0.08] py-20 sm:py-28">
        <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <RevealItem role="headline">
                <h2 className="font-display text-3xl font-bold text-[#F3ECE6] sm:text-4xl">
                  Профили, ачивки и обновления без усилий
                </h2>
              </RevealItem>
              <RevealItem role="description">
                <p className="mt-3 text-base text-[#9AABB8]">
                  Оформляй витрину любимых тайтлов, открывай редкие медали за
                  просмотры и получай свежие версии в один клик.
                </p>
              </RevealItem>
            </div>

            <RevealItem role="eyebrow">
              <div className="flex flex-wrap items-center gap-2.5">
                {BRAND_ASSETS.badges.map((badge) => (
                  <div
                    key={badge.id}
                    title={badge.title}
                    className="relative h-12 w-12 overflow-hidden rounded-full border border-white/[0.08] bg-[#29323C] transition-colors duration-200 hover:border-white/[0.16]"
                  >
                    <img
                      src={badge.src}
                      alt={badge.title}
                      className="h-full w-full object-cover"
                      draggable={false}
                    />
                  </div>
                ))}
              </div>
            </RevealItem>
          </div>

          <RevealItem role="stage">
            <ul className="mt-14 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-3">
              {[
                {
                  Icon: Users,
                  title: "Профили и Duo-связки",
                  text: "Парные карточки друзей, витрина любимых тайтлов, стена комментариев и статус «сейчас смотрит».",
                },
                {
                  Icon: ShieldCheck,
                  title: "Без рекламы",
                  text: "Ни баннеров, ни всплывающих окон, ни десятка вкладок браузера: только аниме, манга, медали и календарь серий.",
                },
                {
                  Icon: RefreshCw,
                  title: "Обновляется само",
                  text: "SyncPai сам проверяет, вышла ли новая версия, и ставит её из приложения на Android и Windows.",
                },
              ].map(({ Icon, title, text }) => (
                <li key={title} className="border-t-2 border-[#F3ECE6]/15 pt-5">
                  <Icon className="h-5 w-5 text-[#3FE3CF]" />
                  <h3 className="mt-4 text-lg text-[#F3ECE6]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9AABB8]">{text}</p>
                </li>
              ))}
            </ul>
          </RevealItem>
        </SectionReveal>
      </section>
    </div>
  );
}

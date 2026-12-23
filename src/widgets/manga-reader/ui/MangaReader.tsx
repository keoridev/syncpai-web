import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
  type Variants,
} from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { awardMedal } from "@/shared/lib";
import { PaperSection } from "@/shared/ui";
import { MANGA_PAGES } from "./pages";

type ReaderMode = "pages" | "strip";

const LAST = MANGA_PAGES.length - 1;

// Вперёд: верхняя страница переворачивается вокруг корешка.
// Назад: она же ложится обратно поверх текущей.
const TURN: Variants = {
  enter: (dir: number) =>
    dir > 0
      ? { rotateY: 0, zIndex: 0 }
      : { rotateY: -110, zIndex: 2 },
  center: { rotateY: 0, zIndex: 1 },
  exit: (dir: number) =>
    dir > 0
      ? { rotateY: -110, zIndex: 2 }
      : { rotateY: 0, zIndex: 0 },
};

export function MangaReader() {
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<ReaderMode>("pages");
  const [[index, direction], setPage] = useState<[number, number]>([0, 1]);
  const stripRef = useRef<HTMLDivElement | null>(null);

  const go = (dir: 1 | -1) =>
    setPage(([current]) => [
      Math.min(LAST, Math.max(0, current + dir)),
      dir,
    ]);

  useEffect(() => {
    if (index === LAST) awardMedal("marathoner");
  }, [index]);

  const changeMode = (next: ReaderMode) => {
    setMode(next);
    if (next === "pages") return;
    // Лента открывается на той же странице, где остановился
    requestAnimationFrame(() => {
      const strip = stripRef.current;
      const page = strip?.children[index] as HTMLElement | undefined;
      if (strip && page) strip.scrollTop = page.offsetTop;
    });
  };

  const handleStripScroll = () => {
    const strip = stripRef.current;
    if (!strip) return;
    const atEnd = strip.scrollTop + strip.clientHeight >= strip.scrollHeight - 8;
    const current = atEnd
      ? LAST
      : Math.min(LAST, Math.round((strip.scrollTop / strip.scrollHeight) * MANGA_PAGES.length));
    setPage(([prev, dir]) => (prev === current ? [prev, dir] : [current, 1]));
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50) go(1);
    else if (info.offset.x > 50) go(-1);
  };

  const Current = MANGA_PAGES[index];

  return (
    <PaperSection id="reader" paper="coral">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_minmax(0,430px)] lg:gap-20">
        <div>
          <h2 className="text-4xl sm:text-6xl">
            Почитай главу прямо здесь
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed">
            Это короткая история про Пай-тян и «последнюю серию на сегодня».
            Листай свайпом, стрелками или нажимай на край страницы, как в
            читалке приложения.
          </p>

          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Режим чтения">
            <button
              type="button"
              className="ink-button"
              aria-pressed={mode === "pages"}
              onClick={() => changeMode("pages")}
            >
              По страницам
            </button>
            <button
              type="button"
              className="ink-button"
              aria-pressed={mode === "strip"}
              onClick={() => changeMode("strip")}
            >
              Лентой
            </button>
          </div>

          <p className="mt-8 max-w-md border-t-2 border-[#0E1318] pt-5 text-sm leading-relaxed">
            В SyncPai манга открывается из карточки аниме. Досмотрел сезон и
            продолжаешь с того места, где он закончился. Закладка сохраняется
            сама.
          </p>
        </div>

        <div>
          {mode === "pages" ? (
            <div
              tabIndex={0}
              role="group"
              aria-roledescription="читалка"
              aria-label={`Глава «Ещё одна серия», страница ${index + 1} из ${MANGA_PAGES.length}`}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") go(1);
                if (e.key === "ArrowLeft") go(-1);
              }}
              className="relative aspect-[5/7] w-full"
              style={{ perspective: 1600 }}
            >
              {/* Корешок: оставшиеся страницы под текущей */}
              {Array.from({ length: Math.min(3, LAST - index) }, (_, i) => (
                <div
                  key={i}
                  className="absolute inset-0 border-2 border-[#0E1318] bg-[#FBF9F6]"
                  style={{ transform: `translate(${(i + 1) * 5}px, ${(i + 1) * 5}px)`, zIndex: -i - 1 }}
                />
              ))}
              <AnimatePresence initial={false} custom={direction}>
                <motion.div
                  key={index}
                  custom={direction}
                  variants={reduced ? undefined : TURN}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.5, ease: [0.45, 0, 0.3, 1] }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.12}
                  onDragEnd={handleDragEnd}
                  onTap={(e, info) => {
                    const box = (e.currentTarget as HTMLElement | null)?.getBoundingClientRect?.()
                      ?? (e.target as Element).closest("[data-page]")?.getBoundingClientRect();
                    if (!box) return;
                    const x = info.point.x - window.scrollX;
                    go(x < box.left + box.width * 0.35 ? -1 : 1);
                  }}
                  data-page
                  className="absolute inset-0 cursor-pointer overflow-hidden border-2 border-[#0E1318] bg-[#FBF9F6]"
                  style={{ transformOrigin: "0% 50%", backfaceVisibility: "hidden", touchAction: "pan-y" }}
                >
                  <Current />
                </motion.div>
              </AnimatePresence>
            </div>
          ) : (
            <div
              ref={stripRef}
              tabIndex={0}
              data-lenis-prevent
              aria-label="Глава «Ещё одна серия», лента"
              onScroll={handleStripScroll}
              className="relative aspect-[5/7] w-full overflow-y-auto overscroll-contain border-2 border-[#0E1318] bg-[#FBF9F6]"
            >
              {MANGA_PAGES.map((PageView, i) => (
                <div key={i}>
                  <PageView />
                </div>
              ))}
            </div>
          )}

          <div className="mt-7 flex items-center justify-between gap-3">
            <button
              type="button"
              className="ink-button w-14"
              aria-label="Предыдущая страница"
              disabled={index === 0 || mode === "strip"}
              onClick={() => go(-1)}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <p className="text-sm font-semibold tabular-nums" aria-live="polite">
              {index === 0 ? "Обложка" : `Страница ${index} из ${LAST}`}
            </p>
            <button
              type="button"
              className="ink-button w-14"
              aria-label="Следующая страница"
              disabled={index === LAST || mode === "strip"}
              onClick={() => go(1)}
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </PaperSection>
  );
}

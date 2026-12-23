import { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { CalendarPlus } from "lucide-react";
import { toast } from "sonner";
import { fetchAiringCalendar, type AiringEpisode } from "@/shared/api";
import { PaperSection } from "@/shared/ui";

const COLLAPSED_COUNT = 8;

const dayName = new Intl.DateTimeFormat("ru-RU", { weekday: "short" });
const dayFull = new Intl.DateTimeFormat("ru-RU", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
const clock = new Intl.DateTimeFormat("ru-RU", {
  hour: "2-digit",
  minute: "2-digit",
});

function nextSevenDays(): Date[] {
  const today = new Date();
  return Array.from(
    { length: 7 },
    (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)
  );
}

function icsDate(date: Date): string {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, "");
}

function icsText(text: string): string {
  return text.replace(/([\\;,])/g, "\\$1");
}

/** Отдаёт .ics: его открывает и календарь телефона, и Outlook, и Google. */
function downloadReminder(item: AiringEpisode) {
  const ends = new Date(item.airsAt.getTime() + 25 * 60_000);
  const summary = icsText(`${item.title}, серия ${item.episode}`);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SyncPai//Airing calendar//RU",
    "BEGIN:VEVENT",
    `UID:${item.id}-${item.episode}@syncpai`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(item.airsAt)}`,
    `DTEND:${icsDate(ends)}`,
    `SUMMARY:${summary}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:-PT10M",
    `DESCRIPTION:${summary}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `syncpai-${item.id}-${item.episode}.ics`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast.success("Файл напоминания скачан. Открой его, и серия появится в календаре");
}

export function AiringSchedule() {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const isNear = useInView(anchorRef, { once: true, margin: "600px" });
  const [episodes, setEpisodes] = useState<AiringEpisode[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [dayIndex, setDayIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const days = useMemo(nextSevenDays, []);

  useEffect(() => {
    if (!isNear) return;
    const controller = new AbortController();
    setFailed(false);
    fetchAiringCalendar(controller.signal)
      .then(setEpisodes)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [isNear, attempt]);

  const byDay = useMemo(
    () =>
      days.map((day) =>
        (episodes ?? []).filter(
          (item) => item.airsAt.toDateString() === day.toDateString()
        )
      ),
    [days, episodes]
  );

  const list = byDay[dayIndex];
  const visible = expanded ? list : list.slice(0, COLLAPSED_COUNT);
  const now = Date.now();

  return (
    <PaperSection id="schedule" paper="mint">
      <div ref={anchorRef} className="grid gap-x-12 gap-y-5 lg:grid-cols-[1.15fr_1fr] lg:items-end">
        <h2 className="text-4xl sm:text-6xl">Что выходит на этой неделе</h2>
        <p className="max-w-md text-base leading-relaxed">
          Настоящее расписание эфиров в Японии, время уже переведено в твой
          часовой пояс. В приложении такой же календарь собирается из твоих
          тайтлов.
        </p>
      </div>

      <div
        role="group"
        aria-label="День недели"
        className="mt-10 grid grid-cols-7 border-y-2 border-[#0E1318]"
      >
        {days.map((day, i) => (
          <button
            key={day.getTime()}
            type="button"
            aria-pressed={i === dayIndex}
            aria-label={dayFull.format(day)}
            onClick={() => {
              setDayIndex(i);
              setExpanded(false);
            }}
            className={`cursor-pointer border-r-2 border-[#0E1318] px-1 py-3 text-center transition-colors last:border-r-0 sm:px-4 sm:text-left ${
              i === dayIndex
                ? "bg-[#0E1318] text-[#B5E8DF]"
                : "hover:bg-[#0E1318]/10"
            }`}
          >
            <span className="block text-xs font-semibold sm:text-sm">
              {i === 0 ? (
                <>
                  <span className="hidden sm:inline">Сегодня</span>
                  <span className="sm:hidden">{dayName.format(day)}</span>
                </>
              ) : (
                dayName.format(day)
              )}
            </span>
            <span
              className="mt-1 block text-2xl leading-none sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {day.getDate()}
            </span>
            {episodes && (
              <span className="mt-1.5 hidden text-xs sm:block">
                {pluralEpisodes(byDay[i].length)}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-2 min-h-[24rem]" aria-live="polite">
        {failed ? (
          <div className="py-12">
            <p className="text-lg font-semibold">Расписание не загрузилось</p>
            <p className="mt-1 max-w-md text-sm">
              Shikimori, откуда мы берём даты, сейчас не отвечает. Попробуй ещё
              раз через минуту.
            </p>
            <button
              type="button"
              className="ink-button mt-5"
              onClick={() => setAttempt((n) => n + 1)}
            >
              Загрузить снова
            </button>
          </div>
        ) : !episodes ? (
          <p className="py-12 text-sm">Загружаю расписание…</p>
        ) : list.length === 0 ? (
          <p className="py-12 text-lg font-semibold">
            В этот день новых серий нет. Хороший повод почитать мангу.
          </p>
        ) : (
          <>
            <ul className="grid grid-cols-1 gap-x-12 lg:grid-cols-2">
              {visible.map((item) => {
                const aired = item.airsAt.getTime() < now;
                return (
                  <li
                    key={`${item.id}-${item.episode}`}
                    className="flex items-center gap-4 border-b border-[#0E1318]/30 py-3"
                  >
                    <time
                      dateTime={item.airsAt.toISOString()}
                      className="w-14 shrink-0 text-lg font-bold tabular-nums"
                    >
                      {clock.format(item.airsAt)}
                    </time>
                    <span className="h-16 w-11 shrink-0 overflow-hidden border-2 border-[#0E1318] bg-[#0E1318]/15">
                      {item.posterUrl && (
                        <img
                          src={item.posterUrl}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <a
                        href={item.pageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="line-clamp-2 leading-snug font-semibold underline-offset-4 hover:underline"
                      >
                        {item.title}
                      </a>
                      <p className="mt-0.5 text-sm">
                        Серия {item.episode}
                        {aired && ", уже вышла"}
                      </p>
                    </div>
                    {!aired && (
                      <button
                        type="button"
                        onClick={() => downloadReminder(item)}
                        aria-label={`Напомнить: ${item.title}, серия ${item.episode}`}
                        title="Напомнить за 10 минут"
                        className="ink-button h-11 w-11 shrink-0 !p-0"
                      >
                        <CalendarPlus className="h-5 w-5" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
              {list.length > COLLAPSED_COUNT ? (
                <button
                  type="button"
                  className="ink-button"
                  onClick={() => setExpanded((v) => !v)}
                >
                  {expanded ? "Свернуть" : `Показать все ${list.length}`}
                </button>
              ) : (
                <span />
              )}
              <a
                href="https://shikimori.io/ongoings"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                Данные Shikimori
              </a>
            </div>
          </>
        )}
      </div>
    </PaperSection>
  );
}

function pluralEpisodes(n: number): string {
  if (n === 0) return "нет серий";
  const rule = new Intl.PluralRules("ru").select(n);
  return `${n} ${rule === "one" ? "серия" : rule === "few" ? "серии" : "серий"}`;
}

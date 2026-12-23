import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { BRAND_ASSETS } from "@/shared/assets";
import {
  awardMedal,
  resetMedals,
  scrollToSectionById,
  useMedals,
  type MedalId,
} from "@/shared/lib";

const MEDALS: Array<{ id: MedalId; title: string; how: string; target?: string }> = [
  { id: "first_step", title: "Первый шаг", how: "Поставь комнату на паузу", target: "watch-together" },
  { id: "party_soul", title: "Душа компании", how: "Напиши в чат комнаты", target: "watch-together" },
  { id: "collector", title: "Коллекционер", how: "Отправь все пять стикеров", target: "watch-together" },
  { id: "marathoner", title: "Марафонец", how: "Дочитай главу до конца", target: "reader" },
  { id: "op_skipper", title: "Мимо опенинга", how: "Пропусти опенинг в плеере", target: "player" },
  { id: "night_owl", title: "Ночной зритель", how: "Зайди сюда после полуночи" },
];

export function MedalShelf() {
  const earned = useMedals();
  const seen = useRef(new Set(earned));

  useEffect(() => {
    if (new Date().getHours() < 5) awardMedal("night_owl");
  }, []);

  useEffect(() => {
    for (const id of earned) {
      if (seen.current.has(id)) continue;
      const medal = MEDALS.find((m) => m.id === id);
      if (medal) {
        toast(`Медаль «${medal.title}»`, {
          description: `Собрано ${earned.length} из ${MEDALS.length}`,
          icon: (
            <img src={BRAND_ASSETS.badges[id]} alt="" className="h-9 w-9 rounded-full" />
          ),
          classNames: { icon: "!h-9 !w-9 !mr-3" },
        });
      }
    }
    seen.current = new Set(earned);
  }, [earned]);

  return (
    <section id="medals" className="pb-24 sm:pb-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
          <h2 className="text-2xl text-[#F3ECE6] sm:text-3xl">
            {earned.length === MEDALS.length
              ? "Все медали твои"
              : `Медали с этой страницы: ${earned.length} из ${MEDALS.length}`}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-[#9AABB8]">
            Это тренировка. В приложении медали дают за просмотры, и там они
            остаются в профиле.
            {earned.length > 0 && (
              <>
                {" "}
                <button
                  type="button"
                  onClick={resetMedals}
                  className="cursor-pointer underline underline-offset-4 hover:text-[#F3ECE6]"
                >
                  Начать заново
                </button>
              </>
            )}
          </p>
        </div>

        <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
          {MEDALS.map((medal) => {
            const has = earned.includes(medal.id);
            return (
              <li key={medal.id}>
                <motion.img
                  src={BRAND_ASSETS.badges[medal.id]}
                  alt=""
                  draggable={false}
                  loading="lazy"
                  initial={false}
                  animate={{ rotateY: has ? 360 : 0 }}
                  transition={{ duration: 0.9, ease: [0.3, 0.7, 0.2, 1] }}
                  className="h-24 w-24 rounded-full object-cover"
                  style={{ filter: has ? "none" : "grayscale(1) brightness(0.55)" }}
                />
                <p className={`mt-3 font-bold ${has ? "text-[#F3ECE6]" : "text-[#9AABB8]"}`}>
                  {medal.title}
                </p>
                {has ? (
                  <p className="mt-0.5 text-sm text-[#3FE3CF]">Получена</p>
                ) : medal.target ? (
                  <button
                    type="button"
                    onClick={() => scrollToSectionById(medal.target!)}
                    className="mt-0.5 cursor-pointer text-left text-sm text-[#9AABB8] underline decoration-[#9AABB8]/40 underline-offset-4 hover:text-[#F3ECE6]"
                  >
                    {medal.how}
                  </button>
                ) : (
                  <p className="mt-0.5 text-sm text-[#9AABB8]">{medal.how}</p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

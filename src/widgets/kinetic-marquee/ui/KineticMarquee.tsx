import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

const TICKER_ITEMS = [
  "Синхронные комнаты",
  "Полный каталог аниме",
  "Читалка манги",
  "Duo-профили",
  "Автообновление",
  "Android и Windows",
  "Без рекламы",
];

// Звукоподражания из манги вместо точек-разделителей
const SFX = ["ドキドキ", "ワクワク", "ゴゴゴ", "キラキラ", "ドン", "わーい", "シーン"];

/**
 * Скотч-лента поперёк страницы. Сама едет медленно, а когда листаешь —
 * разгоняется в сторону скролла и плавно тормозит обратно.
 */
export function KineticMarquee() {
  const prefersReducedMotion = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 40, stiffness: 300 });
  const velocityFactor = useTransform(smoothVelocity, [-1500, 0, 1500], [-4, 0, 4], {
    clamp: false,
  });
  const direction = useRef(1);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (prefersReducedMotion) return;
    const vf = velocityFactor.get();
    if (vf < 0) direction.current = -1;
    else if (vf > 0) direction.current = 1;
    const moveBy = direction.current * -1.2 * (delta / 1000) * (1 + Math.abs(vf));
    baseX.set(baseX.get() + moveBy);
  });

  const row = TICKER_ITEMS.flatMap((item, idx) => [
    { kind: "word" as const, text: item, key: `w-${idx}` },
    { kind: "sfx" as const, text: SFX[idx % SFX.length], key: `s-${idx}` },
  ]);

  return (
    <div aria-hidden="true" className="relative z-20 -my-3 overflow-hidden py-6 select-none">
      <div className="-mx-4 -rotate-[1.6deg] border-y-2 border-[#0B0A1A] bg-[#3EDBC9] py-3 shadow-[0_6px_0_0_#0B0A1A]">
        <motion.div style={{ x }} className="flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-5 pr-5">
              {row.map((item) =>
                item.kind === "word" ? (
                  <span
                    key={`${copy}-${item.key}`}
                    className="font-display text-lg whitespace-nowrap text-[#17142E] sm:text-xl"
                  >
                    {item.text}
                  </span>
                ) : (
                  <span
                    key={`${copy}-${item.key}`}
                    className="inline-block -rotate-6 font-display text-sm whitespace-nowrap text-[#17142E]/45"
                  >
                    {item.text}
                  </span>
                )
              )}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function wrap(min: number, max: number, v: number) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

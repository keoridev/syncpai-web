import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const TICKER_ITEMS = [
  "Синхронные комнаты",
  "Полный каталог аниме",
  "Удобная читалка манги",
  "Duo-профили",
  "Автообновление",
  "Android и Windows",
  "Без рекламы",
];

export function KineticMarquee() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const shiftLeft = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const shiftRight = useTransform(scrollYProgress, [0, 1], [-110, 0]);

  const repeated = [...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative overflow-hidden border-y border-white/[0.08] bg-[#0C0E13] py-5 select-none"
    >
      <motion.div style={{ x: shiftLeft }} className="flex w-max">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
          className="flex shrink-0 items-center gap-6 pr-6"
        >
          {repeated.map((item, idx) => (
            <div key={`r1-${idx}`} className="flex items-center gap-6">
              <span className="font-display text-sm font-semibold tracking-wide text-[#F3F5F9]/85 uppercase sm:text-base">
                {item}
              </span>
              <span className="h-1 w-1 rounded-full bg-[#8E96A8]" />
            </div>
          ))}
        </motion.div>
      </motion.div>

      <motion.div style={{ x: shiftRight }} className="mt-2.5 flex w-max opacity-45">
        <motion.div
          animate={{ x: ["-50%", "0%"] }}
          transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
          className="flex shrink-0 items-center gap-6 pr-6"
        >
          {repeated.map((item, idx) => (
            <div key={`r2-${idx}`} className="flex items-center gap-6">
              <span className="font-display text-xs font-medium tracking-widest text-[#8E96A8] uppercase sm:text-sm">
                {item}
              </span>
              <span className="h-1 w-1 rounded-full bg-white/30" />
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}

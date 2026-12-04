import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { RevealItem, SectionReveal } from "@/shared/ui";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "free",
    question: "Это бесплатно и без рекламы?",
    answer:
      "Да. Просмотр аниме, читалка манги и комнаты Watch Together полностью бесплатны и без рекламных вставок. Поддержать разработку или заказать приоритетную фичу можно по желанию.",
  },
  {
    id: "sync",
    question: "Синхронизируются ли серии и манга между Android и Windows?",
    answer:
      "Да. Войдите в один аккаунт на телефоне и ПК — история просмотров, закладки глав, ачивки и витрина профиля обновляются автоматически.",
  },
  {
    id: "watch-together",
    question: "Как смотреть аниме вместе с другом?",
    answer:
      "Откройте любой тайтл, нажмите «Смотреть вместе», скопируйте код или ссылку комнаты и отправьте другу. Пауза, перемотка, смена серии и стикеры Пай-тян работают синхронно на Android и Windows.",
  },
  {
    id: "updates",
    question: "Нужно ли вручную скачивать обновления с сайта?",
    answer:
      "Нет. Установите SyncPai один раз — приложение само уведомит о выходе новой версии и обновится в один клик.",
  },
];

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function FaqSection() {
  const [openId, setOpenId] = useState<string>("free");

  return (
    <section
      id="faq"
      className="relative border-b border-white/[0.08] py-20 sm:py-28"
    >
      <SectionReveal className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div>
          <RevealItem role="headline">
            <h2 className="font-display text-3xl font-bold tracking-[-0.025em] text-[#F3F5F9] sm:text-4xl">
              Частые вопросы
            </h2>
          </RevealItem>
          <RevealItem role="description">
            <p className="mt-2.5 text-base text-[#8E96A8]">
              Короткие ответы на главное перед установкой.
            </p>
          </RevealItem>
        </div>

        <RevealItem role="stage">
          <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? "" : item.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className="font-display text-base font-bold text-[#F3F5F9] sm:text-lg">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#8E96A8] transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#F3F5F9]" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 text-sm leading-relaxed text-[#8E96A8] sm:text-base">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </RevealItem>
      </SectionReveal>
    </section>
  );
}

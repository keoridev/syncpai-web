import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { VisitorOS } from "@/shared/lib";
import {
  AndroidIcon,
  RevealItem,
  SectionReveal,
  WindowsIcon,
} from "@/shared/ui";

interface InstallGuideProps {
  os: VisitorOS;
}

type GuideTab = "android" | "windows";

interface GuideStep {
  number: string;
  title: string;
  description: string;
  hint: string;
}

const GUIDE_STEPS: Record<GuideTab, GuideStep[]> = {
  android: [
    {
      number: "01",
      title: "Скачайте установочный файл SyncPai-arm64.apk",
      description:
        "Нажмите кнопку загрузки для Android выше. Если браузер покажет стандартное предупреждение о файле APK, подтвердите «Всё равно скачать».",
      hint: "Официальная сборка напрямую с GitHub Releases",
    },
    {
      number: "02",
      title: "Разрешите установку из браузера",
      description:
        "Откройте скачанный APK из уведомлений. Android попросит одноразовое разрешение: нажмите «Настройки» и включите «Разрешить установку из этого источника».",
      hint: "Стандартный шаг для приложений вне Google Play",
    },
    {
      number: "03",
      title: "Нажмите «Установить» и откройте SyncPai",
      description:
        "Вернитесь назад, подтвердите установку и запустите приложение. Все дальнейшие обновления SyncPai установит сам.",
      hint: "Занимает меньше 15 секунд",
    },
  ],
  windows: [
    {
      number: "01",
      title: "Запустите скачанный SyncPai-Setup.exe",
      description:
        "Откройте установщик из папки «Загрузки» или прямо из панели загрузок вашего браузера.",
      hint: "Поддерживаются Windows 10 и Windows 11",
    },
    {
      number: "02",
      title: "Пройдите окно Windows SmartScreen",
      description:
        "Если Windows покажет синее окно защиты для новой независимой сборки, просто нажмите «Подробнее» -> «Выполнить в любом случае».",
      hint: "Подробнее -> Выполнить в любом случае",
    },
    {
      number: "03",
      title: "Дождитесь установки и запускайте просмотр",
      description:
        "Приложение создаст ярлык на рабочем столе и автоматически подключится к каталогу аниме, манги и комнатам с друзьями.",
      hint: "Обновления приходят в один клик внутри приложения",
    },
  ],
};

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function InstallGuide({ os }: InstallGuideProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>(
    os === "android" ? "android" : "windows"
  );
  const [openIndex, setOpenIndex] = useState<number>(1);
  const prefersReducedMotion = useReducedMotion();

  const steps = GUIDE_STEPS[activeTab];

  const handleTabChange = (tab: GuideTab) => {
    setActiveTab(tab);
    setOpenIndex(1);
  };

  return (
    <section
      id="install"
      className="relative border-b border-white/[0.08] py-20 sm:py-28"
    >
      <SectionReveal className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <RevealItem role="headline">
              <h2 className="font-display text-3xl font-bold tracking-[-0.025em] text-[#F3F5F9] sm:text-4xl">
                Как установить за минуту
              </h2>
            </RevealItem>
            <RevealItem role="description">
              <p className="mt-2.5 max-w-lg text-base text-[#8E96A8]">
                Три коротких шага для Android и Windows, если система спросит
                подтверждение запуска.
              </p>
            </RevealItem>
          </div>

          {/* Shared-Element Sliding Platform Pill */}
          <RevealItem role="eyebrow">
            <div
              role="tablist"
              aria-label="Выбор инструкции по платформе"
              className="inline-flex shrink-0 gap-1 rounded-full border border-white/[0.08] bg-[#13161F] p-1"
            >
              {(
                [
                  { id: "android" as const, label: "Android APK", icon: AndroidIcon },
                  {
                    id: "windows" as const,
                    label: "Windows SmartScreen",
                    icon: WindowsIcon,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <motion.button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleTabChange(tab.id)}
                    className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors duration-200 sm:text-sm ${
                      isSelected
                        ? "text-[#F3F5F9]"
                        : "text-[#8E96A8] hover:text-[#F3F5F9]"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="installPlatformPill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#F25C54]"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4" />
                    <span className="relative z-10">{tab.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </RevealItem>
        </div>

        {/* Fast Staggered Cascade of 3 Steps */}
        <RevealItem role="stage">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: prefersReducedMotion ? 0 : 0.05,
                  },
                },
                exit: { opacity: 0, transition: { duration: 0.16 } },
              }}
              className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]"
            >
              {steps.map((step, index) => {
                const isOpen = openIndex === index;
                return (
                  <motion.div
                    key={`${activeTab}-${step.number}`}
                    variants={
                      prefersReducedMotion
                        ? {
                            hidden: { opacity: 0 },
                            visible: { opacity: 1 },
                          }
                        : {
                            hidden: { opacity: 0, y: 12 },
                            visible: {
                              opacity: 1,
                              y: 0,
                              transition: { duration: 0.3, ease: SMOOTH_EASE },
                            },
                          }
                    }
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? -1 : index)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left"
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`font-mono-code text-sm font-semibold transition-colors duration-200 ${
                            isOpen ? "text-[#F3F5F9]" : "text-[#8E96A8]"
                          }`}
                        >
                          {step.number}
                        </span>
                        <span className="font-display text-base font-bold text-[#F3F5F9] sm:text-lg">
                          {step.title}
                        </span>
                      </div>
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
                          <div className="pb-6 pl-9">
                            <p className="max-w-2xl text-sm leading-relaxed text-[#8E96A8] sm:text-base">
                              {step.description}
                            </p>
                            <p className="mt-3 text-xs font-medium text-[#F3F5F9]/80">
                              {step.hint}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </RevealItem>
      </SectionReveal>
    </section>
  );
}

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { VisitorOS } from "@/shared/lib";
import { AndroidIcon, WindowsIcon } from "@/shared/ui";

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

export function InstallGuide({ os }: InstallGuideProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>(
    os === "android" ? "android" : "windows"
  );
  const [openIndex, setOpenIndex] = useState<number>(1);

  const steps = GUIDE_STEPS[activeTab];

  const handleTabChange = (tab: GuideTab) => {
    setActiveTab(tab);
    setOpenIndex(1);
  };

  return (
    <section
      id="install"
      className="relative border-b border-white/[0.07] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#F4F6FB] sm:text-4xl">
              Как установить за минуту
            </h2>
            <p className="mt-2.5 max-w-lg text-base text-[#96A0B5]">
              Три коротких шага для Android и Windows, если система спросит
              подтверждение запуска.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Выбор инструкции по платформе"
            className="inline-flex shrink-0 gap-1 rounded-full border border-white/[0.08] bg-[#131720] p-1"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "android"}
              onClick={() => handleTabChange("android")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                activeTab === "android"
                  ? "bg-[#F26B5B] text-[#F4F6FB]"
                  : "text-[#96A0B5] hover:text-[#F4F6FB]"
              }`}
            >
              <AndroidIcon className="h-4 w-4" />
              <span>Android APK</span>
            </button>

            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "windows"}
              onClick={() => handleTabChange("windows")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                activeTab === "windows"
                  ? "bg-[#F26B5B] text-[#F4F6FB]"
                  : "text-[#96A0B5] hover:text-[#F4F6FB]"
              }`}
            >
              <WindowsIcon className="h-4 w-4" />
              <span>Windows SmartScreen</span>
            </button>
          </div>
        </div>

        <div className="mt-10 divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {steps.map((step, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={`${activeTab}-${step.number}`}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={`font-mono-code text-sm font-semibold ${
                        isOpen ? "text-[#F26B5B]" : "text-[#96A0B5]"
                      }`}
                    >
                      {step.number}
                    </span>
                    <span className="font-display text-base font-bold text-[#F4F6FB] sm:text-lg">
                      {step.title}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#96A0B5] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#F4F6FB]" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-6 pl-9">
                        <p className="max-w-2xl text-sm leading-relaxed text-[#96A0B5] sm:text-base">
                          {step.description}
                        </p>
                        <p className="mt-3 font-mono-code text-xs text-[#2EE6C5]">
                          {step.hint}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

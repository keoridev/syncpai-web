import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

export type LegalDocId = "dmca" | "terms" | "privacy";

interface LegalModalProps {
  docId: LegalDocId | null;
  onClose: () => void;
}

interface LegalDocContent {
  title: string;
  updated: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
}

const LEGAL_DOCS: Record<LegalDocId, LegalDocContent> = {
  dmca: {
    title: "Правообладателям (DMCA)",
    updated: "Обновлено: 2026",
    sections: [
      {
        heading: "1. Статус программного клиента",
        paragraphs: [
          "SyncPai является клиентским программным обеспечением (медиаплеером, читалкой и инструментом синхронизации комнат). Приложение и веб-сайт SyncPai не размещают, не загружают и не хранят видеофайлы, аудиодорожки или страницы манги на собственных серверах.",
          "Все права на названия, изображения, аудио- и видеоматериалы принадлежат их законным правообладателям.",
        ],
      },
      {
        heading: "2. Порядок обращений правообладателей",
        paragraphs: [
          "Если вы являетесь правообладателем или его уполномоченным представителем и считаете, что какие-либо ссылки, метаданные или пользовательский контент нарушают ваши исключительные права, направьте обращение на адрес legal@syncpai.app.",
          "Укажите в письме подтверждение прав, конкретное описание спорного материала и контактные данные для обратной связи. Обоснованные запросы рассматриваются в приоритетном порядке в течение 48 часов.",
        ],
      },
    ],
  },
  terms: {
    title: "Пользовательское соглашение",
    updated: "Обновлено: 2026",
    sections: [
      {
        heading: "1. Возрастные ограничения (16+)",
        paragraphs: [
          "Приложение SyncPai предназначено для пользователей старше 16 лет (16+). Используя сервис, вы подтверждаете соответствие возрастному ограничению либо наличие согласия законного представителя.",
        ],
      },
      {
        heading: "2. Пользовательский контент и модерация",
        paragraphs: [
          "Пользователи самостоятельно несут ответственность за загружаемые аватары, иллюстрации на витрине профиля, названия комнат и комментарии на стене.",
          "Запрещается публикация материалов, нарушающих законодательство, прав третьих лиц, а также оскорбительного или вредоносного контента. Администрация оставляет за собой право удалять нарушающий контент и ограничивать доступ к профилю.",
        ],
      },
      {
        heading: "3. Добровольная поддержка разработки",
        paragraphs: [
          "Все базовые функции SyncPai бесплатны. Любые пожертвования и заказы приоритетных функций являются исключительно добровольной поддержкой разработки программного обеспечения и ни при каких обстоятельствах не являются покупкой или продажей медиаконтента.",
        ],
      },
    ],
  },
  privacy: {
    title: "Политика конфиденциальности",
    updated: "Обновлено: 2026",
    sections: [
      {
        heading: "1. Какие данные используются",
        paragraphs: [
          "Для работы единого аккаунта между Android и Windows мы сохраняем только минимально необходимые данные: адрес электронной почты, имя профиля, историю просмотренных серий и глав манги, закладки, настройки Duo-связок и полученные ачивки.",
          "Мы не используем рекламные трекеры и не передаём персональные данные сторонним рекламным сетям.",
          "Сайт загружает расписание серий и обложки с Shikimori, видео с YouTube и сведения о версиях с GitHub. Эти сервисы видят IP-адрес посетителя, как при обычном заходе на их страницы. Медали с сайта хранятся только в вашем браузере.",
        ],
      },
      {
        heading: "2. Хранение и удаление аккаунта",
        paragraphs: [
          "Данные синхронизируются по защищённому соединению. Вы можете в любой момент запросить полное удаление аккаунта и всей связанной истории просмотра через настройки профиля в приложении либо написав на legal@syncpai.app.",
        ],
      },
    ],
  },
};

export function LegalModal({ docId, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!docId) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [docId, onClose]);

  const content = docId ? LEGAL_DOCS[docId] : null;

  return (
    <AnimatePresence>
      {content && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[84vh] w-full max-w-2xl flex-col overflow-hidden rounded-md border border-white/[0.1] bg-[#29323C]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
              <div>
                <h2
                  id="legal-modal-title"
                  className="font-display text-xl font-bold text-[#F3ECE6]"
                >
                  {content.title}
                </h2>
                <p className="mt-0.5 text-xs text-[#9AABB8]">
                  {content.updated}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть окно"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#35414D] text-[#9AABB8] transition-colors duration-200 hover:border-white/[0.16] hover:text-[#F3ECE6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-6 overflow-y-auto px-6 py-5">
              {content.sections.map((section) => (
                <div key={section.heading}>
                  <h3 className="font-display text-base font-bold text-[#F3ECE6]">
                    {section.heading}
                  </h3>
                  <div className="mt-2 space-y-2.5 text-sm leading-relaxed text-[#9AABB8]">
                    {section.paragraphs.map((text, idx) => (
                      <p key={idx}>{text}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/[0.08] bg-[#1E252D]/60 px-6 py-3.5 text-xs text-[#9AABB8]">
              <span>
                Контакт:{" "}
                <a
                  href="mailto:legal@syncpai.app"
                  className="text-[#F3ECE6] underline decoration-white/25 underline-offset-4 hover:decoration-white/60"
                >
                  legal@syncpai.app
                </a>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-white/[0.08] bg-[#35414D] px-3.5 py-1.5 font-medium text-[#F3ECE6] transition-colors duration-200 hover:border-white/[0.16]"
              >
                Закрыть
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

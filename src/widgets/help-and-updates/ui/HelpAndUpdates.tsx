import { formatReleaseDateRu, type ReleasesMap } from "@/shared/api";
import { PaiMascot } from "@/shared/ui";

const TELEGRAM_CHANNEL_URL = "https://t.me/syncpai";
const TELEGRAM_SUPPORT_URL = "https://t.me/syncpai_support_bot";

const DIALOG = [
  {
    question: "Это правда бесплатно?",
    answer:
      "Да: и аниме, и манга, и комнаты. Рекламы тоже нет. Если захочешь, разработку можно поддержать через Telegram Stars.",
  },
  {
    question: "Начну на телефоне, продолжу на компьютере?",
    answer:
      "Да. Войди в один аккаунт на обоих, и история, закладки, медали и профиль будут общими.",
  },
  {
    question: "Как позвать друга?",
    answer:
      "Открой тайтл, нажми «Смотреть вместе» и отправь другу ссылку или код комнаты. Можно сидеть с разных устройств: один с Android, другой с Windows.",
  },
  {
    question: "За обновлениями сюда возвращаться?",
    answer: "Не нужно. SyncPai сам скажет о новой версии и поставит её.",
  },
];

export function HelpAndUpdates({ releases }: { releases: ReleasesMap }) {
  const history = releases.history ?? [
    {
      version: releases.windows.latestVersion,
      date: releases.windows.releaseDate,
      notes: releases.windows.changelog,
    },
  ];

  return (
    <div className="mx-auto grid max-w-6xl gap-20 px-4 py-24 sm:px-6 sm:py-32 lg:grid-cols-[1.35fr_1fr] lg:gap-24 lg:px-8">
      <section id="faq">
        <h2 className="text-3xl text-[#F3ECE6] sm:text-5xl">Спроси Пай-тян</h2>
        <dl className="mt-10 space-y-7">
          {DIALOG.map((item, i) => (
            <div key={item.question}>
              <dt className="ml-auto w-fit max-w-[85%] rounded-[18px_18px_4px_18px] bg-[#3FE3CF] px-4 py-2.5 font-semibold text-[#0E1318]">
                {item.question}
              </dt>
              <dd className="mt-3 flex items-end gap-3">
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#0E1318] bg-[#0A4654]">
                  {/* Крупный план лица из рисунка в полный рост */}
                  <PaiMascot
                    variant={i % 2 ? "happy" : "hero"}
                    alt=""
                    className="origin-[50%_32%] scale-[1.9]"
                  />
                </span>
                <p className="speech max-w-[85%] px-4 py-3 leading-relaxed">
                  {item.answer}
                </p>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="changelog">
        <h2 className="text-3xl text-[#F3ECE6] sm:text-4xl">Что нового</h2>
        <ol className="mt-10 space-y-9">
          {history.slice(0, 4).map((item) => (
            <li key={item.version}>
              <h3 className="flex flex-wrap items-baseline gap-x-3 text-[#F3ECE6]">
                <span className="text-2xl">{item.version.replace(/^v/, "")}</span>
                {item.date && (
                  <time dateTime={item.date} className="text-sm font-normal text-[#9AABB8]">
                    {formatReleaseDateRu(item.date)}
                  </time>
                )}
              </h3>
              <ul className="mt-3 space-y-2 leading-relaxed text-[#C6D0D8]">
                {item.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <p className="mt-12 border-t-2 border-[#F3ECE6]/15 pt-6 leading-relaxed text-[#9AABB8]">
          Анонсы выходят в{" "}
          <a
            href={TELEGRAM_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#3FE3CF] underline underline-offset-4"
          >
            Telegram-канале
          </a>
          . Нашёл баг или хочешь новую функцию?{" "}
          <a
            href={TELEGRAM_SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#3FE3CF] underline underline-offset-4"
          >
            Напиши боту
          </a>
          .
        </p>
      </section>
    </div>
  );
}

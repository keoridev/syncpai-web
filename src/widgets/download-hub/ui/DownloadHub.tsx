import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { toast } from "sonner";
import {
  formatReleaseDateRu,
  type PlatformKey,
  type ReleasesMap,
} from "@/shared/api";
import type { VisitorOS } from "@/shared/lib";
import {
  AndroidIcon,
  PaperSection,
  PrimaryCtaButton,
  QrCode,
  WindowsIcon,
} from "@/shared/ui";
import { AndroidRehearsal, SmartScreenRehearsal } from "./InstallRehearsal";

interface DownloadHubProps {
  os: VisitorOS;
  releases: ReleasesMap;
}

const PLATFORMS = {
  windows: {
    name: "Windows",
    Icon: WindowsIcon,
    requirement: "Windows 10 и 11, 64-бит",
    cta: "Скачать SyncPai-Setup.exe",
    steps: [
      { title: "Открой файл", text: "Он лежит в папке «Загрузки»." },
      {
        title: "Пройди синее окно",
        text: "Windows показывает его для программ без платной подписи. Нажми «Подробнее», затем «Выполнить в любом случае». Можно потренироваться:",
      },
      {
        title: "Дождись установки",
        text: "Ярлык появится на рабочем столе. Дальше SyncPai обновляется сам.",
      },
    ],
    Rehearsal: SmartScreenRehearsal,
  },
  android: {
    name: "Android",
    Icon: AndroidIcon,
    requirement: "Android 8.0 и новее",
    cta: "Скачать APK",
    steps: [
      {
        title: "Скачай APK",
        text: "Если браузер предупредит о файле, выбери «Всё равно скачать».",
      },
      {
        title: "Разреши установку",
        text: "Android спросит об этом один раз, потому что приложение не из Google Play. Можно потренироваться:",
      },
      {
        title: "Нажми «Установить»",
        text: "Дальше SyncPai обновляется сам, на сайт возвращаться не нужно.",
      },
    ],
    Rehearsal: AndroidRehearsal,
  },
};

export function DownloadHub({ os, releases }: DownloadHubProps) {
  const [platform, setPlatform] = useState<PlatformKey>(
    os === "android" ? "android" : "windows"
  );
  const [copied, setCopied] = useState(false);

  const info = PLATFORMS[platform];
  const release = releases[platform];
  const { Rehearsal } = info;

  const facts = [
    release.latestVersion,
    release.releaseDate && formatReleaseDateRu(release.releaseDate),
    release.fileSize.replace("MB", "МБ").replace(".", ","),
  ].filter(Boolean);

  const copyChecksum = async () => {
    try {
      await navigator.clipboard.writeText(release.checksum);
      setCopied(true);
      toast.success("SHA-256 скопирован");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Браузер не дал скопировать. Попробуй ещё раз");
    }
  };

  return (
    <PaperSection id="download" paper="teal">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="text-4xl sm:text-6xl">Скачать SyncPai</h2>
        <div role="group" aria-label="Платформа" className="flex border-2 border-[#0E1318]">
          {(["windows", "android"] as const).map((key) => {
            const { Icon, name } = PLATFORMS[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={platform === key}
                onClick={() => {
                  setPlatform(key);
                  setCopied(false);
                }}
                className={`inline-flex min-h-12 cursor-pointer items-center gap-2.5 px-5 font-semibold transition-colors ${
                  platform === key
                    ? "bg-[#F3ECE6] text-[#0E1318]"
                    : "bg-[#0E1318]/30 hover:bg-[#0E1318]/60"
                }`}
              >
                <Icon className="h-5 w-5" />
                {name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-12 grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <PrimaryCtaButton
            href={release.downloadUrl}
            className="w-full px-6 py-5 text-lg sm:w-auto sm:px-9"
          >
            <Download className="h-5 w-5 shrink-0" />
            {info.cta}
          </PrimaryCtaButton>

          <p className="mt-6 text-lg font-semibold">{facts.join(", ")}</p>
          <p className="mt-1 text-[#B5E8DF]">{info.requirement}</p>

          {platform === "android" && release.arm32Url && (
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#B5E8DF]">
              Пишет «Приложение не установлено»? Скорее всего, телефон старый:{" "}
              <a
                href={release.arm32Url}
                className="font-semibold text-[#F3ECE6] underline underline-offset-4"
              >
                скачай 32-битную версию
              </a>
              .
            </p>
          )}

          {release.checksum && (
            <button
              type="button"
              onClick={copyChecksum}
              title={release.checksum}
              className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm text-[#B5E8DF] underline underline-offset-4 hover:text-[#F3ECE6]"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              Скопировать SHA-256 для проверки файла
            </button>
          )}

          {os !== "android" && (
            <div className="mt-10 hidden items-center gap-5 sm:flex">
              <QrCode
                value={releases.android.downloadUrl}
                label="QR-код со ссылкой на APK для Android"
                className="h-36 w-36 shrink-0 border-2 border-[#0E1318]"
              />
              <p className="max-w-56 leading-snug">
                <span className="font-bold">Нужно на телефон?</span> Наведи
                камеру, и APK начнёт скачиваться на Android.
              </p>
            </div>
          )}
        </div>

        <ol className="space-y-8">
          {info.steps.map((step, i) => (
            <li key={step.title} className="grid grid-cols-[2.75rem_1fr] gap-x-3">
              <span
                className="text-3xl leading-none text-[#3FE3CF]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-xl">{step.title}</h3>
                <p className="mt-1.5 max-w-lg leading-relaxed text-[#D5EFEA]">
                  {step.text}
                </p>
                {i === 1 && (
                  <div className="mt-5 max-w-lg border-2 border-[#0E1318] shadow-[6px_6px_0_0_#0E1318]">
                    <Rehearsal key={platform} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </PaperSection>
  );
}

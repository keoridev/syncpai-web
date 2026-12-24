import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Download } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useReleases } from "@/entities/release";
import { NotFoundPage } from "@/pages/not-found";
import { ROUTES } from "@/shared/config";
import { detectVisitorOS } from "@/shared/lib";
import {
  AndroidIcon,
  PaiMascot,
  PrimaryCtaButton,
  WindowsIcon,
  type PaiMascotVariant,
} from "@/shared/ui";

type InviteKind = "friend" | "room" | "anime";

interface Invite {
  appLink: string;
  code?: string;
  title: string;
  text: string;
  manual?: string;
  mascot: PaiMascotVariant;
}

/** Код попадает в ссылку приложения, поэтому пропускаем только его алфавит. */
function readInvite(
  kind: InviteKind,
  code: string,
  search: URLSearchParams
): Invite | null {
  if (kind === "friend") {
    if (!/^[A-Za-z0-9-]{6,48}$/.test(code)) return null;
    return {
      appLink: `syncpai://invite/friend/${code}`,
      code,
      title: "Тебя зовут в друзья",
      text: "Прими приглашение, и вы сможете смотреть аниме вместе: одна серия, одна пауза, общий чат.",
      manual: "Открой «Профиль», потом «Друзья», и введи этот код.",
      mascot: "happy",
    };
  }
  if (kind === "room") {
    if (!/^[A-Za-z0-9-]{4,9}$/.test(code)) return null;
    return {
      appLink: `syncpai://room/${code}`,
      code,
      title: "Тебя ждут в комнате",
      text: "Серия пойдёт у вас одновременно. Заходи, пока комната открыта.",
      manual: "Открой «Вместе» и введи этот код.",
      mascot: "watch",
    };
  }
  const anime = search.get("anime") ?? "";
  const episode = search.get("ep") ?? "1";
  if (!/^\d{1,9}$/.test(anime) || !/^\d{1,4}$/.test(episode)) return null;
  return {
    appLink: `syncpai://anime/${anime}/ep/${episode}`,
    title: search.has("ep") ? `Серия ${episode} уже ждёт` : "С тобой поделились аниме",
    text: "Открой его в SyncPai: там описание, серии и озвучки.",
    mascot: "watch",
  };
}

export function InvitePage({ kind }: { kind: InviteKind }) {
  const { code = "" } = useParams();
  const [search] = useSearchParams();
  const invite = useMemo(
    () => readInvite(kind, code, search),
    [kind, code, search]
  );
  const os = useMemo(() => detectVisitorOS(), []);
  const { releases } = useReleases();
  const [stayed, setStayed] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (invite) document.title = `${invite.title} | SyncPai`;
    return () => window.clearTimeout(timer.current);
  }, [invite]);

  if (!invite) return <NotFoundPage />;

  // Браузер не сообщает, открылось ли приложение. Если страница осталась на
  // экране, скорее всего его нет.
  const watchForApp = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (document.visibilityState === "visible" && document.hasFocus()) {
        setStayed(true);
      }
    }, 2500);
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(invite.code ?? "");
      toast.success("Код скопирован");
    } catch {
      toast.error("Браузер не дал скопировать. Перепиши код вручную");
    }
  };

  const downloads = [
    { key: "windows" as const, name: "Windows", Icon: WindowsIcon },
    { key: "android" as const, name: "Android", Icon: AndroidIcon },
  ].filter(({ key }) => (os === "android" || os === "windows" ? key === os : true));

  return (
    <main className="grid min-h-screen place-items-center bg-[#1E252D] px-5 py-10 text-[#F3ECE6]">
      <div className="grid w-full max-w-4xl items-center gap-8 md:grid-cols-[1fr_1.25fr] md:gap-14">
        <div className="mx-auto h-44 w-44 md:h-80 md:w-80">
          <PaiMascot variant={invite.mascot} />
        </div>

        <div className="min-w-0">
          <h1 className="text-3xl leading-tight sm:text-5xl">{invite.title}</h1>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-[#C5D0D9]">
            {invite.text}
          </p>

          {os === "apple" ? (
            <p className="mt-8 max-w-md border-l-4 border-[#FF8A80] pl-4 leading-relaxed">
              SyncPai пока работает только на Windows и Android. Открой эту
              ссылку на одном из них.
            </p>
          ) : (
            <PrimaryCtaButton
              href={invite.appLink}
              onClick={watchForApp}
              className="mt-8 w-full px-7 py-4 text-lg sm:w-auto"
            >
              Открыть в SyncPai
            </PrimaryCtaButton>
          )}

          {os !== "apple" && (
            <section className="mt-9" aria-live="polite">
              <h2 className="text-xl">
                {stayed ? "Приложение не открылось?" : "Ещё нет SyncPai?"}
              </h2>
              <p className="mt-2 max-w-md leading-relaxed text-[#C5D0D9]">
                Скачай и установи его, потом вернись сюда и нажми «Открыть в
                SyncPai».
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {downloads.map(({ key, name, Icon }) => (
                  <a
                    key={key}
                    href={releases[key].downloadUrl}
                    className="inline-flex min-h-12 items-center gap-2.5 rounded-md border-2 border-[#0E1318] bg-[#29323C] px-5 font-semibold transition-colors hover:bg-[#34404C]"
                  >
                    <Icon className="h-5 w-5" />
                    Скачать для {name}
                    <Download className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </section>
          )}

          {invite.code && (
            <section className="mt-9">
              <h2 className="text-xl">Можно и без ссылки</h2>
              <p className="mt-2 max-w-md leading-relaxed text-[#C5D0D9]">
                {invite.manual}
              </p>
              <button
                type="button"
                onClick={copyCode}
                aria-label={`Скопировать код ${invite.code}`}
                className="mt-4 inline-flex min-h-12 max-w-full cursor-pointer items-center gap-3 rounded-md bg-[#F3ECE6] px-5 text-xl font-bold break-all text-[#0E1318]"
              >
                {invite.code}
                <Copy className="h-5 w-5 shrink-0" />
              </button>
            </section>
          )}

          <Link
            to={ROUTES.HOME}
            className="mt-9 inline-block text-[#C5D0D9] underline underline-offset-4 hover:text-[#F3ECE6]"
          >
            Что такое SyncPai
          </Link>
        </div>
      </div>
    </main>
  );
}

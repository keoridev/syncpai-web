import { useState } from "react";

/*
  Тренировочные окна: выглядят как системные диалоги, которые человек
  увидит при установке, и нажимаются так же.
*/

function Done({ text, onReset }: { text: string; onReset: () => void }) {
  return (
    <div className="flex h-full flex-col items-start justify-center gap-3 p-6">
      <p className="text-lg font-bold">Вот и всё</p>
      <p className="max-w-sm text-sm leading-relaxed">{text}</p>
      <button
        type="button"
        onClick={onReset}
        className="min-h-10 cursor-pointer text-sm underline underline-offset-4"
      >
        Ещё раз
      </button>
    </div>
  );
}

export function SmartScreenRehearsal() {
  const [step, setStep] = useState<"warn" | "details" | "done">("warn");

  return (
    <div className="min-h-64 bg-[#0B5A9E] text-white">
      {step === "done" ? (
        <Done
          text="В настоящем окне те же две кнопки. После этого откроется установщик SyncPai."
          onReset={() => setStep("warn")}
        />
      ) : (
        <div className="flex min-h-64 flex-col p-5 sm:p-6">
          <p className="text-xl leading-snug sm:text-2xl">
            Система Windows защитила ваш компьютер
          </p>
          <p className="mt-3 text-sm leading-relaxed">
            Фильтр SmartScreen предотвратил запуск неопознанного приложения.{" "}
            {step === "warn" && (
              <button
                type="button"
                onClick={() => setStep("details")}
                className="cursor-pointer font-semibold underline underline-offset-4 outline-2 outline-offset-2 outline-[#FF8A80] outline-dashed"
              >
                Подробнее
              </button>
            )}
          </p>
          {step === "details" && (
            <p className="mt-3 text-sm">
              Приложение: SyncPai-Setup.exe
              <br />
              Издатель: Неизвестный издатель
            </p>
          )}
          <div className="mt-auto flex flex-wrap justify-end gap-2 pt-5 text-sm">
            {step === "details" && (
              <button
                type="button"
                onClick={() => setStep("done")}
                className="min-h-10 cursor-pointer border-2 border-white px-4 outline-2 outline-offset-4 outline-[#FF8A80] outline-dashed hover:bg-white/15"
              >
                Выполнить в любом случае
              </button>
            )}
            <span className="flex min-h-10 items-center border-2 border-white/50 px-4 text-white/70">
              Не выполнять
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function AndroidRehearsal() {
  const [allowed, setAllowed] = useState(false);
  const [done, setDone] = useState(false);

  return (
    <div className="min-h-64 bg-[#F1F3F4] text-[#1B1F23]">
      {done ? (
        <Done
          text="Разрешение нужно один раз. Дальше SyncPai обновляется сам."
          onReset={() => {
            setAllowed(false);
            setDone(false);
          }}
        />
      ) : (
        <div className="flex min-h-64 flex-col p-5 sm:p-6">
          <p className="text-xl">Установка неизвестных приложений</p>
          <p className="mt-4 text-sm font-semibold">Chrome</p>
          <button
            type="button"
            role="switch"
            aria-checked={allowed}
            onClick={() => setAllowed((v) => !v)}
            className={`mt-3 flex min-h-12 cursor-pointer items-center justify-between gap-4 text-left text-sm ${
              allowed ? "" : "outline-2 outline-offset-4 outline-[#D9483B] outline-dashed"
            }`}
          >
            Разрешить установку из этого источника
            <span
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                allowed ? "bg-[#0A7D6E]" : "bg-[#9AA0A6]"
              }`}
            >
              <span
                className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white transition-transform ${
                  allowed ? "translate-x-5" : ""
                }`}
              />
            </span>
          </button>
          <div className="mt-auto flex justify-end pt-5">
            <button
              type="button"
              disabled={!allowed}
              onClick={() => setDone(true)}
              className={`min-h-10 rounded-full px-5 text-sm font-semibold ${
                allowed
                  ? "cursor-pointer bg-[#0A7D6E] text-white outline-2 outline-offset-4 outline-[#D9483B] outline-dashed"
                  : "bg-[#DADCE0] text-[#5F6368]"
              }`}
            >
              Установить
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

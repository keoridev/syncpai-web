import { useState } from "react";

/*
  Ролики из приложения. Положи файл в public/demos/, и он появится сам.
  Пока файлов нет, секция не видна.
*/
const CLIPS = [
  { file: "player-gestures.webm", title: "Жесты и кнопки в плеере" },
  { file: "anime-to-manga.webm", title: "Из аниме сразу в мангу" },
  { file: "watch-together.webm", title: "Комната с другом" },
  { file: "profile-showcase.webm", title: "Профиль и витрина артов" },
  { file: "feature-bounty.webm", title: "Заказ новой функции" },
];

export function AppClips() {
  const [ready, setReady] = useState<string[]>([]);

  return (
    <section
      aria-label="SyncPai на видео"
      className={ready.length ? "mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8" : "hidden"}
    >
      <h2 className="text-3xl text-[#F3ECE6] sm:text-5xl">Как это выглядит в приложении</h2>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {CLIPS.map((clip) => (
          <figure key={clip.file} className={ready.includes(clip.file) ? "" : "hidden"}>
            <video
              src={`/demos/${clip.file}`}
              controls
              loop
              muted
              playsInline
              preload="metadata"
              onLoadedMetadata={() =>
                setReady((prev) => (prev.includes(clip.file) ? prev : [...prev, clip.file]))
              }
              className="ink-panel aspect-[16/10] w-full bg-black object-contain"
            />
            <figcaption className="mt-3 font-semibold text-[#F3ECE6]">{clip.title}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

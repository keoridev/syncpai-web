import { useMemo } from "react";
import { useReleases } from "@/entities/release";
import { detectVisitorOS } from "@/shared/lib";
import {
  AiringSchedule,
  AppClips,
  DownloadHub,
  Footer,
  HelpAndUpdates,
  HeroMascotStage,
  KineticMarquee,
  MangaReader,
  MedalShelf,
  Navbar,
  PlayerLab,
  WatchTogetherDemo,
} from "@/widgets";

export function HomePage() {
  const os = useMemo(() => detectVisitorOS(), []);
  const { releases } = useReleases();

  const isAndroid = os === "android";
  const primaryRelease = isAndroid ? releases.android : releases.windows;
  const primaryNavbarLabel = isAndroid ? "Скачать APK" : "Скачать Windows";

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#1E252D] text-[#F3ECE6]">

      <Navbar
        latestVersion={primaryRelease.latestVersion}
        primaryDownloadUrl={primaryRelease.downloadUrl}
        primaryLabel={primaryNavbarLabel}
      />

      <main>
        <HeroMascotStage os={os} releases={releases} />
        <KineticMarquee />
        <WatchTogetherDemo />
        <AiringSchedule />
        <MangaReader />
        <PlayerLab />
        <MedalShelf />
        <AppClips />
        <DownloadHub os={os} releases={releases} />
        <HelpAndUpdates releases={releases} />
      </main>

      <Footer releases={releases} />
    </div>
  );
}

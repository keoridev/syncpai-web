import { useMemo } from "react";
import { useReleases } from "@/entities/release";
import { detectVisitorOS } from "@/shared/lib";
import { ScrollProgressBar } from "@/shared/ui";
import {
  ChangelogSection,
  CommunityBanner,
  CoreFeaturesShowcase,
  DownloadHub,
  FaqSection,
  FeaturesBento,
  Footer,
  HeroMascotStage,
  InstallGuide,
  KineticMarquee,
  Navbar,
  WatchTogetherDemo,
} from "@/widgets";

export function HomePage() {
  const os = useMemo(() => detectVisitorOS(), []);
  const { releases } = useReleases();

  const isAndroid = os === "android";
  const primaryRelease = isAndroid ? releases.android : releases.windows;
  const primaryNavbarLabel = isAndroid ? "Скачать APK" : "Скачать Windows";

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#0C0E13] text-[#F3F5F9]">
      <ScrollProgressBar />

      <Navbar
        latestVersion={primaryRelease.latestVersion}
        primaryDownloadUrl={primaryRelease.downloadUrl}
        primaryLabel={primaryNavbarLabel}
      />

      <main>
        <HeroMascotStage os={os} releases={releases} />
        <KineticMarquee />
        <WatchTogetherDemo />
        <CoreFeaturesShowcase />
        <FeaturesBento />
        <DownloadHub os={os} releases={releases} />
        <InstallGuide os={os} />
        <FaqSection />
        <ChangelogSection releases={releases} />
        <CommunityBanner />
      </main>

      <Footer releases={releases} />
    </div>
  );
}

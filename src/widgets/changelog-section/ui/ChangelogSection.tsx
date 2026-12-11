import { CheckCircle2 } from "lucide-react";
import { formatReleaseDateRu, type ReleasesMap } from "@/shared/api";
import {
  AndroidIcon,
  RevealItem,
  SectionReveal,
  WindowsIcon,
} from "@/shared/ui";

interface ChangelogSectionProps {
  releases: ReleasesMap;
}

export function ChangelogSection({ releases }: ChangelogSectionProps) {
  const entries = [
    {
      key: "windows",
      label: "Windows",
      release: releases.windows,
      icon: WindowsIcon,
    },
    {
      key: "android",
      label: "Android",
      release: releases.android,
      icon: AndroidIcon,
    },
  ];

  return (
    <section
      id="changelog"
      className="relative border-b border-white/[0.08] py-20 sm:py-28"
    >
      <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <RevealItem role="headline">
            <h2 className="font-display text-3xl font-bold text-[#F3ECE6] sm:text-4xl">
              Что нового в последнем обновлении
            </h2>
          </RevealItem>
          <RevealItem role="description">
            <p className="mt-2.5 text-base text-[#9AABB8]">
              Актуальный список изменений для Windows и Android.
            </p>
          </RevealItem>
        </div>

        <RevealItem role="stage">
          <div className="mt-12 grid grid-cols-1 divide-y divide-white/[0.08] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            {entries.map((entry, idx) => {
              const Icon = entry.icon;
              return (
                <article
                  key={entry.key}
                  className={
                    idx === 0
                      ? "pb-10 lg:pr-10 lg:pb-0"
                      : "pt-10 lg:pt-0 lg:pl-10"
                  }
                >
                  <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5 text-[#F3ECE6]" />
                      <h3 className="font-display text-xl font-bold text-[#F3ECE6]">
                        {entry.label}
                      </h3>
                      <span className="font-mono-code text-sm font-medium text-[#9AABB8]">
                        {entry.release.latestVersion}
                      </span>
                    </div>
                    {entry.release.releaseDate && (
                      <span className="text-xs text-[#9AABB8]">
                        {formatReleaseDateRu(entry.release.releaseDate)}
                      </span>
                    )}
                  </div>

                  <ul className="mt-6 space-y-3.5">
                    {entry.release.changelog.map((note, noteIdx) => (
                      <li
                        key={`${entry.key}-${noteIdx}`}
                        className="flex items-start gap-3 text-sm leading-relaxed text-[#9AABB8] sm:text-base"
                      >
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#9AABB8]" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </RevealItem>
      </SectionReveal>
    </section>
  );
}

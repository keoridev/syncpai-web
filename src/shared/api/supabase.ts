import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type PlatformKey = "android" | "windows";

export interface PlatformRelease {
  platform: PlatformKey;
  latestVersion: string;
  downloadUrl: string;
  // Пустая строка = данных нет, такие поля на сайте не показываются
  releaseDate: string;
  fileSize: string;
  checksum: string;
  changelog: string[];
  isLive: boolean;
  /** APK для старых 32-битных телефонов, если он есть в релизе */
  arm32Url?: string;
}

export interface ReleaseHistoryItem {
  version: string;
  date: string;
  notes: string[];
}

export interface ReleasesMap {
  android: PlatformRelease;
  windows: PlatformRelease;
  source: "supabase" | "github" | "fallback";
  /** Прошлые версии, новые сверху. Есть только у данных с GitHub. */
  history?: ReleaseHistoryItem[];
}

// Запасной вариант, если GitHub не ответил. Дату, размер и SHA-256 здесь
// не храним: после нового релиза они перестали бы совпадать с файлом.
const RELEASE_NOTES = ["Цены поддержки теперь в Telegram Stars."];

export const DEFAULT_RELEASES: ReleasesMap = {
  source: "fallback",
  android: {
    platform: "android",
    latestVersion: "v1.0.4",
    downloadUrl:
      "https://github.com/keoridev/syncpai-releases/releases/latest/download/SyncPai-arm64.apk",
    releaseDate: "",
    fileSize: "",
    checksum: "",
    changelog: RELEASE_NOTES,
    isLive: false,
  },
  windows: {
    platform: "windows",
    latestVersion: "v1.0.4",
    downloadUrl:
      "https://github.com/keoridev/syncpai-releases/releases/latest/download/SyncPai-Setup.exe",
    releaseDate: "",
    fileSize: "",
    checksum: "",
    changelog: RELEASE_NOTES,
    isLive: false,
  },
};

interface RawReleaseRow {
  platform?: string | null;
  latest_version?: string | null;
  version?: string | null;
  download_url?: string | null;
  release_date?: string | null;
  released_at?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
  file_size?: string | null;
  checksum?: string | null;
  sha256?: string | null;
  changelog?: string | string[] | null;
  release_notes?: string | string[] | null;
}

let cachedClient: SupabaseClient | null | undefined;

function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient !== undefined) {
    return cachedClient;
  }

  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

  if (!url || !key) {
    cachedClient = null;
    return null;
  }

  cachedClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedClient;
}

function normalizeVersion(raw?: string | null, fallback = "v1.0.4"): string {
  if (!raw || !raw.trim()) return fallback;
  const cleaned = raw.trim();
  return cleaned.startsWith("v") ? cleaned : `v${cleaned}`;
}

function parseChangelog(
  raw: string | string[] | null | undefined,
  fallback: string[]
): string[] {
  if (!raw) return fallback;
  if (Array.isArray(raw)) {
    const items = raw.map((item) => String(item).trim()).filter(Boolean);
    return items.length > 0 ? items : fallback;
  }
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean);
  return lines.length > 0 ? lines : fallback;
}

function normalizeDate(raw?: string | null, fallback = ""): string {
  if (!raw) return fallback;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toISOString().slice(0, 10);
}

const GITHUB_RELEASES_URL =
  "https://api.github.com/repos/keoridev/syncpai-releases/releases?per_page=10";

interface GitHubRelease {
  tag_name: string;
  draft?: boolean;
  prerelease?: boolean;
  published_at?: string | null;
  body?: string | null;
  assets: Array<{
    name: string;
    size: number;
    digest?: string | null;
    browser_download_url: string;
  }>;
}

// Размер файла так, как его покажет сама система: Android считает
// мегабайт по 1 000 000 байт, Windows по 1 048 576
const PLATFORM_ASSETS = {
  android: { fileName: "SyncPai-arm64.apk", bytesPerMb: 1_000_000 },
  windows: { fileName: "SyncPai-Setup.exe", bytesPerMb: 1_048_576 },
};

function cleanReleaseBody(body?: string | null): string | undefined {
  return body
    ?.split(/\r?\n/)
    .filter((line) => !line.trim().startsWith("#"))
    .join("\n")
    .replace(/\*\*/g, "");
}

async function fetchGitHubReleases(): Promise<ReleasesMap> {
  try {
    const response = await fetch(GITHUB_RELEASES_URL, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return DEFAULT_RELEASES;

    // Не /releases/latest: если два тега стоят на одном коммите, GitHub может
    // считать последним старый релиз. Берём самый новый по дате публикации.
    const releases = (await response.json()) as GitHubRelease[];
    const published = releases
      .filter((item) => !item.draft && !item.prerelease)
      .sort((a, b) =>
        (b.published_at ?? "").localeCompare(a.published_at ?? "")
      );
    const release = published[0];
    if (!release) return DEFAULT_RELEASES;
    const notes = cleanReleaseBody(release.body);

    const result: ReleasesMap = {
      ...DEFAULT_RELEASES,
      source: "github",
      history: published.map((item) => ({
        version: normalizeVersion(item.tag_name),
        date: normalizeDate(item.published_at),
        notes: parseChangelog(cleanReleaseBody(item.body), []),
      })),
    };

    for (const platform of ["android", "windows"] as const) {
      const { fileName, bytesPerMb } = PLATFORM_ASSETS[platform];
      const asset = release.assets.find((item) => item.name === fileName);
      if (!asset) continue;

      const base = DEFAULT_RELEASES[platform];
      result[platform] = {
        platform,
        latestVersion: normalizeVersion(release.tag_name, base.latestVersion),
        downloadUrl: asset.browser_download_url,
        releaseDate: normalizeDate(release.published_at),
        fileSize: `${(asset.size / bytesPerMb).toFixed(1)} MB`,
        checksum: asset.digest?.replace(/^sha256:/, "") ?? "",
        changelog: parseChangelog(notes, base.changelog),
        isLive: true,
        arm32Url:
          platform === "android"
            ? release.assets.find((item) => item.name === "SyncPai-arm32.apk")
                ?.browser_download_url
            : undefined,
      };
    }

    return result;
  } catch {
    return DEFAULT_RELEASES;
  }
}

export async function fetchAppReleases(): Promise<ReleasesMap> {
  // Supabase, если настроен, имеет приоритет; иначе берём релиз с GitHub
  const client = getSupabaseClient();
  if (!client) {
    return fetchGitHubReleases();
  }

  try {
    const { data, error } = await client
      .from("app_releases")
      .select("*")
      .in("platform", ["android", "windows"]);

    if (error || !data || data.length === 0) {
      return fetchGitHubReleases();
    }

    const result: ReleasesMap = {
      source: "supabase",
      android: { ...DEFAULT_RELEASES.android },
      windows: { ...DEFAULT_RELEASES.windows },
    };

    for (const row of data as RawReleaseRow[]) {
      const platform = row.platform?.toLowerCase();
      if (platform !== "android" && platform !== "windows") continue;

      const base = DEFAULT_RELEASES[platform];
      result[platform] = {
        platform,
        latestVersion: normalizeVersion(
          row.latest_version ?? row.version,
          base.latestVersion
        ),
        downloadUrl: row.download_url?.trim() || base.downloadUrl,
        releaseDate: normalizeDate(
          row.release_date ?? row.released_at ?? row.updated_at ?? row.created_at,
          base.releaseDate
        ),
        fileSize: row.file_size?.trim() || base.fileSize,
        checksum: row.sha256?.trim() || row.checksum?.trim() || base.checksum,
        changelog: parseChangelog(
          row.changelog ?? row.release_notes,
          base.changelog
        ),
        isLive: true,
      };
    }

    return result;
  } catch {
    return fetchGitHubReleases();
  }
}

export function formatReleaseDateRu(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

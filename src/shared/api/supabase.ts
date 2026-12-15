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
}

export interface ReleasesMap {
  android: PlatformRelease;
  windows: PlatformRelease;
  source: "supabase" | "fallback";
}

// Данные релиза 1.0.3 из github.com/keoridev/syncpai-releases.
// При новом релизе обновить версию, дату, размеры, SHA-256 и список изменений.
const RELEASE_NOTES = [
  "Фильтры каталога на компьютере в боковой панели, применяются сразу.",
  "Новая карточка «Продолжить просмотр».",
  "Ровный текст в полях ввода.",
  "После свайпов в комнате у всех открывается выбранное аниме.",
  "Уведомления о заявках в друзья и приглашениях в пару.",
];

export const DEFAULT_RELEASES: ReleasesMap = {
  source: "fallback",
  android: {
    platform: "android",
    latestVersion: "v1.0.3",
    downloadUrl:
      "https://github.com/keoridev/syncpai-releases/releases/latest/download/SyncPai-arm64.apk",
    releaseDate: "2026-12-15",
    fileSize: "95.6 MB",
    checksum: "f3a4f7ca82d9df3fe9ce4fffe14138e7c6948e04a3761743e9a08915ea30264e",
    changelog: RELEASE_NOTES,
    isLive: false,
  },
  windows: {
    platform: "windows",
    latestVersion: "v1.0.3",
    downloadUrl:
      "https://github.com/keoridev/syncpai-releases/releases/latest/download/SyncPai-Setup.exe",
    releaseDate: "2026-12-15",
    fileSize: "68.5 MB",
    checksum: "4515fc857f6047a83c2edc6974781624551ed9560b3bbe172e101d466778ec0f",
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

function normalizeVersion(raw?: string | null, fallback = "v1.0.3"): string {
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

export async function fetchAppReleases(): Promise<ReleasesMap> {
  const client = getSupabaseClient();
  if (!client) {
    return DEFAULT_RELEASES;
  }

  try {
    const { data, error } = await client
      .from("app_releases")
      .select("*")
      .in("platform", ["android", "windows"]);

    if (error || !data || data.length === 0) {
      return DEFAULT_RELEASES;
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
    return DEFAULT_RELEASES;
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

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type PlatformKey = "android" | "windows";

export interface PlatformRelease {
  platform: PlatformKey;
  latestVersion: string;
  downloadUrl: string;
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

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export const DEFAULT_RELEASES: ReleasesMap = {
  source: "fallback",
  android: {
    platform: "android",
    latestVersion: "v1.0.2",
    downloadUrl:
      "https://github.com/keoridev/syncpai-releases/releases/latest/download/SyncPai-arm64.apk",
    releaseDate: getTodayIsoDate(),
    fileSize: "42.8 MB",
    checksum: "8f4c9a2e1b7d03c6e5a84f92d1c0b3e7",
    changelog: [
      "Ускорена синхронизация совместных комнат даже при нестабильном мобильном интернете.",
      "Плавное воспроизведение в Full HD с пониженным расходом заряда батареи.",
      "Обновлён режим читалки манги: мгновенная подгрузка следующих глав и мягкий скролл.",
      "Встроенное автообновление приложения в один клик прямо из настроек.",
    ],
    isLive: false,
  },
  windows: {
    platform: "windows",
    latestVersion: "v1.0.2",
    downloadUrl:
      "https://github.com/keoridev/syncpai-releases/releases/latest/download/SyncPai-Setup.exe",
    releaseDate: getTodayIsoDate(),
    fileSize: "64.2 MB",
    checksum: "3b91e7f4a20d8c51f6e29a4b7d80c1e4",
    changelog: [
      "Мгновенный запуск серий в Full HD и удобные горячие клавиши для управления комнатой.",
      "Добавлены Duo-профили, витрины любимых тайтлов и живой статус просмотра друзей.",
      "Обновлён каталог онгоингов с расписанием выхода новых серий по дням недели.",
      "Улучшено масштабирование интерфейса на экранах с высоким разрешением.",
    ],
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

function normalizeVersion(raw?: string | null, fallback = "v1.0.2"): string {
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

function normalizeDate(raw?: string | null, fallback = getTodayIsoDate()): string {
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

// Живой календарь выхода серий. Данные открытого API Shikimori.
const SHIKIMORI_URL = "https://shikimori.io";
const TIMEOUT_MS = 15_000;

export interface AiringEpisode {
  id: number;
  title: string;
  episode: number;
  airsAt: Date;
  posterUrl: string | null;
  pageUrl: string;
}

interface ShikimoriCalendarEntry {
  next_episode: number;
  next_episode_at: string;
  anime: {
    id: number;
    name: string;
    russian?: string | null;
    url: string;
    image?: { x96?: string | null } | null;
  };
}

export async function fetchAiringCalendar(
  signal?: AbortSignal
): Promise<AiringEpisode[]> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const response = await fetch(`${SHIKIMORI_URL}/api/calendar`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) throw new Error(`Shikimori ответил ${response.status}`);

  const entries = (await response.json()) as ShikimoriCalendarEntry[];
  return entries
    .map((entry) => {
      const poster = entry.anime.image?.x96;
      return {
        id: entry.anime.id,
        title: entry.anime.russian || entry.anime.name,
        episode: entry.next_episode,
        airsAt: new Date(entry.next_episode_at),
        posterUrl:
          poster && !poster.includes("missing") ? SHIKIMORI_URL + poster : null,
        pageUrl: SHIKIMORI_URL + entry.anime.url,
      };
    })
    .filter((item) => !Number.isNaN(item.airsAt.getTime()))
    .sort((a, b) => a.airsAt.getTime() - b.airsAt.getTime());
}

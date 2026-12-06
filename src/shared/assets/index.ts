import syncPaiLogoUrl from "@assets/icons/sync_pai_logo.svg";
import appIconUrl from "@assets/icon/app_icon.webp";
import paiHackerBanner from "@assets/banners/pai_hacker_bg.webp";

// Mascot poses (WebP)
import mascotWelcome from "@assets/mascot/general/mascot_welcome.webp";
import mascotHappy from "@assets/mascot/general/mascot_happy.webp";
import mascotFriendsJoined from "@assets/mascot/watch_party/mascot_friends_joined.webp";
import mascotSyncSuccess from "@assets/mascot/watch_party/mascot_sync_success.webp";
import paiMangaReading from "@assets/mascot/pai_manga_reading.webp";
import paiMangaHype from "@assets/mascot/pai_manga_hype.webp";
import paiMangaCurious from "@assets/mascot/pai_manga_curious.webp";
import mascotError404 from "@assets/mascot/errors/mascot_error_404.webp";

// Reaction stickers (WebP)
import stickerHype from "@assets/stickers/pai_hype.webp";
import stickerLove from "@assets/stickers/pai_love.webp";
import stickerLaugh from "@assets/stickers/pai_laugh.webp";
import stickerShock from "@assets/stickers/pai_shock.webp";
import stickerCry from "@assets/stickers/pai_cry.webp";
import stickerSleepy from "@assets/stickers/pai_sleepy.webp";

// Achievement badges (WebP)
import badgePartySoul from "@assets/badges/party_soul.webp";
import badgeCollector from "@assets/badges/collector.webp";
import badgeMarathoner from "@assets/badges/marathoner.webp";
import badgeNightOwl from "@assets/badges/night_owl.webp";
import badgeFounder from "@assets/badges/founder.webp";
import badgeWatchHour from "@assets/badges/watch_hour.webp";

export const BRAND_ASSETS = {
  logo: syncPaiLogoUrl,
  appIcon: appIconUrl,
  bannerHacker: paiHackerBanner,
  mascot: {
    hero: mascotWelcome,
    happy: mascotHappy,
    watch: mascotFriendsJoined,
    syncSuccess: mascotSyncSuccess,
    mangaReading: paiMangaReading,
    mangaHype: paiMangaHype,
    mangaCurious: paiMangaCurious,
    error404: mascotError404,
  },
  stickers: {
    hype: stickerHype,
    love: stickerLove,
    laugh: stickerLaugh,
    shock: stickerShock,
    cry: stickerCry,
    sleepy: stickerSleepy,
  },
  badges: [
    { id: "party_soul", title: "Душа компании", src: badgePartySoul },
    { id: "collector", title: "Коллекционер", src: badgeCollector },
    { id: "marathoner", title: "Марафонец", src: badgeMarathoner },
    { id: "night_owl", title: "Ночной зритель", src: badgeNightOwl },
    { id: "founder", title: "Первооткрыватель", src: badgeFounder },
    { id: "watch_hour", title: "100 часов", src: badgeWatchHour },
  ],
} as const;

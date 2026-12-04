import syncPaiLogoUrl from "@assets/icons/sync_pai_logo.svg";
import appIconUrl from "@assets/icon/app_icon.png";
import paiHackerBanner from "@assets/banners/pai_hacker_bg.png";

// Mascot poses
import mascotWelcome from "@assets/mascot/general/mascot_welcome.png";
import mascotHappy from "@assets/mascot/general/mascot_happy.png";
import mascotFriendsJoined from "@assets/mascot/watch_party/mascot_friends_joined.png";
import mascotSyncSuccess from "@assets/mascot/watch_party/mascot_sync_success.png";
import paiMangaReading from "@assets/mascot/pai_manga_reading.png";
import paiMangaHype from "@assets/mascot/pai_manga_hype.png";
import paiMangaCurious from "@assets/mascot/pai_manga_curious.png";
import mascotError404 from "@assets/mascot/errors/mascot_error_404.png";

// Reaction stickers
import stickerHype from "@assets/stickers/pai_hype.png";
import stickerLove from "@assets/stickers/pai_love.png";
import stickerLaugh from "@assets/stickers/pai_laugh.png";
import stickerShock from "@assets/stickers/pai_shock.png";
import stickerCry from "@assets/stickers/pai_cry.png";
import stickerSleepy from "@assets/stickers/pai_sleepy.png";

// Achievement badges
import badgePartySoul from "@assets/badges/party_soul.png";
import badgeCollector from "@assets/badges/collector.png";
import badgeMarathoner from "@assets/badges/marathoner.png";
import badgeNightOwl from "@assets/badges/night_owl.png";
import badgeFounder from "@assets/badges/founder.png";
import badgeWatchHour from "@assets/badges/watch_hour.png";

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

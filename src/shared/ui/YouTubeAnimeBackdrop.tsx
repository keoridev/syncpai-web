import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export interface YouTubeAnimePlayerHandle {
  play: () => void;
  pause: () => void;
  mute: () => void;
  unMute: () => void;
  seekTo: (seconds: number) => void;
}

interface YouTubeAnimeBackdropProps {
  playerId: string;
  videoId: string;
  title: string;
  startSeconds?: number;
  autoPlay?: boolean;
  /** Классы позиционирования и масштаба 16:9-фрейма для обрезки краёв YouTube */
  frameClassName?: string;
  onPlayingChange?: (isPlaying: boolean) => void;
  onMutedChange?: (isMuted: boolean) => void;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getPlayerState: () => number;
  getIframe: () => HTMLIFrameElement | null;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      width?: string | number;
      height?: string | number;
      videoId: string;
      host?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: {
          data: number;
          target: YTPlayerInstance;
        }) => void;
      };
    }
  ) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window unavailable"));
  }
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      if (window.YT && window.YT.Player) {
        resolve(window.YT);
      }
    };

    const existing = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

const EXCLUSIVE_AUDIO_EVENT = "syncpai:exclusive-audio";

export const YouTubeAnimeBackdrop = forwardRef<
  YouTubeAnimePlayerHandle,
  YouTubeAnimeBackdropProps
>(function YouTubeAnimeBackdrop(
  {
    playerId,
    videoId,
    title,
    startSeconds = 0,
    autoPlay = true,
    frameClassName = "absolute top-1/2 left-1/2 aspect-video w-[124%] -translate-x-1/2 -translate-y-1/2",
    onPlayingChange,
    onMutedChange,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const isReadyRef = useRef(false);
  const desiredPlayRef = useRef(autoPlay);
  const desiredMuteRef = useRef(true);

  const onPlayingChangeRef = useRef(onPlayingChange);
  const onMutedChangeRef = useRef(onMutedChange);
  onPlayingChangeRef.current = onPlayingChange;
  onMutedChangeRef.current = onMutedChange;

  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [posterSrc, setPosterSrc] = useState(
    `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`
  );

  useImperativeHandle(
    ref,
    () => ({
      play: () => {
        desiredPlayRef.current = true;
        if (isReadyRef.current && playerRef.current) {
          playerRef.current.playVideo();
        }
      },
      pause: () => {
        desiredPlayRef.current = false;
        if (isReadyRef.current && playerRef.current) {
          playerRef.current.pauseVideo();
        }
      },
      mute: () => {
        desiredMuteRef.current = true;
        if (isReadyRef.current && playerRef.current) {
          playerRef.current.mute();
        }
        onMutedChangeRef.current?.(true);
      },
      unMute: () => {
        window.dispatchEvent(
          new CustomEvent<string>(EXCLUSIVE_AUDIO_EVENT, { detail: playerId })
        );
        desiredMuteRef.current = false;
        desiredPlayRef.current = true;
        if (isReadyRef.current && playerRef.current) {
          playerRef.current.unMute();
          playerRef.current.setVolume(100);
          playerRef.current.playVideo();
        }
        onMutedChangeRef.current?.(false);
      },
      seekTo: (seconds: number) => {
        desiredPlayRef.current = true;
        if (isReadyRef.current && playerRef.current) {
          playerRef.current.seekTo(seconds, true);
          playerRef.current.playVideo();
        }
      },
    }),
    [playerId]
  );

  // Если включили звук в другом плеере на странице — глушим этот
  useEffect(() => {
    const handleExclusiveAudio = (e: Event) => {
      const activeId = (e as CustomEvent<string>).detail;
      if (activeId !== playerId && !desiredMuteRef.current) {
        desiredMuteRef.current = true;
        if (isReadyRef.current && playerRef.current) {
          playerRef.current.mute();
        }
        onMutedChangeRef.current?.(true);
      }
    };

    window.addEventListener(EXCLUSIVE_AUDIO_EVENT, handleExclusiveAudio);
    return () =>
      window.removeEventListener(EXCLUSIVE_AUDIO_EVENT, handleExclusiveAudio);
  }, [playerId]);

  useEffect(() => {
    let cancelled = false;
    const retryTimers: number[] = [];
    const hostEl = hostRef.current;
    if (!hostEl) return;

    setHasPlayedOnce(false);
    setPosterSrc(`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`);

    const tryAutoStart = (target: YTPlayerInstance) => {
      if (cancelled || !desiredPlayRef.current) return;
      try {
        const state = target.getPlayerState?.();
        // 1 = PLAYING, 3 = BUFFERING
        if (state !== 1) {
          if (desiredMuteRef.current) {
            target.mute();
          } else {
            target.unMute();
            target.setVolume(100);
          }
          target.playVideo();
        }
      } catch {
        // Плеер ещё инициализируется
      }
    };

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !hostRef.current) return;

        hostRef.current.innerHTML = "";
        const slot = document.createElement("div");
        hostRef.current.appendChild(slot);

        const instance = new YT.Player(slot, {
          width: "100%",
          height: "100%",
          videoId,
          host: "https://www.youtube.com",
          playerVars: {
            autoplay: desiredPlayRef.current ? 1 : 0,
            mute: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            loop: 1,
            playlist: videoId,
            start: startSeconds,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              isReadyRef.current = true;
              const iframe = event.target.getIframe?.();
              if (iframe) {
                iframe.setAttribute(
                  "allow",
                  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                );
                iframe.setAttribute("title", title);
                iframe.style.width = "100%";
                iframe.style.height = "100%";
                iframe.style.border = "0";
              }

              tryAutoStart(event.target);
              // Повторные попытки после завершения входных анимаций Framer Motion (opacity 0 -> 1)
              retryTimers.push(
                window.setTimeout(() => tryAutoStart(event.target), 850),
                window.setTimeout(() => tryAutoStart(event.target), 1900)
              );
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const state = event.data;
              if (state === 1) {
                // PLAYING
                setHasPlayedOnce(true);
                onPlayingChangeRef.current?.(true);
              } else if (state === 2) {
                // PAUSED
                onPlayingChangeRef.current?.(false);
              } else if (state === 0) {
                // ENDED — бесшовный повтор
                event.target.seekTo(startSeconds, true);
                event.target.playVideo();
              }
            },
          },
        });

        playerRef.current = instance;
      })
      .catch(() => {
        // Оставляем постер-фоллбек
      });

    // Автозапуск при появлении секции во вьюпорте (для блоков ниже первого экрана)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (
            entry.isIntersecting &&
            isReadyRef.current &&
            playerRef.current &&
            desiredPlayRef.current
          ) {
            tryAutoStart(playerRef.current);
          }
        }
      },
      { threshold: 0.15 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      cancelled = true;
      isReadyRef.current = false;
      retryTimers.forEach(window.clearTimeout);
      observer.disconnect();
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
      if (hostEl) {
        hostEl.innerHTML = "";
      }
    };
  }, [videoId, startSeconds, title]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Важно: сам iframe всегда имеет opacity: 1, чтобы Chromium не блокировал autoplay */}
      <div ref={hostRef} className={frameClassName} />

      {/* Постер аниме перекрывает iframe до первого реального кадра (скрывает красную кнопку YouTube) */}
      <img
        src={posterSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        onError={() => {
          if (!posterSrc.endsWith("hqdefault.jpg")) {
            setPosterSrc(`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`);
          }
        }}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
          hasPlayedOnce ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
});

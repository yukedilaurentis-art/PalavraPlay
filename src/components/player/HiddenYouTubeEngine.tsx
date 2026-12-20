import React, { useEffect, useRef, useState } from 'react';
import { useAudio } from '../../context/AudioContext';
import {
  getIosNativePlayerHandler,
  isCapacitorNative,
  sendIosNativePlayerCommand,
} from '../../utils/native';

const MAX_CONSECUTIVE_ERRORS = 2;
const BG_STATE_KEY = 'palavraplay_bg_playback_v1';

interface WebKitVideoElement extends HTMLVideoElement {
  webkitSupportsPresentationMode?: (mode: string) => boolean;
  webkitSetPresentationMode?: (mode: 'inline' | 'fullscreen' | 'picture-in-picture') => void;
}

function tryEnterAllowedPictureInPicture(): boolean {
  try {
    const videos = Array.from(document.querySelectorAll('video')) as WebKitVideoElement[];
    const candidate = videos.find((v) => !v.paused && v.readyState >= 2 && !v.disablePictureInPicture);
    if (!candidate) return false;

    if (typeof candidate.requestPictureInPicture === 'function' && document.pictureInPictureEnabled) {
      if (document.pictureInPictureElement !== candidate) {
        candidate.requestPictureInPicture().catch(() => {});
      }
      return true;
    }

    if (
      typeof candidate.webkitSupportsPresentationMode === 'function' &&
      typeof candidate.webkitSetPresentationMode === 'function' &&
      candidate.webkitSupportsPresentationMode('picture-in-picture')
    ) {
      candidate.webkitSetPresentationMode('picture-in-picture');
      return true;
    }
  } catch {
    // Cross-origin iframes (like YouTube) block direct PiP access by browser security.
  }
  return false;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          width?: string | number;
          height?: string | number;
          videoId?: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: () => void;
            onStateChange?: (e: { data: number }) => void;
            onError?: (e: { data: number }) => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayerInstance {
  loadVideoById: (id: string | { videoId: string; startSeconds?: number }) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  setVolume: (vol: number) => void;
  mute: () => void;
  unMute: () => void;
  setPlaybackRate: (rate: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getIframe?: () => HTMLIFrameElement;
  destroy: () => void;
}

// Generate a real 1-second silent PCM WAV (8kHz 16-bit mono) for Web background audio keep-alive
function createSilentAudio(): HTMLAudioElement | null {
  try {
    const sampleRate = 8000;
    const numSamples = sampleRate; // 1 second
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    const writeStr = (offset: number, s: string) => {
      for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, numSamples * 2, true);

    const blob = new Blob([buffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = 0.01;
    audio.preload = 'auto';
    audio.setAttribute('playsinline', 'true');
    return audio;
  } catch {
    return null;
  }
}

export const HiddenYouTubeEngine: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    setIsPlaying,
    setIsBuffering,
    currentTime,
    setCurrentTime,
    duration,
    setDuration,
    volume,
    isMuted,
    playbackRate,
    isVideoModeActive,
    videoSlotRect,
    isFullPlayerOpen,
    playNext,
    playPrevious,
    seekTo,
    playRequestId,
    seekRequest,
    clearSeekRequest,
    showNotice,
  } = useAudio();

  const [hasIosBridge, setHasIosBridge] = useState<boolean>(() => Boolean(getIosNativePlayerHandler()));
  const webPlayerRef = useRef<YTPlayerInstance | null>(null);
  const webMountRef = useRef<HTMLDivElement | null>(null);
  const webReadyRef = useRef(false);
  const lastLoadedIdRef = useRef<string | null>(null);
  const consecutiveErrorsRef = useRef(0);
  const silentAudioRef = useRef<HTMLAudioElement | null>(null);
  const shouldBePlayingRef = useRef(isPlaying);
  const currentTimeRef = useRef(currentTime);
  const durationRef = useRef(duration);
  const currentTrackIdRef = useRef<string | null>(currentTrack?.id || null);
  const isVideoModeRef = useRef(isVideoModeActive);
  const isAppBackgroundedRef = useRef(false);
  const lastBgTransitionRef = useRef(0);
  const playNextRef = useRef(playNext);
  const playPrevRef = useRef(playPrevious);
  const seekToRef = useRef(seekTo);

  useEffect(() => {
    shouldBePlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    currentTimeRef.current = currentTime;
  }, [currentTime]);

  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);

  useEffect(() => {
    currentTrackIdRef.current = currentTrack?.id || null;
  }, [currentTrack?.id]);

  useEffect(() => {
    isVideoModeRef.current = isVideoModeActive;
  }, [isVideoModeActive]);

  useEffect(() => {
    playNextRef.current = playNext;
    playPrevRef.current = playPrevious;
    seekToRef.current = seekTo;
  }, [playNext, playPrevious, seekTo]);

  // Detect iOS native OblivionNativePlayer bridge
  useEffect(() => {
    const checkBridge = () => {
      if (getIosNativePlayerHandler()) setHasIosBridge(true);
    };
    checkBridge();
    window.addEventListener('oblivion-native-ready', checkBridge);
    const poll = window.setInterval(checkBridge, 2500);
    return () => {
      window.removeEventListener('oblivion-native-ready', checkBridge);
      window.clearInterval(poll);
    };
  }, []);

  // Listen to events emitted by OblivionNativePlayer on iOS
  useEffect(() => {
    if (!hasIosBridge) return;
    const onNativeEvent = (e: Event) => {
      const detail = (e as CustomEvent<Record<string, unknown>>).detail;
      if (!detail || typeof detail !== 'object') return;
      const type = String(detail.type || '');

      if (type === 'time') {
        const ct = Number(detail.currentTime || 0);
        const dur = Number(detail.duration || 0);
        if (ct >= 0) setCurrentTime(ct);
        if (dur > 0) setDuration(dur);
      } else if (type === 'state') {
        const st = Number(detail.state);
        if (st === 1) {
          consecutiveErrorsRef.current = 0;
          setIsBuffering(false);
          setIsPlaying(true);
        } else if (st === 2) {
          setIsBuffering(false);
          if (detail.inForeground !== false) setIsPlaying(false);
        } else if (st === 3) {
          setIsBuffering(true);
        } else if (st === 0) {
          setIsBuffering(false);
          playNextRef.current();
        }
      } else if (type === 'error') {
        consecutiveErrorsRef.current += 1;
        setIsBuffering(false);
        if (consecutiveErrorsRef.current >= MAX_CONSECUTIVE_ERRORS) {
          setIsPlaying(false);
          showNotice('Reprodução pausada após erro no vídeo. Escolha outro título.');
        } else {
          showNotice('Vídeo indisponível, tentando o próximo...');
          playNextRef.current();
        }
      } else if (type === 'remote') {
        const action = String(detail.action || '');
        if (action === 'play') setIsPlaying(true);
        else if (action === 'pause') setIsPlaying(false);
        else if (action === 'next') playNextRef.current();
        else if (action === 'previous') playPrevRef.current();
        else if (action === 'seek') seekToRef.current(Number(detail.time || 0));
      }
    };
    window.addEventListener('oblivion-player-event', onNativeEvent);
    return () => window.removeEventListener('oblivion-player-event', onNativeEvent);
  }, [hasIosBridge, setCurrentTime, setDuration, setIsBuffering, setIsPlaying, showNotice]);

  // Sync track loading & controls to iOS native player
  useEffect(() => {
    if (!hasIosBridge || !currentTrack) return;
    if (lastLoadedIdRef.current !== currentTrack.id || playRequestId > 0) {
      lastLoadedIdRef.current = currentTrack.id;
      sendIosNativePlayerCommand({ cmd: 'load', videoId: currentTrack.id, startAt: 0 });
    }
  }, [hasIosBridge, currentTrack?.id, playRequestId]);

  useEffect(() => {
    if (!hasIosBridge || !currentTrack) return;
    sendIosNativePlayerCommand({ cmd: isPlaying ? 'play' : 'pause' });
    sendIosNativePlayerCommand({
      cmd: 'nowPlaying',
      title: currentTrack.title,
      artist: currentTrack.artist,
      album: currentTrack.category || 'PalavraPlay',
      artworkUrl: currentTrack.highResThumbnail || currentTrack.thumbnail,
      duration: duration || currentTrack.duration || 0,
      currentTime,
      isPlaying,
      playbackRate,
    });
  }, [hasIosBridge, currentTrack, isPlaying, playbackRate, duration]);

  useEffect(() => {
    if (!hasIosBridge) return;
    sendIosNativePlayerCommand({ cmd: 'volume', volume });
    sendIosNativePlayerCommand({ cmd: isMuted ? 'mute' : 'unmute' });
  }, [hasIosBridge, volume, isMuted]);

  useEffect(() => {
    if (!hasIosBridge) return;
    sendIosNativePlayerCommand({ cmd: 'rate', rate: playbackRate });
  }, [hasIosBridge, playbackRate]);

  useEffect(() => {
    if (!hasIosBridge || !seekRequest) return;
    sendIosNativePlayerCommand({ cmd: 'seek', time: seekRequest.time });
    clearSeekRequest();
  }, [hasIosBridge, seekRequest, clearSeekRequest]);

  // Web YouTube IFrame API (only when NOT running with iOS native bridge)
  useEffect(() => {
    if (hasIosBridge) return;

    const savePlaybackSnapshot = () => {
      try {
        if (!currentTrackIdRef.current) return;
        const pTime = webReadyRef.current ? Number(webPlayerRef.current?.getCurrentTime?.() || currentTimeRef.current || 0) : currentTimeRef.current;
        sessionStorage.setItem(
          BG_STATE_KEY,
          JSON.stringify({
            trackId: currentTrackIdRef.current,
            time: Math.max(0, pTime || 0),
            shouldBePlaying: shouldBePlayingRef.current,
            ts: Date.now(),
          })
        );
      } catch {
        // ignore storage errors
      }
    };

    const restorePlaybackSnapshot = () => {
      try {
        const raw = sessionStorage.getItem(BG_STATE_KEY);
        if (!raw) return;
        const snap = JSON.parse(raw) as {
          trackId?: string;
          time?: number;
          shouldBePlaying?: boolean;
          ts?: number;
        };
        if (!snap?.trackId || snap.trackId !== currentTrackIdRef.current) return;
        if (Date.now() - Number(snap.ts || 0) > 6 * 60 * 60 * 1000) return;

        if (snap.shouldBePlaying && shouldBePlayingRef.current && webReadyRef.current && webPlayerRef.current) {
          const liveTime = Number(webPlayerRef.current.getCurrentTime?.() || 0);
          if (typeof snap.time === 'number' && snap.time > 2 && liveTime < 1) {
            webPlayerRef.current.seekTo(snap.time, true);
          }
          resumeWebPlaybackBurst();
        }
      } catch {
        // ignore
      }
    };

    const ensureIframePermissions = () => {
      try {
        const iframe = webPlayerRef.current?.getIframe?.();
        if (iframe) {
          iframe.setAttribute(
            'allow',
            'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen'
          );
          iframe.setAttribute('allowfullscreen', '');
          iframe.setAttribute('playsinline', 'true');
        }
      } catch {
        // ignore
      }
    };

    const resumeWebPlaybackBurst = () => {
      if (!shouldBePlayingRef.current) return;
      [0, 220, 600, 1100].forEach((delay) => {
        window.setTimeout(() => {
          if (!shouldBePlayingRef.current) return;
          try {
            if (webReadyRef.current) webPlayerRef.current?.playVideo();
            if (!isCapacitorNative()) silentAudioRef.current?.play().catch(() => {});
          } catch {
            // ignore
          }
        }, delay);
      });
    };

    const handleEnteringBackground = (attemptPiP: boolean) => {
      isAppBackgroundedRef.current = true;
      lastBgTransitionRef.current = Date.now();
      savePlaybackSnapshot();
      if (attemptPiP && shouldBePlayingRef.current && isVideoModeRef.current) {
        tryEnterAllowedPictureInPicture();
      }
      if (shouldBePlayingRef.current) {
        resumeWebPlaybackBurst();
      }
    };

    const handleReturningForeground = () => {
      isAppBackgroundedRef.current = false;
      lastBgTransitionRef.current = Date.now();
      restorePlaybackSnapshot();
      if (shouldBePlayingRef.current) {
        resumeWebPlaybackBurst();
      }
    };

    const mountPlayer = () => {
      if (!window.YT || !webMountRef.current || webPlayerRef.current) return;
      webPlayerRef.current = new window.YT.Player(webMountRef.current, {
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          playsinline: 1,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            webReadyRef.current = true;
            ensureIframePermissions();
            webPlayerRef.current?.setVolume(volume);
            if (currentTrack?.id) {
              webPlayerRef.current?.loadVideoById(currentTrack.id);
              lastLoadedIdRef.current = currentTrack.id;
              if (!shouldBePlayingRef.current) webPlayerRef.current?.pauseVideo();
            }
          },
          onStateChange: (e) => {
            ensureIframePermissions();
            if (e.data === 1) {
              consecutiveErrorsRef.current = 0;
              setIsBuffering(false);
              setIsPlaying(true);
            } else if (e.data === 2) {
              setIsBuffering(false);
              const recentlyTransitioned = Date.now() - lastBgTransitionRef.current < 1600;
              // Never pause playback state during visibilitychange, blur, pagehide, or fullscreen exit.
              if (
                shouldBePlayingRef.current &&
                (isAppBackgroundedRef.current || document.visibilityState === 'hidden' || recentlyTransitioned)
              ) {
                resumeWebPlaybackBurst();
                return;
              }
              setIsPlaying(false);
            } else if (e.data === 3) {
              setIsBuffering(true);
            } else if (e.data === 0) {
              setIsBuffering(false);
              playNextRef.current();
            }
          },
          onError: () => {
            consecutiveErrorsRef.current += 1;
            setIsBuffering(false);
            if (consecutiveErrorsRef.current >= MAX_CONSECUTIVE_ERRORS) {
              setIsPlaying(false);
              showNotice('Reprodução pausada após erro no vídeo. Tente outro conteúdo.');
            } else {
              showNotice('Vídeo indisponível, pulando para o próximo...');
              playNextRef.current();
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      mountPlayer();
    } else {
      const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!existing) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        mountPlayer();
      };
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        handleEnteringBackground(true);
      } else {
        handleReturningForeground();
      }
    };
    const onWindowBlur = () => handleEnteringBackground(true);
    const onPageHide = () => handleEnteringBackground(false);
    const onWindowFocus = () => handleReturningForeground();
    const onPageShow = () => handleReturningForeground();
    const onFullscreenChange = () => {
      lastBgTransitionRef.current = Date.now();
      const inFullscreen = Boolean(
        document.fullscreenElement || (document as Document & { webkitFullscreenElement?: Element }).webkitFullscreenElement
      );
      if (!inFullscreen && shouldBePlayingRef.current) {
        tryEnterAllowedPictureInPicture();
        resumeWebPlaybackBurst();
      }
    };
    const onMinimizeVideoRequest = () => {
      lastBgTransitionRef.current = Date.now();
      if (shouldBePlayingRef.current) {
        tryEnterAllowedPictureInPicture();
        resumeWebPlaybackBurst();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('focus', onWindowFocus);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('palavraplay-exit-fullscreen-pip', onMinimizeVideoRequest);

    const timeInterval = window.setInterval(() => {
      const p = webPlayerRef.current;
      if (!p || !webReadyRef.current) return;
      try {
        const ct = Number(p.getCurrentTime?.() || 0);
        const dur = Number(p.getDuration?.() || 0);
        if (ct >= 0) setCurrentTime(ct);
        if (dur > 0) setDuration(dur);
        if ('mediaSession' in navigator && dur > 0 && 'setPositionState' in navigator.mediaSession) {
          navigator.mediaSession.setPositionState({
            duration: dur,
            playbackRate,
            position: Math.min(Math.max(ct, 0), dur),
          });
        }
      } catch {
        // ignore
      }
    }, 500);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('focus', onWindowFocus);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('palavraplay-exit-fullscreen-pip', onMinimizeVideoRequest);
      window.clearInterval(timeInterval);
    };
  }, [hasIosBridge]);

  // Web player track sync
  useEffect(() => {
    if (hasIosBridge || !currentTrack || !webReadyRef.current || !webPlayerRef.current) return;
    if (lastLoadedIdRef.current !== currentTrack.id || playRequestId > 0) {
      lastLoadedIdRef.current = currentTrack.id;
      try {
        webPlayerRef.current.loadVideoById(currentTrack.id);
      } catch {
        // ignore
      }
    }
  }, [hasIosBridge, currentTrack?.id, playRequestId]);

  // Web play/pause sync + real 1s silent PCM WAV keep-alive (WEB ONLY)
  useEffect(() => {
    if (hasIosBridge) return;
    if (webReadyRef.current && webPlayerRef.current) {
      try {
        if (isPlaying) webPlayerRef.current.playVideo();
        else webPlayerRef.current.pauseVideo();
      } catch {
        // ignore
      }
    }

    if (!isCapacitorNative()) {
      if (!silentAudioRef.current) silentAudioRef.current = createSilentAudio();
      if (isPlaying) {
        silentAudioRef.current?.play().catch(() => {});
      } else {
        silentAudioRef.current?.pause();
      }
    }

    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      } catch {
        // ignore
      }
    }
  }, [hasIosBridge, isPlaying]);

  useEffect(() => {
    if (hasIosBridge || !webReadyRef.current || !webPlayerRef.current) return;
    try {
      webPlayerRef.current.setVolume(volume);
      if (isMuted) webPlayerRef.current.mute();
      else webPlayerRef.current.unMute();
    } catch {
      // ignore
    }
  }, [hasIosBridge, volume, isMuted]);

  useEffect(() => {
    if (hasIosBridge || !webReadyRef.current || !webPlayerRef.current) return;
    try {
      webPlayerRef.current.setPlaybackRate(playbackRate);
    } catch {
      // ignore
    }
  }, [hasIosBridge, playbackRate]);

  useEffect(() => {
    if (hasIosBridge || !seekRequest || !webReadyRef.current || !webPlayerRef.current) return;
    try {
      webPlayerRef.current.seekTo(seekRequest.time, true);
    } catch {
      // ignore
    }
    clearSeekRequest();
  }, [hasIosBridge, seekRequest, clearSeekRequest]);

  // Web MediaSession metadata & lockscreen handlers
  useEffect(() => {
    if (hasIosBridge || !currentTrack || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: 'PalavraPlay',
        artwork: [
          { src: currentTrack.thumbnail, sizes: '480x360', type: 'image/jpeg' },
          { src: '/pwa-512x512.png?v=2', sizes: '512x512', type: 'image/png' },
        ],
      });
      navigator.mediaSession.setActionHandler('play', () => {
        shouldBePlayingRef.current = true;
        try {
          if (webReadyRef.current) webPlayerRef.current?.playVideo();
          if (!isCapacitorNative()) silentAudioRef.current?.play().catch(() => {});
          navigator.mediaSession.playbackState = 'playing';
        } catch {
          // ignore
        }
        setIsPlaying(true);
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        shouldBePlayingRef.current = false;
        try {
          if (webReadyRef.current) webPlayerRef.current?.pauseVideo();
          silentAudioRef.current?.pause();
          navigator.mediaSession.playbackState = 'paused';
        } catch {
          // ignore
        }
        setIsPlaying(false);
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => playNextRef.current());
      navigator.mediaSession.setActionHandler('previoustrack', () => playPrevRef.current());
      navigator.mediaSession.setActionHandler('seekbackward', (details) => {
        const offset = Number(details.seekOffset || 15);
        seekToRef.current(Math.max(0, currentTimeRef.current - offset));
      });
      navigator.mediaSession.setActionHandler('seekforward', (details) => {
        const offset = Number(details.seekOffset || 15);
        const maxDur = durationRef.current || currentTimeRef.current + offset;
        seekToRef.current(Math.min(maxDur, currentTimeRef.current + offset));
      });
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (typeof details.seekTime === 'number') seekToRef.current(details.seekTime);
      });
    } catch {
      // ignore
    }
  }, [hasIosBridge, currentTrack, setIsPlaying]);

  if (hasIosBridge) return null;

  // Exact pixel-matched overlay over FullPlayerModal's videoSlotRef (no hardcoded top-[76px]!)
  // When in audio/background mode, keep a real 320x180 iframe off-screen so WebKit/Chromium won't throttle it.
  const showWebVideo =
    isFullPlayerOpen && isVideoModeActive && Boolean(currentTrack) && Boolean(videoSlotRect);

  return (
    <div
      aria-hidden={!showWebVideo}
      style={
        showWebVideo && videoSlotRect
          ? {
              position: 'fixed',
              zIndex: 65,
              top: `${videoSlotRect.top}px`,
              left: `${videoSlotRect.left}px`,
              width: `${videoSlotRect.width}px`,
              height: `${videoSlotRect.height}px`,
              borderRadius: '24px',
              overflow: 'hidden',
              backgroundColor: '#000000',
              opacity: 1,
              pointerEvents: 'auto',
            }
          : {
              position: 'fixed',
              top: '-9999px',
              left: '-9999px',
              width: '320px',
              height: '180px',
              opacity: 0.01,
              pointerEvents: 'none',
              overflow: 'hidden',
            }
      }
      className={showWebVideo ? 'shadow-2xl border border-white/10' : ''}
    >
      <div ref={webMountRef} className="w-full h-full" />
    </div>
  );
};

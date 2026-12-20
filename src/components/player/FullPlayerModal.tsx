import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Heart,
  ListMusic,
  ListPlus,
  Moon,
  Pause,
  PictureInPicture2,
  Play,
  Repeat,
  Repeat1,
  Share2,
  Shuffle,
  SkipBack,
  SkipForward,
  Timer,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { formatTime } from '../../utils/youtube';
import { getIosNativePlayerHandler, sendIosNativePlayerCommand } from '../../utils/native';
import { TrackArtwork } from '../common/TrackArtwork';

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

export const FullPlayerModal: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    setVolume,
    isMuted,
    toggleMute,
    playbackRate,
    setPlaybackRate,
    isShuffle,
    toggleShuffle,
    repeatMode,
    cycleRepeatMode,
    isVideoModeActive,
    setIsVideoModeActive,
    setVideoSlotRect,
    isOledSaverOpen,
    setIsOledSaverOpen,
    isFullPlayerOpen,
    setIsFullPlayerOpen,
    isQueueOpen,
    setIsQueueOpen,
    isSleepTimerOpen,
    setIsSleepTimerOpen,
    isShareOpen,
    setIsShareOpen,
    playlistTargetTrack,
    setPlaylistTargetTrack,
    selectedChannelName,
    setSelectedChannelName,
    sleepTimerEndsAt,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    isFavorite,
    toggleFavorite,
  } = useAudio();

  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [hasIosBridge, setHasIosBridge] = useState(() => Boolean(getIosNativePlayerHandler()));
  const videoSlotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const check = () => {
      if (getIosNativePlayerHandler()) setHasIosBridge(true);
    };
    check();
    window.addEventListener('oblivion-native-ready', check);
    return () => window.removeEventListener('oblivion-native-ready', check);
  }, []);

  const anyOverlayOpen =
    isQueueOpen ||
    isSleepTimerOpen ||
    isShareOpen ||
    Boolean(playlistTargetTrack) ||
    Boolean(selectedChannelName) ||
    isOledSaverOpen ||
    speedMenuOpen;

  // Sync exact video slot coordinates for BOTH native iOS WKWebView and web YouTube iframe
  useEffect(() => {
    const active = isFullPlayerOpen && isVideoModeActive && !anyOverlayOpen;

    if (!active || !videoSlotRef.current) {
      setVideoSlotRect(null);
      if (hasIosBridge) {
        sendIosNativePlayerCommand({ cmd: 'setVideoMode', active: false });
      }
      return;
    }

    const pushRect = (cmd: 'setVideoMode' | 'updateVideoRect') => {
      const el = videoSlotRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width < 20 || r.height < 20) return;

      setVideoSlotRect({
        top: Math.round(r.top),
        left: Math.round(r.left),
        width: Math.round(r.width),
        height: Math.round(r.height),
      });

      if (hasIosBridge) {
        sendIosNativePlayerCommand({
          cmd,
          active: true,
          x: r.left,
          y: r.top,
          width: r.width,
          height: r.height,
          radius: 24,
        });
      }
    };

    const raf = window.requestAnimationFrame(() => pushRect('setVideoMode'));
    const lateTimer = window.setTimeout(() => pushRect('updateVideoRect'), 180);
    const onScrollOrResize = () => pushRect('updateVideoRect');
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('orientationchange', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);

    const observer = new ResizeObserver(() => pushRect('updateVideoRect'));
    observer.observe(videoSlotRef.current);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(lateTimer);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('orientationchange', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
      observer.disconnect();
      setVideoSlotRect(null);
      if (hasIosBridge) {
        sendIosNativePlayerCommand({ cmd: 'setVideoMode', active: false });
      }
    };
  }, [hasIosBridge, isFullPlayerOpen, isVideoModeActive, anyOverlayOpen, currentTrack?.id, setVideoSlotRect]);

  if (!isFullPlayerOpen || !currentTrack) return null;

  const fav = isFavorite(currentTrack.id);
  const effectiveDuration = duration > 0 ? duration : currentTrack.duration || 0;
  const remainingMinutes = sleepTimerEndsAt
    ? Math.max(1, Math.ceil((sleepTimerEndsAt - Date.now()) / 60_000))
    : null;

  const handleTogglePiP = () => {
    setIsVideoModeActive((prev) => !prev);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-app text-ink flex flex-col overflow-y-auto pt-safe pb-safe">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 h-16 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (isVideoModeActive && isPlaying) {
                window.dispatchEvent(new Event('palavraplay-exit-fullscreen-pip'));
              }
              setIsFullPlayerOpen(false);
            }}
            aria-label="Minimizar player"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-elevated transition-colors"
          >
            <ChevronDown className="w-6 h-6" />
          </button>

          <div className="text-center min-w-0 px-2">
            <p className="text-xs text-ink-muted truncate">{currentTrack.category || 'PalavraPlay'}</p>
          </div>

          <button
            type="button"
            onClick={handleTogglePiP}
            aria-label={isVideoModeActive ? 'Voltar ao modo áudio' : 'Ver vídeo original do YouTube'}
            className={`min-h-[40px] px-3 rounded-xl flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              isVideoModeActive
                ? 'accent-bg text-black'
                : 'bg-elevated text-ink border border-subtle hover:opacity-90'
            }`}
          >
            <PictureInPicture2 className="w-4 h-4" />
            <span>{isVideoModeActive ? 'Áudio' : 'PiP'}</span>
          </button>
        </div>

        {/* Main Player Content — balanced vertical distribution */}
        <div className="flex-1 flex flex-col items-center justify-between px-5 sm:px-6 pt-2 pb-4 sm:pb-6 gap-5 max-w-2xl w-full mx-auto">
          {/* Flexible Media Zone (Artwork OR Live YouTube Video Slot) */}
          <div className="flex-1 w-full flex items-center justify-center min-h-[190px] py-2">
            {isVideoModeActive ? (
              <div
                ref={videoSlotRef}
                className="w-full max-w-[680px] aspect-video rounded-3xl bg-black border border-subtle overflow-hidden flex items-center justify-center shadow-2xl"
              >
                {!hasIosBridge && (
                  <p className="text-xs text-zinc-500">Carregando vídeo original do YouTube...</p>
                )}
              </div>
            ) : (
              <div className="w-full max-w-[360px] rounded-3xl overflow-hidden border border-subtle shadow-2xl bg-black">
                <TrackArtwork
                  src={currentTrack.highResThumbnail || currentTrack.thumbnail}
                  alt={currentTrack.title}
                  aspectClass="aspect-square"
                  className="w-full"
                />
              </div>
            )}
          </div>

          {/* Balanced Bottom Controls Stack */}
          <div className="w-full flex flex-col gap-5 sm:gap-6 shrink-0">
            {/* Track Title & Channel */}
            <div className="w-full flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-ink leading-snug line-clamp-2">
                  {currentTrack.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedChannelName(currentTrack.artist)}
                  className="text-sm text-ink-secondary hover:accent-text mt-1 truncate block transition-colors"
                >
                  {currentTrack.artist}
                </button>
              </div>
              <button
                type="button"
                onClick={() => toggleFavorite(currentTrack)}
                aria-label={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  fav ? 'accent-text accent-soft-bg' : 'text-ink-secondary hover:text-ink bg-elevated'
                }`}
              >
                <Heart className={`w-5 h-5 ${fav ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Seek Slider */}
            <div className="w-full flex flex-col gap-2">
              <input
                type="range"
                min={0}
                max={Math.max(effectiveDuration, 1)}
                step={1}
                value={Math.min(currentTime, Math.max(effectiveDuration, 1))}
                onChange={(e) => seekTo(Number(e.target.value))}
                aria-label="Posição da reprodução"
                className="w-full h-1.5 rounded-full appearance-none bg-elevated accent-[var(--accent-hex)] cursor-pointer"
              />
              <div className="flex items-center justify-between text-xs text-ink-muted tabular-nums">
                <span>{formatTime(currentTime)}</span>
                <span>{isBuffering ? 'Carregando...' : formatTime(effectiveDuration)}</span>
              </div>
            </div>

            {/* Primary Playback Controls */}
            <div className="w-full flex items-center justify-between max-w-sm mx-auto">
              <button
                type="button"
                onClick={toggleShuffle}
                aria-label="Reprodução aleatória"
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                  isShuffle ? 'accent-text accent-soft-bg' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Shuffle className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={playPrevious}
                aria-label="Faixa anterior"
                className="w-12 h-12 rounded-full flex items-center justify-center text-ink hover:bg-elevated transition-colors"
              >
                <SkipBack className="w-6 h-6 fill-current" />
              </button>

              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
                className="w-16 h-16 rounded-full accent-bg text-black flex items-center justify-center shadow-xl hover:opacity-90 active:scale-95 transition-all cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-7 h-7 fill-current" />
                ) : (
                  <Play className="w-7 h-7 fill-current ml-1" />
                )}
              </button>

              <button
                type="button"
                onClick={playNext}
                aria-label="Próxima faixa"
                className="w-12 h-12 rounded-full flex items-center justify-center text-ink hover:bg-elevated transition-colors"
              >
                <SkipForward className="w-6 h-6 fill-current" />
              </button>

              <button
                type="button"
                onClick={cycleRepeatMode}
                aria-label="Modo repetir"
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                  repeatMode !== 'off' ? 'accent-text accent-soft-bg' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {repeatMode === 'one' ? <Repeat1 className="w-5 h-5" /> : <Repeat className="w-5 h-5" />}
              </button>
            </div>

            {/* Volume (Desktop/Wide) */}
            <div className="hidden sm:flex items-center gap-3 w-full max-w-xs mx-auto">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Ativar som' : 'Silenciar'}
                className="w-9 h-9 flex items-center justify-center text-ink-secondary hover:text-ink"
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Volume"
                className="flex-1 h-1.5 rounded-full appearance-none bg-elevated accent-[var(--accent-hex)] cursor-pointer"
              />
            </div>

            {/* Secondary Utility Actions */}
            <div className="w-full rounded-2xl bg-card border border-subtle p-1.5 grid grid-cols-5 gap-1">
              <button
                type="button"
                onClick={() => setSpeedMenuOpen(true)}
                className="min-h-[54px] rounded-xl hover:bg-elevated flex flex-col items-center justify-center gap-1 text-ink-secondary hover:text-ink transition-colors"
              >
                <span className="text-xs font-bold tabular-nums">{playbackRate}x</span>
                <span className="text-[11px]">Velocidade</span>
              </button>

              <button
                type="button"
                onClick={() => setIsSleepTimerOpen(true)}
                className={`min-h-[54px] rounded-xl hover:bg-elevated flex flex-col items-center justify-center gap-1 transition-colors ${
                  remainingMinutes ? 'accent-text' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <Timer className="w-4 h-4" />
                <span className="text-[11px] tabular-nums">{remainingMinutes ? `${remainingMinutes}m` : 'Timer'}</span>
              </button>

              <button
                type="button"
                onClick={() => setPlaylistTargetTrack(currentTrack)}
                className="min-h-[54px] rounded-xl hover:bg-elevated flex flex-col items-center justify-center gap-1 text-ink-secondary hover:text-ink transition-colors"
              >
                <ListPlus className="w-4 h-4" />
                <span className="text-[11px]">Playlist</span>
              </button>

              <button
                type="button"
                onClick={() => setIsQueueOpen(true)}
                className="min-h-[54px] rounded-xl hover:bg-elevated flex flex-col items-center justify-center gap-1 text-ink-secondary hover:text-ink transition-colors"
              >
                <ListMusic className="w-4 h-4" />
                <span className="text-[11px]">Fila</span>
              </button>

              <button
                type="button"
                onClick={() => setIsShareOpen(true)}
                className="min-h-[54px] rounded-xl hover:bg-elevated flex flex-col items-center justify-center gap-1 text-ink-secondary hover:text-ink transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span className="text-[11px]">Enviar</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsOledSaverOpen(true)}
              className="w-full min-h-[44px] px-4 rounded-xl bg-elevated border border-subtle text-xs font-medium text-ink-secondary hover:text-ink flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Economia de bateria OLED</span>
            </button>
          </div>
        </div>
      </div>

      {/* Speed Menu Overlay */}
      {speedMenuOpen && (
        <div
          className="fixed inset-0 z-[75] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setSpeedMenuOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-card border border-subtle p-5 flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-base font-bold text-ink">Velocidade de reprodução</h3>
            <div className="grid grid-cols-4 gap-2">
              {PLAYBACK_RATES.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => {
                    setPlaybackRate(rate);
                    setSpeedMenuOpen(false);
                  }}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                    playbackRate === rate
                      ? 'accent-bg text-black'
                      : 'bg-elevated text-ink hover:opacity-90'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* OLED Pure Black Battery Saver */}
      {isOledSaverOpen && (
        <button
          type="button"
          onClick={() => setIsOledSaverOpen(false)}
          className="fixed inset-0 z-[95] bg-black text-zinc-500 flex flex-col items-center justify-center gap-3 cursor-pointer"
          aria-label="Sair do modo economia OLED"
        >
          <Moon className="w-6 h-6 opacity-40" />
          <p className="text-sm font-medium text-zinc-400 px-6 text-center line-clamp-1">
            {currentTrack.title}
          </p>
          <p className="text-xs text-zinc-600 tabular-nums">
            {formatTime(currentTime)} / {formatTime(effectiveDuration)} · Toque para acordar
          </p>
        </button>
      )}
    </>
  );
};

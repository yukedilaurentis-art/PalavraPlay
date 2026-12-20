import React from 'react';
import { Pause, Play, SkipForward } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { TrackArtwork } from '../common/TrackArtwork';

export const MiniPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    togglePlayPause,
    playNext,
    currentTime,
    duration,
    setIsFullPlayerOpen,
  } = useAudio();

  if (!currentTrack) return null;

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="fixed left-3 right-3 md:left-[264px] lg:left-[280px] md:right-6 mini-player-pos z-30">
      <div className="relative rounded-2xl bg-card/95 border border-subtle backdrop-blur-xl shadow-2xl overflow-hidden">
        {/* Progress bar hairline */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/10">
          <div
            className="h-full accent-bg transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center gap-3 px-3 py-2.5">
          <button
            type="button"
            onClick={() => setIsFullPlayerOpen(true)}
            className="flex items-center gap-3 flex-1 min-w-0 text-left focus-visible:outline-none accent-ring rounded-lg"
          >
            <TrackArtwork
              src={currentTrack.thumbnail}
              alt={currentTrack.title}
              aspectClass="w-12 h-12 shrink-0"
              className="rounded-xl"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink truncate leading-tight">
                {currentTrack.title}
              </p>
              <p className="text-xs text-ink-muted truncate mt-0.5">
                {currentTrack.artist}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
              className="w-11 h-11 rounded-full accent-bg text-black flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={playNext}
              aria-label="Próxima faixa"
              className="w-10 h-10 rounded-full text-ink-secondary hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

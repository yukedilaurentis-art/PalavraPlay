import React from 'react';
import { Heart, ListPlus, Pause, Play } from 'lucide-react';
import { Track } from '../../types/player';
import { useAudio } from '../../context/AudioContext';
import { TrackArtwork } from './TrackArtwork';

interface TrackCardProps {
  track: Track;
  queueContext?: Track[];
  compact?: boolean;
}

export const TrackCard: React.FC<TrackCardProps> = ({ track, queueContext, compact = false }) => {
  const {
    currentTrack,
    isPlaying,
    playTrack,
    togglePlayPause,
    addToQueue,
    isFavorite,
    toggleFavorite,
    setSelectedChannelName,
  } = useAudio();

  const isActive = currentTrack?.id === track.id;
  const fav = isFavorite(track.id);

  const handlePrimaryClick = () => {
    if (isActive) {
      togglePlayPause();
    } else {
      playTrack(track, queueContext, false);
    }
  };

  return (
    <article
      className={`group flex flex-col gap-2.5 ${compact ? 'w-[220px] sm:w-[248px] shrink-0' : 'w-full'}`}
    >
      <div className="relative rounded-2xl overflow-hidden bg-card border border-subtle">
        <button
          type="button"
          onClick={handlePrimaryClick}
          className="w-full block text-left focus-visible:outline-none accent-ring"
          aria-label={`${isActive && isPlaying ? 'Pausar' : 'Reproduzir'} ${track.title}`}
        >
          <TrackArtwork
            src={track.thumbnail}
            alt={track.title}
            aspectClass="aspect-video"
            className="w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-200" />
          <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/80 text-white text-[11px] font-medium tabular-nums">
            {track.durationFormatted}
          </div>
          <div
            className={`absolute bottom-2.5 left-2.5 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg ${
              isActive
                ? 'accent-bg text-black opacity-100 scale-100'
                : 'bg-black/75 text-white opacity-90 group-hover:opacity-100 group-hover:scale-105'
            }`}
          >
            {isActive && isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </div>
        </button>
      </div>

      <div className="flex flex-col gap-1 px-0.5">
        <button
          type="button"
          onClick={handlePrimaryClick}
          className={`text-left text-sm font-semibold leading-snug line-clamp-2 transition-colors hover:opacity-80 ${
            isActive ? 'accent-text' : 'text-ink'
          }`}
        >
          {track.title}
        </button>

        <div className="flex items-center justify-between gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setSelectedChannelName(track.artist)}
            className="text-xs text-ink-secondary hover:text-ink truncate transition-colors text-left"
          >
            {track.artist}
          </button>

          <div className="flex items-center shrink-0 -mr-1.5">
            <button
              type="button"
              onClick={() => toggleFavorite(track)}
              aria-label={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
              className="w-9 h-9 flex items-center justify-center rounded-full text-ink-muted hover:text-ink transition-colors"
            >
              <Heart className={`w-4 h-4 ${fav ? 'fill-current accent-text' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => addToQueue(track)}
              aria-label="Adicionar à fila"
              className="w-9 h-9 flex items-center justify-center rounded-full text-ink-muted hover:text-ink transition-colors"
            >
              <ListPlus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

import React from 'react';
import { Trash2, X } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { TrackArtwork } from '../common/TrackArtwork';

export const QueueDrawer: React.FC = () => {
  const {
    isQueueOpen,
    setIsQueueOpen,
    queue,
    currentTrack,
    playTrack,
    removeFromQueue,
    clearQueue,
  } = useAudio();

  if (!isQueueOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setIsQueueOpen(false)}
    >
      <div
        className="w-full sm:max-w-lg max-h-[82vh] rounded-t-3xl sm:rounded-3xl bg-card border border-subtle flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-zinc-600/50 mx-auto mt-3 sm:hidden" />
        <div className="flex items-center justify-between px-5 py-4 border-b border-subtle">
          <div>
            <h3 className="font-display text-lg font-bold text-ink">Fila de reprodução</h3>
            <p className="text-xs text-ink-muted tabular-nums">
              {queue.length} {queue.length === 1 ? 'item' : 'itens'}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {queue.length > 1 && (
              <button
                type="button"
                onClick={clearQueue}
                className="min-h-[38px] px-3 rounded-xl text-xs text-ink-secondary hover:text-ink hover:bg-elevated"
              >
                Limpar
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsQueueOpen(false)}
              aria-label="Fechar fila"
              className="w-10 h-10 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[var(--surface-border)]">
          {queue.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-secondary">
              A fila está vazia.
            </div>
          ) : (
            queue.map((track) => {
              const active = currentTrack?.id === track.id;
              return (
                <div
                  key={track.id}
                  className={`flex items-center gap-3 px-4 py-3 ${active ? 'accent-soft-bg' : 'hover:bg-elevated/60'}`}
                >
                  <button
                    type="button"
                    onClick={() => playTrack(track)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left"
                  >
                    <TrackArtwork
                      src={track.thumbnail}
                      alt={track.title}
                      aspectClass="w-16 aspect-video shrink-0"
                      className="rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-semibold truncate ${active ? 'accent-text' : 'text-ink'}`}>
                        {track.title}
                      </p>
                      <p className="text-xs text-ink-muted truncate mt-0.5 tabular-nums">
                        {track.artist} · {track.durationFormatted}
                      </p>
                    </div>
                  </button>
                  {!active && (
                    <button
                      type="button"
                      onClick={() => removeFromQueue(track.id)}
                      aria-label="Remover da fila"
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-ink-muted hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

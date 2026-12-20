import React, { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { PLAYLIST_GRADIENTS } from '../../data/curatedTracks';

export const AddToPlaylistModal: React.FC = () => {
  const {
    playlistTargetTrack,
    setPlaylistTargetTrack,
    playlists,
    addTrackToPlaylist,
    createPlaylist,
  } = useAudio();

  const [newTitle, setNewTitle] = useState('');

  if (!playlistTargetTrack) return null;

  const handleQuickCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const pl = createPlaylist(
      newTitle,
      '',
      PLAYLIST_GRADIENTS[playlists.length % PLAYLIST_GRADIENTS.length]
    );
    addTrackToPlaylist(pl.id, playlistTargetTrack);
    setNewTitle('');
    setPlaylistTargetTrack(null);
  };

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setPlaylistTargetTrack(null)}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-card border border-subtle p-5 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold text-ink">Adicionar à playlist</h3>
            <p className="text-xs text-ink-muted truncate">{playlistTargetTrack.title}</p>
          </div>
          <button
            type="button"
            onClick={() => setPlaylistTargetTrack(null)}
            aria-label="Fechar"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-60 overflow-y-auto divide-y divide-[var(--surface-border)] rounded-2xl border border-subtle">
          {playlists.map((pl) => {
            const added = pl.tracks.some((t) => t.id === playlistTargetTrack.id);
            return (
              <button
                key={pl.id}
                type="button"
                onClick={() => {
                  addTrackToPlaylist(pl.id, playlistTargetTrack);
                  setPlaylistTargetTrack(null);
                }}
                className="w-full flex items-center justify-between px-4 min-h-[52px] hover:bg-elevated transition-colors text-left"
              >
                <div className="min-w-0 pr-3">
                  <p className="text-sm font-semibold text-ink truncate">{pl.title}</p>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {pl.tracks.length} {pl.tracks.length === 1 ? 'item' : 'itens'}
                  </p>
                </div>
                {added && <Check className="w-4 h-4 accent-text shrink-0" />}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleQuickCreate} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Criar nova playlist..."
            className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-elevated border border-subtle text-sm text-ink focus:outline-none focus:border-[var(--accent-hex)]"
          />
          <button
            type="submit"
            className="min-h-[44px] px-4 rounded-xl accent-bg text-black font-semibold text-xs flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>Criar</span>
          </button>
        </form>
      </div>
    </div>
  );
};

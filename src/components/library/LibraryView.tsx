import React, { useState } from 'react';
import {
  ChevronLeft,
  Edit3,
  Heart,
  History,
  ListMusic,
  Play,
  Plus,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { Playlist } from '../../types/player';
import { PLAYLIST_GRADIENTS } from '../../data/curatedTracks';
import { TrackArtwork } from '../common/TrackArtwork';

type LibTab = 'favorites' | 'playlists' | 'history' | 'channels';

export const LibraryView: React.FC = () => {
  const {
    favorites,
    toggleFavorite,
    playlists,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    removeTrackFromPlaylist,
    history,
    clearHistory,
    followedChannels,
    toggleFollowChannel,
    setSelectedChannelName,
    playTrack,
  } = useAudio();

  const [tab, setTab] = useState<LibTab>('playlists');
  const [openPlaylistId, setOpenPlaylistId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Playlist | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formGrad, setFormGrad] = useState(PLAYLIST_GRADIENTS[0]);

  const activePlaylist = playlists.find((p) => p.id === openPlaylistId) || null;

  const openCreateForm = () => {
    setEditing(null);
    setFormTitle('');
    setFormDesc('');
    setFormGrad(PLAYLIST_GRADIENTS[playlists.length % PLAYLIST_GRADIENTS.length]);
    setCreating(true);
  };

  const openEditForm = (pl: Playlist) => {
    setEditing(pl);
    setFormTitle(pl.title);
    setFormDesc(pl.description);
    setFormGrad(pl.coverGradient);
    setCreating(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    if (editing) {
      renamePlaylist(editing.id, formTitle, formDesc);
    } else {
      createPlaylist(formTitle, formDesc, formGrad);
    }
    setCreating(false);
    setEditing(null);
  };

  return (
    <div className="flex flex-col gap-6 pb-36 md:pb-28 pt-safe">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">Sua Biblioteca</h1>
        </div>
        {tab === 'playlists' && !activePlaylist && (
          <button
            type="button"
            onClick={openCreateForm}
            className="min-h-[44px] px-4 py-2 rounded-xl accent-bg text-black font-semibold text-xs flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nova playlist</span>
          </button>
        )}
      </header>

      {/* Section tabs */}
      {!activePlaylist && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: 'playlists' as LibTab, label: 'Playlists', count: playlists.length, icon: ListMusic },
            { id: 'favorites' as LibTab, label: 'Favoritos', count: favorites.length, icon: Heart },
            { id: 'history' as LibTab, label: 'Histórico', count: history.length, icon: History },
            { id: 'channels' as LibTab, label: 'Canais', count: followedChannels.length, icon: UserCheck },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'accent-bg text-black font-semibold'
                    : 'bg-elevated text-ink-secondary hover:text-ink border border-subtle'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                <span className="tabular-nums opacity-80">{item.count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Playlist detail view */}
      {activePlaylist ? (
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={() => setOpenPlaylistId(null)}
            className="self-start flex items-center gap-1.5 text-sm text-ink-secondary hover:text-ink min-h-[40px]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Voltar às playlists</span>
          </button>

          <div
            className={`p-6 rounded-3xl bg-gradient-to-br ${activePlaylist.coverGradient} border border-white/10 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4`}
          >
            <div>
              <h2 className="font-display text-2xl font-bold">{activePlaylist.title}</h2>
              {activePlaylist.description && (
                <p className="text-sm text-zinc-200 mt-1">{activePlaylist.description}</p>
              )}
              <p className="text-xs text-zinc-300 mt-2 tabular-nums">
                {activePlaylist.tracks.length} {activePlaylist.tracks.length === 1 ? 'item' : 'itens'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {activePlaylist.tracks.length > 0 && (
                <button
                  type="button"
                  onClick={() => playTrack(activePlaylist.tracks[0], activePlaylist.tracks, true)}
                  className="min-h-[42px] px-4 rounded-xl bg-white text-black font-semibold text-xs flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Reproduzir</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => openEditForm(activePlaylist)}
                aria-label="Editar playlist"
                className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 text-white"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  deletePlaylist(activePlaylist.id);
                  setOpenPlaylistId(null);
                }}
                aria-label="Excluir playlist"
                className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-white/15 hover:bg-rose-500/80 text-white"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {activePlaylist.tracks.length === 0 ? (
            <div className="p-8 rounded-2xl border border-subtle bg-card text-center text-sm text-ink-secondary">
              Esta playlist ainda está vazia. Adicione conteúdos pelo player ou pela busca.
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-[var(--surface-border)] rounded-2xl border border-subtle bg-card overflow-hidden">
              {activePlaylist.tracks.map((track) => (
                <div key={track.id} className="flex items-center gap-3 p-3 hover:bg-elevated/60 transition-colors">
                  <button
                    type="button"
                    onClick={() => playTrack(track, activePlaylist.tracks, true)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left"
                  >
                    <TrackArtwork
                      src={track.thumbnail}
                      alt={track.title}
                      aspectClass="w-20 aspect-video shrink-0"
                      className="rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink truncate">{track.title}</p>
                      <p className="text-xs text-ink-muted truncate mt-0.5 tabular-nums">
                        {track.artist} · {track.durationFormatted}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTrackFromPlaylist(activePlaylist.id, track.id)}
                    aria-label="Remover da playlist"
                    className="w-10 h-10 flex items-center justify-center rounded-xl text-ink-muted hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {tab === 'playlists' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {playlists.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => setOpenPlaylistId(pl.id)}
                  className={`text-left p-5 rounded-2xl bg-gradient-to-br ${pl.coverGradient} border border-white/10 text-white min-h-[140px] flex flex-col justify-between hover:opacity-95 transition-opacity cursor-pointer`}
                >
                  <div>
                    <h3 className="font-display text-lg font-bold leading-snug">{pl.title}</h3>
                    {pl.description && (
                      <p className="text-xs text-zinc-200/90 mt-1 line-clamp-2">{pl.description}</p>
                    )}
                  </div>
                  <p className="text-xs text-zinc-300 tabular-nums mt-4">
                    {pl.tracks.length} {pl.tracks.length === 1 ? 'faixa' : 'faixas'}
                  </p>
                </button>
              ))}
            </div>
          )}

          {tab === 'favorites' &&
            (favorites.length === 0 ? (
              <div className="p-8 rounded-2xl border border-subtle bg-card text-center text-sm text-ink-secondary">
                Você ainda não salvou favoritos. Toque no coração em qualquer conteúdo para guardar aqui.
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-[var(--surface-border)] rounded-2xl border border-subtle bg-card overflow-hidden">
                {favorites.map((track) => (
                  <div key={track.id} className="flex items-center gap-3 p-3 hover:bg-elevated/60 transition-colors">
                    <button
                      type="button"
                      onClick={() => playTrack(track, favorites, true)}
                      className="flex items-center gap-3 flex-1 min-w-0 text-left"
                    >
                      <TrackArtwork
                        src={track.thumbnail}
                        alt={track.title}
                        aspectClass="w-20 aspect-video shrink-0"
                        className="rounded-lg"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink truncate">{track.title}</p>
                        <p className="text-xs text-ink-muted truncate mt-0.5 tabular-nums">
                          {track.artist} · {track.durationFormatted}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(track)}
                      aria-label="Remover dos favoritos"
                      className="w-10 h-10 flex items-center justify-center rounded-xl accent-text"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                ))}
              </div>
            ))}

          {tab === 'history' && (
            <div className="flex flex-col gap-3">
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="self-end text-xs text-ink-muted hover:text-ink flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Limpar histórico</span>
                </button>
              )}
              {history.length === 0 ? (
                <div className="p-8 rounded-2xl border border-subtle bg-card text-center text-sm text-ink-secondary">
                  Seu histórico de reprodução aparecerá aqui.
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-[var(--surface-border)] rounded-2xl border border-subtle bg-card overflow-hidden">
                  {history.map((item) => (
                    <button
                      key={`${item.track.id}-${item.playedAt}`}
                      type="button"
                      onClick={() => playTrack(item.track, history.map((h) => h.track), false)}
                      className="flex items-center gap-3 p-3 hover:bg-elevated/60 transition-colors text-left"
                    >
                      <TrackArtwork
                        src={item.track.thumbnail}
                        alt={item.track.title}
                        aspectClass="w-20 aspect-video shrink-0"
                        className="rounded-lg"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink truncate">{item.track.title}</p>
                        <p className="text-xs text-ink-muted truncate mt-0.5 tabular-nums">
                          {item.track.artist} · {item.track.durationFormatted}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'channels' &&
            (followedChannels.length === 0 ? (
              <div className="p-8 rounded-2xl border border-subtle bg-card text-center text-sm text-ink-secondary">
                Você ainda não segue nenhum canal cristão.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {followedChannels.map((ch) => (
                  <div
                    key={ch.id}
                    className="p-4 rounded-2xl border border-subtle bg-card flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedChannelName(ch.name)}
                      className="flex items-center gap-3 min-w-0 text-left flex-1"
                    >
                      <div className="w-11 h-11 rounded-full bg-elevated overflow-hidden shrink-0 flex items-center justify-center text-sm font-bold text-ink">
                        {ch.avatar ? (
                          <img src={ch.avatar} alt={ch.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        ) : (
                          ch.name.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">{ch.name}</p>
                        <p className="text-xs text-ink-muted truncate">{ch.subscribers || 'Canal Cristão'}</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFollowChannel(ch)}
                      className="min-h-[36px] px-3 rounded-lg bg-elevated border border-subtle text-xs text-ink-secondary hover:text-ink"
                    >
                      Seguindo
                    </button>
                  </div>
                ))}
              </div>
            ))}
        </>
      )}

      {/* Create / Edit Playlist Modal */}
      {creating && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSaveForm}
            className="w-full max-w-md rounded-3xl bg-card border border-subtle p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-ink">
                {editing ? 'Editar playlist' : 'Nova playlist'}
              </h3>
              <button
                type="button"
                onClick={() => setCreating(false)}
                aria-label="Fechar"
                className="w-9 h-9 flex items-center justify-center rounded-xl text-ink-muted hover:text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-ink-secondary">
              <span>Título</span>
              <input
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="Ex.: Estudos de Romanos"
                required
                className="min-h-[44px] px-3.5 rounded-xl bg-elevated border border-subtle text-sm text-ink focus:outline-none focus:border-[var(--accent-hex)]"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-ink-secondary">
              <span>Descrição (opcional)</span>
              <input
                type="text"
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                placeholder="Mensagens para ouvir durante a semana"
                className="min-h-[44px] px-3.5 rounded-xl bg-elevated border border-subtle text-sm text-ink focus:outline-none focus:border-[var(--accent-hex)]"
              />
            </label>
            {!editing && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-ink-secondary">Estilo da capa</span>
                <div className="grid grid-cols-6 gap-2">
                  {PLAYLIST_GRADIENTS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setFormGrad(g)}
                      aria-label="Escolher cor da capa"
                      className={`h-9 rounded-lg bg-gradient-to-br ${g} border-2 transition-transform ${
                        formGrad === g ? 'border-white scale-105' : 'border-transparent opacity-70'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="min-h-[42px] px-4 rounded-xl bg-elevated text-sm text-ink-secondary hover:text-ink"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl accent-bg text-black font-semibold text-sm"
              >
                Salvar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Channel, Track } from '../../types/player';
import { useAudio } from '../../context/AudioContext';
import { fetchChannelDetails } from '../../utils/youtube';
import { TrackArtwork } from '../common/TrackArtwork';

export const ChannelModal: React.FC = () => {
  const {
    selectedChannelName,
    setSelectedChannelName,
    isFollowingChannel,
    toggleFollowChannel,
    playTrack,
  } = useAudio();

  const [channel, setChannel] = useState<Channel | null>(null);
  const [videos, setVideos] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedChannelName) return;
    let active = true;
    setLoading(true);
    fetchChannelDetails(selectedChannelName)
      .then((res) => {
        if (!active) return;
        setChannel(
          res.channel || {
            id: selectedChannelName,
            name: selectedChannelName,
            subscribers: 'Canal Cristão · YouTube',
          }
        );
        setVideos(res.videos || []);
      })
      .catch(() => {
        if (!active) return;
        setChannel({
          id: selectedChannelName,
          name: selectedChannelName,
          subscribers: 'Canal Cristão · YouTube',
        });
        setVideos([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedChannelName]);

  if (!selectedChannelName) return null;

  const following = isFollowingChannel(channel?.name || selectedChannelName);

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setSelectedChannelName(null)}
    >
      <div
        className="w-full sm:max-w-xl max-h-[85vh] rounded-t-3xl sm:rounded-3xl bg-card border border-subtle flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-zinc-600/50 mx-auto mt-3 sm:hidden" />
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-subtle">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-elevated overflow-hidden shrink-0 flex items-center justify-center font-bold text-ink">
              {channel?.avatar ? (
                <img
                  src={channel.avatar}
                  alt={channel.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                selectedChannelName.charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-ink truncate">
                {channel?.name || selectedChannelName}
              </h3>
              <p className="text-xs text-ink-muted truncate">
                {channel?.subscribers || 'Canal Cristão · YouTube'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                toggleFollowChannel(
                  channel || {
                    id: selectedChannelName,
                    name: selectedChannelName,
                    subscribers: 'Canal Cristão · YouTube',
                  }
                )
              }
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition-colors ${
                following
                  ? 'bg-elevated text-ink border border-subtle'
                  : 'accent-bg text-black'
              }`}
            >
              {following ? 'Seguindo' : 'Seguir'}
            </button>
            <button
              type="button"
              onClick={() => setSelectedChannelName(null)}
              aria-label="Fechar canal"
              className="w-9 h-9 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[var(--surface-border)]">
          {loading ? (
            <div className="p-8 text-center text-sm text-ink-secondary">
              Carregando vídeos do canal...
            </div>
          ) : videos.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-secondary">
              Nenhum vídeo encontrado para este canal.
            </div>
          ) : (
            videos.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => {
                  playTrack(track, videos, true);
                  setSelectedChannelName(null);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-elevated/60 text-left transition-colors"
              >
                <TrackArtwork
                  src={track.thumbnail}
                  alt={track.title}
                  aspectClass="w-20 aspect-video shrink-0"
                  className="rounded-lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink line-clamp-2">{track.title}</p>
                  <p className="text-xs text-ink-muted mt-0.5 tabular-nums">{track.durationFormatted}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

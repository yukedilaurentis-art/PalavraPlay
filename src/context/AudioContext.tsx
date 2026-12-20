import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActiveTab,
  Channel,
  DurationFilter,
  HistoryItem,
  Playlist,
  ThemeSettings,
  Track,
} from '../types/player';
import { ACCENT_COLORS, DEFAULT_PLAYLISTS } from '../data/curatedTracks';
import { triggerHaptic } from '../utils/native';

const STORAGE_KEYS = {
  favorites: 'palavraplay_favorites_v1',
  playlists: 'palavraplay_playlists_v1',
  history: 'palavraplay_history_v1',
  channels: 'palavraplay_channels_v1',
  searches: 'palavraplay_recent_searches_v1',
  theme: 'palavraplay_theme_v1',
  lastTrack: 'palavraplay_last_track_v1',
};

const DEFAULT_THEME: ThemeSettings = {
  mode: 'amoled',
  accentColorId: 'gold',
  hapticFeedback: true,
  animationSpeed: 'normal',
  audioQuality: 'high',
  visualizerEnabled: true,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface AudioContextValue {
  // Navigation & Overlays
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  durationFilter: DurationFilter;
  setDurationFilter: (f: DurationFilter) => void;

  // Player state
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  setIsPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  isBuffering: boolean;
  setIsBuffering: React.Dispatch<React.SetStateAction<boolean>>;
  currentTime: number;
  setCurrentTime: React.Dispatch<React.SetStateAction<number>>;
  duration: number;
  setDuration: React.Dispatch<React.SetStateAction<number>>;
  volume: number;
  setVolume: (v: number) => void;
  isMuted: boolean;
  toggleMute: () => void;
  playbackRate: number;
  setPlaybackRate: (r: number) => void;
  isShuffle: boolean;
  toggleShuffle: () => void;
  repeatMode: 'off' | 'all' | 'one';
  cycleRepeatMode: () => void;
  isVideoModeActive: boolean;
  setIsVideoModeActive: React.Dispatch<React.SetStateAction<boolean>>;
  videoSlotRect: { top: number; left: number; width: number; height: number } | null;
  setVideoSlotRect: React.Dispatch<
    React.SetStateAction<{ top: number; left: number; width: number; height: number } | null>
  >;
  isOledSaverOpen: boolean;
  setIsOledSaverOpen: React.Dispatch<React.SetStateAction<boolean>>;

  // Modals
  isFullPlayerOpen: boolean;
  setIsFullPlayerOpen: (open: boolean) => void;
  isQueueOpen: boolean;
  setIsQueueOpen: (open: boolean) => void;
  isSleepTimerOpen: boolean;
  setIsSleepTimerOpen: (open: boolean) => void;
  isShareOpen: boolean;
  setIsShareOpen: (open: boolean) => void;
  playlistTargetTrack: Track | null;
  setPlaylistTargetTrack: (track: Track | null) => void;
  selectedChannelName: string | null;
  setSelectedChannelName: (name: string | null) => void;

  // Sleep timer
  sleepTimerEndsAt: number | null;
  startSleepTimer: (minutes: number) => void;
  cancelSleepTimer: () => void;

  // Playback actions
  playTrack: (track: Track, newQueue?: Track[], openFull?: boolean) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrevious: () => void;
  seekTo: (seconds: number) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (trackId: string) => void;
  clearQueue: () => void;
  playRequestId: number;
  seekRequest: { time: number; id: number } | null;
  clearSeekRequest: () => void;
  noticeMessage: string | null;
  showNotice: (msg: string) => void;

  // User library
  favorites: Track[];
  isFavorite: (trackId: string) => boolean;
  toggleFavorite: (track: Track) => void;
  playlists: Playlist[];
  createPlaylist: (title: string, description: string, coverGradient: string) => Playlist;
  renamePlaylist: (id: string, title: string, description: string) => void;
  deletePlaylist: (id: string) => void;
  addTrackToPlaylist: (playlistId: string, track: Track) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  history: HistoryItem[];
  clearHistory: () => void;
  followedChannels: Channel[];
  isFollowingChannel: (name: string) => boolean;
  toggleFollowChannel: (channel: Channel) => void;
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  removeRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;

  // Theme
  theme: ThemeSettings;
  updateTheme: (patch: Partial<ThemeSettings>) => void;
  activeAccent: (typeof ACCENT_COLORS)[number];
}

const AudioContext = createContext<AudioContextValue | null>(null);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');

  const [currentTrack, setCurrentTrack] = useState<Track | null>(() =>
    readStorage<Track | null>(STORAGE_KEYS.lastTrack, null)
  );
  const [queue, setQueue] = useState<Track[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(90);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off');
  const [isVideoModeActive, setIsVideoModeActive] = useState(true);
  const [videoSlotRect, setVideoSlotRect] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);
  const [isOledSaverOpen, setIsOledSaverOpen] = useState(false);

  const [isFullPlayerOpen, setIsFullPlayerOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isSleepTimerOpen, setIsSleepTimerOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [playlistTargetTrack, setPlaylistTargetTrack] = useState<Track | null>(null);
  const [selectedChannelName, setSelectedChannelName] = useState<string | null>(null);

  const [sleepTimerEndsAt, setSleepTimerEndsAt] = useState<number | null>(null);
  const [playRequestId, setPlayRequestId] = useState(0);
  const [seekRequest, setSeekRequest] = useState<{ time: number; id: number } | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const [favorites, setFavorites] = useState<Track[]>(() => readStorage(STORAGE_KEYS.favorites, []));
  const [playlists, setPlaylists] = useState<Playlist[]>(() =>
    readStorage(STORAGE_KEYS.playlists, DEFAULT_PLAYLISTS)
  );
  const [history, setHistory] = useState<HistoryItem[]>(() => readStorage(STORAGE_KEYS.history, []));
  const [followedChannels, setFollowedChannels] = useState<Channel[]>(() =>
    readStorage(STORAGE_KEYS.channels, [])
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.searches, [])
  );
  const [theme, setTheme] = useState<ThemeSettings>(() => ({
    ...DEFAULT_THEME,
    ...readStorage<Partial<ThemeSettings>>(STORAGE_KEYS.theme, {}),
  }));

  const activeAccent = useMemo(
    () => ACCENT_COLORS.find((c) => c.id === theme.accentColorId) || ACCENT_COLORS[0],
    [theme.accentColorId]
  );

  const showNotice = useCallback((msg: string) => {
    setNoticeMessage(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNoticeMessage(null), 2600);
  }, []);

  // Sync theme classes & CSS variables on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'amoled');
    if (theme.mode === 'dark') {
      root.classList.add('dark');
    } else if (theme.mode === 'amoled') {
      root.classList.add('dark', 'amoled');
    }
    root.style.setProperty('--accent-hex', activeAccent.hex);
    root.style.setProperty('--accent-rgb', activeAccent.rgb);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        theme.mode === 'amoled' ? '#000000' : theme.mode === 'dark' ? '#111113' : '#f6f6f7'
      );
    }
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
  }, [theme, activeAccent]);

  // Persist user data
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
  }, [favorites]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.playlists, JSON.stringify(playlists));
  }, [playlists]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
  }, [history]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.channels, JSON.stringify(followedChannels));
  }, [followedChannels]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.searches, JSON.stringify(recentSearches));
  }, [recentSearches]);
  useEffect(() => {
    if (currentTrack) localStorage.setItem(STORAGE_KEYS.lastTrack, JSON.stringify(currentTrack));
  }, [currentTrack]);

  // Sleep timer countdown
  useEffect(() => {
    if (!sleepTimerEndsAt) return;
    const interval = window.setInterval(() => {
      if (Date.now() >= sleepTimerEndsAt) {
        setSleepTimerEndsAt(null);
        setIsPlaying(false);
        showNotice('Temporizador finalizado. Reprodução pausada.');
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [sleepTimerEndsAt, showNotice]);

  const startSleepTimer = useCallback(
    (minutes: number) => {
      setSleepTimerEndsAt(Date.now() + minutes * 60_000);
      showNotice(`Temporizador definido para ${minutes} min`);
    },
    [showNotice]
  );

  const cancelSleepTimer = useCallback(() => {
    setSleepTimerEndsAt(null);
    showNotice('Temporizador cancelado');
  }, [showNotice]);

  const playTrack = useCallback(
    (track: Track, newQueue?: Track[], openFull = false) => {
      triggerHaptic(theme.hapticFeedback);
      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(track.duration || 0);
      setIsBuffering(true);
      setIsPlaying(true);
      setPlayRequestId((n) => n + 1);
      if (newQueue && newQueue.length > 0) {
        setQueue(newQueue);
      } else {
        setQueue((prev) => (prev.some((t) => t.id === track.id) ? prev : [track, ...prev]));
      }
      setHistory((prev) => {
        const filtered = prev.filter((item) => item.track.id !== track.id);
        return [{ track, playedAt: Date.now() }, ...filtered].slice(0, 80);
      });
      if (openFull) setIsFullPlayerOpen(true);
    },
    [theme.hapticFeedback]
  );

  const togglePlayPause = useCallback(() => {
    if (!currentTrack) return;
    triggerHaptic(theme.hapticFeedback);
    setIsPlaying((prev) => !prev);
  }, [currentTrack, theme.hapticFeedback]);

  const seekTo = useCallback((seconds: number) => {
    const safe = Math.max(0, seconds);
    setCurrentTime(safe);
    setSeekRequest({ time: safe, id: Date.now() + Math.random() });
  }, []);

  const clearSeekRequest = useCallback(() => setSeekRequest(null), []);

  const playNext = useCallback(() => {
    if (queue.length === 0) return;
    if (repeatMode === 'one' && currentTrack) {
      seekTo(0);
      setIsPlaying(true);
      setPlayRequestId((n) => n + 1);
      return;
    }
    const idx = currentTrack ? queue.findIndex((t) => t.id === currentTrack.id) : -1;
    let nextIdx: number;
    if (isShuffle && queue.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * queue.length);
      } while (nextIdx === idx);
    } else {
      nextIdx = idx + 1;
      if (nextIdx >= queue.length) {
        if (repeatMode === 'all') nextIdx = 0;
        else {
          setIsPlaying(false);
          return;
        }
      }
    }
    playTrack(queue[nextIdx]);
  }, [queue, currentTrack, isShuffle, repeatMode, playTrack, seekTo]);

  const playPrevious = useCallback(() => {
    if (currentTime > 5) {
      seekTo(0);
      return;
    }
    if (queue.length === 0) return;
    const idx = currentTrack ? queue.findIndex((t) => t.id === currentTrack.id) : 0;
    const prevIdx = idx <= 0 ? queue.length - 1 : idx - 1;
    playTrack(queue[prevIdx]);
  }, [currentTime, queue, currentTrack, seekTo, playTrack]);

  const addToQueue = useCallback(
    (track: Track) => {
      setQueue((prev) => {
        if (prev.some((t) => t.id === track.id)) {
          showNotice('Já está na fila de reprodução');
          return prev;
        }
        showNotice('Adicionado à fila');
        return [...prev, track];
      });
    },
    [showNotice]
  );

  const removeFromQueue = useCallback((trackId: string) => {
    setQueue((prev) => prev.filter((t) => t.id !== trackId));
  }, []);

  const clearQueue = useCallback(() => {
    setQueue((prev) => (currentTrack ? prev.filter((t) => t.id === currentTrack.id) : []));
    showNotice('Fila limpa');
  }, [currentTrack, showNotice]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(100, v));
    setVolumeState(clamped);
    if (clamped > 0) setIsMuted(false);
  }, []);

  const toggleMute = useCallback(() => setIsMuted((m) => !m), []);
  const toggleShuffle = useCallback(() => setIsShuffle((s) => !s), []);
  const cycleRepeatMode = useCallback(() => {
    setRepeatMode((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const isFavorite = useCallback((id: string) => favorites.some((t) => t.id === id), [favorites]);
  const toggleFavorite = useCallback(
    (track: Track) => {
      triggerHaptic(theme.hapticFeedback);
      setFavorites((prev) => {
        const exists = prev.some((t) => t.id === track.id);
        if (exists) {
          showNotice('Removido dos favoritos');
          return prev.filter((t) => t.id !== track.id);
        }
        showNotice('Salvo nos favoritos');
        return [{ ...track, addedAt: Date.now() }, ...prev];
      });
    },
    [theme.hapticFeedback, showNotice]
  );

  const createPlaylist = useCallback(
    (title: string, description: string, coverGradient: string): Playlist => {
      const now = Date.now();
      const pl: Playlist = {
        id: `pl-${now}`,
        title: title.trim() || 'Nova playlist',
        description: description.trim(),
        coverGradient,
        tracks: [],
        createdAt: now,
        updatedAt: now,
      };
      setPlaylists((prev) => [pl, ...prev]);
      showNotice(`Playlist "${pl.title}" criada`);
      return pl;
    },
    [showNotice]
  );

  const renamePlaylist = useCallback(
    (id: string, title: string, description: string) => {
      setPlaylists((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, title: title.trim() || p.title, description: description.trim(), updatedAt: Date.now() } : p
        )
      );
      showNotice('Playlist atualizada');
    },
    [showNotice]
  );

  const deletePlaylist = useCallback(
    (id: string) => {
      setPlaylists((prev) => prev.filter((p) => p.id !== id));
      showNotice('Playlist excluída');
    },
    [showNotice]
  );

  const addTrackToPlaylist = useCallback(
    (playlistId: string, track: Track) => {
      setPlaylists((prev) =>
        prev.map((p) => {
          if (p.id !== playlistId) return p;
          if (p.tracks.some((t) => t.id === track.id)) {
            showNotice(`Já está em "${p.title}"`);
            return p;
          }
          showNotice(`Adicionado a "${p.title}"`);
          return { ...p, tracks: [{ ...track, addedAt: Date.now() }, ...p.tracks], updatedAt: Date.now() };
        })
      );
    },
    [showNotice]
  );

  const removeTrackFromPlaylist = useCallback((playlistId: string, trackId: string) => {
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlistId ? { ...p, tracks: p.tracks.filter((t) => t.id !== trackId), updatedAt: Date.now() } : p
      )
    );
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    showNotice('Histórico de reprodução limpo');
  }, [showNotice]);

  const isFollowingChannel = useCallback(
    (name: string) => followedChannels.some((c) => c.name.toLowerCase() === name.toLowerCase()),
    [followedChannels]
  );

  const toggleFollowChannel = useCallback(
    (channel: Channel) => {
      setFollowedChannels((prev) => {
        const exists = prev.some((c) => c.name.toLowerCase() === channel.name.toLowerCase());
        if (exists) {
          showNotice(`Deixou de seguir ${channel.name}`);
          return prev.filter((c) => c.name.toLowerCase() !== channel.name.toLowerCase());
        }
        showNotice(`Seguindo ${channel.name}`);
        return [{ ...channel, followedAt: Date.now() }, ...prev];
      });
    },
    [showNotice]
  );

  const addRecentSearch = useCallback((q: string) => {
    const cleaned = q.trim();
    if (!cleaned) return;
    setRecentSearches((prev) => [cleaned, ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase())].slice(0, 12));
  }, []);

  const removeRecentSearch = useCallback((q: string) => {
    setRecentSearches((prev) => prev.filter((item) => item !== q));
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    showNotice('Buscas recentes limpas');
  }, [showNotice]);

  const updateTheme = useCallback((patch: Partial<ThemeSettings>) => {
    setTheme((prev) => ({ ...prev, ...patch }));
  }, []);

  // Clear overlay rect when full player closes, but keep PiP as default unless user chose audio
  useEffect(() => {
    if (!isFullPlayerOpen) {
      setVideoSlotRect(null);
      setIsOledSaverOpen(false);
    }
  }, [isFullPlayerOpen]);

  const value: AudioContextValue = {
    activeTab,
    setActiveTab,
    durationFilter,
    setDurationFilter,
    currentTrack,
    queue,
    isPlaying,
    setIsPlaying,
    isBuffering,
    setIsBuffering,
    currentTime,
    setCurrentTime,
    duration,
    setDuration,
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
    videoSlotRect,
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
    startSleepTimer,
    cancelSleepTimer,
    playTrack,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    addToQueue,
    removeFromQueue,
    clearQueue,
    playRequestId,
    seekRequest,
    clearSeekRequest,
    noticeMessage,
    showNotice,
    favorites,
    isFavorite,
    toggleFavorite,
    playlists,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    history,
    clearHistory,
    followedChannels,
    isFollowingChannel,
    toggleFollowChannel,
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
    theme,
    updateTheme,
    activeAccent,
  };

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
};

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error('useAudio deve ser usado dentro de AudioProvider');
  return ctx;
}

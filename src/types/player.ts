export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: number;
  durationFormatted: string;
  thumbnail: string;
  highResThumbnail?: string;
  category: string;
  tags?: string[];
  playsCount?: number;
  addedAt?: number;
  url?: string;
  lyrics?: string[];
}

export type DurationFilter = 'all' | 'short' | 'medium' | 'long' | 'extended';

export interface Playlist {
  id: string;
  title: string;
  description: string;
  coverGradient: string;
  tracks: Track[];
  createdAt: number;
  updatedAt: number;
}

export type ThemeMode = 'dark' | 'amoled' | 'light';

export interface AccentColorOption {
  id: string;
  name: string;
  hex: string;
  rgb: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  ringClass: string;
}

export interface ThemeSettings {
  mode: ThemeMode;
  accentColorId: string;
  hapticFeedback: boolean;
  animationSpeed: 'normal' | 'snappy' | 'reduced';
  audioQuality: 'high' | 'standard' | 'saver';
  visualizerEnabled: boolean;
}

export interface HistoryItem {
  track: Track;
  playedAt: number;
}

export interface Channel {
  id: string;
  name: string;
  avatar?: string;
  subscribers?: string;
  followedAt?: number;
}

export type ActiveTab = 'home' | 'search' | 'library' | 'settings';

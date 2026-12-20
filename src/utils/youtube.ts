import { CapacitorHttp } from '@capacitor/core';
import { Channel, DurationFilter, Track } from '../types/player';
import { isCapacitorNative } from './native';
import {
  CHRISTIAN_HOME_SECTIONS,
  HOME_AUDIENCE_SECTIONS,
  HomeAudience,
  enforceChristianQuery,
  filterAndRankChristianTracks,
} from './christianFilter';

const YOUTUBE_USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

export function extractYouTubeId(urlOrId: string): string | null {
  if (!urlOrId) return null;
  const trimmed = urlOrId.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const fm = mins < 10 ? `0${mins}` : `${mins}`;
  const fs = secs < 10 ? `0${secs}` : `${secs}`;
  return hrs > 0 ? `${hrs < 10 ? `0${hrs}` : hrs}:${fm}:${fs}` : `${fm}:${fs}`;
}

export function getYouTubeThumbnail(videoId: string, quality: 'hq' | 'maxres' = 'hq'): string {
  return quality === 'maxres'
    ? `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`
    : `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

function parseDurationToSeconds(text?: string): number {
  if (!text) return 0;
  const parts = text
    .trim()
    .split(':')
    .map((p) => parseInt(p.replace(/\D/g, ''), 10));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function getRunsOrSimpleText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const obj = node as { simpleText?: string; runs?: Array<{ text?: string }> };
  if (typeof obj.simpleText === 'string') return obj.simpleText;
  if (Array.isArray(obj.runs)) return obj.runs.map((r) => r?.text || '').join('');
  return '';
}

function extractTracksFromYouTubeJson(data: unknown, limit: number, category = 'Conteúdo Cristão'): Track[] {
  const results: Track[] = [];
  const seen = new Set<string>();

  const pushRenderer = (raw: unknown) => {
    if (!raw || typeof raw !== 'object' || results.length >= limit) return;
    const vr = raw as Record<string, unknown>;
    const videoId = vr.videoId;
    if (typeof videoId !== 'string' || !/^[a-zA-Z0-9_-]{11}$/.test(videoId) || seen.has(videoId)) return;

    const title = getRunsOrSimpleText(vr.title) || getRunsOrSimpleText(vr.headline);
    if (!title) return;

    const artist =
      getRunsOrSimpleText(vr.ownerText) ||
      getRunsOrSimpleText(vr.longBylineText) ||
      getRunsOrSimpleText(vr.shortBylineText) ||
      'Canal Cristão';

    const overlays = Array.isArray(vr.thumbnailOverlays) ? vr.thumbnailOverlays : [];
    const timeOverlay = overlays.find(
      (o) => o && typeof o === 'object' && 'thumbnailOverlayTimeStatusRenderer' in o
    ) as { thumbnailOverlayTimeStatusRenderer?: { text?: { simpleText?: string } } } | undefined;

    const durText = getRunsOrSimpleText(vr.lengthText) || timeOverlay?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText || '';
    const duration = parseDurationToSeconds(durText) || 210;

    const thumbsObj = vr.thumbnail as { thumbnails?: Array<{ url?: string }> } | undefined;
    const thumbs = thumbsObj?.thumbnails;
    const thumbUrl =
      (Array.isArray(thumbs) && thumbs.length > 0 ? thumbs[thumbs.length - 1]?.url : '') ||
      getYouTubeThumbnail(videoId, 'hq');

    seen.add(videoId);
    results.push({
      id: videoId,
      title,
      artist,
      duration,
      durationFormatted: durText && durText.includes(':') ? durText.trim() : formatTime(duration),
      thumbnail: thumbUrl.startsWith('//') ? `https:${thumbUrl}` : thumbUrl,
      highResThumbnail: getYouTubeThumbnail(videoId, 'maxres'),
      category,
      tags: ['Cristão', 'YouTube', artist],
    });
  };

  const walk = (node: unknown, depth: number) => {
    if (!node || typeof node !== 'object' || depth > 18 || results.length >= limit) return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item, depth + 1);
      return;
    }
    const obj = node as Record<string, unknown>;
    if (obj.videoRenderer) return pushRenderer(obj.videoRenderer);
    if (obj.compactVideoRenderer) return pushRenderer(obj.compactVideoRenderer);
    if (obj.videoWithContextRenderer) return pushRenderer(obj.videoWithContextRenderer);
    for (const key of Object.keys(obj)) walk(obj[key], depth + 1);
  };

  walk(data, 0);
  return results;
}

function parseYtInitialDataFromHtml(html: string): unknown | null {
  for (const marker of ['var ytInitialData = ', 'window["ytInitialData"] = ', 'ytInitialData = ']) {
    const start = html.indexOf(marker);
    if (start === -1) continue;
    const jsonStart = html.indexOf('{', start + marker.length);
    const end = jsonStart === -1 ? -1 : html.indexOf(';</script>', jsonStart);
    if (jsonStart === -1 || end === -1) continue;
    try {
      return JSON.parse(html.slice(jsonStart, end));
    } catch {
      // try next marker
    }
  }
  return null;
}

async function searchYouTubeNative(query: string, limit: number, category = 'Conteúdo Cristão'): Promise<Track[]> {
  for (const client of [
    { clientName: 'WEB', clientVersion: '2.20250101.00.00' },
    { clientName: 'MWEB', clientVersion: '2.20250101.00.00' },
  ]) {
    try {
      const response = await CapacitorHttp.request({
        url: 'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': YOUTUBE_USER_AGENT,
          'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
        },
        data: {
          context: { client: { ...client, hl: 'pt', gl: 'BR' } },
          query,
        },
        connectTimeout: 8000,
        readTimeout: 8000,
      });
      if (response.status >= 200 && response.status < 300 && response.data) {
        const parsed = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
        const tracks = extractTracksFromYouTubeJson(parsed, limit, category);
        if (tracks.length > 0) return tracks;
      }
    } catch {
      // try next client
    }
  }

  try {
    const response = await CapacitorHttp.request({
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=pt&gl=BR`,
      method: 'GET',
      headers: {
        'User-Agent': YOUTUBE_USER_AGENT,
        'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
      },
      connectTimeout: 8000,
      readTimeout: 8000,
    });
    if (response.status >= 200 && response.status < 300 && typeof response.data === 'string') {
      const initialData = parseYtInitialDataFromHtml(response.data);
      if (initialData) return extractTracksFromYouTubeJson(initialData, limit, category);
    }
  } catch {
    // ignore
  }
  return [];
}

const clientSearchCache = new Map<string, { ts: number; tracks: Track[] }>();
const CLIENT_SEARCH_TTL_MS = 10 * 60 * 1000;

export async function searchYouTubeOnline(
  query: string,
  limit = 24,
  durationFilter: DurationFilter = 'all',
  enforceChristian = true
): Promise<Track[]> {
  const finalQuery = enforceChristian ? enforceChristianQuery(query, durationFilter) : query;
  const cacheKey = `${finalQuery.toLowerCase()}:${durationFilter}:${enforceChristian ? '1' : '0'}`;
  const cached = clientSearchCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CLIENT_SEARCH_TTL_MS && cached.tracks.length > 0) {
    return cached.tracks.slice(0, limit);
  }

  let rawTracks: Track[] = [];
  if (isCapacitorNative()) {
    rawTracks = await searchYouTubeNative(finalQuery, Math.max(limit * 2, 40), 'Pesquisa Cristã');
  } else {
    const params = new URLSearchParams({
      q: finalQuery,
      duration: durationFilter,
      christian: enforceChristian ? '1' : '0',
    });
    let data: { videos?: Track[] } | null = null;
    try {
      data = await fetchJsonSafe<{ videos?: Track[] }>(`/api/search?${params.toString()}`);
    } catch {
      data = await fetchJsonSafe<{ videos?: Track[] }>(`/api/search?${params.toString()}&_t=${Date.now()}`);
    }
    rawTracks = Array.isArray(data?.videos) ? data.videos : [];
    if (rawTracks.length === 0) {
      const retry = await fetchJsonSafe<{ videos?: Track[] }>(
        `/api/search?${params.toString()}&_r=${Date.now()}`
      ).catch(() => null);
      if (retry && Array.isArray(retry.videos)) rawTracks = retry.videos;
    }
  }

  const finalList = filterAndRankChristianTracks(rawTracks, durationFilter);
  if (finalList.length > 0) {
    clientSearchCache.set(cacheKey, { ts: Date.now(), tracks: finalList });
  }
  return finalList.slice(0, limit);
}

export interface HomeOverviewResponse {
  paraVoce: Track[];
  sections: Record<string, Track[]>;
}

async function fetchJsonSafe<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  });
  const ct = res.headers.get('content-type') || '';
  if (!res.ok || !ct.includes('application/json')) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

const FAST_SECTION_KEYS = new Set(['emAlta', 'louvor', 'hinos', 'mulheres', 'homens', 'estudoBiblico']);

export async function fetchHomeOverview(
  durationFilter: DurationFilter = 'all',
  preferredArtists: string[] = [],
  refresh = false,
  tier: 'fast' | 'rest' | 'all' = 'all',
  audience: HomeAudience = 'all'
): Promise<HomeOverviewResponse> {
  if (isCapacitorNative()) {
    const baseSections =
      audience === 'mulheres'
        ? HOME_AUDIENCE_SECTIONS.mulheres
        : audience === 'homens'
          ? HOME_AUDIENCE_SECTIONS.homens
          : CHRISTIAN_HOME_SECTIONS;

    const paraVoceQuery =
      audience === 'mulheres'
        ? 'mulheres cristãs pregação feminina devocional louvor brasil'
        : audience === 'homens'
          ? 'homens cristãos pregação liderança paternidade devocional brasil'
          : preferredArtists[0]
            ? `${preferredArtists[0]} pregação louvor cristão semelhantes`
            : 'louvor e pregação evangélica gabriela rocha camila barros devocional cristão brasil';

    const targetSections =
      audience !== 'all'
        ? tier === 'fast'
          ? baseSections.slice(0, 3)
          : tier === 'rest'
            ? baseSections.slice(3)
            : baseSections
        : tier === 'fast'
          ? baseSections.filter((s) => FAST_SECTION_KEYS.has(s.key))
          : tier === 'rest'
            ? baseSections.filter((s) => !FAST_SECTION_KEYS.has(s.key))
            : baseSections;

    const [paraVoceRaw, ...secResults] = await Promise.all([
      tier !== 'rest' ? searchYouTubeNative(paraVoceQuery, 20, 'Para Você') : Promise.resolve([]),
      ...targetSections.map(async (s) => {
        const list = await searchYouTubeNative(s.query, 18, s.title);
        return {
          key: s.key,
          videos: filterAndRankChristianTracks(list, durationFilter).slice(0, 12),
        };
      }),
    ]);

    const sections: Record<string, Track[]> = {};
    secResults.forEach((s) => {
      sections[s.key] = s.videos;
    });
    return {
      paraVoce: filterAndRankChristianTracks(paraVoceRaw, durationFilter).slice(0, 16),
      sections,
    };
  }

  const params = new URLSearchParams({
    duration: durationFilter,
    artists: preferredArtists.slice(0, 3).join(','),
    refresh: refresh ? '1' : '0',
    tier,
    audience,
  });
  return fetchJsonSafe<HomeOverviewResponse>(`/api/home-overview?${params.toString()}`);
}

export async function fetchChannelDetails(name: string): Promise<{ channel: Channel | null; videos: Track[] }> {
  if (isCapacitorNative()) {
    const videos = await searchYouTubeNative(`${name} canal cristão`, 24, 'Canal Cristão');
    return {
      channel: {
        id: name,
        name: videos[0]?.artist || name,
        avatar: videos[0]?.thumbnail,
        subscribers: 'Canal Cristão · YouTube',
      },
      videos: filterAndRankChristianTracks(videos, 'all'),
    };
  }

  try {
    return await fetchJsonSafe<{ channel: Channel | null; videos: Track[] }>(
      `/api/channel?name=${encodeURIComponent(name)}`
    );
  } catch {
    return { channel: null, videos: [] };
  }
}

export async function fetchVideoDetailsById(videoId: string): Promise<Track | null> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&format=json`
    );
    if (!res.ok) return null;
    const data = await res.json();
    return {
      id: videoId,
      title: data.title || `Vídeo Cristão (${videoId})`,
      artist: data.author_name || 'Canal Cristão',
      duration: 240,
      durationFormatted: '04:00',
      thumbnail: getYouTubeThumbnail(videoId, 'hq'),
      highResThumbnail: getYouTubeThumbnail(videoId, 'maxres'),
      category: 'Link do YouTube',
      tags: ['Cristão', 'YouTube'],
    };
  } catch {
    return null;
  }
}

export function formatViewsCount(views?: number): string {
  if (!views || views <= 0) return '';
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1).replace('.', ',')} mi visualizações`;
  if (views >= 1_000) return `${Math.round(views / 1_000)} mil visualizações`;
  return `${views} visualizações`;
}

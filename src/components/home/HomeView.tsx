import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Play, RefreshCw } from 'lucide-react';
import { Track } from '../../types/player';
import { useAudio } from '../../context/AudioContext';
import { CHRISTIAN_HOME_SECTIONS } from '../../utils/christianFilter';
import { fetchHomeOverview } from '../../utils/youtube';
import { DurationFilterBar } from '../common/DurationFilterBar';
import { TrackCard } from '../common/TrackCard';
import {
  APP_ICON_URL,
  HERO_SCRIPTURE_IMAGE,
  HERO_WORSHIP_IMAGE,
  QUICK_VERSE_LIST,
} from '../../data/curatedTracks';

const HOME_CACHE_PREFIX = 'palavraplay_home_cache_v3_';
const LAST_PSALM_KEY = 'palavraplay_last_psalm_idx';

function pickDifferentPsalmIndex(prevIdx?: number): number {
  const total = QUICK_VERSE_LIST.length;
  if (total <= 1) return 0;
  let last = prevIdx;
  if (last === undefined) {
    try {
      const saved = localStorage.getItem(LAST_PSALM_KEY);
      if (saved !== null) last = parseInt(saved, 10);
    } catch {
      // ignore
    }
  }
  let next = Math.floor(Math.random() * total);
  if (next === last) {
    next = (next + 1 + Math.floor(Math.random() * (total - 1))) % total;
  }
  try {
    localStorage.setItem(LAST_PSALM_KEY, String(next));
  } catch {
    // ignore
  }
  return next;
}

function readHomeCache(duration: string): { paraVoce: Track[]; sections: Record<string, Track[]> } | null {
  try {
    const raw = localStorage.getItem(`${HOME_CACHE_PREFIX}${duration}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { paraVoce?: Track[]; sections?: Record<string, Track[]> };
    if (!parsed || (!Array.isArray(parsed.paraVoce) && !parsed.sections)) return null;
    return {
      paraVoce: Array.isArray(parsed.paraVoce) ? parsed.paraVoce : [],
      sections: parsed.sections || {},
    };
  } catch {
    return null;
  }
}

function writeHomeCache(duration: string, paraVoce: Track[], sections: Record<string, Track[]>) {
  try {
    localStorage.setItem(
      `${HOME_CACHE_PREFIX}${duration}`,
      JSON.stringify({ paraVoce, sections })
    );
  } catch {
    // ignore quota errors
  }
}

export const HomeView: React.FC = () => {
  const { durationFilter, setDurationFilter, history, playTrack, setActiveTab } = useAudio();

  const initialCache = useMemo(() => readHomeCache('all'), []);
  const [paraVoce, setParaVoce] = useState<Track[]>(() => initialCache?.paraVoce || []);
  const [sections, setSections] = useState<Record<string, Track[]>>(() => initialCache?.sections || {});
  const [loading, setLoading] = useState<boolean>(
    () => !initialCache || (initialCache.paraVoce.length === 0 && Object.keys(initialCache.sections).length === 0)
  );
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [psalmIndex, setPsalmIndex] = useState<number>(() => pickDifferentPsalmIndex());

  const verse = QUICK_VERSE_LIST[psalmIndex] || QUICK_VERSE_LIST[0];

  const preferredArtists = useMemo(() => {
    const counts = new Map<string, number>();
    history.slice(0, 20).forEach((item) => {
      const a = item.track.artist?.trim();
      if (a) counts.set(a, (counts.get(a) || 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name)
      .slice(0, 3);
  }, [history]);

  const loadFeed = useCallback(
    async (isRefresh = false) => {
      let hasExisting = false;
      const cached = !isRefresh ? readHomeCache(durationFilter) : null;
      if (isRefresh) {
        setRefreshing(true);
        setPsalmIndex((prev) => pickDifferentPsalmIndex(prev));
      } else if (cached && (cached.paraVoce.length > 0 || Object.keys(cached.sections).length > 0)) {
        setParaVoce(cached.paraVoce);
        setSections(cached.sections);
        setLoading(false);
        hasExisting = true;
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        // Wave 1: fast priority sections render immediately
        const fastData = await fetchHomeOverview(durationFilter, preferredArtists, isRefresh, 'fast', 'all');
        const nextParaVoce = Array.isArray(fastData?.paraVoce) ? fastData.paraVoce : [];
        const fastSections = fastData?.sections || {};
        const fastTotal =
          nextParaVoce.length + Object.values(fastSections).reduce((acc, l) => acc + l.length, 0);

        if (fastTotal > 0) {
          hasExisting = true;
          if (nextParaVoce.length > 0) setParaVoce(nextParaVoce);
          setSections((prev) => {
            const merged = isRefresh ? { ...fastSections } : { ...prev, ...fastSections };
            writeHomeCache(durationFilter, nextParaVoce.length > 0 ? nextParaVoce : cached?.paraVoce || [], merged);
            return merged;
          });
          setLoading(false);
        } else {
          // Fallback to full fetch if fast wave returned empty (e.g. cold start)
          const fullData = await fetchHomeOverview(durationFilter, preferredArtists, true, 'all', 'all');
          const fullPara = Array.isArray(fullData?.paraVoce) ? fullData.paraVoce : [];
          const fullSec = fullData?.sections || {};
          if (fullPara.length > 0) setParaVoce(fullPara);
          setSections(fullSec);
          if (fullPara.length > 0 || Object.keys(fullSec).length > 0) {
            hasExisting = true;
            writeHomeCache(durationFilter, fullPara, fullSec);
          }
          setLoading(false);
          setRefreshing(false);
          return;
        }

        // Wave 2: remaining sections load smoothly in background
        fetchHomeOverview(durationFilter, preferredArtists, isRefresh, 'rest', 'all')
          .then((restData) => {
            const restSections = restData?.sections || {};
            setSections((prev) => {
              const merged = { ...prev, ...restSections };
              writeHomeCache(durationFilter, nextParaVoce.length > 0 ? nextParaVoce : cached?.paraVoce || [], merged);
              return merged;
            });
          })
          .catch(() => {})
          .finally(() => setRefreshing(false));
      } catch {
        if (!hasExisting) {
          setError('Não foi possível carregar as recomendações agora. Toque em tentar novamente.');
        }
        setLoading(false);
        setRefreshing(false);
      }
    },
    [durationFilter, preferredArtists]
  );

  useEffect(() => {
    loadFeed(false);
  }, [durationFilter]);

  const heroTrack = paraVoce[0] || sections.emAlta?.[0] || sections.louvor?.[0];

  const handlePlayHero = () => {
    if (heroTrack) {
      playTrack(heroTrack, paraVoce.length > 0 ? paraVoce : sections.emAlta || [heroTrack], true);
    } else {
      setActiveTab('search');
    }
  };

  return (
    <div className="flex flex-col gap-7 pb-36 md:pb-28">
      {/* Compact mobile top header */}
      <div className="flex md:hidden items-center justify-between pt-safe">
        <div className="flex items-center gap-2.5">
          <img
            src={APP_ICON_URL}
            alt="PalavraPlay"
            className="w-8 h-8 rounded-lg object-cover border border-subtle"
          />
          <span className="font-display text-lg font-bold tracking-tight text-ink">
            PalavraPlay
          </span>
        </div>
        <button
          type="button"
          onClick={() => loadFeed(true)}
          disabled={refreshing}
          aria-label="Atualizar recomendações"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-elevated border border-subtle text-ink-secondary hover:text-ink transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Editorial Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-subtle bg-zinc-950 min-h-[240px] lg:min-h-[280px] flex items-end">
        <img
          src={durationFilter === 'short' || durationFilter === 'medium' ? HERO_SCRIPTURE_IMAGE : HERO_WORSHIP_IMAGE}
          alt="Ambiente de adoração e estudo bíblico"
          className="absolute inset-0 w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
        <div className="relative z-10 w-full p-6 lg:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-2.5">
            <p className="text-xs font-medium text-zinc-300">
              {verse.ref}
            </p>
            <h1
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              “{verse.text}”
            </h1>
            <p className="text-sm text-zinc-300">
              Louvor, pregações, estudos bíblicos, devocionais e família à luz da Palavra.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handlePlayHero}
              className="min-h-[44px] px-6 py-2.5 rounded-xl accent-bg text-black font-semibold text-sm flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{heroTrack ? 'Ouvir agora' : 'Explorar'}</span>
            </button>
            <button
              type="button"
              onClick={() => loadFeed(true)}
              disabled={refreshing}
              className="hidden md:flex min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 text-sm font-medium items-center gap-2 transition-colors whitespace-nowrap backdrop-blur-sm cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>
        </div>
      </section>

      {/* Duration filter bar */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-sm font-semibold text-ink-secondary">
            Filtrar por duração
          </h2>
          {!loading && (
            <span className="text-xs text-ink-muted tabular-nums">
              {paraVoce.length + Object.values(sections).reduce((acc, list) => acc + list.length, 0)} conteúdos
            </span>
          )}
        </div>
        <DurationFilterBar value={durationFilter} onChange={setDurationFilter} compact={false} />
      </section>

      {error && (
        <div className="p-5 rounded-2xl border border-subtle bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-ink-secondary">{error}</p>
          <button
            type="button"
            onClick={() => loadFeed(true)}
            className="min-h-[40px] px-4 py-2 rounded-xl accent-bg text-black text-xs font-semibold whitespace-nowrap self-start"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading ? (
        <div className="flex flex-col gap-8">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex flex-col gap-4">
              <div className="h-5 w-48 rounded-lg bg-elevated animate-pulse" />
              <div className="flex gap-4 overflow-hidden">
                {[0, 1, 2, 3].map((card) => (
                  <div key={card} className="w-[240px] shrink-0 flex flex-col gap-2.5">
                    <div className="aspect-video rounded-2xl bg-elevated animate-pulse" />
                    <div className="h-4 w-4/5 rounded bg-elevated animate-pulse" />
                    <div className="h-3 w-1/2 rounded bg-elevated animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-9">
          {/* Para Você */}
          {paraVoce.length > 0 && (
            <section className="flex flex-col gap-3.5">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-ink">Para Você</h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {preferredArtists.length > 0
                      ? `Baseado em ${preferredArtists[0]} e no seu histórico cristão`
                      : 'Seleção variada entre vozes femininas e masculinas'}
                  </p>
                </div>
              </div>
              <div className="flex gap-4 overflow-x-auto desktop-scroll pb-1">
                {paraVoce.map((track) => (
                  <TrackCard key={track.id} track={track} queueContext={paraVoce} compact />
                ))}
              </div>
            </section>
          )}

          {/* All Christian recommendation sections (including Mulheres Cristãs and Homens Cristãos) */}
          {CHRISTIAN_HOME_SECTIONS.map((sec) => {
            const list = sections[sec.key] || [];
            if (list.length === 0) return null;
            return (
              <section key={sec.key} className="flex flex-col gap-3.5">
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-ink">{sec.title}</h2>
                    <p className="text-xs text-ink-muted mt-0.5">{sec.subtitle}</p>
                  </div>
                </div>
                <div className="flex gap-4 overflow-x-auto desktop-scroll pb-1">
                  {list.map((track) => (
                    <TrackCard key={`${sec.key}-${track.id}`} track={track} queueContext={list} compact />
                  ))}
                </div>
              </section>
            );
          })}

          {paraVoce.length === 0 && Object.values(sections).every((l) => l.length === 0) && (
            <div className="p-8 rounded-2xl border border-subtle bg-card text-center flex flex-col items-center gap-3">
              <p className="text-sm text-ink-secondary">
                Nenhum resultado encontrado para este filtro de duração.
              </p>
              <button
                type="button"
                onClick={() => setDurationFilter('all')}
                className="min-h-[40px] px-4 py-2 rounded-xl accent-bg text-black text-xs font-semibold"
              >
                Mostrar todas as durações
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

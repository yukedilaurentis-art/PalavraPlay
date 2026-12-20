import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, Search, Trash2, X } from 'lucide-react';
import { Track } from '../../types/player';
import { useAudio } from '../../context/AudioContext';
import { CHRISTIAN_SEARCH_CHIPS } from '../../utils/christianFilter';
import { extractYouTubeId, fetchVideoDetailsById, searchYouTubeOnline } from '../../utils/youtube';
import { DurationFilterBar } from '../common/DurationFilterBar';
import { TrackCard } from '../common/TrackCard';

export const SearchView: React.FC = () => {
  const {
    durationFilter,
    setDurationFilter,
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
    playTrack,
    showNotice,
  } = useAudio();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const searchSeqRef = useRef(0);

  const clearSearch = useCallback(() => {
    searchSeqRef.current += 1;
    setQuery('');
    setResults([]);
    setHasSearched(false);
    setSearchError(false);
    setLoading(false);
  }, []);

  const runSearch = useCallback(
    async (rawText: string, filter = durationFilter) => {
      const cleaned = rawText.trim();
      if (!cleaned) {
        clearSearch();
        return;
      }

      const seq = ++searchSeqRef.current;
      setSearchError(false);

      // Direct YouTube link / ID detection
      const ytId = extractYouTubeId(cleaned);
      if (ytId && (cleaned.includes('http') || cleaned.includes('youtu') || /^[a-zA-Z0-9_-]{11}$/.test(cleaned))) {
        setLoading(true);
        setHasSearched(true);
        const detail = await fetchVideoDetailsById(ytId);
        if (seq !== searchSeqRef.current) return;
        setLoading(false);
        if (detail) {
          setResults([detail]);
          playTrack(detail, [detail], true);
          showNotice('Reproduzindo link do YouTube');
        } else {
          setResults([]);
          showNotice('Não foi possível abrir este link do YouTube');
        }
        return;
      }

      setLoading(true);
      setHasSearched(true);
      addRecentSearch(cleaned);
      try {
        const list = await searchYouTubeOnline(cleaned, 28, filter, true);
        if (seq !== searchSeqRef.current) return;
        setResults(list);
      } catch {
        if (seq !== searchSeqRef.current) return;
        setResults([]);
        setSearchError(true);
        showNotice('Erro ao realizar busca. Tente novamente.');
      } finally {
        if (seq === searchSeqRef.current) {
          setLoading(false);
        }
      }
    },
    [durationFilter, clearSearch, addRecentSearch, playTrack, showNotice]
  );

  // Re-run current search when duration filter changes
  useEffect(() => {
    if (hasSearched && query.trim()) {
      runSearch(query, durationFilter);
    }
  }, [durationFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const handleChipClick = (topic: string) => {
    setQuery(topic);
    runSearch(topic);
  };

  return (
    <div className="flex flex-col gap-6 pb-36 md:pb-28 pt-safe">
      <header>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
          Buscar conteúdo cristão
        </h1>
      </header>

      {/* Search Form */}
      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              const nextVal = e.target.value;
              setQuery(nextVal);
              if (!nextVal.trim()) {
                searchSeqRef.current += 1;
                setResults([]);
                setHasSearched(false);
                setSearchError(false);
                setLoading(false);
              }
            }}
            placeholder="Ex.: casamento, ansiedade, Salmos, Harpa Cristã ou link..."
            className="w-full min-h-[48px] pl-11 pr-11 rounded-2xl bg-card border border-subtle text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-[var(--accent-hex)] transition-colors"
          />
          {(query || hasSearched) && (
            <button
              type="button"
              onClick={() => {
                clearSearch();
                inputRef.current?.focus();
              }}
              aria-label="Limpar busca"
              className="w-10 h-10 flex items-center justify-center rounded-xl text-ink-muted hover:text-ink absolute right-1 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="min-h-[48px] px-5 rounded-2xl accent-bg text-black font-semibold text-sm shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
        >
          Buscar
        </button>
      </form>

      {/* Duration filter */}
      <DurationFilterBar value={durationFilter} onChange={setDurationFilter} compact={false} />

      {/* Quick Christian Topic Chips (hidden once user searches/picks a suggestion; returns when cleared) */}
      {!hasSearched && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xs font-semibold text-ink-secondary">Tópicos rápidos</h2>
          <div className="flex flex-wrap gap-2">
            {CHRISTIAN_SEARCH_CHIPS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => handleChipClick(topic)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-card hover:bg-elevated border border-subtle text-xs font-medium text-ink transition-colors cursor-pointer whitespace-nowrap"
              >
                {topic}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Recent Searches */}
      {!hasSearched && recentSearches.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-ink-secondary">Pesquisas recentes</h2>
            <button
              type="button"
              onClick={clearRecentSearches}
              className="text-xs text-ink-muted hover:text-ink flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpar</span>
            </button>
          </div>
          <div className="flex flex-col divide-y divide-[var(--surface-border)] rounded-2xl border border-subtle bg-card overflow-hidden">
            {recentSearches.map((item) => (
              <div key={item} className="flex items-center justify-between px-4 min-h-[48px]">
                <button
                  type="button"
                  onClick={() => {
                    setQuery(item);
                    runSearch(item);
                  }}
                  className="flex-1 flex items-center gap-3 text-left text-sm text-ink hover:opacity-80 py-2"
                >
                  <Clock className="w-4 h-4 text-ink-muted shrink-0" />
                  <span className="truncate">{item}</span>
                </button>
                <button
                  type="button"
                  onClick={() => removeRecentSearch(item)}
                  aria-label={`Remover ${item}`}
                  className="w-9 h-9 flex items-center justify-center rounded-lg text-ink-muted hover:text-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Results */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2.5">
              <div className="aspect-video rounded-2xl bg-elevated animate-pulse" />
              <div className="h-4 w-4/5 rounded bg-elevated animate-pulse" />
              <div className="h-3 w-1/2 rounded bg-elevated animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {!loading && hasSearched && results.length > 0 && (
        <section className="flex flex-col gap-4">
          <p className="text-xs text-ink-muted tabular-nums">
            {results.length} resultados cristãos encontrados
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {results.map((track) => (
              <TrackCard key={track.id} track={track} queueContext={results} />
            ))}
          </div>
        </section>
      )}

      {!loading && hasSearched && results.length === 0 && (
        <div className="p-8 rounded-2xl border border-subtle bg-card text-center flex flex-col items-center gap-3">
          <p className="text-sm text-ink-secondary">
            {searchError
              ? `Não foi possível concluir a busca por “${query}” agora.`
              : `Nenhum conteúdo encontrado para “${query}” com este filtro.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {searchError ? (
              <button
                type="button"
                onClick={() => runSearch(query, durationFilter)}
                className="min-h-[40px] px-4 py-2 rounded-xl accent-bg text-black text-xs font-semibold cursor-pointer"
              >
                Tentar novamente
              </button>
            ) : durationFilter !== 'all' ? (
              <button
                type="button"
                onClick={() => setDurationFilter('all')}
                className="min-h-[40px] px-4 py-2 rounded-xl accent-bg text-black text-xs font-semibold cursor-pointer"
              >
                Buscar em todas as durações
              </button>
            ) : (
              <button
                type="button"
                onClick={() => runSearch(query, 'all')}
                className="min-h-[40px] px-4 py-2 rounded-xl accent-bg text-black text-xs font-semibold cursor-pointer"
              >
                Tentar novamente
              </button>
            )}
            <button
              type="button"
              onClick={clearSearch}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-elevated border border-subtle text-ink text-xs font-medium cursor-pointer"
            >
              Ver sugestões
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import ytSearchModule, { type YtVideoResult } from 'yt-search';

const ytSearch =
  typeof ytSearchModule === 'function'
    ? ytSearchModule
    : (ytSearchModule as unknown as { default: typeof ytSearchModule }).default;

const CHRISTIAN_TERMS = [
  'biblia', 'biblico', 'jesus', 'deus', 'cristo', 'cristao', 'evangelico', 'evangelho', 'gospel',
  'louvor', 'adoracao', 'worship', 'harpa', 'hino', 'salmo', 'proverbios', 'genesis', 'romanos',
  'apocalipse', 'mateus', 'joao', 'paulo', 'pregacao', 'sermao', 'pastor', 'pastora', 'devocional', 'oracao',
  'vigilia', 'igreja', 'culto', 'ministerio', 'teologia', 'apologetica', 'escola dominical', 'ebd',
  'testemunho', 'espirito santo', 'graca', 'fe', 'cruz', 'ressurreicao', 'bencao', 'versiculo',
  'casamento cristao', 'familia cristã', 'familia crista', 'filhos', 'namoro cristao',
  'maternidade crista', 'mulher crista', 'mulheres cristas', 'mulher virtuosa', 'homem cristao',
  'homens cristaos', 'paternidade',
  'helena tannure', 'camila barros', 'talitha pereira', 'fabiola melo', 'devi titus',
  'sarah sheeva', 'ezenete rodrigues', 'gabriela rocha', 'aline barros', 'nivea soares',
  'ana paula valadao', 'bruna karla', 'cassiane', 'damares', 'eyshila', 'midian lima',
  'isadora pompeo', 'valesca mayssa', 'maria marcal', 'ludmila ferber', 'diante do trono',
  'hernandes', 'augustus', 'luciano subira', 'antonio junior', 'claudio duarte',
  'deive leonardo', 'fernandinho', 'isaias saad', 'morada',
];

const MUSIC_HINTS = [
  'musica', 'louvor', 'adoracao', 'hino', 'cantar', 'play', 'album', 'ao vivo', 'acustico', 'instrumental',
];

const BLOCKED_TERMS = [
  'proibidao', 'putaria', 'batalha de rima', 'casa de aposta', 'site de aposta',
  'betano', 'bet365', 'cassino', 'tigrinho', 'tarot', 'horoscopo', 'astrologia',
  'simpatia', 'feitico',
];

function isBlockedHaystack(h: string): boolean {
  if (/\bbet\b|\bsigno\b|\baposta\b/.test(h)) return true;
  return BLOCKED_TERMS.some((b) => h.includes(b));
}

const HOME_SECTIONS = [
  { key: 'emAlta', title: 'Em Alta no Mundo Cristão', query: 'louvor gospel pregação evangélica gabriela rocha camila barros em alta brasil' },
  { key: 'louvor', title: 'Louvor & Adoração', query: 'louvor e adoração ao vivo worship gospel brasil vozes femininas e masculinas' },
  { key: 'hinos', title: 'Hinos Clássicos & Harpa Cristã', query: 'harpa cristã hinos antigos evangélicos cantados' },
  { key: 'mulheres', title: 'Mulheres Cristãs', query: 'mulheres cristãs pregação feminina devocional estudo bíblico brasil' },
  { key: 'homens', title: 'Homens Cristãos', query: 'homens cristãos liderança bíblica paternidade pregação brasil' },
  { key: 'estudoBiblico', title: 'Estudo Bíblico Profundo', query: 'estudo bíblico expositivo versículo por versículo pastora pastor completo' },
  { key: 'pregacoes', title: 'Pregações & Sermões', query: 'pregação evangélica expositiva pastora pastor palavra de deus' },
  { key: 'devocionais', title: 'Devocionais Rápidos', query: 'devocional diário curto mensagem bíblica manhã família cristã' },
  { key: 'oracao', title: 'Oração, Intercessão & Vigília', query: 'oração da noite vigília intercessão salmos orados' },
  { key: 'casamento', title: 'Casamento & Vida a Dois', query: 'casamento cristão palestra bíblica cônjuges família' },
  { key: 'filhos', title: 'Filhos & Criação Bíblica', query: 'educação de filhos maternidade cristã princípios bíblicos pais' },
  { key: 'juventude', title: 'Juventude & Namoro Cristão', query: 'jovens cristãos namoro cristão propósito santidade' },
  { key: 'financas', title: 'Finanças à Luz da Bíblia', query: 'finanças bíblicas mordomia cristã trabalho' },
  { key: 'teologia', title: 'Teologia & Apologética', query: 'teologia bíblica apologética cristã história da igreja' },
  { key: 'testemunhos', title: 'Testemunhos de Transformação', query: 'testemunho evangélico forte conversão milagre deus' },
  { key: 'podcasts', title: 'Podcasts Cristãos & Cortes', query: 'podcast cristão evangélico entrevista estudo completo' },
  { key: 'dormirPalavra', title: 'Dormir com a Palavra', query: 'salmos falados bíblia em áudio para dormir instrumental' },
  { key: 'cursos', title: 'Cursos Bíblicos & EBD', query: 'curso bíblico completo escola bíblica dominical aula' },
  { key: 'kids', title: 'Kids Cristão & Histórias Bíblicas', query: 'histórias bíblicas infantil música gospel crianças' },
];

const HOME_AUDIENCE_SECTIONS: Record<
  'mulheres' | 'homens',
  Array<{ key: string; title: string; query: string }>
> = {
  mulheres: [
    { key: 'mulheresDestaque', title: 'Destaques para Mulheres', query: 'pregação feminina evangélica camila barros helena tannure talitha pereira' },
    { key: 'mulheresDevocional', title: 'Devocionais & Oração', query: 'devocional diário para mulheres cristãs oração da manhã' },
    { key: 'mulheresLouvor', title: 'Louvor & Adoração Feminino', query: 'louvor gospel vozes femininas gabriela rocha nivea soares aline barros' },
    { key: 'mulheresEstudo', title: 'Estudo Bíblico Feminino', query: 'estudo bíblico mulheres da bíblia provérbios 31 devi titus' },
    { key: 'mulheresFamilia', title: 'Lar, Casamento & Maternidade', query: 'maternidade cristã esposa sábia família bíblica palestra' },
    { key: 'mulheresPodcast', title: 'Podcasts & Testemunhos', query: 'podcast cristão mulheres testemunho conversão fé feminina' },
  ],
  homens: [
    { key: 'homensDestaque', title: 'Destaques para Homens', query: 'pregação evangélica para homens caráter propósito bíblico' },
    { key: 'homensDevocional', title: 'Devocionais & Disciplina', query: 'devocional diário homens cristãos oração batalha espiritual' },
    { key: 'homensPaternidade', title: 'Paternidade & Família', query: 'paternidade bíblica marido cristão pai segundo a bíblia' },
    { key: 'homensLideranca', title: 'Liderança & Hombridade', query: 'liderança cristã masculina integridade homens de deus' },
    { key: 'homensFinancas', title: 'Trabalho & Mordomia', query: 'finanças bíblicas trabalho propósito homem cristão' },
    { key: 'homensPodcast', title: 'Podcasts & Testemunhos', query: 'podcast cristão masculino testemunho superação fé homem' },
  ],
};

interface MappedTrack {
  id: string;
  title: string;
  artist: string;
  duration: number;
  durationFormatted: string;
  thumbnail: string;
  highResThumbnail: string;
  category: string;
  tags: string[];
  playsCount: number;
}

const FAST_SECTION_KEYS = new Set(['emAlta', 'louvor', 'hinos', 'mulheres', 'homens', 'estudoBiblico']);
const sectionCache = new Map<string, { timestamp: number; videos: MappedTrack[] }>();
const searchCache = new Map<string, { timestamp: number; videos: MappedTrack[] }>();
const CACHE_TTL_MS = 20 * 60 * 1000;
const SEARCH_TIMEOUT_MS = 8500;

function norm(s: string): string {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function enrichChristianQuery(q: string, duration = 'all'): string {
  const cleaned = q.trim();
  const n = norm(cleaned);
  const hasChristian = CHRISTIAN_TERMS.some((t) => n.includes(norm(t)));
  let out = cleaned;
  if (!hasChristian) {
    const isMusic = MUSIC_HINTS.some((m) => n.includes(m));
    out = isMusic
      ? `${cleaned} louvor gospel cristão evangélico`
      : `${cleaned} estudo bíblico cristão evangélico`;
  }
  if (duration === 'short' && !n.includes('curto') && !n.includes('devocional')) {
    out += ' devocional curto';
  }
  if (duration === 'extended' && !n.includes('completo') && !n.includes('aula')) {
    out += ' estudo completo aula longa';
  }
  return out;
}

function matchDuration(sec: number, filter: string): boolean {
  if (filter === 'short') return sec > 0 && sec <= 300;
  if (filter === 'medium') return sec > 300 && sec <= 1200;
  if (filter === 'long') return sec > 1200 && sec <= 3600;
  if (filter === 'extended') return sec > 3600;
  return true;
}

function formatDuration(sec: number): string {
  if (!sec || sec < 0) return '03:30';
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const fm = mins < 10 ? `0${mins}` : `${mins}`;
  const fs = s < 10 ? `0${s}` : `${s}`;
  return hrs > 0 ? `${hrs}:${fm}:${fs}` : `${fm}:${fs}`;
}

function mapVideo(v: YtVideoResult, category: string): MappedTrack {
  const duration = v.seconds || v.duration?.seconds || 210;
  return {
    id: v.videoId,
    title: v.title,
    artist: v.author?.name || 'Canal Cristão',
    duration,
    durationFormatted: v.timestamp || formatDuration(duration),
    thumbnail: v.thumbnail || v.image || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
    highResThumbnail: `https://i.ytimg.com/vi/${v.videoId}/maxresdefault.jpg`,
    category,
    tags: ['Cristão', v.author?.name || 'Recomendado'],
    playsCount: v.views || 0,
  };
}

function rankChristian(videos: MappedTrack[], duration = 'all'): MappedTrack[] {
  const seen = new Set<string>();
  return videos
    .filter((v) => {
      if (!v.id || seen.has(v.id)) return false;
      seen.add(v.id);
      return matchDuration(v.duration, duration);
    })
    .map((v) => {
      const h = norm(`${v.title} ${v.artist}`);
      if (isBlockedHaystack(h)) return { v, score: -100 };
      const score = CHRISTIAN_TERMS.reduce((acc, t) => acc + (h.includes(norm(t)) ? 2 : 0), 0);
      return { v, score };
    })
    .filter((x) => x.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.v);
}

function getRunsText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const obj = node as { simpleText?: string; runs?: Array<{ text?: string }> };
  if (typeof obj.simpleText === 'string') return obj.simpleText;
  if (Array.isArray(obj.runs)) return obj.runs.map((r) => r?.text || '').join('');
  return '';
}

function parseDurSec(txt?: string): number {
  if (!txt) return 210;
  const parts = txt
    .trim()
    .split(':')
    .map((p) => parseInt(p.replace(/\D/g, ''), 10));
  if (parts.some((n) => Number.isNaN(n))) return 210;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 210;
}

async function searchYouTubeInnerTube(query: string, category = 'Pesquisa Cristã'): Promise<MappedTrack[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch('https://www.youtube.com/youtubei/v1/search?prettyPrint=false', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      },
      body: JSON.stringify({
        context: { client: { clientName: 'WEB', clientVersion: '2.20250101.00.00', hl: 'pt', gl: 'BR' } },
        query,
      }),
    }).finally(() => clearTimeout(timer));

    if (!res.ok) return [];
    const json = await res.json();
    const tracks: MappedTrack[] = [];
    const seen = new Set<string>();

    const walk = (node: unknown, depth: number) => {
      if (!node || typeof node !== 'object' || depth > 18 || tracks.length >= 40) return;
      if (Array.isArray(node)) {
        for (const item of node) walk(item, depth + 1);
        return;
      }
      const obj = node as Record<string, unknown>;
      const vr = (obj.videoRenderer || obj.compactVideoRenderer || obj.videoWithContextRenderer) as
        | Record<string, unknown>
        | undefined;
      if (vr && typeof vr.videoId === 'string' && !seen.has(vr.videoId)) {
        const title = getRunsText(vr.title) || getRunsText(vr.headline);
        if (title) {
          seen.add(vr.videoId);
          const artist =
            getRunsText(vr.ownerText) ||
            getRunsText(vr.longBylineText) ||
            getRunsText(vr.shortBylineText) ||
            'Canal Cristão';
          const durText = getRunsText(vr.lengthText) || '';
          const duration = parseDurSec(durText);
          tracks.push({
            id: vr.videoId,
            title,
            artist,
            duration,
            durationFormatted: durText && durText.includes(':') ? durText : formatDuration(duration),
            thumbnail: `https://i.ytimg.com/vi/${vr.videoId}/hqdefault.jpg`,
            highResThumbnail: `https://i.ytimg.com/vi/${vr.videoId}/maxresdefault.jpg`,
            category,
            tags: ['Cristão', artist],
            playsCount: 0,
          });
        }
        return;
      }
      for (const k of Object.keys(obj)) walk(obj[k], depth + 1);
    };

    walk(json, 0);
    return tracks;
  } catch {
    return [];
  }
}

function searchSectionCacheFallback(query: string, duration: string): MappedTrack[] {
  const tokens = norm(query)
    .split(/\s+/)
    .filter((w) => w.length >= 3);
  const pool: MappedTrack[] = [];
  const seen = new Set<string>();
  for (const entry of sectionCache.values()) {
    for (const v of entry.videos) {
      if (!seen.has(v.id)) {
        seen.add(v.id);
        pool.push(v);
      }
    }
  }
  const scored = pool
    .filter((v) => matchDuration(v.duration, duration))
    .map((v) => {
      const h = norm(`${v.title} ${v.artist} ${v.category}`);
      const hits = tokens.reduce((acc, t) => acc + (h.includes(t) ? 1 : 0), 0);
      return { v, hits };
    })
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map((x) => x.v);
  return scored.slice(0, 24);
}

async function safeSearch(query: string, timeoutMs = SEARCH_TIMEOUT_MS): Promise<YtVideoResult[]> {
  try {
    const result = await Promise.race([
      ytSearch(query),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
    ]);
    return result && Array.isArray(result.videos) ? result.videos : [];
  } catch {
    return [];
  }
}

async function fetchSectionVideos(
  key: string,
  title: string,
  query: string,
  duration: string,
  refresh: boolean,
  exclude: Set<string>,
  limit: number
): Promise<MappedTrack[]> {
  const cKey = `${key}:${duration}`;
  const cached = sectionCache.get(cKey);
  if (!refresh && cached && Date.now() - cached.timestamp < CACHE_TTL_MS && exclude.size === 0) {
    return cached.videos;
  }

  const effectiveQuery =
    duration === 'short'
      ? `${query} curto devocional`
      : duration === 'extended'
        ? `${query} completo 1 hora`
        : query;

  const list = await safeSearch(effectiveQuery);
  const ranked = rankChristian(
    list.filter((v) => v.videoId && !exclude.has(v.videoId)).map((v) => mapVideo(v, title)),
    duration
  ).slice(0, limit);

  if (ranked.length > 0 && exclude.size === 0) {
    sectionCache.set(cKey, { timestamp: Date.now(), videos: ranked });
    return ranked;
  }
  return cached?.videos || ranked;
}

async function warmHomeCache(): Promise<void> {
  const empty = new Set<string>();
  const fastSections = HOME_SECTIONS.filter((s) => FAST_SECTION_KEYS.has(s.key));
  await Promise.all([
    fetchSectionVideos('paraVoce', 'Para Você', 'louvor e pregação evangélica gabriela rocha camila barros devocional cristão brasil', 'all', false, empty, 16),
    ...fastSections.map((s) => fetchSectionVideos(s.key, s.title, s.query, 'all', false, empty, 12)),
  ]);
  const restSections = [
    ...HOME_SECTIONS.filter((s) => !FAST_SECTION_KEYS.has(s.key)),
    ...HOME_AUDIENCE_SECTIONS.mulheres.slice(0, 3),
    ...HOME_AUDIENCE_SECTIONS.homens.slice(0, 3),
  ];
  for (let i = 0; i < restSections.length; i += 4) {
    await Promise.all(
      restSections.slice(i, i + 4).map((s) =>
        fetchSectionVideos(s.key, s.title, s.query, 'all', false, empty, 12)
      )
    );
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

  app.get('/api/search', async (req, res) => {
    try {
      const q = String(req.query.q || '').trim();
      const duration = String(req.query.duration || 'all');
      const christian = String(req.query.christian || '1') !== '0';
      if (!q) {
        res.json({ videos: [] });
        return;
      }
      const queryToRun = christian ? enrichChristianQuery(q, duration) : q;
      const cacheKey = `${norm(queryToRun)}:${duration}:${christian ? '1' : '0'}`;
      const cached = searchCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS && cached.videos.length > 0) {
        res.json({ videos: cached.videos, queryUsed: queryToRun });
        return;
      }

      let mapped: MappedTrack[] = [];
      const list = await safeSearch(queryToRun, SEARCH_TIMEOUT_MS);
      if (list.length > 0) {
        mapped = list.slice(0, 48).map((v) => mapVideo(v, 'Pesquisa Cristã'));
      } else {
        mapped = await searchYouTubeInnerTube(queryToRun, 'Pesquisa Cristã');
        if (mapped.length === 0 && queryToRun !== q) {
          const rawList = await safeSearch(q, 5500);
          mapped =
            rawList.length > 0
              ? rawList.slice(0, 48).map((v) => mapVideo(v, 'Pesquisa Cristã'))
              : await searchYouTubeInnerTube(q, 'Pesquisa Cristã');
        }
      }

      let videos = rankChristian(mapped, duration).slice(0, 32);
      if (videos.length === 0) {
        videos = searchSectionCacheFallback(q, duration);
      }

      if (videos.length > 0) {
        searchCache.set(cacheKey, { timestamp: Date.now(), videos });
      }
      res.json({
        videos,
        queryUsed: queryToRun,
      });
    } catch {
      res.status(500).json({ error: 'Falha na busca', videos: [] });
    }
  });

  app.get('/api/home-overview', async (req, res) => {
    try {
      const duration = String(req.query.duration || 'all');
      const tier = String(req.query.tier || 'all');
      const rawAudience = String(req.query.audience || 'all');
      const audience: 'all' | 'mulheres' | 'homens' =
        rawAudience === 'mulheres' || rawAudience === 'homens' ? rawAudience : 'all';
      const artists = String(req.query.artists || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const exclude = new Set(
        String(req.query.exclude || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      );
      const refresh = String(req.query.refresh || '0') === '1';

      const defaultMixQueries = [
        'louvor e pregação evangélica gabriela rocha camila barros devocional cristão brasil',
        'estudo bíblico louvor adoração mulheres e homens cristãos brasil',
        'pregação evangelica louvor worship familia crista nivea soares helena tannure',
      ];
      const paraVoceQuery =
        audience === 'mulheres'
          ? 'mulheres cristãs pregação feminina devocional louvor brasil'
          : audience === 'homens'
            ? 'homens cristãos pregação liderança paternidade devocional brasil'
            : artists[0]
              ? `${artists[0]} pregação louvor cristão semelhantes`
              : defaultMixQueries[Math.floor(Math.random() * defaultMixQueries.length)];

      const baseSections =
        audience === 'mulheres'
          ? HOME_AUDIENCE_SECTIONS.mulheres
          : audience === 'homens'
            ? HOME_AUDIENCE_SECTIONS.homens
            : HOME_SECTIONS;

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

      const includeParaVoce = tier !== 'rest';
      const paraVoceKey =
        audience !== 'all'
          ? `paraVoce:${audience}`
          : artists[0]
            ? `paraVoce:${norm(artists[0])}`
            : 'paraVoce';

      const [paraVoce, secResults] = await Promise.all([
        includeParaVoce
          ? fetchSectionVideos(paraVoceKey, 'Para Você', paraVoceQuery, duration, refresh, exclude, 16)
          : Promise.resolve([]),
        Promise.all(
          targetSections.map(async (s) => ({
            key: s.key,
            videos: await fetchSectionVideos(s.key, s.title, s.query, duration, refresh, exclude, 12),
          }))
        ),
      ]);

      const sectionData: Record<string, MappedTrack[]> = {};
      secResults.forEach((s) => {
        sectionData[s.key] = s.videos;
      });

      res.json({ paraVoce, sections: sectionData });
    } catch {
      res.status(500).json({ error: 'Falha ao carregar recomendações' });
    }
  });

  app.get('/api/channel', async (req, res) => {
    try {
      const name = String(req.query.name || '').trim();
      if (!name) {
        res.json({ channel: null, videos: [] });
        return;
      }
      const list = await safeSearch(`${name} canal cristão`);
      const videos = list.slice(0, 24).map((v) => mapVideo(v, 'Canal Cristão'));
      res.json({
        channel: {
          id: name,
          name: list[0]?.author?.name || name,
          avatar: list[0] ? `https://i.ytimg.com/vi/${list[0].videoId}/hqdefault.jpg` : '',
          subscribers: 'Canal Cristão · YouTube',
        },
        videos: rankChristian(videos, 'all'),
      });
    } catch {
      res.status(500).json({ error: 'Erro no canal', videos: [] });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('/api/*', (_req, res) => {
      res.status(404).json({ error: 'Rota não encontrada' });
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(3000, '0.0.0.0', () => {
    console.log('PalavraPlay server running on http://0.0.0.0:3000');
    setTimeout(() => {
      warmHomeCache().catch(() => {});
    }, 300);
  });
}

startServer();

import { DurationFilter, Track } from '../types/player';

export const DURATION_FILTERS: Array<{ id: DurationFilter; label: string; shortLabel: string; desc: string }> = [
  { id: 'all', label: 'Todos', shortLabel: 'Todos', desc: 'Qualquer duração' },
  { id: 'short', label: 'Curtos (até 5 min)', shortLabel: '≤ 5 min', desc: 'Devocionais e louvores curtos' },
  { id: 'medium', label: 'Médios (5–20 min)', shortLabel: '5–20 min', desc: 'Reflexões e testemunhos' },
  { id: 'long', label: 'Longos (20–60 min)', shortLabel: '20–60 min', desc: 'Pregações e podcasts' },
  { id: 'extended', label: 'Estudos & Vigílias (60+ min)', shortLabel: '60+ min', desc: 'Cursos, cultos e oração' },
];

export type HomeAudience = 'all' | 'mulheres' | 'homens';

export const CHRISTIAN_HOME_SECTIONS: Array<{ key: string; title: string; subtitle: string; query: string }> = [
  { key: 'emAlta', title: 'Em Alta no Mundo Cristão', subtitle: 'Louvores e mensagens em destaque', query: 'louvor gospel pregação evangélica gabriela rocha camila barros em alta brasil' },
  { key: 'louvor', title: 'Louvor & Adoração', subtitle: 'Worship, congregacional e gospel atual', query: 'louvor e adoração ao vivo worship gospel brasil vozes femininas e masculinas' },
  { key: 'hinos', title: 'Hinos Clássicos & Harpa Cristã', subtitle: 'Hinos atemporais da fé cristã', query: 'harpa cristã hinos antigos evangélicos cantados' },
  { key: 'mulheres', title: 'Mulheres Cristãs', subtitle: 'Pregações, devocionais e fé feminina', query: 'mulheres cristãs pregação feminina devocional estudo bíblico brasil' },
  { key: 'homens', title: 'Homens Cristãos', subtitle: 'Caráter, paternidade e liderança bíblica', query: 'homens cristãos liderança bíblica paternidade pregação brasil' },
  { key: 'estudoBiblico', title: 'Estudo Bíblico Profundo', subtitle: 'Exposição versículo a versículo', query: 'estudo bíblico expositivo versículo por versículo pastora pastor completo' },
  { key: 'pregacoes', title: 'Pregações & Sermões', subtitle: 'Mensagens expositivas e conferências', query: 'pregação evangélica expositiva pastora pastor palavra de deus' },
  { key: 'devocionais', title: 'Devocionais Rápidos & Café com Deus', subtitle: 'Palavra objetiva para o dia', query: 'devocional diário curto mensagem bíblica manhã família cristã' },
  { key: 'oracao', title: 'Oração, Intercessão & Vigília', subtitle: 'Salmos orados e momentos de busca', query: 'oração da noite vigília intercessão salmos orados' },
  { key: 'casamento', title: 'Casamento & Vida a Dois', subtitle: 'Aliança, restauração e comunicação', query: 'casamento cristão palestra bíblica cônjuges família' },
  { key: 'filhos', title: 'Filhos & Criação Bíblica', subtitle: 'Educação de filhos e maternidade cristã', query: 'educação de filhos maternidade cristã princípios bíblicos pais' },
  { key: 'juventude', title: 'Juventude & Namoro Cristão', subtitle: 'Propósito, santidade e escolhas', query: 'jovens cristãos namoro cristão propósito santidade' },
  { key: 'financas', title: 'Finanças & Trabalho à Luz da Bíblia', subtitle: 'Mordomia, sabedoria e propósito', query: 'finanças bíblicas prosperidade cristã mordomia' },
  { key: 'teologia', title: 'Teologia, Apologética & História', subtitle: 'Doutrina e história da Igreja', query: 'teologia bíblica apologética cristã história da igreja' },
  { key: 'testemunhos', title: 'Testemunhos de Transformação', subtitle: 'Histórias reais de fé e graça', query: 'testemunho evangélico forte conversão milagre deus' },
  { key: 'podcasts', title: 'Podcasts Cristãos & Cortes', subtitle: 'Entrevistas e conversas edificantes', query: 'podcast cristão evangélico entrevista estudo completo' },
  { key: 'dormirPalavra', title: 'Dormir com a Palavra', subtitle: 'Salmos lidos e instrumental suave', query: 'salmos falados bíblia em áudio para dormir instrumental' },
  { key: 'cursos', title: 'Cursos Bíblicos & Escola Dominical', subtitle: 'Aulas completas e EBD', query: 'curso bíblico completo escola bíblica dominical aula' },
  { key: 'kids', title: 'Kids Cristão & Histórias Bíblicas', subtitle: 'Ensino bíblico para crianças', query: 'histórias bíblicas infantil música gospel crianças' },
];

export const HOME_AUDIENCE_SECTIONS: Record<
  Exclude<HomeAudience, 'all'>,
  Array<{ key: string; title: string; subtitle: string; query: string }>
> = {
  mulheres: [
    { key: 'mulheresDestaque', title: 'Destaques para Mulheres', subtitle: 'Pregações e mensagens edificantes', query: 'pregação feminina evangélica camila barros helena tannure talitha pereira' },
    { key: 'mulheresDevocional', title: 'Devocionais & Oração', subtitle: 'Palavra diária e comunhão', query: 'devocional diário para mulheres cristãs oração da manhã' },
    { key: 'mulheresLouvor', title: 'Louvor & Adoração Feminino', subtitle: 'Vozes de adoração e consagração', query: 'louvor gospel vozes femininas gabriela rocha nivea soares aline barros' },
    { key: 'mulheresEstudo', title: 'Estudo Bíblico Feminino', subtitle: 'Mulheres da Bíblia e sabedoria', query: 'estudo bíblico mulheres da bíblia provérbios 31 devi titus' },
    { key: 'mulheresFamilia', title: 'Lar, Casamento & Maternidade', subtitle: 'Propósito na família e educação', query: 'maternidade cristã esposa sábia família bíblica palestra' },
    { key: 'mulheresPodcast', title: 'Podcasts & Testemunhos', subtitle: 'Conversas reais de fé feminina', query: 'podcast cristão mulheres testemunho conversão fé feminina' },
  ],
  homens: [
    { key: 'homensDestaque', title: 'Destaques para Homens', subtitle: 'Mensagens de caráter e propósito', query: 'pregação evangélica para homens caráter propósito bíblico' },
    { key: 'homensDevocional', title: 'Devocionais & Disciplina', subtitle: 'Fé prática e oração diária', query: 'devocional diário homens cristãos oração batalha espiritual' },
    { key: 'homensPaternidade', title: 'Paternidade & Família', subtitle: 'Liderança servidora no lar', query: 'paternidade bíblica marido cristão pai segundo a bíblia' },
    { key: 'homensLideranca', title: 'Liderança & Hombridade', subtitle: 'Integridade, coragem e serviço', query: 'liderança cristã masculina integridade homens de deus' },
    { key: 'homensFinancas', title: 'Trabalho & Mordomia', subtitle: 'Finanças e vocação bíblica', query: 'finanças bíblicas trabalho propósito homem cristão' },
    { key: 'homensPodcast', title: 'Podcasts & Testemunhos', subtitle: 'Histórias reais de restauração', query: 'podcast cristão masculino testemunho superação fé homem' },
  ],
};

export const CHRISTIAN_SEARCH_CHIPS: string[] = [
  'Estudo Bíblico',
  'Gênesis',
  'Salmos',
  'Romanos',
  'Apocalipse',
  'Casamento Cristão',
  'Filhos e Família',
  'Oração da Noite',
  'Louvor e Adoração',
  'Harpa Cristã',
  'Devocional Diário',
  'Ansiedade e Fé',
  'Finanças Bíblicas',
  'Namoro Cristão',
  'Mulheres Cristãs',
  'Mulheres da Bíblia',
  'Maternidade Cristã',
  'Homens Cristãos',
  'Testemunhos',
  'Teologia',
  'Podcasts Cristãos',
  'Bíblia em Áudio',
];

const CHRISTIAN_KEYWORDS = [
  'bíblia', 'biblia', 'bíblico', 'biblico', 'jesus', 'deus', 'cristo', 'cristão', 'cristao',
  'evangélico', 'evangelico', 'evangelho', 'gospel', 'louvor', 'adoração', 'adoracao',
  'worship', 'harpa', 'hino', 'salmo', 'provérbios', 'proverbios', 'gênesis', 'genesis',
  'romanos', 'apocalipse', 'mateus', 'joão', 'joao', 'paulo', 'pregação', 'pregacao',
  'sermão', 'sermao', 'pastor', 'pastora', 'pr.', 'pra.', 'devocional', 'oração', 'oracao',
  'vigília', 'vigilia', 'igreja', 'culto', 'ministério', 'ministerio', 'teologia', 'apologética',
  'apologetica', 'escola dominical', 'ebd', 'testemunho', 'espírito santo', 'graça',
  'fé', 'fe', 'cruz', 'ressurreição', 'bênção', 'bencao', 'versículo', 'versiculo',
  'família cristã', 'casamento cristão', 'namoro cristão', 'maternidade cristã',
  'mulher cristã', 'mulheres cristãs', 'mulher virtuosa', 'homem cristão', 'homens cristãos',
  'paternidade', 'novo testamento', 'antigo testamento', 'harpa cristã',
  // Vozes e ministérios femininos
  'helena tannure', 'camila barros', 'talitha pereira', 'fabiola melo', 'devi titus',
  'sarah sheeva', 'ezenete rodrigues', 'gabriela rocha', 'aline barros', 'nivea soares',
  'ana paula valadao', 'bruna karla', 'cassiane', 'damares', 'eyshila', 'midian lima',
  'isadora pompeo', 'valesca mayssa', 'maria marcal', 'ludmila ferber', 'diante do trono',
  // Vozes e ministérios masculinos
  'hernandes', 'augustus', 'luciano subirá', 'antonio junior', 'claudio duarte',
  'deive leonardo', 'fernandinho', 'isaias saad', 'morada',
];

const MUSIC_HINT_KEYWORDS = [
  'música', 'musica', 'louvor', 'adoração', 'hino', 'cantar', 'play', 'álbum', 'album',
  'ao vivo', 'acústico', 'acustico', 'instrumental',
];

const BLOCKED_KEYWORDS = [
  'funk proibidão', 'putaria', 'batalha de rima', 'casa de aposta', 'site de aposta',
  'betano', 'bet365', 'cassino', 'tigrinho', 'tarot', 'horóscopo', 'astrologia',
  'simpatia', 'feitiço',
];

function isBlockedText(normalizedHaystack: string): boolean {
  if (/\bbet\b|\bsigno\b|\baposta\b/.test(normalizedHaystack)) return true;
  return BLOCKED_KEYWORDS.some((bad) => normalizedHaystack.includes(normalizeText(bad)));
}

export function normalizeText(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function isAlreadyChristianQuery(query: string): boolean {
  const norm = normalizeText(query);
  return CHRISTIAN_KEYWORDS.some((kw) => norm.includes(normalizeText(kw)));
}

export function enforceChristianQuery(rawQuery: string, durationFilter: DurationFilter = 'all'): string {
  const cleaned = (rawQuery || '').trim();
  if (!cleaned) return 'estudo bíblico louvor evangélico';

  const norm = normalizeText(cleaned);
  let enriched = cleaned;

  if (!isAlreadyChristianQuery(cleaned)) {
    const isMusic = MUSIC_HINT_KEYWORDS.some((kw) => norm.includes(normalizeText(kw)));
    enriched = isMusic
      ? `${cleaned} louvor gospel cristão evangélico`
      : `${cleaned} estudo bíblico cristão evangélico`;
  }

  if (durationFilter === 'short' && !norm.includes('curto') && !norm.includes('devocional')) {
    enriched = `${enriched} curto devocional`;
  } else if (durationFilter === 'extended' && !norm.includes('completo') && !norm.includes('aula')) {
    enriched = `${enriched} completo estudo longo`;
  }

  return enriched;
}

export function scoreChristianRelevance(track: Track): number {
  const haystack = normalizeText(
    `${track.title} ${track.artist} ${track.category} ${(track.tags || []).join(' ')}`
  );
  if (isBlockedText(haystack)) {
    return -100;
  }
  let score = 0;
  for (const kw of CHRISTIAN_KEYWORDS) {
    if (haystack.includes(normalizeText(kw))) {
      score += 2;
    }
  }
  return score;
}

export function matchesDurationFilter(durationSec: number, filter: DurationFilter): boolean {
  if (filter === 'all') return true;
  const d = Number(durationSec) || 0;
  if (filter === 'short') return d > 0 && d <= 5 * 60;
  if (filter === 'medium') return d > 5 * 60 && d <= 20 * 60;
  if (filter === 'long') return d > 20 * 60 && d <= 60 * 60;
  if (filter === 'extended') return d > 60 * 60;
  return true;
}

export function filterAndRankChristianTracks(tracks: Track[], durationFilter: DurationFilter = 'all'): Track[] {
  const byDuration = tracks.filter((t) => matchesDurationFilter(t.duration, durationFilter));
  const scored = byDuration
    .map((track) => ({ track, score: scoreChristianRelevance(track) }))
    .filter((item) => item.score >= 0);

  scored.sort((a, b) => b.score - a.score);
  return scored.map((item) => item.track);
}

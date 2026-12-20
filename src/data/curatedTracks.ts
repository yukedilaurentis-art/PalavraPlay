import { AccentColorOption, Playlist } from '../types/player';

export const APP_ICON_URL = '/icon.png?v=2';
export const HERO_WORSHIP_IMAGE = '/src/assets/images/hero_worship_bg_1797788592962.jpg';
export const HERO_SCRIPTURE_IMAGE = '/src/assets/images/hero_scripture_bg_1797788594173.jpg';

export const ACCENT_COLORS: AccentColorOption[] = [
  {
    id: 'gold',
    name: 'Dourado Esperança',
    hex: '#D4A853',
    rgb: '212, 168, 83',
    bgClass: 'bg-[#D4A853]',
    borderClass: 'border-[#D4A853]',
    textClass: 'text-[#D4A853]',
    ringClass: 'ring-[#D4A853]/40',
  },
  {
    id: 'violet',
    name: 'Violeta',
    hex: '#8B5CF6',
    rgb: '139, 92, 246',
    bgClass: 'bg-violet-500',
    borderClass: 'border-violet-500',
    textClass: 'text-violet-400',
    ringClass: 'ring-violet-500/40',
  },
  {
    id: 'cyan',
    name: 'Ciano',
    hex: '#06B6D4',
    rgb: '6, 182, 212',
    bgClass: 'bg-cyan-500',
    borderClass: 'border-cyan-500',
    textClass: 'text-cyan-400',
    ringClass: 'ring-cyan-500/40',
  },
  {
    id: 'emerald',
    name: 'Esmeralda',
    hex: '#10B981',
    rgb: '16, 185, 129',
    bgClass: 'bg-emerald-500',
    borderClass: 'border-emerald-500',
    textClass: 'text-emerald-400',
    ringClass: 'ring-emerald-500/40',
  },
  {
    id: 'rose',
    name: 'Rosa',
    hex: '#F43F5E',
    rgb: '244, 63, 94',
    bgClass: 'bg-rose-500',
    borderClass: 'border-rose-500',
    textClass: 'text-rose-400',
    ringClass: 'ring-rose-500/40',
  },
];

export const PLAYLIST_GRADIENTS = [
  'from-amber-700/80 via-stone-900 to-black',
  'from-emerald-800/80 via-zinc-900 to-black',
  'from-sky-800/80 via-zinc-900 to-black',
  'from-violet-800/80 via-zinc-900 to-black',
  'from-rose-800/80 via-zinc-900 to-black',
  'from-zinc-700/80 via-neutral-900 to-black',
];

export const DEFAULT_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-devocional',
    title: 'Devocionais da Manhã',
    description: 'Salve mensagens curtas e orações para começar o dia com a Palavra.',
    coverGradient: PLAYLIST_GRADIENTS[0],
    tracks: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'pl-louvor',
    title: 'Louvor & Adoração',
    description: 'Suas músicas de adoração e hinos favoritos reunidos em um só lugar.',
    coverGradient: PLAYLIST_GRADIENTS[1],
    tracks: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

export const QUICK_VERSE_LIST = [
  { text: 'O Senhor é o meu pastor; nada me faltará.', ref: 'Salmos 23:1' },
  { text: 'Lâmpada para os meus pés é tua palavra e luz, para o meu caminho.', ref: 'Salmos 119:105' },
  { text: 'O Senhor é a minha luz e a minha salvação; a quem temerei?', ref: 'Salmos 27:1' },
  { text: 'Aquietai-vos e sabei que eu sou Deus; serei exaltado entre as nações.', ref: 'Salmos 46:10' },
  { text: 'Aquele que habita no esconderijo do Altíssimo, à sombra do Onipotente descansará.', ref: 'Salmos 91:1' },
  { text: 'Elevo os meus olhos para os montes: de onde me virá o socorro? O meu socorro vem do Senhor.', ref: 'Salmos 121:1-2' },
  { text: 'Cria em mim, ó Deus, um coração puro e renova em mim um espírito reto.', ref: 'Salmos 51:10' },
  { text: 'Este é o dia que fez o Senhor; regozijemo-nos e alegremo-nos nele.', ref: 'Salmos 118:24' },
  { text: 'Deleita-te também no Senhor, e ele te concederá o que deseja o teu coração.', ref: 'Salmos 37:4' },
  { text: 'Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará.', ref: 'Salmos 37:5' },
  { text: 'Bem-aventurado o homem que não anda segundo o conselho dos ímpios, mas tem o seu prazer na lei do Senhor.', ref: 'Salmos 1:1-2' },
  { text: 'Os céus declaram a glória de Deus e o firmamento anuncia a obra das suas mãos.', ref: 'Salmos 19:1' },
  { text: 'Perto está o Senhor dos que têm o coração quebrantado e salva os contritos de espírito.', ref: 'Salmos 34:18' },
  { text: 'Provai e vede que o Senhor é bom; bem-aventurado o homem que nele confia.', ref: 'Salmos 34:8' },
  { text: 'Espera no Senhor, anima-te, e ele fortalecerá o teu coração.', ref: 'Salmos 27:14' },
  { text: 'Deus é o nosso refúgio e fortaleza, socorro bem presente na angústia.', ref: 'Salmos 46:1' },
  { text: 'Em paz me deito e logo adormeço, porque só tu, Senhor, me fazes viver em segurança.', ref: 'Salmos 4:8' },
  { text: 'O Senhor é bom, uma fortaleza no dia da angústia; conhece os que confiam nele.', ref: 'Salmos 100:5' },
  { text: 'Bendize, ó minha alma, ao Senhor, e não te esqueças de nenhum de seus benefícios.', ref: 'Salmos 103:2' },
  { text: 'Pois a tua benignidade é melhor do que a vida; os meus lábios te louvarão.', ref: 'Salmos 63:3' },
  { text: 'Sonda-me, ó Deus, e conhece o meu coração; prova-me e conhece os meus pensamentos.', ref: 'Salmos 139:23' },
  { text: 'Eu te louvarei, Senhor, de todo o meu coração; contarei todas as tuas maravilhas.', ref: 'Salmos 9:1' },
  { text: 'Por que estás abatida, ó minha alma? Espera em Deus, pois ainda o louvarei.', ref: 'Salmos 42:11' },
  { text: 'Tudo quanto tem fôlego louve ao Senhor. Louvai ao Senhor.', ref: 'Salmos 150:6' },
];

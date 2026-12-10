import type { Sheet } from './sheet'
import type { PlaceInfo } from './place'
import type { DeityInfo } from './deity'
import type { ClassInfo, FeatInfo, Grant, SpellInfo } from './rules'
import type { PageIconChoice } from './pageIcons'

// Campanhas: os tipos de página da Wiki de Campanha e a hierarquia dos lugares.
// Duas relações entre páginas:
//  - pai: onde a página fica na árvore. Só os lugares têm pai, e ele precisa ser de um tipo permitido
//    (o pai direto da tabela ou qualquer ancestral dele, para poder pular níveis vazios);
//  - vínculo: ligação livre com rótulo ("aparece em", "membro de"…). Os vínculos de chegada
//    (backlinks) são calculados, não guardados.

export type Category = 'historia' | 'personagem' | 'item' | 'organizacao' | 'religiao' | 'raca' | 'classe' | 'antecedente' | 'talento' | 'magia' | 'localizacao'

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'historia', label: 'História' },
  { id: 'personagem', label: 'Personagens' },
  { id: 'item', label: 'Itens' },
  { id: 'organizacao', label: 'Organizações' },
  { id: 'religiao', label: 'Religiões' },
  { id: 'raca', label: 'Raças' },
  { id: 'classe', label: 'Classes' },
  { id: 'antecedente', label: 'Antecedentes' },
  { id: 'talento', label: 'Talentos' },
  { id: 'magia', label: 'Magias' },
  { id: 'localizacao', label: 'Localização' },
]

export interface PageTypeDef {
  id: string
  label: string
  category: Category
  /** Agrupa tipos irmãos na interface (os 8 planos, as 4 masmorras, os 3 estabelecimentos). */
  group?: string
  /** Pais diretos permitidos (por id de tipo). Vazio: a página não fica dentro de outra. */
  parents: string[]
}

const PLANES = ['material', 'astral', 'superior', 'inferior', 'elemental', 'etereo', 'sombrio', 'fantastico'] as const
const PLANE_LABELS: Record<(typeof PLANES)[number], string> = {
  material: 'Plano Material', astral: 'Plano Astral', superior: 'Plano Superior', inferior: 'Plano Inferior',
  elemental: 'Plano Elemental', etereo: 'Plano Etéreo', sombrio: 'Plano Sombrio', fantastico: 'Plano Fantástico',
}
const PLANE_IDS = PLANES.map(p => `plano_${p}`)
const DUNGEONS = { caverna: 'Caverna', mina: 'Mina', ruina: 'Ruína', esgoto: 'Esgoto' }
const DUNGEON_IDS = Object.keys(DUNGEONS)
const VENUES = { taverna: 'Taverna', templo: 'Templo', loja: 'Loja' }

export const PAGE_TYPES: PageTypeDef[] = [
  // História
  { id: 'historico', label: 'Histórico', category: 'historia', parents: [] },
  { id: 'evento', label: 'Evento', category: 'historia', parents: [] },
  { id: 'mito', label: 'Mito', category: 'historia', parents: [] },
  // Personagens (o papel — Protagonista, NPC, Antagonista — é um campo, porque muda na campanha)
  { id: 'personagem', label: 'Personagem', category: 'personagem', parents: [] },
  { id: 'inimigo', label: 'Inimigo', category: 'personagem', parents: [] },
  // Itens
  { id: 'item', label: 'Item', category: 'item', parents: [] },
  { id: 'artefato', label: 'Artefato', category: 'item', parents: [] },
  // Organizações (não são lugares: ligam-se a eles por vínculo, "sede em", "domina"). Entre si formam
  // uma hierarquia: Nação > Facção > Grupo; a filha sem ícone próprio herda o da organização pai.
  { id: 'nacao', label: 'Nação', category: 'organizacao', parents: [] },
  { id: 'faccao', label: 'Facção', category: 'organizacao', parents: ['nacao'] },
  { id: 'grupo', label: 'Grupo', category: 'organizacao', parents: ['faccao', 'nacao'] },
  // Religiões: Panteão › Religião › Divindade (a Divindade pode ficar direto no Panteão)
  { id: 'panteao', label: 'Panteão', category: 'religiao', parents: [] },
  { id: 'religiao', label: 'Religião', category: 'religiao', parents: ['panteao'] },
  { id: 'divindade', label: 'Divindade', category: 'religiao', parents: ['religiao', 'panteao'] },
  // Raças: Raça › Sub-raça (o ícone vem de dnd/races)
  { id: 'raca', label: 'Raça', category: 'raca', parents: [] },
  { id: 'subraca', label: 'Sub-raça', category: 'raca', parents: ['raca'] },
  // Regras do sistema: Classe › Subclasse, Antecedente, Talento, Magia (rules.ts)
  { id: 'classe', label: 'Classe', category: 'classe', parents: [] },
  { id: 'subclasse', label: 'Subclasse', category: 'classe', parents: ['classe'] },
  { id: 'antecedente', label: 'Antecedente', category: 'antecedente', parents: [] },
  { id: 'talento', label: 'Talento', category: 'talento', parents: [] },
  { id: 'magia', label: 'Magia', category: 'magia', parents: [] },
  // Localização
  ...PLANES.map((p): PageTypeDef => ({ id: `plano_${p}`, label: PLANE_LABELS[p], category: 'localizacao', group: 'Plano', parents: [] })),
  { id: 'mundo', label: 'Mundo', category: 'localizacao', parents: PLANE_IDS },
  { id: 'continente', label: 'Continente', category: 'localizacao', parents: ['mundo'] },
  { id: 'oceano', label: 'Oceano', category: 'localizacao', parents: ['mundo'] },
  { id: 'territorio', label: 'Território', category: 'localizacao', parents: ['continente', 'oceano'] },
  { id: 'rota', label: 'Rota', category: 'localizacao', parents: ['territorio'] },
  { id: 'regiao', label: 'Região', category: 'localizacao', parents: ['territorio'] },
  // Nação como lugar (o território de um reino), ligada à organização Nação de quem herda o ícone
  { id: 'pais', label: 'Nação', category: 'localizacao', parents: ['regiao'] },
  { id: 'cidade', label: 'Cidade', category: 'localizacao', parents: ['pais'] },
  { id: 'distrito', label: 'Distrito', category: 'localizacao', parents: ['cidade'] },
  ...Object.entries(DUNGEONS).map(([id, label]): PageTypeDef => ({ id, label, category: 'localizacao', group: 'Masmorra', parents: ['regiao', 'cidade', 'distrito'] })),
  { id: 'ponto_interesse', label: 'Ponto de Interesse', category: 'localizacao', parents: ['cidade', 'distrito'] },
  ...Object.entries(VENUES).map(([id, label]): PageTypeDef => ({ id, label, category: 'localizacao', group: 'Estabelecimento', parents: ['cidade', 'distrito'] })),
]

export const PAGE_TYPE: Record<string, PageTypeDef> = Object.fromEntries(PAGE_TYPES.map(t => [t.id, t]))
export const isPageType = (id: unknown): id is string => typeof id === 'string' && id in PAGE_TYPE
export const categoryOf = (type: string): Category | null => PAGE_TYPE[type]?.category ?? null
export const isDungeon = (type: string) => DUNGEON_IDS.includes(type)

/** Tipos que podem ser pai de `type`: os diretos e, recursivamente, os ancestrais deles (pular níveis). */
export const ALLOWED_PARENTS: Record<string, ReadonlySet<string>> = (() => {
  const memo: Record<string, Set<string>> = {}
  const walk = (type: string): Set<string> => {
    if (memo[type]) return memo[type]
    const out = new Set<string>()
    memo[type] = out
    for (const p of PAGE_TYPE[type].parents) { out.add(p); for (const a of walk(p)) out.add(a) }
    return out
  }
  return Object.fromEntries(PAGE_TYPES.map(t => [t.id, walk(t.id)]))
})()

export const canBeChildOf = (child: string, parent: string): boolean => !!ALLOWED_PARENTS[child]?.has(parent)
/** Tipos com campo de pai: lugares (árvore da Localização) e organizações que podem pertencer a outra. */
export const hasParentField = (type: string): boolean => categoryOf(type) === 'localizacao' || (PAGE_TYPE[type]?.parents.length ?? 0) > 0
/** Categorias mostradas em árvore (a raiz é quem não tem pai). */
export const TREE_CATEGORIES: Category[] = ['organizacao', 'religiao', 'raca', 'classe', 'localizacao']

/**
 * Quem pode se vincular a quem. História, Personagens e Itens: a qualquer página.
 * Organizações: a lugares, personagens e outras organizações. Lugar com lugar só pela árvore
 * (pai) e pela origem/destino da Rota.
 */
export function canLink(a: string, b: string): boolean {
  const ca = categoryOf(a), cb = categoryOf(b)
  if (!ca || !cb) return false
  const free: Category[] = ['historia', 'personagem', 'item', 'religiao', 'raca', 'classe', 'antecedente', 'talento', 'magia']
  if (free.includes(ca) || free.includes(cb)) return true
  return ca === 'organizacao' || cb === 'organizacao'
}

/** Rótulos sugeridos para vínculos (o campo aceita qualquer texto). */
export const LINK_LABELS = [
  'aparece em', 'acontece em', 'envolve', 'membro de', 'líder de', 'aliado de', 'inimigo de', 'parente de',
  'possui', 'guardado em', 'criado por', 'sede em', 'domina', 'nasceu em', 'vive em', 'relacionado a',
]

export const ROLES = [
  { id: 'protagonista', label: 'Protagonista' },
  { id: 'npc', label: 'NPC' },
  { id: 'antagonista', label: 'Antagonista' },
] as const
export type Role = (typeof ROLES)[number]['id']

export interface Link {
  /** Id da página de destino. */
  to: string
  label: string
}

export interface Page {
  id: string
  type: string
  title: string
  /** Só para lugares; null = na raiz da Localização. */
  parent: string | null
  /** Resumo de uma linha (listas, dicas). */
  summary: string
  /** Texto em markdown. */
  body: string
  links: Link[]
  tags: string[]
  /** Caminho ou URL de imagem (opcional). Nas organizações, o brasão (img/factions, img/nations). */
  image: string
  /** Ícone do Material Design escolhido; ausente = o padrão do tipo (pageIcons.ts). */
  icon?: PageIconChoice | null
  /** Personagem: papel na campanha. */
  role?: Role
  /** Evento: quando aconteceu. `label` é o texto livre ("Ano 302, inverno"); `sort` ordena a linha do tempo. */
  when?: { label: string; sort: number }
  /** Cidade: é capital. */
  capital?: boolean
  /** Nação (lugar): a organização do tipo Nação a que corresponde (dá o ícone). */
  nation?: string | null
  /** Rota: os lugares que ela liga. */
  from?: string | null
  to?: string | null
  /** Personagem e Inimigo: a ficha (bloco de estatísticas do 5E). */
  sheet?: Sheet
  /** Outras fichas do mesmo personagem, cada uma com o seu título (Sheet.label); a reputação fica na primeira. */
  sheets?: Sheet[]
  /** Livro de origem ("SRD 5.1", "Xanathar's Guide to Everything"…); vazio = não informado. */
  source?: string
  /** Classe e Subclasse: Dado de Vida, atributo principal, salvaguardas (rules.ts). */
  cls?: ClassInfo
  /** Talento: pré-requisito e se é racial. */
  feat?: FeatInfo
  /** Raça, Sub-raça, Classe, Subclasse, Antecedente e Talento: os traços que a ficha herda (rules.ts). */
  grants?: Grant[]
  /** Magia: nível, escola, tempo, alcance, componentes, duração, classes. */
  spell?: SpellInfo
  /** Divindade: domínios, alinhamento e adoradores (deity.ts). */
  deity?: DeityInfo
  /** Região e Cidade: Geografia, Sociedade, Economia e Política (place.ts). */
  place?: PlaceInfo
  created: number
  updated: number
}

/** Como a ficha aparece: igual ao D&D (sem ícones) ou no visual do Hub (com ícones). */
export type SheetStyle = 'classico' | 'hub'
export const SHEET_STYLES: { id: SheetStyle; label: string; hint: string }[] = [
  { id: 'classico', label: 'Clássico', hint: 'Igual ao bloco de monstro do D&D, sem ícones.' },
  { id: 'hub', label: 'Hub', hint: 'No visual do Hub, com os ícones de atributos, perícias e danos.' },
]

export interface Campaign {
  /** Mesmo id da Campanha no Hub (src/hub/campanhas.js), quando houver. */
  id: string
  name: string
  summary: string
  /** Estilo das fichas de Personagem e Inimigo, para a campanha inteira. */
  sheetStyle: SheetStyle
  /** Sistema que serve de modelo (systems.ts), ou ''. As páginas dele aparecem na campanha. */
  system: string
  /** Páginas do sistema ocultas nesta campanha (ids). */
  hidden: string[]
  pages: Record<string, Page>
  created: number
  updated: number
}

/** O arquivo exportado (backup do Mestre e o publicado em dragons_breath_lore/campaigns/<id>.json). */
export interface CampaignFile {
  format: 'campanhas'
  version: 1
  campaign: Campaign
}
export const FILE_FORMAT = 'campanhas'
/** Formato antigo (antes de Histórias virar Campanhas): ainda aceito ao importar e carregar. */
export const LEGACY_FORMATS = ['historias']
export const FILE_VERSION = 1

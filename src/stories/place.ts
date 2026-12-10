// Campanhas: as seções dos lugares (Território, Região, Nação, Cidade e Distrito): Geografia, Sociedade,
// Economia e Política. A Localização não é guardada: vem da árvore (os ancestrais da página, nos tipos
// pedidos). Raças e Religiões guardam chaves de imagem (dnd/races, dnd/deities); os campos de Política
// (Liderança, Conselho, Segurança, Alianças, Guerras), ids de páginas.
// Campo vazio herda do ancestral mais próximo que o tenha (INHERIT): Região › Nação › Cidade › Distrito.
import type { Campaign, Page } from './types'

export interface PlaceInfo {
  /** Outros nomes (texto livre). */
  aliases: string
  /** Cidade: um id de CITY_SIZES. */
  size: string
  population: string
  /** Gentílico (quem nasce lá). */
  demonym: string
  races: string[]
  religions: string[]
  imports: string
  exports: string
  government: string
  /** Liderança: no máximo um (Personagem, Inimigo, Nação, Facção ou Grupo). */
  leaders: string[]
  /** Conselho: como a Liderança, vários. */
  council: string[]
  /** Segurança: Personagens, Inimigos, Facções e Grupos. */
  security: string[]
  /** Ids de Nação, Cidade, Facção ou Grupo. */
  allies: string[]
  /** Guerras: como as Alianças. */
  wars: string[]
}

export type PlaceField = keyof PlaceInfo

export const CITY_SIZES = [
  { id: 'lugarejo', label: 'Lugarejo' },
  { id: 'vilarejo', label: 'Vilarejo' },
  { id: 'vila', label: 'Vila' },
  { id: 'cidade_pequena', label: 'Cidade Pequena' },
  { id: 'cidade_grande', label: 'Cidade Grande' },
  { id: 'metropole', label: 'Metrópole' },
] as const
export const sizeLabel = (id: string) => CITY_SIZES.find(s => s.id === id)?.label ?? ''

/** Os campos de Política que apontam para páginas, na ordem da tela. */
export const REL_FIELDS = ['leaders', 'council', 'security', 'allies', 'wars'] as const
export type RelField = (typeof REL_FIELDS)[number]
/** Tipos de página aceitos em cada campo de Política. */
export const REL_TYPES: Record<RelField, string[]> = {
  leaders: ['personagem', 'inimigo', 'nacao', 'faccao', 'grupo'],
  council: ['personagem', 'inimigo', 'nacao', 'faccao', 'grupo'],
  security: ['personagem', 'inimigo', 'faccao', 'grupo'],
  allies: ['nacao', 'cidade', 'faccao', 'grupo'],
  wars: ['nacao', 'cidade', 'faccao', 'grupo'],
}
/** Quantos cabem no campo (Liderança é um só). */
export const REL_MAX: Partial<Record<RelField, number>> = { leaders: 1 }
/** Como o lugar aparece em "Mencionado em" na página apontada. */
export const REL_BACKLINK: Record<RelField, string> = {
  leaders: 'liderada por', council: 'aconselhada por', security: 'protegida por', allies: 'aliada de', wars: 'em guerra com',
}
export const isRelField = (f: string): f is RelField => (REL_FIELDS as readonly string[]).includes(f)

export interface PlaceSection {
  id: 'geografia' | 'sociedade' | 'economia' | 'politica'
  label: string
  /** 'location' é a Localização calculada pela árvore. */
  fields: (PlaceField | 'location')[]
}

const SOCIEDADE: PlaceSection = { id: 'sociedade', label: 'Sociedade', fields: ['demonym', 'races', 'religions'] }
const POLITICA: PlaceSection = { id: 'politica', label: 'Política', fields: ['government', ...REL_FIELDS] }

/** As seções de cada tipo de lugar, na ordem da tela. */
export const PLACE_SECTIONS: Record<string, PlaceSection[]> = {
  territorio: [{ id: 'geografia', label: 'Geografia', fields: ['location'] }],
  regiao: [
    { id: 'geografia', label: 'Geografia', fields: ['aliases', 'location'] },
    { id: 'sociedade', label: 'Sociedade', fields: ['races', 'religions'] },
  ],
  pais: [{ id: 'geografia', label: 'Geografia', fields: ['aliases', 'location', 'population'] }, SOCIEDADE, POLITICA],
  cidade: [
    { id: 'geografia', label: 'Geografia', fields: ['aliases', 'location', 'size', 'population'] },
    SOCIEDADE,
    { id: 'economia', label: 'Economia', fields: ['imports', 'exports'] },
    POLITICA,
  ],
  distrito: [{ id: 'geografia', label: 'Geografia', fields: ['aliases', 'location', 'population'] }, SOCIEDADE, POLITICA],
}

export const FIELD_LABELS: Record<PlaceField | 'location', string> = {
  aliases: 'Outros nomes', location: 'Localização', size: 'Tamanho', population: 'População', demonym: 'Gentílico',
  races: 'Raças', religions: 'Religiões', imports: 'Importação', exports: 'Exportação', government: 'Tipo de Governo',
  leaders: 'Liderança', council: 'Conselho', security: 'Segurança', allies: 'Alianças', wars: 'Guerras',
}

/** Os níveis da Localização, do mais próximo ao mais distante (Oceano conta como Continente). */
const LOCATION_LEVELS: Record<string, string[][]> = {
  territorio: [['continente', 'oceano']],
  regiao: [['territorio'], ['continente', 'oceano']],
  pais: [['regiao'], ['territorio'], ['continente', 'oceano']],
  cidade: [['pais'], ['regiao'], ['territorio'], ['continente', 'oceano']],
  distrito: [['cidade'], ['pais'], ['regiao'], ['territorio'], ['continente', 'oceano']],
}

export const hasPlaceSections = (type: string) => type in PLACE_SECTIONS
/** Tipos que guardam PlaceInfo (o Território só mostra a Localização). */
export const hasPlaceInfo = (type: string) => ['regiao', 'pais', 'cidade', 'distrito'].includes(type)

export const blankPlace = (): PlaceInfo => ({
  aliases: '', size: '', population: '', demonym: '', races: [], religions: [], imports: '', exports: '', government: '',
  leaders: [], council: [], security: [], allies: [], wars: [],
})

function ancestors(c: Campaign, page: Page): Page[] {
  const out: Page[] = []
  const seen = new Set([page.id])
  let cur = page.parent
  while (cur && c.pages[cur] && !seen.has(cur)) { seen.add(cur); out.push(c.pages[cur]); cur = c.pages[cur].parent }
  return out
}

/** A Localização da página: o ancestral mais próximo de cada nível pedido (nível sem página é pulado). */
export function locationOf(c: Campaign, page: Page): Page[] {
  const up = ancestors(c, page)
  return (LOCATION_LEVELS[page.type] ?? []).map(types => up.find(a => types.includes(a.type))).filter((p): p is Page => !!p)
}

// ---------- herança ----------

export type InheritText = 'demonym' | 'government'
export type InheritList = 'races' | 'religions' | RelField
export type InheritField = InheritText | InheritList
const SOC: InheritField[] = ['demonym', 'races', 'religions']
const POL: InheritField[] = ['government', ...REL_FIELDS]
const from = (fields: InheritField[], types: string[]) => Object.fromEntries(fields.map(f => [f, types])) as Partial<Record<InheritField, string[]>>
/** De quais tipos de ancestral cada lugar herda cada campo, do mais próximo ao mais distante. */
const INHERIT: Record<string, Partial<Record<InheritField, string[]>>> = {
  pais: from(SOC, ['regiao']),
  cidade: { ...from(SOC, ['pais', 'regiao']), ...from(POL, ['pais']) },
  distrito: from([...SOC, ...POL], ['cidade']),
}
export const inherits = (type: string, field: InheritField) => !!INHERIT[type]?.[field]
/** Tipo do ancestral de quem o lugar herda o ícone (a Nação usa o da organização Nação: pageIcons.ts). */
export const ICON_FROM: Record<string, string> = { cidade: 'pais', distrito: 'cidade' }

const isEmpty = (v: string | string[]) => (Array.isArray(v) ? !v.length : !v.trim())

/** O valor que vale num campo herdável: o próprio ou, vazio, o do ancestral mais próximo que tenha algo. */
function effective<T extends string | string[]>(c: Campaign, page: Page, field: InheritField, own: T): { value: T; from: Page | null } {
  const types = INHERIT[page.type]?.[field]
  if (!isEmpty(own) || !types) return { value: own, from: null }
  for (const a of ancestors(c, page)) {
    if (!types.includes(a.type) || !a.place) continue
    const got = effective(c, a, field, a.place[field] as T)
    if (!isEmpty(got.value)) return { value: got.value, from: got.from ?? a }
  }
  return { value: own, from: null }
}

/** Lista que vale para a página (Raças, Religiões ou Política): as próprias ou as herdadas (`from` diz de quem). */
export function effectiveList(c: Campaign, page: Page, field: InheritList, own = page.place?.[field] ?? []): { keys: string[]; from: Page | null } {
  const r = effective(c, page, field, own)
  return { keys: r.value, from: r.from }
}
/** Texto que vale para a página (Gentílico, Tipo de Governo): o próprio ou o herdado. */
export function effectiveText(c: Campaign, page: Page, field: InheritText, own = page.place?.[field] ?? ''): { text: string; from: Page | null } {
  const r = effective(c, page, field, own)
  return { text: r.value, from: r.from }
}

/** Páginas que podem entrar num campo de Política. */
export const canRelate = (field: RelField, type: string) => REL_TYPES[field].includes(type)

const str = (v: unknown) => (typeof v === 'string' ? v : '')
const strs = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && !!x.trim()))] : [])

export function sanitizePlace(raw: any): PlaceInfo {
  const r = raw && typeof raw === 'object' ? raw : {}
  const leaders = strs(r.leaders)
  // antes a Liderança aceitava vários: o primeiro fica, os outros vão para o Conselho
  const council = Array.isArray(r.council) ? strs(r.council) : leaders.slice(1)
  return {
    aliases: str(r.aliases), size: CITY_SIZES.some(s => s.id === r.size) ? r.size : '', population: str(r.population), demonym: str(r.demonym),
    races: strs(r.races), religions: strs(r.religions), imports: str(r.imports), exports: str(r.exports), government: str(r.government),
    leaders: leaders.slice(0, 1), council, security: strs(r.security), allies: strs(r.allies), wars: strs(r.wars),
  }
}

/** Política que aponta para página inexistente, de tipo errado ou para si mesma sai. */
export function pruneRelations(c: Campaign, page: Page): number {
  const pl = page.place
  if (!pl) return 0
  let dropped = 0
  for (const f of REL_FIELDS) {
    const kept = pl[f].filter(id => id !== page.id && c.pages[id] && canRelate(f, c.pages[id].type)).slice(0, REL_MAX[f] ?? Infinity)
    dropped += pl[f].length - kept.length
    pl[f] = kept
  }
  return dropped
}

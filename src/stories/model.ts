// Campanhas: operações puras sobre uma Campanha (criar, mover, vincular, excluir, validar, importar).
// Nada aqui toca o localStorage nem o Vue; o store.ts cuida disso. As funções que mudam a campanha
// alteram o objeto recebido e devolvem a lista de problemas (vazia = deu certo).
import {
  FILE_FORMAT, FILE_VERSION, LEGACY_FORMATS, PAGE_TYPE, ROLES, canBeChildOf, canLink, categoryOf, isPageType,
  type Campaign, type CampaignFile, type Link, type Page, type Role, type Category } from './types'
import { REPUTATION_TYPES, blankSheet, hasSheet, sanitizeSheet, sanitizeSheets, type Sheet } from './sheet'
import { sanitizeIcon, type PageIconChoice } from './pageIcons'
import { blankDeity, sanitizeDeity, type DeityInfo } from './deity'
import { linkTypedRefs, replaceTypedRef } from './refs'
import { GRANT_TYPES, blankClass, blankFeat, blankSpellInfo, sanitizeClass, sanitizeFeat, sanitizeGrants, sanitizeSpellInfo, type ClassInfo, type FeatInfo, type Grant, type SpellInfo } from './rules'
import { FIELD_LABELS, REL_BACKLINK, REL_FIELDS, REL_MAX, blankPlace, canRelate, hasPlaceInfo, pruneRelations, sanitizePlace, type PlaceInfo } from './place'

export type Clock = () => number
let clock: Clock = () => Date.now()
/** Só para testes: fixa o relógio. */
export const setClock = (c: Clock | null) => { clock = c ?? (() => Date.now()) }

export function slugify(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'pagina'
}
/** Um id livre a partir do título: `taverna-do-javali`, `taverna-do-javali-2`… */
export function freeId(title: string, taken: (id: string) => boolean): string {
  const base = slugify(title)
  if (!taken(base)) return base
  for (let i = 2; ; i++) if (!taken(`${base}-${i}`)) return `${base}-${i}`
}

export function newCampaign(name: string, id?: string): Campaign {
  const t = clock()
  return { id: id ? slugify(id) : slugify(name), name: name.trim() || 'Campanha', summary: '', sheetStyle: 'classico', system: '', hidden: [], pages: {}, created: t, updated: t }
}

const touch = (c: Campaign, p?: Page) => { const t = clock(); c.updated = t; if (p) p.updated = t }

// ---------- leitura ----------

export const pagesOf = (c: Campaign): Page[] => Object.values(c.pages)
/** Filhas de uma página; na raiz (id null), as páginas sem pai da categoria (padrão: Localização). */
export const childrenOf = (c: Campaign, id: string | null, rootCategory: Category = 'localizacao'): Page[] =>
  pagesOf(c).filter(p => p.parent === id && (id !== null || categoryOf(p.type) === rootCategory))
    .sort((a, b) => a.title.localeCompare(b.title))

/** Do pai até a raiz. Para em ciclo (dado corrompido), sem travar. */
export function ancestorsOf(c: Campaign, id: string): Page[] {
  const out: Page[] = []
  const seen = new Set([id])
  let cur = c.pages[id]?.parent ?? null
  while (cur && c.pages[cur] && !seen.has(cur)) { seen.add(cur); out.push(c.pages[cur]); cur = c.pages[cur].parent }
  return out
}
export function descendantsOf(c: Campaign, id: string): Page[] {
  const out: Page[] = []
  const seen = new Set([id])
  const stack = [id]
  while (stack.length) {
    const cur = stack.pop()!
    for (const p of pagesOf(c)) if (p.parent === cur && !seen.has(p.id)) { seen.add(p.id); out.push(p); stack.push(p.id) }
  }
  return out
}

/** Vínculos que chegam na página (backlinks), incluindo a origem/destino de Rotas. */
export function backlinksOf(c: Campaign, id: string): { page: Page; label: string }[] {
  const out: { page: Page; label: string }[] = []
  for (const p of pagesOf(c)) {
    if (p.id === id) continue
    for (const l of p.links) if (l.to === id) out.push({ page: p, label: l.label })
    if (p.from === id) out.push({ page: p, label: 'rota de' })
    if (p.to === id) out.push({ page: p, label: 'rota para' })
    for (const f of REL_FIELDS) if (p.place?.[f].includes(id)) out.push({ page: p, label: REL_BACKLINK[f] })
  }
  return out
}

/** Pais possíveis para uma página (ou para um tipo, ao criar): tipo permitido e sem formar ciclo. */
export function parentOptions(c: Campaign, type: string, pageId?: string): Page[] {
  const blocked = new Set(pageId ? [pageId, ...descendantsOf(c, pageId).map(p => p.id)] : [])
  return pagesOf(c).filter(p => !blocked.has(p.id) && canBeChildOf(type, p.type)).sort((a, b) => a.title.localeCompare(b.title))
}

/** Eventos com data, em ordem (linha do tempo). */
export const timeline = (c: Campaign): Page[] =>
  pagesOf(c).filter(p => p.type === 'evento' && p.when).sort((a, b) => a.when!.sort - b.when!.sort || a.title.localeCompare(b.title))

// ---------- escrita ----------

export interface NewPage {
  type: string
  title: string
  parent?: string | null
  id?: string
}

const TYPE_FIELDS = ['role', 'when', 'capital', 'from', 'to', 'nation', 'sheet', 'sheets', 'place', 'deity', 'cls', 'feat', 'spell', 'grants'] as const

export function blankPage(type: string, title: string, id: string): Page {
  const t = clock()
  const p: Page = { id, type, title: title.trim() || PAGE_TYPE[type]?.label || 'Página', parent: null, summary: '', body: '', links: [], tags: [], image: '', created: t, updated: t }
  if (type === 'personagem') p.role = 'npc'
  if (type === 'evento') p.when = { label: '', sort: 0 }
  if (type === 'pais') p.nation = null
  if (type === 'divindade') p.deity = blankDeity()
  if (type === 'classe') p.cls = blankClass()
  if (type === 'talento') p.feat = blankFeat()
  if (type === 'magia') p.spell = blankSpellInfo()
  if (GRANT_TYPES.includes(type)) p.grants = []
  if (type === 'cidade') p.capital = false
  if (type === 'rota') { p.from = null; p.to = null }
  if (hasSheet(type)) p.sheet = blankSheet()
  if (hasPlaceInfo(type)) p.place = blankPlace()
  return p
}

export function createPage(c: Campaign, input: NewPage): { page: Page | null; issues: string[] } {
  if (!isPageType(input.type)) return { page: null, issues: [`Tipo desconhecido: ${input.type}`] }
  const id = input.id && !c.pages[input.id] ? input.id : freeId(input.id || input.title || input.type, x => x in c.pages)
  const page = blankPage(input.type, input.title, id)
  if (input.parent) {
    const issue = parentIssue(c, page, input.parent)
    if (issue) return { page: null, issues: [issue] }
    page.parent = input.parent
  }
  c.pages[id] = page
  touch(c)
  return { page, issues: [] }
}

function parentIssue(c: Campaign, page: Page, parent: string | null): string | null {
  if (parent === null) return null
  const p = c.pages[parent]
  if (!p) return `Pai inexistente: ${parent}`
  if (parent === page.id || descendantsOf(c, page.id).some(d => d.id === parent)) return `${p.title} está dentro de ${page.title}`
  if (!canBeChildOf(page.type, p.type)) return `${PAGE_TYPE[page.type].label} não pode ficar dentro de ${PAGE_TYPE[p.type].label}`
  return null
}

export function setParent(c: Campaign, id: string, parent: string | null): string[] {
  const page = c.pages[id]
  if (!page) return [`Página inexistente: ${id}`]
  const issue = parentIssue(c, page, parent)
  if (issue) return [issue]
  page.parent = parent
  touch(c, page)
  return []
}

/** Troca o tipo. Recusa se o pai atual ou alguma filha deixar de ser permitido. */
export function setType(c: Campaign, id: string, type: string): string[] {
  const page = c.pages[id]
  if (!page) return [`Página inexistente: ${id}`]
  if (!isPageType(type)) return [`Tipo desconhecido: ${type}`]
  const issues: string[] = []
  const parent = page.parent ? c.pages[page.parent] : null
  if (parent && !canBeChildOf(type, parent.type)) issues.push(`${PAGE_TYPE[type].label} não pode ficar dentro de ${PAGE_TYPE[parent.type].label}`)
  for (const ch of pagesOf(c).filter(p => p.parent === id))
    if (!canBeChildOf(ch.type, type)) issues.push(`${ch.title} (${PAGE_TYPE[ch.type].label}) não pode ficar dentro de ${PAGE_TYPE[type].label}`)
  for (const l of page.links) { const t = c.pages[l.to]; if (t && !canLink(type, t.type)) issues.push(`O vínculo com ${t.title} deixaria de ser permitido`) }
  for (const b of backlinksOf(c, id)) if (b.page.links.some(l => l.to === id) && !canLink(b.page.type, type)) issues.push(`O vínculo de ${b.page.title} deixaria de ser permitido`)
  for (const p of pagesOf(c)) for (const f of REL_FIELDS)
    if (p.place?.[f].includes(id) && !canRelate(f, type)) issues.push(`${p.title} deixaria de ter ${page.title} em ${FIELD_LABELS[f]}`)
  if (issues.length) return issues
  // campos que o tipo novo também tem ficam (a ficha de Personagem → Inimigo); os outros voltam ao padrão
  const fresh = blankPage(type, page.title, page.id) as unknown as Record<string, unknown>
  const target = page as unknown as Record<string, unknown>
  for (const k of TYPE_FIELDS) {
    const kept = fresh[k] !== undefined && target[k] !== undefined ? target[k] : fresh[k]
    delete target[k]
    if (kept !== undefined) target[k] = kept
  }
  page.type = type
  touch(c, page)
  return []
}

/** Campos de texto e os campos do tipo. Tipo, pai e vínculos têm funções próprias. */
export interface PagePatch {
  title?: string
  summary?: string
  body?: string
  tags?: string[]
  image?: string
  role?: Role
  when?: { label: string; sort: number }
  capital?: boolean
  from?: string | null
  to?: string | null
  /** Ficha inteira (Personagem e Inimigo). */
  sheet?: Sheet
  /** As outras fichas inteiras; lista vazia tira todas. */
  sheets?: Sheet[]
  /** Seções do lugar inteiras (Região e Cidade). */
  place?: PlaceInfo
  /** Ícone do Material Design; null volta ao padrão do tipo. */
  icon?: PageIconChoice | null
  /** Nação (lugar): id da organização Nação, ou null. */
  nation?: string | null
  /** Divindade: domínios, alinhamento e adoradores. */
  deity?: DeityInfo
  /** Livro de origem. */
  source?: string
  cls?: ClassInfo
  feat?: FeatInfo
  grants?: Grant[]
  spell?: SpellInfo
}
export function updatePage(c: Campaign, id: string, patch: PagePatch): string[] {
  const page = c.pages[id]
  if (!page) return [`Página inexistente: ${id}`]
  const issues: string[] = []
  if (patch.role !== undefined && page.type !== 'personagem') issues.push('Só Personagem tem papel')
  if (patch.role !== undefined && !ROLES.some(r => r.id === patch.role)) issues.push(`Papel desconhecido: ${patch.role}`)
  if (patch.when !== undefined && page.type !== 'evento') issues.push('Só Evento tem data')
  if (patch.capital !== undefined && page.type !== 'cidade') issues.push('Só Cidade pode ser capital')
  if (patch.sheet !== undefined && !hasSheet(page.type)) issues.push('Só Personagem e Inimigo têm ficha')
  if (patch.place !== undefined && !hasPlaceInfo(page.type)) issues.push('Só Região, Nação, Cidade e Distrito têm essas seções')
  if (patch.place) for (const f of REL_FIELDS) {
    const refs = patch.place[f] ?? []
    if (refs.length > (REL_MAX[f] ?? Infinity)) issues.push(`${FIELD_LABELS[f]} aceita só ${REL_MAX[f]}`)
    for (const ref of refs) {
      const t = c.pages[ref]
      if (ref === id) issues.push('O lugar não pode se relacionar consigo mesmo')
      else if (!t || !canRelate(f, t.type)) issues.push(`${t?.title ?? ref} não pode estar em ${FIELD_LABELS[f]}`)
    }
  }
  for (const k of ['from', 'to'] as const) {
    const v = patch[k]
    if (v === undefined) continue
    if (page.type !== 'rota') issues.push('Só Rota tem origem e destino')
    else if (v !== null && (!c.pages[v] || categoryOf(c.pages[v].type) !== 'localizacao')) issues.push(`A ${k === 'from' ? 'origem' : 'o destino'} precisa ser um lugar`)
    else if (v === id) issues.push('A Rota não pode ligar a si mesma')
  }
  if (patch.cls !== undefined && page.type !== 'classe') issues.push('Só Classe tem Dado de Vida e salvaguardas')
  if (patch.feat !== undefined && page.type !== 'talento') issues.push('Só Talento tem pré-requisito')
  if (patch.spell !== undefined && page.type !== 'magia') issues.push('Só Magia tem nível e escola')
  if (patch.grants !== undefined && !GRANT_TYPES.includes(page.type)) issues.push('Só Raça, Sub-raça, Classe, Subclasse, Antecedente e Talento concedem traços')
  if (patch.deity !== undefined && page.type !== 'divindade') issues.push('Só Divindade tem domínios, alinhamento e adoradores')
  if (patch.nation !== undefined) {
    if (page.type !== 'pais') issues.push('Só a Nação (lugar) se liga a uma organização Nação')
    else if (patch.nation !== null && c.pages[patch.nation]?.type !== 'nacao') issues.push('Escolha uma organização do tipo Nação')
  }
  if (issues.length) return issues
  if (patch.title !== undefined) page.title = patch.title.trim() || page.title
  if (patch.nation !== undefined) page.nation = patch.nation
  if (patch.deity !== undefined) page.deity = sanitizeDeity(JSON.parse(JSON.stringify(patch.deity)))
  if (patch.cls !== undefined) page.cls = sanitizeClass(JSON.parse(JSON.stringify(patch.cls)))
  if (patch.feat !== undefined) page.feat = sanitizeFeat(JSON.parse(JSON.stringify(patch.feat)))
  if (patch.spell !== undefined) page.spell = sanitizeSpellInfo(JSON.parse(JSON.stringify(patch.spell)))
  if (patch.grants !== undefined) page.grants = sanitizeGrants(JSON.parse(JSON.stringify(patch.grants)))
  if (patch.source !== undefined) { if (patch.source.trim()) page.source = patch.source.trim(); else delete page.source }
  if (patch.summary !== undefined) page.summary = patch.summary
  if (patch.body !== undefined) page.body = patch.body
  if (patch.tags !== undefined) page.tags = [...new Set(patch.tags.map(t => t.trim()).filter(Boolean))]
  if (patch.image !== undefined) page.image = patch.image.trim()
  if (patch.role !== undefined) page.role = patch.role
  if (patch.when !== undefined) page.when = { label: patch.when.label, sort: Number(patch.when.sort) || 0 }
  if (patch.capital !== undefined) page.capital = patch.capital
  if (patch.from !== undefined) page.from = patch.from
  if (patch.to !== undefined) page.to = patch.to
  if (patch.sheet !== undefined) page.sheet = sanitizeSheet(JSON.parse(JSON.stringify(patch.sheet)))
  if (patch.sheets !== undefined) {
    const list = hasSheet(page.type) ? sanitizeSheets(JSON.parse(JSON.stringify(patch.sheets))) : []
    if (list.length) page.sheets = list
    else delete page.sheets
  }
  if (patch.icon !== undefined) { const ic = sanitizeIcon(patch.icon); if (ic) page.icon = ic; else delete page.icon }
  if (patch.place !== undefined) page.place = sanitizePlace(JSON.parse(JSON.stringify(patch.place)))
  touch(c, page)
  return []
}

export function addLink(c: Campaign, from: string, to: string, label: string): string[] {
  const a = c.pages[from], b = c.pages[to]
  if (!a || !b) return ['Página inexistente']
  if (from === to) return ['Uma página não se vincula a si mesma']
  if (!canLink(a.type, b.type)) return [`${PAGE_TYPE[a.type].label} e ${PAGE_TYPE[b.type].label} não se vinculam (use a árvore de lugares)`]
  const text = label.trim() || 'relacionado a'
  if (a.links.some(l => l.to === to && l.label === text)) return ['Esse vínculo já existe']
  a.links.push({ to, label: text })
  touch(c, a)
  return []
}

export function removeLink(c: Campaign, from: string, index: number): string[] {
  const a = c.pages[from]
  if (!a || !a.links[index]) return ['Vínculo inexistente']
  a.links.splice(index, 1)
  touch(c, a)
  return []
}

/**
 * Troca o id de uma página (o endereço dela). O novo id vira slug; não pode estar em uso. Tudo que
 * aponta para ela acompanha: pai, vínculos, Rota, Liderança/Alianças, reputação, Nação (lugar) e as
 * referências [[id]] / [[id|texto]] nos textos (corpo e ficha). [[Título]] continua achando pelo título.
 */
export function renamePage(c: Campaign, id: string, wanted: string): { id: string | null; issues: string[] } {
  const page = c.pages[id]
  if (!page) return { id: null, issues: [`Página inexistente: ${id}`] }
  const next = slugify(wanted)
  if (!wanted.trim()) return { id: null, issues: ['O id não pode ficar vazio'] }
  if (next === id) return { id, issues: [] }
  if (c.pages[next]) return { id: null, issues: [`O id "${next}" já é de outra página`] }
  // [[alvo]] ou [[alvo|texto]] escritos com o id antigo; os escritos pelo título continuam valendo
  const fixText = (s: string) => s.replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, (m, target: string, rest: string | undefined) =>
    target.trim() === id ? `[[${next}${rest ?? ''}]]` : m)
  const fixDeep = (v: unknown): unknown => {
    if (typeof v === 'string') return fixText(v)
    if (Array.isArray(v)) return v.map(fixDeep)
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fixDeep(x)]))
    return v
  }
  const t = clock()
  replaceTypedRef(c, id, next)
  for (const p of pagesOf(c)) {
    const before = JSON.stringify(p)
    if (p.parent === id) p.parent = next
    for (const l of p.links) if (l.to === id) l.to = next
    if (p.from === id) p.from = next
    if (p.to === id) p.to = next
    if (p.nation === id) p.nation = next
    if (p.place) for (const f of REL_FIELDS) p.place[f] = p.place[f].map(x => (x === id ? next : x))
    if (p.sheet) {
      for (const r of p.sheet.reputations) if (r.org === id) r.org = next
      p.sheet = fixDeep(p.sheet) as Sheet
    }
    if (p.sheets) p.sheets = p.sheets.map(x => fixDeep(x) as Sheet)
    p.body = fixText(p.body)
    p.summary = fixText(p.summary)
    if (JSON.stringify(p) !== before) p.updated = t
  }
  // mantém a ordem das páginas, trocando só a chave
  const pages: Record<string, Page> = {}
  for (const [k, p] of Object.entries(c.pages)) pages[k === id ? next : k] = p
  page.id = next
  page.updated = t
  c.pages = pages
  touch(c)
  return { id: next, issues: [] }
}

/** Exclui a página: as filhas sobem para o avô, e os vínculos e rotas que apontavam para ela somem. */
export function deletePage(c: Campaign, id: string): string[] {
  const page = c.pages[id]
  if (!page) return [`Página inexistente: ${id}`]
  // página do sistema: fica oculta nesta campanha (o modelo não muda)
  if (templateIn(c)?.pages[id] && !c.hidden.includes(id)) c.hidden.push(id)
  replaceTypedRef(c, id, null)
  for (const p of pagesOf(c)) {
    if (p.parent === id) p.parent = page.parent
    const before = p.links.length
    p.links = p.links.filter(l => l.to !== id)
    if (p.from === id) p.from = null
    if (p.to === id) p.to = null
    if (p.nation === id) { p.nation = null; p.updated = clock() }
    const relCount = () => (p.place ? REL_FIELDS.reduce((n, f) => n + p.place![f].length, 0) : 0)
    const rel = relCount()
    if (p.place) for (const f of REL_FIELDS) p.place[f] = p.place[f].filter(x => x !== id)
    const reps = p.sheet ? p.sheet.reputations.length : 0
    if (p.sheet) p.sheet.reputations = p.sheet.reputations.filter(r => r.org !== id)
    if (p.links.length !== before || (p.place && relCount() !== rel) || (p.sheet && p.sheet.reputations.length !== reps)) p.updated = clock()
  }
  delete c.pages[id]
  touch(c)
  return []
}

// ---------- validação e arquivo ----------

/** Problemas de uma campanha inteira (usado ao importar e para avisar no gerenciador). */
export function validateCampaign(c: Campaign): string[] {
  const issues: string[] = []
  for (const p of pagesOf(c)) {
    const name = `${p.title} (${p.id})`
    if (!isPageType(p.type)) { issues.push(`${name}: tipo desconhecido ${p.type}`); continue }
    if (p.parent !== null) {
      const par = c.pages[p.parent]
      if (!par) issues.push(`${name}: pai inexistente ${p.parent}`)
      else if (!canBeChildOf(p.type, par.type)) issues.push(`${name}: ${PAGE_TYPE[p.type].label} não pode ficar dentro de ${PAGE_TYPE[par.type]?.label ?? par.type}`)
      if (ancestorsOf(c, p.id).some(a => a.parent === p.id) || p.parent === p.id) issues.push(`${name}: ciclo na árvore`)
    }
    for (const l of p.links) {
      const t = c.pages[l.to]
      if (!t) issues.push(`${name}: vínculo para página inexistente ${l.to}`)
      else if (isPageType(t.type) && !canLink(p.type, t.type)) issues.push(`${name}: vínculo não permitido com ${t.title}`)
    }
    for (const k of ['from', 'to'] as const) if (p[k] && !c.pages[p[k]!]) issues.push(`${name}: rota para lugar inexistente ${p[k]}`)
  }
  return issues
}

// ---------- sistema (modelo) ----------

const TEMPLATE = Symbol('modelo')
/** O modelo do sistema que entrou nesta campanha ao carregar (guardado fora do JSON). */
export const templateIn = (c: Campaign): Campaign | null => ((c as any)[TEMPLATE] as Campaign | undefined) ?? null
function attachTemplate(c: Campaign, t: Campaign | null) {
  Object.defineProperty(c, TEMPLATE, { value: t, enumerable: false, configurable: true, writable: true })
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
/** De onde vem a página: do sistema sem mudança, do sistema editada nesta campanha, ou só da campanha. */
export function pageOrigin(c: Campaign, id: string): 'sistema' | 'editada' | 'campanha' {
  const t = templateIn(c)?.pages[id]
  if (!t) return 'campanha'
  return same(t, c.pages[id]) ? 'sistema' : 'editada'
}
/** Põe as páginas do modelo que a campanha não tem nem ocultou (as dela valem por cima). */
function mergeTemplate(c: Campaign, t: Campaign | null) {
  attachTemplate(c, t)
  if (!t) return
  for (const [id, p] of Object.entries(t.pages)) if (!c.pages[id] && !c.hidden.includes(id)) c.pages[id] = JSON.parse(JSON.stringify(p))
}
/** A campanha para gravar: sem as páginas do sistema que ela não mudou. */
export function stripTemplate(c: Campaign): Campaign {
  const out = JSON.parse(JSON.stringify(c)) as Campaign
  const t = templateIn(c)
  if (t) for (const id of Object.keys(out.pages)) if (t.pages[id] && same(t.pages[id], out.pages[id])) delete out.pages[id]
  out.hidden = out.hidden.filter(id => !!t?.pages[id] || !t)
  return out
}
/** Troca o sistema da campanha: tira as páginas do antigo que não foram mudadas e põe as do novo. */
export function setSystem(c: Campaign, system: string, t: Campaign | null): string[] {
  const kept = stripTemplate(c)
  c.pages = kept.pages
  c.system = system
  c.hidden = []
  mergeTemplate(c, t)
  touch(c)
  return []
}
/** O modelo do sistema mudou (edições do Mestre): a campanha mantém o que é dela e recebe o resto do novo. */
export function rebaseTemplate(c: Campaign, t: Campaign | null) {
  const kept = stripTemplate(c)
  c.pages = kept.pages
  c.hidden = kept.hidden
  mergeTemplate(c, t)
}
/** Volta a página do sistema ao original (desfaz a edição nesta campanha). */
export function restoreFromSystem(c: Campaign, id: string): string[] {
  const t = templateIn(c)?.pages[id]
  if (!t) return ['A página não vem do sistema']
  c.pages[id] = JSON.parse(JSON.stringify(t))
  touch(c)
  return []
}
/** Mostra de novo uma página do sistema que estava oculta. */
export function unhidePage(c: Campaign, id: string): string[] {
  const t = templateIn(c)?.pages[id]
  c.hidden = c.hidden.filter(x => x !== id)
  if (t && !c.pages[id]) c.pages[id] = JSON.parse(JSON.stringify(t))
  touch(c)
  return []
}

export const toFile = (c: Campaign): CampaignFile => ({ format: FILE_FORMAT, version: FILE_VERSION, campaign: stripTemplate(c) })

const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback)
const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback)

/**
 * Lê um arquivo exportado (texto ou objeto). Corrige o que dá (campos faltando, tipos errados) e
 * devolve os problemas que sobraram; `campaign` é null só quando o arquivo não é uma campanha.
 */
/** `templates` dá o modelo de um sistema (já carregado); as páginas dele entram na campanha. */
export function fromFile(input: unknown, templates?: (system: string) => Campaign | null): { campaign: Campaign | null; issues: string[] } {
  let data: any = input
  if (typeof input === 'string') { try { data = JSON.parse(input) } catch { return { campaign: null, issues: ['O arquivo não é um JSON válido'] } } }
  if (!data || (data.format !== FILE_FORMAT && !LEGACY_FORMATS.includes(data.format)) || !data.campaign || typeof data.campaign !== 'object') return { campaign: null, issues: ['O arquivo não é uma campanha'] }
  if (num(data.version) > FILE_VERSION) return { campaign: null, issues: [`Versão ${data.version} é mais nova que a suportada (${FILE_VERSION})`] }
  const raw = data.campaign
  const t = clock()
  const id = slugify(str(raw.id) || str(raw.name) || 'campanha')
  const c: Campaign = {
    id, name: str(raw.name, id), summary: str(raw.summary), sheetStyle: raw.sheetStyle === 'hub' ? 'hub' : 'classico',
    system: str(raw.system), hidden: Array.isArray(raw.hidden) ? raw.hidden.filter((x: unknown): x is string => typeof x === 'string') : [],
    pages: {}, created: num(raw.created, t), updated: num(raw.updated, t),
  }
  const issues: string[] = []
  const pages = raw.pages && typeof raw.pages === 'object' ? Object.entries(raw.pages as Record<string, any>) : []
  for (const [key, rp] of pages) {
    if (!rp || typeof rp !== 'object') continue
    const pid = str(rp.id, key) || key
    if (!isPageType(rp.type)) { issues.push(`Página ${pid} ignorada: tipo desconhecido ${rp.type}`); continue }
    const p = blankPage(rp.type, str(rp.title, pid), pid)
    p.parent = typeof rp.parent === 'string' ? rp.parent : null
    p.summary = str(rp.summary); p.body = str(rp.body); p.image = str(rp.image)
    p.tags = Array.isArray(rp.tags) ? rp.tags.filter((x: unknown) => typeof x === 'string') : []
    p.links = Array.isArray(rp.links) ? rp.links.filter((l: any) => l && typeof l.to === 'string').map((l: any): Link => ({ to: l.to, label: str(l.label, 'relacionado a') })) : []
    p.created = num(rp.created, t); p.updated = num(rp.updated, t)
    if (p.role !== undefined && ROLES.some(r => r.id === rp.role)) p.role = rp.role
    if (p.when !== undefined && rp.when) p.when = { label: str(rp.when.label), sort: num(rp.when.sort) }
    if (p.capital !== undefined) p.capital = rp.capital === true
    if (p.sheet !== undefined) p.sheet = sanitizeSheet(rp.sheet)
    if (p.sheet && rp.sheets !== undefined) { const list = sanitizeSheets(rp.sheets); if (list.length) p.sheets = list; else delete p.sheets }
    if (p.place !== undefined) p.place = sanitizePlace(rp.place)
    const ic = sanitizeIcon(rp.icon)
    if (ic) p.icon = ic
    if (p.from !== undefined) { p.from = typeof rp.from === 'string' ? rp.from : null; p.to = typeof rp.to === 'string' ? rp.to : null }
    if (p.nation !== undefined) p.nation = typeof rp.nation === 'string' ? rp.nation : null
    if (p.deity !== undefined) p.deity = sanitizeDeity(rp.deity)
    if (p.cls !== undefined) p.cls = sanitizeClass(rp.cls)
    if (p.feat !== undefined) p.feat = sanitizeFeat(rp.feat)
    if (p.spell !== undefined) p.spell = sanitizeSpellInfo(rp.spell)
    if (p.grants !== undefined) p.grants = sanitizeGrants(rp.grants)
    if (typeof rp.source === 'string' && rp.source.trim()) p.source = rp.source.trim()
    c.pages[pid] = p
  }
  // páginas do sistema (modelo) entram antes de resolver as referências: elas podem apontar para ele
  const template = c.system && templates ? templates(c.system) : null
  if (c.system && templates && !template) issues.push(`Sistema ${c.system} não encontrado: só as páginas da campanha foram carregadas`)
  mergeTemplate(c, template)
  // raças e divindades viram páginas (imagens e nomes antigos são convertidos; o que faltar é criado).
  // Sem o modelo do sistema, não: as referências podem ser de páginas dele, que só faltam agora.
  if (!c.system || template) linkTypedRefs(c, issues)
  // referências quebradas: soltar em vez de recusar o arquivo
  for (const p of pagesOf(c)) {
    if (p.parent !== null && (!c.pages[p.parent] || !canBeChildOf(p.type, c.pages[p.parent].type))) {
      issues.push(`${p.title}: pai ${p.parent} inválido, movida para a raiz`); p.parent = null
    }
  }
  for (const p of pagesOf(c)) {
    if (p.parent !== null && ancestorsOf(c, p.id).some(a => a.parent === p.id)) { issues.push(`${p.title}: ciclo na árvore, movida para a raiz`); p.parent = null }
    const kept = p.links.filter(l => c.pages[l.to] && l.to !== p.id && canLink(p.type, c.pages[l.to].type))
    if (kept.length !== p.links.length) issues.push(`${p.title}: ${p.links.length - kept.length} vínculo(s) inválido(s) removido(s)`)
    p.links = kept
    const dropped = pruneRelations(c, p)
    if (dropped) issues.push(`${p.title}: ${dropped} liderança(s)/aliança(s) inválida(s) removida(s)`)
    if (p.spell) p.spell.classes = p.spell.classes.filter(id => c.pages[id]?.type === 'classe')
    if (p.nation && c.pages[p.nation]?.type !== 'nacao') { issues.push(`${p.title}: organização Nação ${p.nation} inválida, removida`); p.nation = null }
    if (p.sheet) {
      // reputação só com Nação, Facção ou Grupo que existam
      const keep = p.sheet.reputations.filter(r => c.pages[r.org] && REPUTATION_TYPES.includes(c.pages[r.org].type))
      if (keep.length !== p.sheet.reputations.length) issues.push(`${p.title}: ${p.sheet.reputations.length - keep.length} reputação(ões) inválida(s) removida(s)`)
      p.sheet.reputations = keep
    }
    for (const k of ['from', 'to'] as const) if (p[k] && (!c.pages[p[k]!] || categoryOf(c.pages[p[k]!].type) !== 'localizacao')) { issues.push(`${p.title}: rota sem ${k === 'from' ? 'origem' : 'destino'} válido`); p[k] = null }
  }
  return { campaign: c, issues }
}

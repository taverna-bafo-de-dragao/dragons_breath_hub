// Campanhas: campos que escolhem Raças e Divindades/Religiões apontam para páginas existentes (ids).
// Dados antigos guardavam a imagem (dnd/races/…, dnd/deities/…) ou só o nome; ao carregar (fromFile),
// cada referência vira a página com a mesma imagem ou o mesmo nome e, se não houver, a página é criada
// (Raça › Sub-raça pelo grupo da imagem; Divindade no primeiro Panteão), para nada se perder.
import { describe } from './images'
import { slugify } from './model'
import type { Campaign, Page } from './types'
import type { Choice } from './sheet'

/** Tipos aceitos nos campos de raça (Raças dos lugares, adoradores, raça da ficha). */
export const RACE_TYPES = ['raca', 'subraca']
/** Tipos aceitos nos campos de fé (Religiões dos lugares, divindades da ficha). */
export const FAITH_TYPES = ['divindade', 'religiao']

type Kind = 'race' | 'faith'
const TYPES: Record<Kind, string[]> = { race: RACE_TYPES, faith: FAITH_TYPES }
const t = () => Date.now()

function newPage(c: Campaign, type: string, title: string, image: string, parent: string | null, issues: string[]): Page {
  let id = slugify(title)
  for (let i = 2; c.pages[id]; i++) id = `${slugify(title)}-${i}`
  const p: Page = { id, type, title, parent, summary: '', body: '', links: [], tags: [], image, created: t(), updated: t() }
  if (type === 'divindade') p.deity = { domains: [], alignment: '', worshippers: [] }
  c.pages[id] = p
  issues.push(`Página criada: ${title} (${type === 'divindade' ? 'Divindade' : type === 'subraca' ? 'Sub-raça' : 'Raça'})`)
  return p
}

const byTitle = (c: Campaign, types: string[], title: string) =>
  Object.values(c.pages).find(p => types.includes(p.type) && slugify(p.title) === slugify(title)) ?? null

/** A página de uma raça a partir da imagem (e do nome, se não houver imagem), criando Raça/Sub-raça. */
function racePage(c: Campaign, image: string, name: string, issues: string[]): Page | null {
  if (image) {
    const found = Object.values(c.pages).find(p => RACE_TYPES.includes(p.type) && p.image === image)
    if (found) return found
    const { label, group } = describe('race', image)
    if (group && group !== 'Outras' && group !== label) {
      const base = byTitle(c, ['raca'], group) ?? newPage(c, 'raca', group, '', null, issues)
      return byTitle(c, ['subraca'], label) ?? newPage(c, 'subraca', label, image, base.id, issues)
    }
    return byTitle(c, RACE_TYPES, label) ?? newPage(c, 'raca', label, image, null, issues)
  }
  if (!name.trim()) return null
  return byTitle(c, RACE_TYPES, name) ?? newPage(c, 'raca', name.trim(), '', null, issues)
}

/** A página de uma divindade (ou religião) a partir da imagem ou do nome, criando a Divindade. */
function faithPage(c: Campaign, image: string, name: string, issues: string[]): Page | null {
  if (image) {
    const found = Object.values(c.pages).find(p => FAITH_TYPES.includes(p.type) && p.image === image)
    if (found) return found
  }
  const title = name.trim() || (image ? describe('deity', image).label : '')
  if (!title) return null
  const pantheon = Object.values(c.pages).find(p => p.type === 'panteao')
  return byTitle(c, FAITH_TYPES, title) ?? newPage(c, 'divindade', title, image, pantheon?.id ?? null, issues)
}

/** Um valor guardado (id de página, imagem antiga ou nome) → id da página certa. */
function resolve(c: Campaign, kind: Kind, value: string, name: string, issues: string[]): string | null {
  const p = c.pages[value]
  if (p && TYPES[kind].includes(p.type)) return p.id
  const image = value.startsWith('dnd/') ? value : ''
  const page = kind === 'race' ? racePage(c, image, image ? '' : name || value, issues) : faithPage(c, image, image ? name : name || value, issues)
  return page?.id ?? null
}

const resolveList = (c: Campaign, kind: Kind, list: string[], issues: string[]) =>
  [...new Set(list.map(v => resolve(c, kind, v, '', issues)).filter((x): x is string => !!x))]

/** Escolha da ficha (raça, divindade): aponta para a página e guarda o ícone e o nome dela. */
function resolveChoice(c: Campaign, kind: Kind, ch: Choice | null, issues: string[]): Choice | null {
  if (!ch) return null
  const id = ch.page && c.pages[ch.page] && TYPES[kind].includes(c.pages[ch.page].type)
    ? ch.page
    : resolve(c, kind, ch.image || ch.name, ch.name, issues)
  if (!id) return null
  const p = c.pages[id]
  return { page: id, image: p.image, name: p.title }
}

/** Converte todas as referências de raça e fé da campanha para ids de página (chamado no fromFile). */
export function linkTypedRefs(c: Campaign, issues: string[]): void {
  for (const p of Object.values(c.pages)) {
    if (p.place) {
      p.place.races = resolveList(c, 'race', p.place.races, issues)
      p.place.religions = resolveList(c, 'faith', p.place.religions, issues)
    }
    if (p.deity) p.deity.worshippers = resolveList(c, 'race', p.deity.worshippers, issues)
    if (p.sheet) {
      p.sheet.race = resolveChoice(c, 'race', p.sheet.race, issues)
      p.sheet.deities = p.sheet.deities.map(d => resolveChoice(c, 'faith', d, issues)).filter((d): d is Choice => !!d)
    }
  }
}

/** Troca ou remove (next = null) um id nas referências de raça e fé. */
export function replaceTypedRef(c: Campaign, id: string, next: string | null): void {
  const fix = (list: string[]) => (next ? list.map(x => (x === id ? next : x)) : list.filter(x => x !== id))
  for (const p of Object.values(c.pages)) {
    if (p.place) { p.place.races = fix(p.place.races); p.place.religions = fix(p.place.religions) }
    if (p.deity) p.deity.worshippers = fix(p.deity.worshippers)
    if (p.spell) p.spell.classes = fix(p.spell.classes)
    if (p.sheet) {
      if (p.sheet.race?.page === id) p.sheet.race = next ? { ...p.sheet.race, page: next } : null
      p.sheet.deities = p.sheet.deities.flatMap(d => (d.page !== id ? [d] : next ? [{ ...d, page: next }] : []))
    }
  }
}

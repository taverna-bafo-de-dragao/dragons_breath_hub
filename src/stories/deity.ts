// Campanhas: Religiões. Hierarquia Panteão › Religião › Divindade (page.parent): o Panteão reúne todas as
// divindades; a Religião é uma fé que une mais de uma divindade; a Divindade pode ficar numa Religião ou
// direto no Panteão. A Divindade guarda domínios, alinhamento e adoradores (páginas de Raça/Sub-raça); o
// ícone é um dos símbolos de dnd/deities (page.image, opcional). A Religião herda os adoradores das divindades.
import type { Campaign, Page } from './types'

/** Domínios divinos do D&D 5e (Livro do Jogador e suplementos). */
export const DOMAINS = [
  { id: 'arcana', label: 'Arcana' },
  { id: 'conhecimento', label: 'Conhecimento' },
  { id: 'crepusculo', label: 'Crepúsculo' },
  { id: 'forja', label: 'Forja' },
  { id: 'guerra', label: 'Guerra' },
  { id: 'luz', label: 'Luz' },
  { id: 'morte', label: 'Morte' },
  { id: 'natureza', label: 'Natureza' },
  { id: 'ordem', label: 'Ordem' },
  { id: 'paz', label: 'Paz' },
  { id: 'tempestade', label: 'Tempestade' },
  { id: 'trapaca', label: 'Trapaça' },
  { id: 'tumulo', label: 'Túmulo' },
  { id: 'vida', label: 'Vida' },
] as const

/** Os nove alinhamentos do D&D e "sem alinhamento". */
export const ALIGNMENTS = [
  { id: 'lb', label: 'Leal e Bom' },
  { id: 'nb', label: 'Neutro e Bom' },
  { id: 'cb', label: 'Caótico e Bom' },
  { id: 'ln', label: 'Leal e Neutro' },
  { id: 'n', label: 'Neutro' },
  { id: 'cn', label: 'Caótico e Neutro' },
  { id: 'lm', label: 'Leal e Mau' },
  { id: 'nm', label: 'Neutro e Mau' },
  { id: 'cm', label: 'Caótico e Mau' },
  { id: 'sem', label: 'Sem alinhamento' },
] as const

export interface DeityInfo {
  /** Ids de DOMAINS. */
  domains: string[]
  /** Id de ALIGNMENTS, ou ''. */
  alignment: string
  /** Ids de páginas de Raça ou Sub-raça. */
  worshippers: string[]
}

export const RELIGION_TYPES = ['panteao', 'religiao', 'divindade']
export const blankDeity = (): DeityInfo => ({ domains: [], alignment: '', worshippers: [] })
export const domainLabel = (id: string) => DOMAINS.find(d => d.id === id)?.label ?? id
export const alignmentLabel = (id: string) => ALIGNMENTS.find(a => a.id === id)?.label ?? ''

const strs = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && !!x.trim()))] : [])
export function sanitizeDeity(raw: any): DeityInfo {
  const r = raw && typeof raw === 'object' ? raw : {}
  return {
    domains: strs(r.domains).filter(d => DOMAINS.some(x => x.id === d)),
    alignment: ALIGNMENTS.some(a => a.id === r.alignment) ? r.alignment : '',
    worshippers: strs(r.worshippers),
  }
}

/** Divindades dentro de uma página (Religião ou Panteão), em qualquer nível. */
export function deitiesOf(c: Campaign, id: string): Page[] {
  const out: Page[] = []
  const seen = new Set([id])
  const stack = [id]
  while (stack.length) {
    const cur = stack.pop()!
    for (const p of Object.values(c.pages)) {
      if (p.parent !== cur || seen.has(p.id)) continue
      seen.add(p.id)
      if (p.type === 'divindade') out.push(p)
      stack.push(p.id)
    }
  }
  return out.sort((a, b) => a.title.localeCompare(b.title))
}

/** Adoradores: os da Divindade; numa Religião (ou Panteão), a união dos das suas divindades. */
export function worshippersOf(c: Campaign, page: Page): string[] {
  if (page.type === 'divindade') return page.deity?.worshippers ?? []
  return [...new Set(deitiesOf(c, page.id).flatMap(d => d.deity?.worshippers ?? []))]
}

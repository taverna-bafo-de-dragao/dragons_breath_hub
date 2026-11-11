// Estado da página do Mestre: as cartas originais (como vieram de data/cards.json), as salvas em
// memória nesta sessão e o patch em Markdown com o que mudou.
// "Salvar" também troca a carta no registro do jogo (CARDS): uma partida aberta depois já usa a
// versão editada. Nada é gravado no disco; o patch é o que leva as mudanças para a base.
import { reactive } from 'vue'
import cardsJson from '../data/cards.json'
import { CARDS } from '../play/setup'
import type { CardData } from '../engine/types'
import { applyRules } from './schema'
import { COLLECTION_LABELS } from '../engine/enums'

/** Cópia profunda. As cartas são JSON puro; structuredClone não aceita o proxy reativo do Vue. */
export const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))

const ORIGINAL: Record<string, CardData> = clone(cardsJson as unknown as Record<string, CardData>)

export const master = reactive({
  /** Cartas salvas nesta sessão (id → carta). */
  saved: {} as Record<string, CardData>,
  /** Quando cada uma foi salva (para a ordem do patch). */
  savedAt: {} as Record<string, number>,
  /** Coleções novas criadas no editor (id → nome). */
  newCollections: {} as Record<number, string>,
})

/** Cria uma coleção nova; o id vem depois das que já existem. */
export function addCollection(name: string): number | null {
  const clean = name.trim()
  if (!clean) return null
  const all = { ...COLLECTION_LABELS, ...master.newCollections }
  const existing = Object.entries(all).find(([, label]) => label.toLowerCase() === clean.toLowerCase())
  if (existing) return Number(existing[0])
  const id = Math.max(...Object.keys(all).map(Number)) + 1
  master.newCollections[id] = clean
  return id
}
export const collectionLabel = (id: number): string => master.newCollections[id] ?? COLLECTION_LABELS[id] ?? `Coleção ${id}`

export const originalOf = (id: string): CardData | null => ORIGINAL[id] ?? null
export const currentOf = (id: string): CardData | null => master.saved[id] ?? ORIGINAL[id] ?? null
export const allIds = (): string[] => Object.keys(ORIGINAL)
export const isChanged = (id: string): boolean => id in master.saved
export const changedCount = (): number => Object.keys(master.saved).length + Object.keys(master.newCollections).length

/** Cópia de trabalho para o editor (nunca o objeto salvo em si). */
export const draftOf = (id: string): CardData | null => {
  const c = currentOf(id)
  return c ? clone(c) : null
}

export function saveCard(card: CardData): CardData {
  const clean = applyRules(clone(card))
  if (JSON.stringify(clean) === JSON.stringify(ORIGINAL[clean.id])) {
    revertCard(clean.id)
    return clean
  }
  master.saved[clean.id] = clean
  master.savedAt[clean.id] = Date.now()
  CARDS.add(clone(clean))
  return clean
}

export function revertCard(id: string): void {
  delete master.saved[id]
  delete master.savedAt[id]
  if (ORIGINAL[id]) CARDS.add(clone(ORIGINAL[id]))
}

// --- diferenças e patch ------------------------------------------------------------------------

export interface Change { path: string; before: unknown; after: unknown }

/** Diferenças campo a campo (caminhos como special_effect.effects[1].amount). */
export function diff(before: unknown, after: unknown, path = ''): Change[] {
  if (JSON.stringify(before) === JSON.stringify(after)) return []
  const isObj = (v: unknown) => v !== null && typeof v === 'object'
  if (Array.isArray(before) && Array.isArray(after) && !before.every(v => !isObj(v))) {
    const out: Change[] = []
    for (let i = 0; i < Math.max(before.length, after.length); i++) out.push(...diff(before[i], after[i], `${path}[${i}]`))
    return out
  }
  if (isObj(before) && isObj(after) && !Array.isArray(before) && !Array.isArray(after)) {
    const keys = new Set([...Object.keys(before as object), ...Object.keys(after as object)])
    const out: Change[] = []
    for (const k of keys) out.push(...diff((before as any)[k], (after as any)[k], path ? `${path}.${k}` : k))
    return out
  }
  return [{ path, before, after }]
}

const show = (v: unknown): string => (v === undefined ? '—' : '`' + JSON.stringify(v).replace(/`/g, "'") + '`')

/** O patch: um resumo por carta (tabela de campos) e o JSON completo da carta nova. */
export function patchMarkdown(): string {
  const ids = Object.keys(master.saved).sort((a, b) => master.savedAt[a] - master.savedAt[b])
  const newCols = Object.entries(master.newCollections)
  const stamp = new Date().toISOString().replace('T', ' ').slice(0, 16)
  const lines: string[] = [
    '# Patch de cartas — Card Brawl Tactics',
    '',
    `Gerado em ${stamp} (UTC) pela página do Mestre. ${ids.length} carta(s) alterada(s), ${newCols.length} coleção(ões) nova(s).`,
    '',
    'Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).',
    '',
  ]
  if (newCols.length) {
    lines.push('## Coleções novas', '', 'Entram no enum `Collection` (GameEnums) e em `COLLECTION_LABELS`, com estes números:', '', '| Número | Nome |', '|---|---|')
    for (const [id, name] of newCols) lines.push(`| ${id} | ${name} |`)
    lines.push('')
  }
  for (const id of ids) {
    const after = master.saved[id], before = ORIGINAL[id]
    const changes = diff(before, after)
    lines.push(`## ${after.display_name} (\`${id}\`)`, '', `Tipo: ${after.$class} · ${changes.length} campo(s) alterado(s)`, '')
    lines.push('| Campo | Antes | Depois |', '|---|---|---|')
    for (const ch of changes) lines.push(`| \`${ch.path}\` | ${show(ch.before)} | ${show(ch.after)} |`)
    lines.push('', '```json', JSON.stringify(after, null, 2), '```', '')
  }
  return lines.join('\n')
}

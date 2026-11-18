// Campanha da Masmorra (docs/MASMORRA.md, seção 7): a lista ordenada de Masmorras, o que já foi
// concluído e o que está liberado. Funções puras; o progresso fica em localStorage.
import type { DungeonData, DungeonDef } from './data'

export const DONE_KEY = 'card-brawl/masmorra-feitas'

/** Quantas vezes cada Masmorra foi concluída. */
export type Completions = Record<string, number>

export type CampaignState = 'done' | 'available' | 'locked'
export interface CampaignStep {
  dungeon: DungeonDef
  state: CampaignState
  /** Por que está trancada (vazio quando não está). */
  lock: string
  /** Vezes concluída. */
  times: number
}

/** A ordem da campanha: o campo `order` e, no empate, o nome. */
export function campaignOrder(data: DungeonData): DungeonDef[] {
  return Object.values(data.dungeons).sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name))
}

/** O estado de cada Masmorra para o jogador (nível de conta e Masmorras concluídas). */
export function campaign(data: DungeonData, done: Completions, accountLevel: number): CampaignStep[] {
  return campaignOrder(data).map(d => {
    const times = done[d.id] ?? 0
    const needDungeon = d.requires.dungeon && !(done[d.requires.dungeon] > 0) ? data.dungeons[d.requires.dungeon] : null
    const lock = accountLevel < d.requires.level ? `Nível de conta ${d.requires.level}` : needDungeon ? `Concluir ${needDungeon.name}` : ''
    return { dungeon: d, state: lock ? 'locked' : times > 0 ? 'done' : 'available', lock, times }
  })
}

/**
 * O prêmio de concluir a Masmorra: as moedas sempre; a carta (fixa ou sorteada da coleção) só na
 * primeira vez.
 */
export function prizeFor(d: DungeonDef, times: number): { coins: number; card: boolean } {
  return { coins: d.reward.coins, card: times === 0 && (!!d.reward.card || d.reward.collection !== null) }
}

interface Store { getItem(k: string): string | null; setItem(k: string, v: string): void }

/** Lê as conclusões (aceita a lista antiga de ids, que valia uma conclusão cada). */
export function loadDone(store: Store | null): Completions {
  try {
    const raw = JSON.parse(store?.getItem(DONE_KEY) ?? '{}')
    if (Array.isArray(raw)) return Object.fromEntries(raw.filter(x => typeof x === 'string').map(id => [id, 1]))
    if (raw && typeof raw === 'object') return Object.fromEntries(Object.entries(raw).filter(([, n]) => typeof n === 'number' && n > 0)) as Completions
  } catch { /* ilegível */ }
  return {}
}
export function markDone(store: Store | null, id: string): Completions {
  const done = loadDone(store)
  done[id] = (done[id] ?? 0) + 1
  try { store?.setItem(DONE_KEY, JSON.stringify(done)) } catch { /* sem armazenamento */ }
  return done
}

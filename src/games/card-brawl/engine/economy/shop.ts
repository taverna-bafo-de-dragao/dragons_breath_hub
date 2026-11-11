// Pacotes, abertura e loja (porte de booster_pack.gd, pack_opener.gd e shop.gd).
// O catálogo vem de data/shop.json (RULE_CHANGES #12: o Godot só tinha um pacote provisório).
import { CONFIG, CONFIG_DEFAULTS } from '../config'
import shopJson from '../../data/shop.json'
import { Rarity } from '../enums'
import { isInCollection, type CardRegistry } from '../cards'
import type { Rng } from '../rng'
import type { CardData } from '../types'
import type { PlayerProgress } from './progress'

export interface BoosterPack {
  id: string
  display_name: string
  description: string
  collection: number
  required_account_level: number
  price: number
  card_count: number
}

export const CATALOG: BoosterPack[] = [...(shopJson as { packs: BoosterPack[] }).packs]
  .sort((a, b) => a.price - b.price || a.required_account_level - b.required_account_level)

export const packById = (id: string): BoosterPack | null => CATALOG.find(p => p.id === id) ?? null

/** Chances por raridade, em % (somam 100), da mais rara para a mais comum. */
export const ODDS: [number, number][] = [
  [1, Rarity.LEGENDARY], [4, Rarity.VERY_RARE], [10, Rarity.RARE], [25, Rarity.UNCOMMON], [60, Rarity.COMMON],
]
/** Pacotes seguidos sem Lendária até a próxima ser garantida. */
export const PITY_PACKS = CONFIG_DEFAULTS.pity_packs

export function packPool(pack: BoosterPack, cards: CardRegistry): CardData[] {
  return cards.all().filter(c => isInCollection(c, pack.collection))
}

export function poolByRarity(pack: BoosterPack, cards: CardRegistry): Map<number, CardData[]> {
  const buckets = new Map<number, CardData[]>()
  for (const c of packPool(pack, cards)) {
    if (!buckets.has(c.rarity)) buckets.set(c.rarity, [])
    buckets.get(c.rarity)!.push(c)
  }
  return buckets
}

export const isStocked = (pack: BoosterPack, cards: CardRegistry): boolean => packPool(pack, cards).length > 0

export function rollRarity(rng: Rng): number {
  const roll = rng.randiRange(1, 100)
  let floor = 0
  for (const [share, rarity] of ODDS) {
    floor += share
    if (roll <= floor) return rarity
  }
  return Rarity.COMMON
}

/** Abre um pacote. `pity` = pacotes desde a última Lendária: no limite, a primeira carta é Lendária. */
export function openPack(pack: BoosterPack, cards: CardRegistry, rng: Rng, pity = -1): string[] {
  const buckets = poolByRarity(pack, cards)
  if (!buckets.size) return []
  const owed = pity >= CONFIG.pity_packs && buckets.has(Rarity.LEGENDARY)
  const drawn: string[] = []
  for (let i = 0; i < pack.card_count; i++) {
    const rarity = owed && i === 0 ? Rarity.LEGENDARY : rollRarity(rng)
    drawn.push(pick(buckets, rarity, rng))
  }
  return drawn
}

/** Uma carta da raridade pedida; sem ela no pacote, desce até achar uma. */
function pick(buckets: Map<number, CardData[]>, rarity: number, rng: Rng): string {
  for (let tier = rarity; tier >= 0; tier--) {
    const bucket = buckets.get(tier)
    if (bucket?.length) return bucket[rng.randiRange(0, bucket.length - 1)].id
  }
  const lowest = [...buckets.keys()].sort((a, b) => a - b)[0]
  const bucket = buckets.get(lowest)!
  return bucket[rng.randiRange(0, bucket.length - 1)].id
}

export function advancePity(pity: number, drawn: string[], cards: CardRegistry): number {
  return drawn.some(id => cards.get(id)?.rarity === Rarity.LEGENDARY) ? 0 : pity + 1
}

// --- loja --------------------------------------------------------------------------------------

export type Refusal = '' | 'no_such_pack' | 'pack_empty' | 'locked' | 'not_enough_coins'

export const REFUSAL_TEXT: Record<Exclude<Refusal, ''>, string> = {
  no_such_pack: 'Pacote indisponível.',
  pack_empty: 'Esse pacote não tem cartas.',
  locked: 'Suba de nível para liberar este pacote.',
  not_enough_coins: 'Moedas insuficientes.',
}

export function refusal(progress: PlayerProgress, pack: BoosterPack | null): Refusal {
  if (!pack) return 'no_such_pack'
  if (!isStocked(pack, progress.cards)) return 'pack_empty'
  if (pack.required_account_level > progress.accountLevel()) return 'locked'
  if (!progress.canAfford(pack.price)) return 'not_enough_coins'
  return ''
}

export interface Receipt { ok: boolean; reason: Refusal; cards: string[]; rarities: number[]; newCards: string[] }

export function buyPack(progress: PlayerProgress, pack: BoosterPack | null, rng: Rng): Receipt {
  const reason = refusal(progress, pack)
  if (reason) return { ok: false, reason, cards: [], rarities: [], newCards: [] }
  const drawn = openPack(pack!, progress.cards, rng, progress.packsSinceLegendary)
  if (!drawn.length) return { ok: false, reason: 'pack_empty', cards: [], rarities: [], newCards: [] }
  // "Nova" é a carta que não estava na coleção antes do pacote (duas iguais novas contam as duas).
  const newCards = drawn.filter(id => !progress.owns(id))
  const rarities = drawn.map(id => progress.cards.get(id)?.rarity ?? 0)
  progress.spend(pack!.price)
  progress.packsSinceLegendary = advancePity(progress.packsSinceLegendary, drawn, progress.cards)
  progress.addCards(drawn)
  progress.save()
  return { ok: true, reason: '', cards: drawn, rarities, newCards }
}

/**
 * Compra `count` pacotes de uma vez (Comprar x5, x10). Só compra se der para pagar todos; cada
 * pacote abre em sequência (a garantia de Lendária conta pacote a pacote). O recibo junta as cartas.
 */
export function buyPacks(progress: PlayerProgress, pack: BoosterPack | null, count: number, rng: Rng): Receipt & { packs: number } {
  const n = Math.max(1, Math.floor(count))
  const fail = (reason: Refusal) => ({ ok: false, reason, cards: [], rarities: [], newCards: [], packs: 0 })
  const reason = refusal(progress, pack)
  if (reason) return fail(reason)
  if (!progress.canAfford(pack!.price * n)) return fail('not_enough_coins')
  const out: Receipt & { packs: number } = { ok: true, reason: '', cards: [], rarities: [], newCards: [], packs: 0 }
  for (let i = 0; i < n; i++) {
    const r = buyPack(progress, pack, rng)
    if (!r.ok) break
    out.cards.push(...r.cards)
    out.rarities.push(...r.rarities)
    out.newCards.push(...r.newCards)
    out.packs++
  }
  if (!out.packs) return fail('pack_empty')
  return out
}

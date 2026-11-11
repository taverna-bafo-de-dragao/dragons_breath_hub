// Monta o baralho do oponente conforme o jeito de jogar dele (porte de scripts/ai/ai_deck_builder.gd).
// Nota por carta, lida dos pesos da personalidade, e sorteio ponderado (não "as 20 melhores").
import { CONFIG, CONFIG_DEFAULTS } from '../config'
import { CardType, ClassEffect } from '../enums'
import { cardType, isCreature, printedClassEffects, type CardRegistry } from '../cards'
import { Rng } from '../rng'
import type { CardData, CreatureCardData } from '../types'
import { BALANCED, cardPool, priorityFor, type OpponentProfile, type Personality } from './personality'

export const DECK_SIZE = CONFIG_DEFAULTS.deck_size
export const MAX_COPIES = CONFIG_DEFAULTS.ai_max_copies
export const MIN_CREATURE_SHARE = CONFIG_DEFAULTS.ai_min_creature_share
export const SELECTION_SHARPNESS = CONFIG_DEFAULTS.ai_selection_sharpness

export function buildDeck(profile: OpponentProfile | null, cards: CardRegistry, rng: Rng = new Rng(), fallback: string[] = []): string[] {
  const p = profile?.personality ?? BALANCED
  const pool = cardPool(profile, cards)
  if (!pool.length) return [...fallback]

  const creatures = pool.filter(c => cardType(c) === CardType.CREATURE)
  const others = pool.filter(c => cardType(c) !== CardType.CREATURE)
  let wantedCreatures = Math.ceil(CONFIG.deck_size * CONFIG.ai_min_creature_share)
  if (!creatures.length) wantedCreatures = 0
  else if (!others.length) wantedCreatures = CONFIG.deck_size

  const deck: string[] = []
  const used = new Map<string, number>()
  let cap = CONFIG.ai_max_copies
  // Coleções pequenas demais para 20 cartas a 3 cópias sobem o limite, em vez de misturar outras.
  while (deck.length < CONFIG.deck_size && cap <= CONFIG.deck_size) {
    const before = deck.length
    drawInto(deck, used, creatures, wantedCreatures, p, rng, cap)
    drawInto(deck, used, others, CONFIG.deck_size, p, rng, cap)
    if (deck.length === before) cap++
  }
  return deck
}

/** Quanto a personalidade quer a carta. Sempre positivo: preferência, não proibição. */
export function score(card: CardData, p: Personality): number {
  let total = 1
  switch (cardType(card)) {
    case CardType.CREATURE: total += creatureScore(card as CreatureCardData, p); break
    case CardType.SPELL: total += p.weight_status * 1.5 + p.weight_board * 0.5; break
    case CardType.EQUIPMENT: total += p.weight_own_board * 1.2 + p.weight_board * 0.4; break
    case CardType.ABILITY: total += p.weight_tactics * 0.8 + p.weight_status * 0.6; break
    case CardType.SCENARIO: total += p.weight_own_board * 0.8 + p.weight_status * 0.4; break
    case CardType.QUEST: total += p.weight_own_board * 0.6; break
  }
  if (card.special_effect) total += p.weight_status * 0.5
  return Math.max(total * priorityFor(p, cardType(card)), 0.05)
}

function creatureScore(card: CreatureCardData, p: Personality): number {
  if (!isCreature(card)) return 0
  const lvl = Math.max(1, card.lvl)
  let total = p.weight_enemy_hp * (card.atk / lvl) * 0.6
  total += p.weight_own_hp * (card.def / lvl) * 0.4
  total += (p.weight_board + p.weight_own_board) * ((card.atk + card.def) / lvl) * 0.3
  for (const e of printedClassEffects(card)) total += effectScore(e, p)
  total += p.weight_tactics * card.vel * 0.2
  return total
}

function effectScore(effect: number, p: Personality): number {
  switch (effect) {
    case ClassEffect.DEFENDER: case ClassEffect.THREATENING: return p.weight_tactics * 1.2 + p.weight_own_hp * 0.8
    case ClassEffect.INITIATIVE: case ClassEffect.QUICK_ATTACK: return p.weight_enemy_hp
    case ClassEffect.STEALTH: case ClassEffect.DASH: return p.weight_tactics * 0.9
    case ClassEffect.RITUAL: return Math.max(0, 2 - p.weight_own_hp) * 0.6
    default: return 0.3
  }
}

function drawInto(deck: string[], used: Map<string, number>, source: CardData[], target: number, p: Personality, rng: Rng, cap: number): void {
  if (!source.length) return
  // Os pesos não mudam entre sorteios; só sai quem atingiu o limite de cópias.
  const weights = new Map(source.map(c => [c.id, Math.pow(score(c, p), CONFIG.ai_selection_sharpness)]))
  let guard = 0
  while (deck.length < Math.min(target, CONFIG.deck_size) && guard++ < 500) {
    const candidates = source.filter(c => (used.get(c.id) ?? 0) < cap)
    if (!candidates.length) return
    let total = 0
    for (const c of candidates) total += weights.get(c.id)!
    let roll = rng.randf() * total
    let picked = candidates[candidates.length - 1]
    for (const c of candidates) {
      roll -= weights.get(c.id)!
      if (roll <= 0) { picked = c; break }
    }
    deck.push(picked.id)
    used.set(picked.id, (used.get(picked.id) ?? 0) + 1)
  }
}

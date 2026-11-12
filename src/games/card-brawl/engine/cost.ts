// O Nível de uma carta (porte de scripts/data/card_cost.gd).
// Nível = custo em EXP. Calculado a partir do que a carta é; nunca digitado.
// Criaturas: corpo (ATK+DEF)/6 + metade (para cima) dos efeitos de classe e do efeito especial.
// Demais cartas: o efeito especial a peso cheio.
import { Rarity, Size, TargetFilter, TargetShape, TargetSide } from './enums'
import { creatureClasses, creatureElements, energyBonus, isCreature, isScenario, printedClassEffects, scenarioElements, scenarioEnergyBonus } from './cards'
import type { CardData, CardEffectData, TargetPatternData } from './types'

export const VEL_BY_SIZE: Record<number, number> = {
  [Size.MEDIUM]: 3, [Size.SMALL]: 3, [Size.LARGE]: 2, [Size.HUGE]: 1, [Size.GARGANTUAN]: 0,
}
export const MAX_TARGET_BONUS = 3
export const UNLIMITED_TARGETS = -1
export const CREATURE_BODY_DIVISOR = 6
export const MIN_LEVEL = 1
export const MAX_LEVEL = 20
export const RARITY_FLOORS: [number, number][] = [
  [10, Rarity.LEGENDARY], [8, Rarity.VERY_RARE], [6, Rarity.RARE], [4, Rarity.UNCOMMON], [0, Rarity.COMMON],
]
const SELF_DIRECTED_SHAPES: number[] = [TargetShape.SELF, TargetShape.PERSONAL]

export const velForSize = (size: number): number => VEL_BY_SIZE[size] ?? 3

export function rarityOfLevel(level: number): number {
  for (const [floor, rarity] of RARITY_FLOORS) if (level >= floor) return rarity
  return Rarity.COMMON
}

export interface CostBreakdown {
  body: number; size: number; class_effects: number; special_effect: number; targets: number
  side: number; filter: number; summoner: number; effects: number; creature_discount: number
  /** Classes e elementos além do principal, e energia acima do padrão (RULE_CHANGES #18). */
  classes: number; elements: number; energy: number
  raw: number; level: number
}

export function targetBonus(p: TargetPatternData | null): number {
  if (!p) return 0
  if (p.max_targets <= UNLIMITED_TARGETS) return MAX_TARGET_BONUS
  return Math.min(p.max_targets, MAX_TARGET_BONUS)
}
export function sideDiscount(p: TargetPatternData | null): number {
  if (!p) return 0
  if (SELF_DIRECTED_SHAPES.includes(p.shape)) return -1
  return p.side === TargetSide.ANY ? 0 : -1
}
export const filterDiscount = (p: TargetPatternData | null): number => (!p || p.filter === TargetFilter.ANY ? 0 : -2)
export const summonerBonus = (p: TargetPatternData | null): number => (p?.can_target_summoner ? 1 : 0)
export const effectsTerm = (effects: (CardEffectData | null)[]): number => effects.filter(e => e !== null).length

export function breakdown(card: CardData): CostBreakdown {
  const t: CostBreakdown = {
    body: 0, size: 0, class_effects: 0, special_effect: 0, targets: 0, side: 0, filter: 0, summoner: 0, effects: 0,
    creature_discount: 0, classes: 0, elements: 0, energy: 0, raw: 0, level: 0,
  }
  const creature = isCreature(card)
  if (creature) {
    t.body = Math.floor((card.atk + card.def) / CREATURE_BODY_DIVISOR)
    t.class_effects = printedClassEffects(card).length
  }
  const def = card.special_effect
  if (def) {
    t.special_effect = 1
    t.targets = targetBonus(def.pattern)
    t.side = sideDiscount(def.pattern)
    t.filter = filterDiscount(def.pattern)
    t.summoner = summonerBonus(def.pattern)
    t.effects = effectsTerm(def.effects)
  }
  if (creature) {
    const total = t.class_effects + t.special_effect + t.targets + t.side + t.filter + t.summoner + t.effects
    t.creature_discount = Math.ceil(total / 2) - total
  }
  if (creature) {
    // RULE_CHANGES #18: cada classe e cada elemento além do principal, e cada ponto de energia acima do padrão
    t.classes = creatureClasses(card).length - 1
    t.elements = creatureElements(card).length - 1
    t.energy = energyBonus(card)
  }
  if (isScenario(card)) {
    // RULE_CHANGES #19: cenários concedem energia como criaturas; extras e pontos acima de 1 custam
    t.elements = Math.max(0, scenarioElements(card).length - 1)
    t.energy = scenarioEnergyBonus(card)
  }
  t.raw = t.body + t.size + t.class_effects + t.special_effect + t.targets + t.side + t.filter + t.summoner + t.effects + t.creature_discount
    + t.classes + t.elements + t.energy
  t.level = Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, Math.round(t.raw)))
  return t
}

export const levelFor = (card: CardData): number => breakdown(card).level

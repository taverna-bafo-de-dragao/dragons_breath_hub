// Registro de cartas (id → dados) e as regras que cada tipo de carta define sobre si mesmo.
// Porte de scripts/data/{tactic,creature,spell,equipment,ability,quest,scenario}_card.gd e
// scripts/data/card_database.gd. O motor nunca lê um JSON direto: pergunta a um CardRegistry,
// o que deixa os testes registrarem cartas próprias (fixtures).
import { CONFIG, CONFIG_DEFAULTS } from './config'
import { CardType, Collection, Element, Size, COLLECTION_BY_ELEMENT, SIZE_ORDER } from './enums'
import type {
  CardData, CreatureCardData, SpellCardData, EquipmentCardData, AbilityCardData,
  QuestCardData, ScenarioCardData, EffectDefinitionData,
} from './types'

/** Máximo de efeitos de classe que uma criatura carrega (GDD §6). */
export const MAX_CLASS_EFFECTS = CONFIG_DEFAULTS.max_class_effects

export class CardRegistry {
  private cards = new Map<string, CardData>()

  constructor(source?: Record<string, CardData>) {
    if (source) for (const card of Object.values(source)) this.add(card)
  }

  add(card: CardData): void { this.cards.set(card.id, card) }
  get(id: string): CardData | null { return this.cards.get(id) ?? null }
  has(id: string): boolean { return this.cards.has(id) }
  remove(id: string): void { this.cards.delete(id) }
  all(): CardData[] { return [...this.cards.values()] }
}

// --- identificação por tipo ---------------------------------------------------------------

const TYPE_BY_CLASS: Record<string, CardType> = {
  CreatureCard: CardType.CREATURE,
  SpellCard: CardType.SPELL,
  AbilityCard: CardType.ABILITY,
  EquipmentCard: CardType.EQUIPMENT,
  ScenarioCard: CardType.SCENARIO,
  QuestCard: CardType.QUEST,
}

export function cardType(card: CardData): CardType {
  return TYPE_BY_CLASS[card.$class]
}
export const isCreature = (c: CardData | null): c is CreatureCardData => c?.$class === 'CreatureCard'
export const isSpell = (c: CardData | null): c is SpellCardData => c?.$class === 'SpellCard'
export const isEquipment = (c: CardData | null): c is EquipmentCardData => c?.$class === 'EquipmentCard'
export const isAbility = (c: CardData | null): c is AbilityCardData => c?.$class === 'AbilityCard'
export const isQuest = (c: CardData | null): c is QuestCardData => c?.$class === 'QuestCard'
export const isScenario = (c: CardData | null): c is ScenarioCardData => c?.$class === 'ScenarioCard'

// --- custo e elemento -----------------------------------------------------------------------

/** EXP para jogar a carta. Magias não gastam EXP (pagam com Energia Elemental). */
export function expCost(card: CardData): number {
  return isSpell(card) ? 0 : card.lvl
}

/** Número impresso no canto: Energia Elemental nas magias, Nível no resto. */
export function headerCost(card: CardData): number {
  return isSpell(card) ? card.elemental_energy_cost : card.lvl
}

/** Elemento da carta. Só criaturas e magias têm um (equipamentos e cenários: NONE). */
export function cardElement(card: CardData): Element {
  if (isCreature(card) || isSpell(card)) return card.element as Element
  return Element.NONE
}

/** Elemento que põe a carta numa coleção elemental (null = nenhuma). */
export function elementAffinity(card: CardData): number | null {
  if (isCreature(card) || isSpell(card) || isScenario(card)) return card.element
  if (isEquipment(card)) return card.element === Element.NONE ? null : card.element
  return null
}

/** Coleção de classe de cada classe de criatura (Marcial, Especialista, Conjurador, Guardião). */
export const COLLECTION_BY_CLASS: Record<number, number> = { 0: Collection.MARTIAL, 1: Collection.SPECIALIST, 2: Collection.CONJURER, 3: Collection.GUARDIAN }

/** Coleção básica de cada tipo de carta (a "coleção do tipo" do Godot). */
export const BASIC_COLLECTION: Record<number, number> = {
  [CardType.CREATURE]: Collection.CREATURE, [CardType.EQUIPMENT]: Collection.EQUIPMENT, [CardType.SPELL]: Collection.SPELLS,
  [CardType.SCENARIO]: Collection.SCENARIO, [CardType.ABILITY]: Collection.SKILLS, [CardType.QUEST]: Collection.QUEST,
}
/** Facções pelo nome da carta (missões de facção incluídas), como pedem os testes do Godot. */
export const FACTION_BY_NAME: [string, number][] = [['halfling', Collection.HALFLINGS], ['goblin', Collection.GOBLINS], ['lizardfolk', Collection.LIZARDFOLK]]
export const FACTION_EXTRA: Record<string, number> = { quest_the_hunt: Collection.LIZARDFOLK }

/** Classe que a carta serve: a da criatura, a que a habilidade ensina, a exigida pelo equipamento. */
export function classAffinity(card: CardData): number | null {
  if (isCreature(card)) return card.creature_class
  if (isAbility(card)) return card.target_class
  if (isEquipment(card) && card.restrict_to_class) return card.required_class
  return null
}

const MEMBERSHIP = new WeakMap<CardData, Set<number>>()

/**
 * Todas as coleções da carta. Correção de dados (RULE_CHANGES #11 e #12): quase todas as cartas
 * chegaram do Godot com a lista de coleções vazia depois das reorganizações, então a coleção
 * é deduzida da própria carta: a básica do tipo, a do elemento, a da classe e a da facção, além
 * das gravadas na carta.
 */
export function collectionsOf(card: CardData): Set<number> {
  let set = MEMBERSHIP.get(card)
  if (set) return set
  set = new Set(card.collections)
  set.add(BASIC_COLLECTION[cardType(card)])
  // criatura: todos os elementos e todas as classes dela (#18); as outras cartas, o seu
  const elements = isCreature(card) ? creatureElements(card) : [elementAffinity(card)]
  for (const element of elements) if (element !== null && COLLECTION_BY_ELEMENT[element] !== undefined) set.add(COLLECTION_BY_ELEMENT[element])
  const classes = isCreature(card) ? creatureClasses(card) : [classAffinity(card)]
  for (const cls of classes) if (cls !== null && COLLECTION_BY_CLASS[cls] !== undefined) set.add(COLLECTION_BY_CLASS[cls])
  for (const [word, col] of FACTION_BY_NAME) if (card.id.includes(word)) set.add(col)
  if (FACTION_EXTRA[card.id] !== undefined) set.add(FACTION_EXTRA[card.id])
  MEMBERSHIP.set(card, set)
  return set
}

export function isInCollection(card: CardData, collection: number): boolean {
  return collectionsOf(card).has(collection)
}

// --- criaturas ------------------------------------------------------------------------------

/** Lado do quadrado que o corpo ocupa: Pequeno/Médio 1, Grande 2, Enorme 3, Gigantesco 4. */
export function sizeExtent(size: number): number {
  switch (size) {
    case Size.LARGE: return 2
    case Size.HUGE: return 3
    case Size.GARGANTUAN: return 4
    default: return 1
  }
}

/** Todas as classes da criatura: a principal e as adicionais (RULE_CHANGES #18). */
export function creatureClasses(card: CreatureCardData): number[] {
  return [...new Set([card.creature_class, ...(card.extra_classes ?? [])])]
}
/** Todos os elementos da criatura: o principal e os adicionais. */
export function creatureElements(card: CreatureCardData): number[] {
  return [...new Set([card.element, ...(card.extra_elements ?? [])])]
}
export const hasClass = (card: CreatureCardData, cls: number): boolean => creatureClasses(card).includes(cls)

/** Energia Elemental padrão de cada elemento: o tamanho (casas por lado). */
export const defaultEnergy = (card: CreatureCardData): number => sizeExtent(card.size)

/** Energia Elemental que a criatura concede em campo, por elemento. */
export function energyGrants(card: CreatureCardData): Map<number, number> {
  const out = new Map<number, number>()
  for (const e of creatureElements(card)) {
    const custom = card.elemental_energy?.[String(e)]
    out.set(e, Math.max(0, typeof custom === 'number' ? custom : defaultEnergy(card)))
  }
  return out
}

/** Pontos de energia acima do padrão (cada um soma 1 ao CardCost). */
export function energyBonus(card: CreatureCardData): number {
  let bonus = 0
  for (const n of energyGrants(card).values()) bonus += Math.max(0, n - defaultEnergy(card))
  return bonus
}

/** Elementos de um cenário: o principal e os extras (todos concedem energia). */
export function scenarioElements(card: ScenarioCardData): number[] {
  return [...new Set([card.element, ...(card.extra_elements ?? [])])].filter(e => e !== Element.NONE)
}
/** Energia que o cenário concede a cada invocador, por elemento (padrão 1). RULE_CHANGES #19. */
export function scenarioEnergy(card: ScenarioCardData): Map<number, number> {
  const out = new Map<number, number>()
  for (const e of scenarioElements(card)) {
    const custom = card.elemental_energy?.[String(e)]
    out.set(e, Math.max(0, typeof custom === 'number' ? custom : 1))
  }
  return out
}
/** Pontos de energia acima de 1 por elemento (cada um soma 1 ao CardCost). */
export function scenarioEnergyBonus(card: ScenarioCardData): number {
  let bonus = 0
  for (const n of scenarioEnergy(card).values()) bonus += Math.max(0, n - 1)
  return bonus
}

/** Posição na escala do menor ao maior (a ordem do enum não é a do tamanho). */
export const sizeRank = (size: number): number => SIZE_ORDER[size] ?? 0

/** Efeitos de classe impressos, truncados a três. */
export function printedClassEffects(card: CreatureCardData): number[] {
  return card.class_effects.slice(0, CONFIG.max_class_effects)
}

/** Equipamento: pode ir nesta criatura? */
export function equipmentFits(item: EquipmentCardData, creature: CreatureCardData | null): boolean {
  if (!creature) return false
  if (!item.restrict_to_class) return true
  return hasClass(creature, item.required_class)
}

/** Habilidade: só na classe que ela ensina. */
export function abilityFits(ability: AbilityCardData, creature: CreatureCardData | null): boolean {
  if (!creature) return false
  return hasClass(creature, ability.target_class)
}

export function specialEffect(card: CardData | null): EffectDefinitionData | null {
  return card?.special_effect ?? null
}

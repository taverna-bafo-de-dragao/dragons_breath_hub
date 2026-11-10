// Registro de cartas (id → dados) e as regras que cada tipo de carta define sobre si mesmo.
// Porte de scripts/data/{tactic,creature,spell,equipment,ability,quest,scenario}_card.gd e
// scripts/data/card_database.gd. O motor nunca lê um JSON direto: pergunta a um CardRegistry,
// o que deixa os testes registrarem cartas próprias (fixtures).
import { CardType, Collection, Element, Size, COLLECTION_BY_ELEMENT, SIZE_ORDER } from './enums'
import type {
  CardData, CreatureCardData, SpellCardData, EquipmentCardData, AbilityCardData,
  QuestCardData, ScenarioCardData, EffectDefinitionData,
} from './types'

/** Máximo de efeitos de classe que uma criatura carrega (GDD §6). */
export const MAX_CLASS_EFFECTS = 3

export class CardRegistry {
  private cards = new Map<string, CardData>()

  constructor(source?: Record<string, CardData>) {
    if (source) for (const card of Object.values(source)) this.add(card)
  }

  add(card: CardData): void { this.cards.set(card.id, card) }
  get(id: string): CardData | null { return this.cards.get(id) ?? null }
  has(id: string): boolean { return this.cards.has(id) }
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

export function isInCollection(card: CardData, collection: number): boolean {
  if (card.collections.includes(collection)) return true
  // Correção de dados (RULE_CHANGES #11): a criatura entra na coleção da sua classe, como já
  // entrava na do seu elemento. No Godot essas quatro coleções não tinham carta nenhuma.
  if (isCreature(card) && COLLECTION_BY_CLASS[card.creature_class] === collection) return true
  const affinity = elementAffinity(card)
  if (affinity === null) return false
  return (COLLECTION_BY_ELEMENT[affinity] ?? -1) === collection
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

/** Posição na escala do menor ao maior (a ordem do enum não é a do tamanho). */
export const sizeRank = (size: number): number => SIZE_ORDER[size] ?? 0

/** Efeitos de classe impressos, truncados a três. */
export function printedClassEffects(card: CreatureCardData): number[] {
  return card.class_effects.slice(0, MAX_CLASS_EFFECTS)
}

/** Equipamento: pode ir nesta criatura? */
export function equipmentFits(item: EquipmentCardData, creature: CreatureCardData | null): boolean {
  if (!creature) return false
  if (!item.restrict_to_class) return true
  return creature.creature_class === item.required_class
}

/** Habilidade: só na classe que ela ensina. */
export function abilityFits(ability: AbilityCardData, creature: CreatureCardData | null): boolean {
  if (!creature) return false
  return creature.creature_class === ability.target_class
}

export function specialEffect(card: CardData | null): EffectDefinitionData | null {
  return card?.special_effect ?? null
}

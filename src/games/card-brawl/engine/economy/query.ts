// Busca de cartas para a coleção e o construtor de baralho (porte de CardDatabase.query).
// Os 10 eixos de filtro do Godot, mais nome, faixa de Nível e posse.
import {
  ALIGNMENT_LABELS, CARD_TYPE_LABELS, CLASS_EFFECT_LABELS, COLLECTION_LABELS, CREATURE_CLASS_LABELS,
  CREATURE_TYPE_LABELS, ELEMENT_LABELS, RARITY_LABELS, SIZE_LABELS, TRIGGER_TYPE_LABELS,
} from '../enums'
import { cardType, elementAffinity, classAffinity, collectionsOf, creatureClasses, creatureElements, headerCost, isCreature, printedClassEffects, specialEffect } from '../cards'
import type { CardData } from '../types'

export type FilterAxis = 'type' | 'element' | 'rarity' | 'collection' | 'class' | 'creature_type' | 'alignment' | 'size' | 'class_effect' | 'trigger'

export const FILTER_AXES: { key: FilterAxis; any: string; labels: Record<number, string> }[] = [
  { key: 'type', any: 'Todos os tipos', labels: CARD_TYPE_LABELS },
  { key: 'element', any: 'Todos os elementos', labels: ELEMENT_LABELS },
  { key: 'rarity', any: 'Todas as raridades', labels: RARITY_LABELS },
  { key: 'collection', any: 'Todas as coleções', labels: COLLECTION_LABELS },
  { key: 'class', any: 'Todas as classes', labels: CREATURE_CLASS_LABELS },
  { key: 'creature_type', any: 'Todos os tipos de criatura', labels: CREATURE_TYPE_LABELS },
  { key: 'alignment', any: 'Todos os alinhamentos', labels: ALIGNMENT_LABELS },
  { key: 'size', any: 'Todos os tamanhos', labels: SIZE_LABELS },
  { key: 'class_effect', any: 'Todos os efeitos', labels: CLASS_EFFECT_LABELS },
  { key: 'trigger', any: 'Todos os ativadores', labels: TRIGGER_TYPE_LABELS },
]

export interface CardQuery {
  name?: string
  minLvl?: number
  maxLvl?: number
  /** Só as que o jogador tem (precisa de `owned`). */
  ownedOnly?: boolean
  filters?: Partial<Record<FilterAxis, number>>
}

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, '').toLowerCase()

function axisMatches(card: CardData, axis: FilterAxis, value: number): boolean {
  switch (axis) {
    case 'type': return cardType(card) === value
    case 'element': return isCreature(card) ? creatureElements(card).includes(value) : elementAffinity(card) === value
    case 'rarity': return card.rarity === value
    case 'collection': return collectionsOf(card).has(value)
    case 'class': return isCreature(card) ? creatureClasses(card).includes(value) : classAffinity(card) === value
    case 'creature_type': return isCreature(card) && card.creature_type === value
    case 'alignment': return isCreature(card) && card.alignment === value
    case 'size': return isCreature(card) && card.size === value
    case 'class_effect': return isCreature(card) && printedClassEffects(card).includes(value)
    case 'trigger': return specialEffect(card)?.trigger === value
  }
}

export function queryCards(all: CardData[], q: CardQuery, owned: (id: string) => number = () => 1): CardData[] {
  const name = q.name ? fold(q.name.trim()) : ''
  const filters = Object.entries(q.filters ?? {}).filter(([, v]) => v !== undefined && v >= 0) as [FilterAxis, number][]
  return all.filter(c => {
    if (q.ownedOnly && owned(c.id) <= 0) return false
    const lvl = headerCost(c)
    if (q.minLvl !== undefined && lvl < q.minLvl) return false
    if (q.maxLvl !== undefined && lvl > q.maxLvl) return false
    if (name && !fold(c.display_name).includes(name)) return false
    return filters.every(([axis, v]) => axisMatches(c, axis, v))
  })
}

/** Ordem de exibição: Nível, depois nome. */
export const byLevelThenName = (a: CardData, b: CardData) => headerCost(a) - headerCost(b) || a.display_name.localeCompare(b.display_name)

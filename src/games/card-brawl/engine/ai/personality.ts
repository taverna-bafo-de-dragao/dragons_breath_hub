// Personalidades e perfis de oponente (porte de scripts/ai/ai_personality.gd e opponent_profile.gd).
// Os dados (7 personalidades, 29 perfis) vêm do Godot em data/ai.json.
import aiJson from '../../data/ai.json'
import { CardType } from '../enums'
import { cardType, isInCollection, type CardRegistry } from '../cards'
import type { CardData } from '../types'

export interface Personality {
  id: string
  display_name: string
  weight_enemy_hp: number
  weight_own_hp: number
  weight_board: number
  weight_own_board: number
  weight_tactics: number
  weight_status: number
  move_threshold: number
  race_threshold: number
  spread_threshold: number
  priority_creature: number
  priority_spell: number
  priority_equipment: number
  priority_ability: number
  priority_scenario: number
  priority_quest: number
  action_threshold: number
  max_candidates: number
}

export interface OpponentProfile {
  id: string
  display_name: string
  personality: Personality
  collections: number[]
}

/** A personalidade neutra (AIPersonality.balanced() no Godot). */
export const BALANCED: Personality = {
  id: 'balanced', display_name: 'Oponente',
  weight_enemy_hp: 2, weight_own_hp: 2, weight_board: 1, weight_own_board: 0, weight_tactics: 1, weight_status: 1,
  move_threshold: 1, race_threshold: 1, spread_threshold: 1,
  priority_creature: 1, priority_spell: 1, priority_equipment: 1, priority_ability: 1, priority_scenario: 1, priority_quest: 1,
  action_threshold: 0.05, max_candidates: 512,
}

const RAW = aiJson as unknown as {
  personalities: Record<string, Omit<Personality, 'id'>>
  profiles: Record<string, RawProfile>
}

/**
 * Um perfil como fica em data/ai.json. `overrides` troca parâmetros da personalidade só para este
 * oponente; `collections_current` diz que as coleções já estão na numeração atual (os perfis
 * antigos usam a numeração de antes das raças, ver legacyCollection).
 */
export interface RawProfile {
  display_name: string
  personality: string
  collections: number[]
  collections_current?: boolean
  overrides?: Partial<Omit<Personality, 'id' | 'display_name'>>
}

export const PERSONALITIES: Record<string, Personality> = Object.fromEntries(
  Object.entries(RAW.personalities).map(([id, p]) => [id, { ...BALANCED, ...p, id }]),
)

/**
 * Correção de dados (RULE_CHANGES #11): os perfis foram gravados quando as coleções elementais
 * ficavam em 23–34. Depois as raças entraram nesse lugar e os perfis ficaram apontando para
 * raças (a maioria sem cartas): "Ignar, a Fornalha" pedia Humanoides em vez de Fogo, e 10 dos
 * 29 oponentes não tinham carta nenhuma. Os números 23–34 voltam para o elemento que nomeiam.
 */
export const LEGACY_ELEMENT_OFFSET = 12
export const legacyCollection = (c: number): number => (c >= 23 && c <= 34 ? c - LEGACY_ELEMENT_OFFSET : c)

/** O perfil pronto para o jogo a partir do formato de data/ai.json. */
export function profileFromRaw(id: string, p: RawProfile): OpponentProfile {
  const base = PERSONALITIES[p.personality] ?? BALANCED
  return {
    id, display_name: p.display_name,
    collections: p.collections_current ? [...p.collections] : p.collections.map(legacyCollection),
    personality: p.overrides && Object.keys(p.overrides).length ? { ...base, ...p.overrides } : base,
  }
}

/** Os 29 oponentes. A página do Mestre troca entradas aqui ao salvar (o sorteio usa esta lista). */
export const PROFILES: OpponentProfile[] = Object.entries(RAW.profiles)
  .map(([id, p]) => profileFromRaw(id, p))
  .sort((a, b) => a.id.localeCompare(b.id))

export function priorityFor(p: Personality, type: number): number {
  switch (type) {
    case CardType.CREATURE: return p.priority_creature
    case CardType.SPELL: return p.priority_spell
    case CardType.EQUIPMENT: return p.priority_equipment
    case CardType.ABILITY: return p.priority_ability
    case CardType.SCENARIO: return p.priority_scenario
    case CardType.QUEST: return p.priority_quest
    default: return 1
  }
}

/** Cartas que o perfil pode usar: as das suas coleções (todas, se não tiver nenhuma). */
export function cardPool(profile: OpponentProfile | null, cards: CardRegistry): CardData[] {
  const all = cards.all()
  if (!profile || !profile.collections.length) return all
  return all.filter(c => profile.collections.some(col => isInCollection(c, col)))
}

export { cardType }

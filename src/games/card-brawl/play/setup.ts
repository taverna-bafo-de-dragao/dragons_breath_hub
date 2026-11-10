// Configuração de uma partida: tudo o que é preciso para reproduzi-la do zero
// (a semente, os baralhos, os nomes e o oponente). O Worker da IA monta o espelho com isto.
import cardsJson from '../data/cards.json'
import metaJson from '../data/meta.json'
import { CardRegistry } from '../engine/cards'
import { Rng } from '../engine/rng'
import { buildDeck } from '../engine/ai/deckBuilder'
import { PROFILES, type OpponentProfile } from '../engine/ai/personality'
import type { CardData } from '../engine/types'

export const CARDS = new CardRegistry(cardsJson as unknown as Record<string, CardData>)
export const STARTER_DECK: string[] = (metaJson as { starter_deck: { card_ids: string[] } }).starter_deck.card_ids

export interface MatchSetup {
  seed: number
  human: number
  decks: [string[], string[]]
  names: [string, string]
  /** Perfil do oponente (null = baralho inicial com a personalidade neutra). */
  profileId: string | null
  /** Semente do desempate da IA. */
  tieSeed: number
}

export const profileById = (id: string | null): OpponentProfile | null => PROFILES.find(p => p.id === id) ?? null

const randomSeed = () => (Math.floor(Math.random() * 0xffffffff) >>> 0) || 1

/** Partida contra `profileId` (null = sorteia um perfil, como o match_setup.gd do Godot). */
export function newSetup(profileId: string | null, playerDeck: string[] = STARTER_DECK): MatchSetup {
  const seed = randomSeed()
  const profile = profileById(profileId) ?? PROFILES[new Rng(seed).randiRange(0, PROFILES.length - 1)]
  const deck = buildDeck(profile, CARDS, new Rng(seed ^ 0x5bd1e995), STARTER_DECK)
  return {
    seed, human: 0, decks: [[...playerDeck], deck], names: ['Você', profile.display_name],
    profileId: profile.id, tieSeed: randomSeed(),
  }
}

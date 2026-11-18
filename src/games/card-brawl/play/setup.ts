// Configuração de uma partida: tudo o que é preciso para reproduzi-la do zero
// (a semente, os baralhos, os nomes e o oponente). O Worker da IA monta o espelho com isto.
import cardsJson from '../data/cards.json'
import type { MatchExtras } from '../engine/manager'
import type { RewardRules } from '../engine/economy/rewards'
import metaJson from '../data/meta.json'
import { CardRegistry } from '../engine/cards'
import { Rng } from '../engine/rng'
import { buildDeck } from '../engine/ai/deckBuilder'
import { PROFILES, type OpponentProfile, type Personality } from '../engine/ai/personality'
import type { CardData } from '../engine/types'
import { configSnapshot, type EngineConfig } from '../engine/config'
import { opponentAvatar } from './avatar'
import type { SummonerSkill } from '../engine/manager'

/** Os dados crus das cartas (o Worker da IA recebe estes, em vez de importar outra cópia). */
export const CARDS_DATA = cardsJson as unknown as Record<string, CardData>
export const CARDS = new CardRegistry(CARDS_DATA)
export const STARTER_DECK: string[] = (metaJson as { starter_deck: { card_ids: string[] } }).starter_deck.card_ids

export interface MatchSetup {
  seed: number
  human: number
  decks: [string[], string[]]
  names: [string, string]
  /** Perfil do oponente (null = baralho inicial com a personalidade neutra). */
  profileId: string | null
  /** Personalidade do oponente (cópia: o Worker não vê edições feitas na página do Mestre). */
  personality?: Personality
  /** Configuração do motor no começo da partida (o Worker aplica a mesma). */
  config?: EngineConfig
  /** Semente do desempate da IA. */
  tieSeed: number
  /** Habilidade de invocador de cada lugar (o oponente não tem). */
  skills: [SummonerSkill | null, SummonerSkill | null]
  /** Carta do avatar de cada lugar (o sprite dela aparece no painel do invocador). */
  avatars?: [string | null, string | null]
  /** Nome do baralho do jogador, para a revanche. */
  deckName: string
  /** Modo Masmorra: PV, bônus e cenário do começo (o Worker aplica os mesmos). */
  extras?: MatchExtras | null
  /** Modo Masmorra: regras da recompensa (Grupo não dá carta, EXP). */
  rewardRules?: RewardRules
  /** Fala do oponente na tela de versus (o chefe da Masmorra). */
  line?: string
}

export interface PlayerLoadout { deck: string[]; deckName: string; name: string; skill: SummonerSkill | null; avatar?: string | null }

export const profileById = (id: string | null): OpponentProfile | null => PROFILES.find(p => p.id === id) ?? null

const randomSeed = () => (Math.floor(Math.random() * 0xffffffff) >>> 0) || 1

/** Partida contra `profileId` (null = sorteia um perfil, como o match_setup.gd do Godot). */
export function newSetup(profileId: string | null, player: PlayerLoadout = { deck: STARTER_DECK, deckName: 'Baralho Inicial', name: 'Você', skill: null }): MatchSetup {
  const seed = randomSeed()
  const profile = profileById(profileId) ?? PROFILES[new Rng(seed).randiRange(0, PROFILES.length - 1)]
  const deck = buildDeck(profile, CARDS, new Rng(seed ^ 0x5bd1e995), STARTER_DECK)
  return {
    seed, human: 0, decks: [[...player.deck], deck], names: [player.name, profile.display_name],
    profileId: profile.id, personality: { ...profile.personality }, config: configSnapshot(), tieSeed: randomSeed(), skills: [player.skill, null], deckName: player.deckName,
    avatars: [player.avatar ?? null, opponentAvatar(profile)],
  }
}

// Placar de fim de partida (porte de scripts/economy/match_score.gd).
// O mesmo total vira moedas (÷5) e EXP de conta; a gravação de ambos chega com os saves (fase 5).
import { CONFIG, CONFIG_DEFAULTS } from '../config'

import type { MatchState } from '../state'
import type { Rng } from '../rng'

export const BASE = CONFIG_DEFAULTS.score_base
export const TURN_ALLOWANCE = CONFIG_DEFAULTS.score_turn_allowance
export const CARD_ALLOWANCE = CONFIG_DEFAULTS.score_card_allowance
export const HP_MULTIPLIER = CONFIG_DEFAULTS.score_hp_multiplier
export const DEFEAT_SHARE = CONFIG_DEFAULTS.score_defeat_share
export const POINTS_PER_COIN = CONFIG_DEFAULTS.points_per_coin

export interface MatchScore {
  won: boolean
  base: number
  turns: number
  speed: number
  cards: number
  economy: number
  hp: number
  survival: number
  flawless: boolean
  total: number
  coins: number
  accountExp: number
}

export function evaluateScore(state: MatchState, seat: number): MatchScore {
  const p = state.getPlayer(seat)
  const won = state.winner === seat
  const turns = state.turnNumber
  const cards = p.cardsPlayed
  const hp = Math.max(0, p.hp)
  const speed = Math.max(0, CONFIG.score_turn_allowance - turns)
  const economy = Math.max(0, CONFIG.score_card_allowance - cards)
  const survival = hp * CONFIG.score_hp_multiplier
  let total = CONFIG.score_base + speed + economy + survival
  if (!won) total = Math.floor(total * CONFIG.score_defeat_share)
  return {
    won, base: CONFIG.score_base, turns, speed, cards, economy, hp, survival,
    flawless: won && hp >= CONFIG.starting_hp, total, coins: coinsFor(total), accountExp: total,
  }
}

export const coinsFor = (points: number): number => Math.max(0, Math.floor(points / CONFIG.points_per_coin))

/** Espólio da vitória: uma carta qualquer do baralho do oponente. */
export function spoilsFrom(deck: string[], rng: Rng): string {
  return deck.length ? deck[rng.randiRange(0, deck.length - 1)] : ''
}

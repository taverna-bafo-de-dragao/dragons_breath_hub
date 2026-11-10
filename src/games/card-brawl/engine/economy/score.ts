// Placar de fim de partida (porte de scripts/economy/match_score.gd).
// O mesmo total vira moedas (÷5) e EXP de conta; a gravação de ambos chega com os saves (fase 5).
import { STARTING_HP } from '../player'
import type { MatchState } from '../state'
import type { Rng } from '../rng'

export const BASE = 150
export const TURN_ALLOWANCE = 40
export const CARD_ALLOWANCE = 20
export const HP_MULTIPLIER = 100
export const DEFEAT_SHARE = 0.25
export const POINTS_PER_COIN = 5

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
  const speed = Math.max(0, TURN_ALLOWANCE - turns)
  const economy = Math.max(0, CARD_ALLOWANCE - cards)
  const survival = hp * HP_MULTIPLIER
  let total = BASE + speed + economy + survival
  if (!won) total = Math.floor(total * DEFEAT_SHARE)
  return {
    won, base: BASE, turns, speed, cards, economy, hp, survival,
    flawless: won && hp >= STARTING_HP, total, coins: coinsFor(total), accountExp: total,
  }
}

export const coinsFor = (points: number): number => Math.max(0, Math.floor(points / POINTS_PER_COIN))

/** Espólio da vitória: uma carta qualquer do baralho do oponente. */
export function spoilsFrom(deck: string[], rng: Rng): string {
  return deck.length ? deck[rng.randiRange(0, deck.length - 1)] : ''
}

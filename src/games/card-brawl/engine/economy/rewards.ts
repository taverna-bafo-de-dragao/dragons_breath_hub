// Fecha a conta de uma partida (porte de match_rewards.gd e SummonerSkills.settle): o mesmo
// placar vira moedas e EXP de conta; a vitória rende maestria e uma carta do baralho vencido.
import { CONFIG } from '../config'
import type { MatchState } from '../state'
import type { Rng } from '../rng'

import type { PlayerProgress } from './progress'
import { evaluateScore, spoilsFrom, type MatchScore } from './score'

export interface MatchRewards extends MatchScore {
  spoils: string
  levels: number[]
  mastery: { skill: string; gained: number; tiers: number; tier: number } | null
}

/** Regras de recompensa de uma batalha da Masmorra: o Grupo não dá carta; EXP multiplicado e com bônus. */
export interface RewardRules { spoils?: boolean; expMultiplier?: number; expBonus?: number }

export function settleMatch(progress: PlayerProgress, state: MatchState, seat: number, opponentDeck: string[], rng: Rng, rules: RewardRules = {}): MatchRewards {
  const base = evaluateScore(state, seat)
  const accountExp = Math.max(0, Math.round(base.accountExp * (rules.expMultiplier ?? 1)) + (rules.expBonus ?? 0))
  const score = { ...base, accountExp }
  progress.earn(score.coins)
  const levels = progress.earnAccountExp(score.accountExp)
  let mastery: MatchRewards['mastery'] = null
  if (score.won && progress.equippedSkill) {
    const skill = progress.equippedSkill
    const tiers = progress.earnMastery(skill, CONFIG.mastery_per_win)
    mastery = { skill, gained: CONFIG.mastery_per_win, tiers, tier: progress.skillProgress(skill).tier }
  }
  let spoils = ''
  if (score.won && opponentDeck.length && rules.spoils !== false) {
    spoils = spoilsFrom(opponentDeck, rng)
    if (spoils) progress.addCard(spoils)
  }
  progress.save()
  return { ...score, spoils, levels, mastery }
}

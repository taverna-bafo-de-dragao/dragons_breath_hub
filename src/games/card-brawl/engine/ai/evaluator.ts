// Nota de um tabuleiro do ponto de vista de um lugar (porte de scripts/ai/board_evaluator.gd).
// Soma ponderada: vida, material em campo, posição tática, condições, avanço e dispersão.
import { hasClass } from '../cards'
import { CONFIG, CONFIG_DEFAULTS } from '../config'
import { ClassEffect, CreatureClass } from '../enums'
import { HEIGHT, footprintReach } from '../board'
import { isSpell, type CardRegistry } from '../cards'
import { MatchManager } from '../manager'

import * as Status from '../statuses'
import type { CreatureInstance } from '../creature'
import type { MatchState } from '../state'
import type { Personality } from './personality'

export const CREATURE_UNIT = CONFIG_DEFAULTS.ai_creature_unit
export const ELEMENTAL_ENABLER_BONUS = CONFIG_DEFAULTS.ai_elemental_enabler_bonus
export const ENGAGE_BONUS = CONFIG_DEFAULTS.ai_engage_bonus
export const KITE_BONUS = CONFIG_DEFAULTS.ai_kite_bonus
export const BODYBLOCK_BONUS = CONFIG_DEFAULTS.ai_bodyblock_bonus
export const SUMMONER_THREAT_PENALTY = CONFIG_DEFAULTS.ai_summoner_threat_penalty
export const CLUSTER_RADIUS = CONFIG_DEFAULTS.ai_cluster_radius
export const CLUSTER_PENALTY = CONFIG_DEFAULTS.ai_cluster_penalty
export const HARD_CC_FACTOR = CONFIG_DEFAULTS.ai_hard_cc_factor
export const SOFT_CC_FACTOR = CONFIG_DEFAULTS.ai_soft_cc_factor

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

export function evaluate(state: MatchState, seat: number, p: Personality, cards: CardRegistry): number {
  if (state.isOver()) {
    if (state.winner === seat) return 1000
    if (state.winner >= 0) return -1000
  }
  return hpAdvantage(state, seat, p)
    + boardControl(state, seat, p, cards) * p.weight_board
    + tacticalPosition(state, seat) * p.weight_tactics
    + statusPressure(state, seat) * p.weight_status
    + advance(state, seat, p)
    + dispersion(state, seat, p)
}

export function dispersion(state: MatchState, seat: number, p: Personality): number {
  if (Math.abs(p.spread_threshold) < 1e-9) return 0
  const standing = state.getCreatures(seat)
  let crowded = 0
  for (let i = 0; i < standing.length; i++) for (let j = i + 1; j < standing.length; j++) {
    const gap = footprintReach(standing[i].getFootprint(), standing[j].getFootprint())
    if (gap >= 0 && gap <= CONFIG.ai_cluster_radius) crowded++
  }
  return crowded ? -crowded * CONFIG.ai_cluster_penalty * p.spread_threshold / CONFIG.ai_creature_unit : 0
}

export function advance(state: MatchState, seat: number, p: Personality): number {
  const pull = p.move_threshold + p.race_threshold
  if (Math.abs(pull) < 1e-9) return 0
  const target = MatchManager.summonerRow(1 - seat)
  let total = 0
  for (const c of state.getCreatures(seat)) total += 1 - Math.abs(c.anchor.y - target) / (HEIGHT - 1)
  return total * pull / CONFIG.ai_creature_unit
}

export function hpAdvantage(state: MatchState, seat: number, p: Personality): number {
  const own = clamp01(state.getPlayer(seat).hp / CONFIG.starting_hp)
  const enemy = clamp01(state.getPlayer(1 - seat).hp / CONFIG.starting_hp)
  return own * p.weight_own_hp - enemy * p.weight_enemy_hp
}

export function boardControl(state: MatchState, seat: number, p: Personality, cards: CardRegistry): number {
  const mine = materialOf(state, seat)
  const theirs = materialOf(state, 1 - seat)
  const ownBias = mine * p.weight_own_board / Math.max(p.weight_board, 0.01)
  return mine - theirs + ownBias + elementalEnablers(state, seat, cards)
}

export function materialOf(state: MatchState, seat: number): number {
  let total = 0
  for (const c of state.getCreatures(seat)) total += creatureValue(c)
  return total
}

export function creatureValue(c: CreatureInstance): number {
  if (isDoomed(c)) return 0
  return (c.getAtk() + c.getMaxDef() + c.getLvl()) / CONFIG.ai_creature_unit * controlFactor(c)
}

/** Vai morrer da condição no próximo turno: já não conta. */
export function isDoomed(c: CreatureInstance): boolean {
  if (Status.cannotDie(c.statuses)) return false
  const perTurn = Status.damagePerTurn(c.statuses)
  return perTurn > 0 && perTurn >= c.currentDef
}

export function controlFactor(c: CreatureInstance): number {
  const noMove = Status.blocksMove(c.statuses), noAttack = Status.blocksAttack(c.statuses)
  if (noMove && noAttack) return CONFIG.ai_hard_cc_factor
  if (noMove || noAttack || Status.blocksAbilities(c.statuses)) return CONFIG.ai_soft_cc_factor
  return 1
}

/** Criaturas que dão a Energia Elemental das magias que estão na mão. */
export function elementalEnablers(state: MatchState, seat: number, cards: CardRegistry): number {
  const wanted = new Set<number>()
  for (const id of state.getPlayer(seat).hand) {
    const c = cards.get(id)
    if (isSpell(c)) wanted.add(c.element)
  }
  if (!wanted.size) return 0
  let total = 0
  for (const c of state.getCreatures(seat)) if (wanted.has(c.card.element)) total += CONFIG.ai_elemental_enabler_bonus
  return total / CONFIG.ai_creature_unit
}

export function tacticalPosition(state: MatchState, seat: number): number {
  let total = 0
  for (const c of state.getCreatures(seat)) total += engagement(state, c) + kiting(state, c) + bodyblock(state, c, seat)
  total += summonerSafety(state, seat)
  return total / CONFIG.ai_creature_unit
}

export function statusPressure(state: MatchState, seat: number): number {
  let landed = 0, suffered = 0
  for (const c of state.getCreatures(1 - seat)) landed += conditionWeight(c)
  for (const c of state.getCreatures(seat)) suffered += conditionWeight(c)
  return landed - suffered
}

function engagement(state: MatchState, c: CreatureInstance): number {
  if (!hasClass(c.card, CreatureClass.MARTIAL)) return 0
  for (const e of state.getCreatures(1 - c.ownerIndex)) {
    if (!e.canBeAttacked()) continue
    const reach = footprintReach(c.getFootprint(), e.getFootprint())
    if (reach >= 0 && reach <= c.getAttackRange()) return CONFIG.ai_engage_bonus
  }
  return 0
}

function kiting(state: MatchState, c: CreatureInstance): number {
  const reach = c.getAttackRange()
  if (reach <= 1) return 0
  for (const e of state.getCreatures(1 - c.ownerIndex)) {
    if (!e.canBeAttacked()) continue
    const gap = footprintReach(c.getFootprint(), e.getFootprint())
    if (gap < 0 || gap > reach) continue
    if (gap > e.getVel() + e.getAttackRange()) return CONFIG.ai_kite_bonus
  }
  return 0
}

function bodyblock(state: MatchState, c: CreatureInstance, seat: number): number {
  if (!c.hasClassEffect(ClassEffect.DEFENDER)) return 0
  const home = MatchManager.summonerRow(seat)
  for (const e of state.getCreatures(1 - seat)) {
    if (Math.abs(c.anchor.y - home) >= Math.abs(e.anchor.y - home)) continue
    if (Math.abs(c.anchor.x - e.anchor.x) <= c.getExtent()) return CONFIG.ai_bodyblock_bonus
  }
  return 0
}

function summonerSafety(state: MatchState, seat: number): number {
  const home = MatchManager.summonerRow(seat)
  let total = 0
  for (const e of state.getCreatures(1 - seat)) if (Math.abs(e.anchor.y - home) <= e.getVel() + e.getAttackRange()) total -= CONFIG.ai_summoner_threat_penalty
  return total
}

function conditionWeight(c: CreatureInstance): number {
  if (!c.statuses.length) return 0
  const body = (c.getAtk() + c.getMaxDef() + c.getLvl()) / CONFIG.ai_creature_unit
  let weight = (1 - controlFactor(c)) * body
  if (isDoomed(c)) weight += body
  else weight += Status.damagePerTurn(c.statuses) / CONFIG.ai_creature_unit
  return weight
}

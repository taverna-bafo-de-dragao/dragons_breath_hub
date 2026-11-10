// Nota de um tabuleiro do ponto de vista de um lugar (porte de scripts/ai/board_evaluator.gd).
// Soma ponderada: vida, material em campo, posição tática, condições, avanço e dispersão.
import { ClassEffect, CreatureClass } from '../enums'
import { HEIGHT, footprintReach } from '../board'
import { isSpell, type CardRegistry } from '../cards'
import { MatchManager } from '../manager'
import { STARTING_HP } from '../player'
import * as Status from '../statuses'
import type { CreatureInstance } from '../creature'
import type { MatchState } from '../state'
import type { Personality } from './personality'

export const CREATURE_UNIT = 10
export const ELEMENTAL_ENABLER_BONUS = 2
export const ENGAGE_BONUS = 10
export const KITE_BONUS = 15
export const BODYBLOCK_BONUS = 20
export const SUMMONER_THREAT_PENALTY = 25
export const CLUSTER_RADIUS = 2
export const CLUSTER_PENALTY = 5
export const HARD_CC_FACTOR = 0
export const SOFT_CC_FACTOR = 0.5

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
    if (gap >= 0 && gap <= CLUSTER_RADIUS) crowded++
  }
  return crowded ? -crowded * CLUSTER_PENALTY * p.spread_threshold / CREATURE_UNIT : 0
}

export function advance(state: MatchState, seat: number, p: Personality): number {
  const pull = p.move_threshold + p.race_threshold
  if (Math.abs(pull) < 1e-9) return 0
  const target = MatchManager.summonerRow(1 - seat)
  let total = 0
  for (const c of state.getCreatures(seat)) total += 1 - Math.abs(c.anchor.y - target) / (HEIGHT - 1)
  return total * pull / CREATURE_UNIT
}

export function hpAdvantage(state: MatchState, seat: number, p: Personality): number {
  const own = clamp01(state.getPlayer(seat).hp / STARTING_HP)
  const enemy = clamp01(state.getPlayer(1 - seat).hp / STARTING_HP)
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
  return (c.getAtk() + c.getMaxDef() + c.getLvl()) / CREATURE_UNIT * controlFactor(c)
}

/** Vai morrer da condição no próximo turno: já não conta. */
export function isDoomed(c: CreatureInstance): boolean {
  if (Status.cannotDie(c.statuses)) return false
  const perTurn = Status.damagePerTurn(c.statuses)
  return perTurn > 0 && perTurn >= c.currentDef
}

export function controlFactor(c: CreatureInstance): number {
  const noMove = Status.blocksMove(c.statuses), noAttack = Status.blocksAttack(c.statuses)
  if (noMove && noAttack) return HARD_CC_FACTOR
  if (noMove || noAttack || Status.blocksAbilities(c.statuses)) return SOFT_CC_FACTOR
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
  for (const c of state.getCreatures(seat)) if (wanted.has(c.card.element)) total += ELEMENTAL_ENABLER_BONUS
  return total / CREATURE_UNIT
}

export function tacticalPosition(state: MatchState, seat: number): number {
  let total = 0
  for (const c of state.getCreatures(seat)) total += engagement(state, c) + kiting(state, c) + bodyblock(state, c, seat)
  total += summonerSafety(state, seat)
  return total / CREATURE_UNIT
}

export function statusPressure(state: MatchState, seat: number): number {
  let landed = 0, suffered = 0
  for (const c of state.getCreatures(1 - seat)) landed += conditionWeight(c)
  for (const c of state.getCreatures(seat)) suffered += conditionWeight(c)
  return landed - suffered
}

function engagement(state: MatchState, c: CreatureInstance): number {
  if (c.card.creature_class !== CreatureClass.MARTIAL) return 0
  for (const e of state.getCreatures(1 - c.ownerIndex)) {
    if (!e.canBeAttacked()) continue
    const reach = footprintReach(c.getFootprint(), e.getFootprint())
    if (reach >= 0 && reach <= c.getAttackRange()) return ENGAGE_BONUS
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
    if (gap > e.getVel() + e.getAttackRange()) return KITE_BONUS
  }
  return 0
}

function bodyblock(state: MatchState, c: CreatureInstance, seat: number): number {
  if (!c.hasClassEffect(ClassEffect.DEFENDER)) return 0
  const home = MatchManager.summonerRow(seat)
  for (const e of state.getCreatures(1 - seat)) {
    if (Math.abs(c.anchor.y - home) >= Math.abs(e.anchor.y - home)) continue
    if (Math.abs(c.anchor.x - e.anchor.x) <= c.getExtent()) return BODYBLOCK_BONUS
  }
  return 0
}

function summonerSafety(state: MatchState, seat: number): number {
  const home = MatchManager.summonerRow(seat)
  let total = 0
  for (const e of state.getCreatures(1 - seat)) if (Math.abs(e.anchor.y - home) <= e.getVel() + e.getAttackRange()) total -= SUMMONER_THREAT_PENALTY
  return total
}

function conditionWeight(c: CreatureInstance): number {
  if (!c.statuses.length) return 0
  const body = (c.getAtk() + c.getMaxDef() + c.getLvl()) / CREATURE_UNIT
  let weight = (1 - controlFactor(c)) * body
  if (isDoomed(c)) weight += body
  else weight += Status.damagePerTurn(c.statuses) / CREATURE_UNIT
  return weight
}

// Ações, eventos e resultados (porte de match_action.gd, match_event.gd, action_result.gd).
// Ações e eventos são objetos simples: dá para guardar, mandar ao Worker da IA e repetir.
import { ActionType } from './enums'
import { UNAIMED } from './board'
import type { Cell } from './types'

export interface MatchAction {
  playerIndex: number
  type: ActionType
  cardId: string
  creatureId: number
  targetCreatureId: number
  targetPlayerIndex: number
  cell: Cell
  cells: Cell[]
  aimDirection: Cell
  effectCell: Cell
  payWithHp: boolean
}

function base(player: number, type: ActionType): MatchAction {
  return {
    playerIndex: player, type, cardId: '', creatureId: 0, targetCreatureId: 0, targetPlayerIndex: -1,
    cell: { x: 0, y: 0 }, cells: [], aimDirection: { x: 0, y: 0 }, effectCell: { ...UNAIMED }, payWithHp: false,
  }
}

export const Action = {
  playCard(player: number, cardId: string, cell: Cell = { x: 0, y: 0 }, extra: Partial<MatchAction> = {}): MatchAction {
    return { ...base(player, ActionType.PLAY_CARD), cardId, cell, ...extra }
  },
  move(player: number, creatureId: number, cell: Cell): MatchAction {
    return { ...base(player, ActionType.MOVE), creatureId, cell }
  },
  attack(player: number, creatureId: number, targetCreatureId: number): MatchAction {
    return { ...base(player, ActionType.ATTACK), creatureId, targetCreatureId }
  },
  attackSummoner(player: number, creatureId: number, targetPlayer: number): MatchAction {
    return { ...base(player, ActionType.ATTACK), creatureId, targetPlayerIndex: targetPlayer }
  },
  activate(player: number, creatureId: number, cell: Cell = { x: 0, y: 0 }): MatchAction {
    return { ...base(player, ActionType.ACTIVATE), creatureId, cell }
  },
  draw(player: number): MatchAction { return base(player, ActionType.DRAW) },
  discard(player: number, cardId: string): MatchAction { return { ...base(player, ActionType.DISCARD), cardId } },
  endTurn(player: number): MatchAction { return base(player, ActionType.END_TURN) },
  /** A mira pedida pelo motor; `cells`: várias casas, num Alvo Único com mais de um alvo. */
  chooseTarget(player: number, cell: Cell, cells: Cell[] = []): MatchAction { return { ...base(player, ActionType.CHOOSE_TARGET), cell, cells } },
}

export const hasEffectAim = (a: MatchAction): boolean => !(a.effectCell.x === -1 && a.effectCell.y === -1)

export const Ev = {
  MATCH_STARTED: 'match_started',
  TURN_STARTED: 'turn_started',
  TURN_ENDED: 'turn_ended',
  CARD_DRAWN: 'card_drawn',
  CARD_PLAYED: 'card_played',
  CARD_DISCARDED: 'card_discarded',
  CREATURE_SUMMONED: 'creature_summoned',
  CREATURE_MOVED: 'creature_moved',
  CREATURE_ATTACKED: 'creature_attacked',
  CREATURE_DAMAGED: 'creature_damaged',
  CREATURE_HEALED: 'creature_healed',
  CREATURE_DIED: 'creature_died',
  SUMMONER_DAMAGED: 'summoner_damaged',
  SUMMONER_HEALED: 'summoner_healed',
  EXP_CHANGED: 'exp_changed',
  STATUS_APPLIED: 'status_applied',
  STATUS_REMOVED: 'status_removed',
  CARD_ADDED: 'card_added',
  CARDS_REVEALED: 'cards_revealed',
  DECK_SHUFFLED: 'deck_shuffled',
  CREATURE_TRANSFORMED: 'creature_transformed',
  CREATURE_SWAPPED: 'creature_swapped',
  EFFECT_RESOLVED: 'effect_resolved',
  /** Um efeito de classe agiu (Proteção absorveu, Restaurar curou…): { creature_id, effect }. */
  CLASS_EFFECT_TRIGGERED: 'class_effect_triggered',
  MATCH_ENDED: 'match_ended',
} as const
export type EventType = (typeof Ev)[keyof typeof Ev]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface MatchEvent { type: EventType; data: Record<string, any> }
export const event = (type: EventType, data: Record<string, unknown> = {}): MatchEvent => ({ type, data })

export interface ActionResult { ok: boolean; reason: string; events: MatchEvent[] }
export const success = (events: MatchEvent[]): ActionResult => ({ ok: true, reason: '', events })
export const failure = (reason: string): ActionResult => ({ ok: false, reason, events: [] })
export const findEvents = (r: ActionResult, type: EventType) => r.events.filter(e => e.type === type)
export const hasEvent = (r: ActionResult, type: EventType) => r.events.some(e => e.type === type)

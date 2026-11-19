// Condições (porte de scripts/status/status_effect.gd e status_registry.gd).
// A tabela de "knobs" de cada condição vem do Godot (data/constants.json), não é transcrita.
import constants from '../data/constants.json'
import { StatusId } from './enums'

export interface StatusRow {
  label: string
  [knob: string]: number | boolean | string
}

const RAW = (constants as unknown as { StatusRegistry: { TABLE: Record<string, StatusRow>; DESCRIPTIONS: Record<string, string> } }).StatusRegistry

export const STATUS_TABLE: Record<number, StatusRow> = Object.fromEntries(
  Object.entries(RAW.TABLE).map(([k, v]) => [Number(k), v]),
)
export const STATUS_DESCRIPTIONS: Record<number, string> = Object.fromEntries(
  Object.entries(RAW.DESCRIPTIONS).map(([k, v]) => [Number(k), v]),
)

/** Uma condição aplicada numa criatura. duration -1 = permanente. */
export class StatusEffect {
  sourceCreatureId = 0
  sourcePlayer = -1
  /** A carta que aplicou (magia, equipamento, habilidade, a da criatura…); '' = não se sabe. */
  sourceCardId = ''

  constructor(
    public id: number = StatusId.NONE,
    public duration = 1,
    public stacks = 1,
    public element = -1,
  ) {}

  clone(): StatusEffect {
    const copy = new StatusEffect(this.id, this.duration, this.stacks, this.element)
    copy.sourceCreatureId = this.sourceCreatureId
    copy.sourcePlayer = this.sourcePlayer
    copy.sourceCardId = this.sourceCardId
    return copy
  }

  isPermanent(): boolean { return this.duration < 0 }
  isExpired(): boolean { return !this.isPermanent() && this.duration <= 0 }
  tick(): void { if (!this.isPermanent()) this.duration -= 1 }
  get label(): string { return statusLabel(this.id) }
}

export const statusLabel = (id: number): string => STATUS_TABLE[id]?.label ?? '?'
export const statusDescription = (id: number): string => STATUS_DESCRIPTIONS[id] ?? ''
export const hasKnob = (id: number, key: string): boolean => key in (STATUS_TABLE[id] ?? {})

function any(statuses: readonly StatusEffect[], key: string): boolean {
  return statuses.some(s => Boolean(STATUS_TABLE[s.id]?.[key]))
}
function sum(statuses: readonly StatusEffect[], key: string): number {
  let total = 0
  for (const s of statuses) total += Number(STATUS_TABLE[s.id]?.[key] ?? 0) * Math.max(1, s.stacks)
  return total
}

type S = readonly StatusEffect[]
export const blocksMove = (s: S) => any(s, 'blocks_move')
export const blocksAttack = (s: S) => any(s, 'blocks_attack')
export const blocksAbilities = (s: S) => any(s, 'blocks_abilities')
export const blocksHealing = (s: S) => any(s, 'blocks_healing')
export const isUntargetable = (s: S) => any(s, 'untargetable')
export const cannotDie = (s: S) => any(s, 'cannot_die')
export const diesWhenAttacked = (s: S) => any(s, 'dies_when_attacked')
export const swapsAtkDef = (s: S) => any(s, 'swaps_atk_def')
export const invertsHealing = (s: S) => any(s, 'inverts_healing')
export const atkModifier = (s: S) => sum(s, 'atk_delta')
export const defModifier = (s: S) => sum(s, 'def_delta')
export const incomingMagicBonus = (s: S) => sum(s, 'incoming_magic_bonus')
export const damagePerTurn = (s: S) => sum(s, 'damage_per_turn')
export const atkLossPerTurn = (s: S) => sum(s, 'atk_loss_per_turn')
export const defLossPerTurn = (s: S) => sum(s, 'def_loss_per_turn')
export const velLossPerTurn = (s: S) => sum(s, 'vel_loss_per_turn')
export const magicDamageWhenAttacked = (s: S) => sum(s, 'magic_damage_when_attacked')
export const atkLossWhenAttacked = (s: S) => sum(s, 'atk_loss_when_attacked')
export const defLossWhenAttacked = (s: S) => sum(s, 'def_loss_when_attacked')
export const atkLossPerAttack = (s: S) => sum(s, 'atk_loss_per_attack')
export const velLossPerMove = (s: S) => sum(s, 'vel_loss_per_move')
export const defLossPerMove = (s: S) => sum(s, 'def_loss_per_move')
export const summonerDamageOnDeath = (s: S) => sum(s, 'summoner_damage_on_death')

/** VEL depois das condições: um override (Contido, Enraizado...) vence; senão soma os deltas. */
export function applySpeed(statuses: S, baseVel: number): number {
  for (const s of statuses) {
    const row = STATUS_TABLE[s.id]
    if (row && 'vel_override' in row) return Math.max(0, Number(row.vel_override))
  }
  return Math.max(0, baseVel + sum(statuses, 'vel_delta'))
}

/** Deslocamento ao aplicar: >0 empurra, <0 puxa, 0 nada. */
export function displacementOnApply(id: number): number {
  const row = STATUS_TABLE[id] ?? {}
  if ('push_on_apply' in row) return Number(row.push_on_apply)
  if ('shove_on_apply' in row) return Number(row.shove_on_apply)
  return -Number(row.pull_on_apply ?? 0)
}

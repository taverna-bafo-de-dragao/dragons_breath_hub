// Efeitos de classe (porte de scripts/data/class_effect_registry.gd). A tabela vem do Godot.
// O motor nunca ramifica por efeito: pergunta aqui ("ataca à distância?", "quanto ATK ganhou?").
import constants from '../data/constants.json'
import { CLASS_EFFECT_LABELS, CreatureClass } from './enums'

export interface ClassEffectRow {
  class: number
  description: string
  [knob: string]: number | boolean | string
}

const RAW = (constants as unknown as { ClassEffectRegistry: { TABLE: Record<string, ClassEffectRow>; BASE_ATTACK_RANGE: number } }).ClassEffectRegistry

export const CLASS_EFFECT_TABLE: Record<number, ClassEffectRow> = Object.fromEntries(
  Object.entries(RAW.TABLE).map(([k, v]) => [Number(k), v]),
)
export const BASE_ATTACK_RANGE = RAW.BASE_ATTACK_RANGE

export const classEffectLabel = (e: number): string => CLASS_EFFECT_LABELS[e] ?? '?'
export const classEffectDescription = (e: number): string => CLASS_EFFECT_TABLE[e]?.description ?? ''
export const classEffectOwner = (e: number): number => CLASS_EFFECT_TABLE[e]?.class ?? CreatureClass.MARTIAL

export function effectsOfClass(cls: number): number[] {
  return Object.keys(CLASS_EFFECT_TABLE).map(Number).filter(e => CLASS_EFFECT_TABLE[e].class === cls)
}

export function sumProperty(effects: readonly number[], key: string): number {
  let total = 0
  for (const e of effects) total += Number(CLASS_EFFECT_TABLE[e]?.[key] ?? 0)
  return total
}

export function anyProperty(effects: readonly number[], key: string): boolean {
  return effects.some(e => Boolean(CLASS_EFFECT_TABLE[e]?.[key]))
}

export function attackRange(effects: readonly number[]): number {
  let best = BASE_ATTACK_RANGE
  for (const e of effects) best = Math.max(best, Number(CLASS_EFFECT_TABLE[e]?.attack_range ?? 0))
  return best
}

export const moveActions = (effects: readonly number[]) => 1 + sumProperty(effects, 'extra_moves')
export const actActions = (effects: readonly number[]) => 1 + sumProperty(effects, 'extra_attacks')
export const chargeBonus = (effects: readonly number[], cellsMoved: number) => sumProperty(effects, 'atk_per_cell_moved') * cellsMoved
export const furyBonus = (effects: readonly number[], timesDamaged: number) => sumProperty(effects, 'atk_per_damage_taken') * timesDamaged

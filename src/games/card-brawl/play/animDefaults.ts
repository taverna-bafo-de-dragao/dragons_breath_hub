// Animações padrão de cada elemento (data/animations.json): invocação, efeito, ataque e morte, cada
// uma com a folha, a linha de cor e o FPS. Valem quando a carta não tem animação própria. A página
// do Mestre (Animações) troca estes valores em memória; o patch grava o arquivo.
import { reactive } from 'vue'
import animationsJson from '../data/animations.json'
import effectAnimationsJson from '../data/effect_animations.json'
import type { AnimStep } from './animChain'

/**
 * Tipos de animação padrão de um elemento: invocação, ativação (quando o gatilho do efeito especial
 * dispara), efeito, ataque, morte e dano ao invocador (da criatura morta até o avatar).
 */
export type DefaultKind = 'summon' | 'activation' | 'effect' | 'attack' | 'death' | 'summoner_damage'
export const DEFAULT_KINDS: DefaultKind[] = ['summon', 'activation', 'effect', 'attack', 'death', 'summoner_damage']
/** Uma animação padrão: o 1º passo e os seguintes (`extra`), que tocam um depois do outro. */
export type DefaultStep = AnimStep & { extra?: AnimStep[] }
export type ElementDefaults = Record<DefaultKind, DefaultStep>

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))

/** Os padrões do arquivo (a base do Mestre e do patch). */
export const BASE_DEFAULTS: Record<string, ElementDefaults> = clone(animationsJson as unknown as Record<string, ElementDefaults>)

/** Os padrões em uso agora (o Mestre troca estes). */
export const ANIM_DEFAULTS: Record<string, ElementDefaults> = reactive(clone(BASE_DEFAULTS))

/** A animação padrão de um tipo para um elemento (Neutro quando o elemento não tem). */
export function defaultAnim(kind: DefaultKind, element: number | null | undefined): DefaultStep {
  const row = ANIM_DEFAULTS[String(element ?? 0)] ?? ANIM_DEFAULTS['0']
  return row?.[kind] ?? ANIM_DEFAULTS['0']?.[kind] ?? { animation: null, color: null, fps: null }
}

/** A sequência padrão de um tipo para um elemento: o 1º passo e os seguintes (só os que têm folha). */
export function defaultChain(kind: DefaultKind, element: number | null | undefined): AnimStep[] {
  const first = defaultAnim(kind, element)
  const { extra, ...step } = first
  return [step, ...(extra ?? []).filter(s => s?.animation)].filter(s => s.animation)
}

/** Troca os padrões de um elemento (o Mestre, ao salvar). */
export function setElementDefaults(element: number, values: ElementDefaults): void {
  ANIM_DEFAULTS[String(element)] = clone(values)
}

// --- efeitos de classe e condições (data/effect_animations.json) ----------------------------
// A animação que toca no token quando um efeito de classe age (Proteção absorve, Restaurar cura…;
// os passivos, ao entrar em campo) e quando uma condição é aplicada. O Mestre (Animações) troca
// estes valores em memória; o patch grava o arquivo.
export type EffectGroup = 'classEffects' | 'statuses'
export type EffectAnims = Record<EffectGroup, Record<string, AnimStep>>

export const BASE_EFFECT_ANIMS: EffectAnims = clone(effectAnimationsJson as unknown as EffectAnims)
export const EFFECT_ANIMS: EffectAnims = reactive(clone(BASE_EFFECT_ANIMS))

/** A animação de um efeito de classe ou condição (null = nenhuma). */
/** Dano: a animação de dano sofrido de todas as criaturas (Mestre › Animações › Condições › Dano). */
export const DAMAGE_ANIM_ID = -1

export function effectAnim(group: EffectGroup, id: number): AnimStep | null {
  const step = EFFECT_ANIMS[group][String(id)]
  return step?.animation ? step : null
}

/** Troca a animação de um efeito de classe ou condição (o Mestre, ao salvar). */
export function setEffectAnim(group: EffectGroup, id: number, step: AnimStep): void {
  EFFECT_ANIMS[group][String(id)] = clone(step)
}

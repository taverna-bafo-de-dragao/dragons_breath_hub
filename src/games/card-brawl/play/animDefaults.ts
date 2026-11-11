// Animações padrão de cada elemento (data/animations.json): invocação, efeito, ataque e morte, cada
// uma com a folha, a linha de cor e o FPS. Valem quando a carta não tem animação própria. A página
// do Mestre (Animações) troca estes valores em memória; o patch grava o arquivo.
import { reactive } from 'vue'
import animationsJson from '../data/animations.json'
import type { AnimStep } from './animChain'

export type DefaultKind = 'summon' | 'effect' | 'attack' | 'death'
export const DEFAULT_KINDS: DefaultKind[] = ['summon', 'effect', 'attack', 'death']
export type ElementDefaults = Record<DefaultKind, AnimStep>

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))

/** Os padrões do arquivo (a base do Mestre e do patch). */
export const BASE_DEFAULTS: Record<string, ElementDefaults> = clone(animationsJson as unknown as Record<string, ElementDefaults>)

/** Os padrões em uso agora (o Mestre troca estes). */
export const ANIM_DEFAULTS: Record<string, ElementDefaults> = reactive(clone(BASE_DEFAULTS))

/** A animação padrão de um tipo para um elemento (Neutro quando o elemento não tem). */
export function defaultAnim(kind: DefaultKind, element: number | null | undefined): AnimStep {
  const row = ANIM_DEFAULTS[String(element ?? 0)] ?? ANIM_DEFAULTS['0']
  return row?.[kind] ?? { animation: null, color: null, fps: null }
}

/** Troca os padrões de um elemento (o Mestre, ao salvar). */
export function setElementDefaults(element: number, values: ElementDefaults): void {
  ANIM_DEFAULTS[String(element)] = clone(values)
}

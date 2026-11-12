// Sequência de animações de uma carta (invocação, efeito ou ataque).
// O 1º passo continua nos campos de sempre (<tipo>_animation, _color, _fps), como no Godot; os
// seguintes ficam em <tipo>_animation_extra e tocam um depois do outro, cada um com folha, cor e FPS.

export type AnimKind = 'summon' | 'effect' | 'attack'

/** Um passo: a folha (res://… ; null = a padrão do jogo, só no 1º passo), a linha de cor e o FPS. */
export interface AnimStep {
  animation: string | null
  color: number | null
  fps: number | null
  /** Cor livre (#rrggbb): por cima da linha de cor. Folha: linha Branca tingida; pixelfx: a paleta. */
  tint?: string | null
}

export const ANIM_KINDS: AnimKind[] = ['summon', 'effect', 'attack']

/** Os passos da carta, na ordem. O 1º sempre existe (pode ser a padrão); os extras sem folha são ignorados. */
export function animChain(card: Record<string, any> | null | undefined, kind: AnimKind): AnimStep[] {
  if (!card) return []
  const first: AnimStep = {
    animation: card[`${kind}_animation`] ?? null,
    color: card[`${kind}_animation_color`] ?? null,
    fps: card[`${kind}_animation_fps`] ?? null,
    tint: card[`${kind}_animation_tint`] ?? null,
  }
  const extra = (Array.isArray(card[`${kind}_animation_extra`]) ? card[`${kind}_animation_extra`] : []) as AnimStep[]
  return [first, ...extra.filter(s => s && s.animation)]
}

export const newStep = (): AnimStep => ({ animation: null, color: null, fps: 15, tint: null })

/** A linha Branca das folhas: a que a cor livre tinge. */
export const WHITE_ROW = 5

/** '#rrggbb' → 0xrrggbb (null se não for uma cor). */
export function tintNumber(hex: string | null | undefined): number | null {
  return hex && /^#[0-9a-f]{6}$/i.test(hex) ? parseInt(hex.slice(1), 16) : null
}

// Sequência de animações de uma carta (invocação, efeito ou ataque).
// O 1º passo continua nos campos de sempre (<tipo>_animation, _color, _fps), como no Godot; os
// seguintes ficam em <tipo>_animation_extra e tocam um depois do outro, cada um com folha, cor e FPS.

export type AnimKind = 'summon' | 'effect' | 'attack' | 'activation'

/** Um passo: a folha (res://… ; null = a padrão do jogo, só no 1º passo), a linha de cor e o FPS. */
export interface AnimStep {
  animation: string | null
  color: number | null
  fps: number | null
  /** Cor livre (#rrggbb): por cima da linha de cor. Folha: linha Branca tingida; pixelfx: a paleta. */
  tint?: string | null
  /** Como a animação toca (Ataque, Área, Alvo, Projétil, Status); vazio = automático, pelo efeito. */
  mode?: AnimMode | null
  /** Som que toca junto com a animação ("sfx/system/hit.wav", de public/games/card-brawl-web/sfx); vazio = nenhum. */
  sound?: string | null
  /**
   * Onde a animação atinge o alvo: vazio = Padrão (como sempre: sem mirar um ponto); ou o centro, ou
   * cima, baixo, esquerda ou direita do token.
   */
  aim?: AnimAim | null
}

/** O ponto do alvo que a animação atinge (a borda do token, ou o meio dele). Sem escolha, o Padrão. */
export type AnimAim = 'center' | 'top' | 'bottom' | 'left' | 'right'
export const ANIM_AIMS: { value: AnimAim; label: string }[] = [
  { value: 'center', label: 'Centro' }, { value: 'top', label: 'Cima' }, { value: 'bottom', label: 'Baixo' },
  { value: 'left', label: 'Esquerda' }, { value: 'right', label: 'Direita' },
]
/** O deslocamento do ponto atingido a partir do centro, em frações do lado do token (-0.5 a 0.5). */
export function aimOffset(aim: AnimAim | null | undefined): { x: number; y: number } {
  switch (aim) {
    case 'top': return { x: 0, y: -0.5 }
    case 'bottom': return { x: 0, y: 0.5 }
    case 'left': return { x: -0.5, y: 0 }
    case 'right': return { x: 0.5, y: 0 }
    default: return { x: 0, y: 0 }
  }
}

/**
 * Tipos de animação, que dizem onde e como ela toca:
 * - attack: presa à criatura de origem, virada para o alvo (estocada, rajada de adagas);
 * - area: parte da origem, virada para o alvo (sopro de fogo, espinhos de gelo);
 * - target: no alvo (o padrão);
 * - projectile: voa da origem até o alvo, virada para ele (flecha, bola de fogo);
 * - status: presa ao alvo e contínua enquanto a condição durar (congelado, queimando).
 * Numa magia, a origem é o avatar do invocador.
 */
export type AnimMode = 'attack' | 'area' | 'target' | 'projectile' | 'status'
export const ANIM_MODES: { value: AnimMode; label: string; hint: string }[] = [
  { value: 'attack', label: 'Ataque', hint: 'Presa à criatura de origem, virada para o alvo.' },
  { value: 'area', label: 'Área', hint: 'Toca uma vez sobre o centro do alvo (ou do meio dos alvos), sem virar.' },
  { value: 'target', label: 'Alvo', hint: 'Toca sobre o alvo.' },
  { value: 'projectile', label: 'Projétil', hint: 'Voa da origem até o alvo.' },
  { value: 'status', label: 'Status', hint: 'Presa ao alvo, contínua enquanto a condição durar.' },
]
export const animModeLabel = (m: AnimMode): string => ANIM_MODES.find(x => x.value === m)?.label ?? m

export const ANIM_KINDS: AnimKind[] = ['summon', 'activation', 'effect', 'attack']

/** Os passos da carta, na ordem. O 1º sempre existe (pode ser a padrão); os extras sem folha são ignorados. */
export function animChain(card: Record<string, any> | null | undefined, kind: AnimKind): AnimStep[] {
  if (!card) return []
  const first: AnimStep = {
    animation: card[`${kind}_animation`] ?? null,
    color: card[`${kind}_animation_color`] ?? null,
    fps: card[`${kind}_animation_fps`] ?? null,
    tint: card[`${kind}_animation_tint`] ?? null,
    mode: card[`${kind}_animation_mode`] ?? null,
    sound: card[`${kind}_animation_sound`] ?? null,
    aim: card[`${kind}_animation_aim`] ?? null,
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

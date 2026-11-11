// Popup das partes da carta (ícone + título, e a descrição embaixo). Um só para a tela inteira:
// as cartas cortam o que passa da borda (overflow), então o popup vive fora delas (CardTipLayer).
import { reactive } from 'vue'

export interface TipContent { icon?: string; color?: string; title: string; text?: string }

export const tipState = reactive({ visible: false, x: 0, y: 0, content: null as TipContent | null })

export function showTip(e: MouseEvent, content: TipContent): void {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  tipState.content = content
  tipState.x = r.left + r.width / 2
  tipState.y = r.top
  tipState.visible = true
}

export function hideTip(): void { tipState.visible = false }

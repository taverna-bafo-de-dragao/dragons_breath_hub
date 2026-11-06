// Ícones do núcleo: SVG inline a partir dos caminhos gerados (scripts/gen-icons.mjs)
// e consultas que cada universo responde do seu jeito (títulos, capítulos, páginas).
import { PATHS } from './icons.js'
import { U } from './universe.js'

export function svg(name, { cls = 'mi', color = null, title = null } = {}) {
  const p = PATHS[name]
  if (!p) return ''
  const isFa = typeof p === 'object'
  const vb = isFa ? `0 0 ${p.w} ${p.h}` : '0 0 24 24'
  const d = isFa ? p.d : p
  const style = color ? ` style="color:${color}"` : ''
  return `<svg class="${cls}" viewBox="${vb}"${style} aria-hidden="true"${title ? ` data-t="${title}"` : ''}><path fill="currentColor" d="${d}"/></svg>`
}

export const levelIcon = lv => `numeric-${lv}-circle`

// delegam ao universo ativo (cada um tem sua relação de ícones)
// o universo pode devolver só o nome do ícone ou { icon, color } (ícone na cor do termo)
export const headingIconInfo = text => { const h = U()?.icons?.heading?.(text); return h ? (typeof h === 'string' ? { icon: h } : h) : null }
export const headingIcon = text => headingIconInfo(text)?.icon || null
export const chapterIcon = num => U()?.icons?.chapter?.(num) || null
export const pageIcon = page => U()?.icons?.page?.(page) || headingIcon(page?.title) || null

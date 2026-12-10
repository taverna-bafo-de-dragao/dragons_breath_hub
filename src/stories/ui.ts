// Campanhas: ajudas de interface comuns ao gerenciador e à Wiki dos jogadores.
import { CATEGORIES, PAGE_TYPE, PAGE_TYPES, ROLES, type Category, type Page } from './types'

export const typeLabel = (type: string) => PAGE_TYPE[type]?.label ?? type
export const roleLabel = (role?: string) => ROLES.find(r => r.id === role)?.label ?? ''
export const categoryLabel = (cat: Category) => CATEGORIES.find(c => c.id === cat)?.label ?? cat

/** Tipos agrupados por categoria, para <optgroup>. Os agrupados (planos, masmorras…) levam o grupo no nome. */
export const TYPE_GROUPS = CATEGORIES.map(cat => ({
  label: cat.label,
  types: PAGE_TYPES.filter(t => t.category === cat.id).map(t => ({ id: t.id, label: t.group && !t.label.startsWith(t.group) ? `${t.group}: ${t.label}` : t.label })),
}))

/** Rótulo curto da página nas listas: título + detalhe do tipo. */
export function pageBadge(p: Page): string {
  if (p.type === 'personagem') return roleLabel(p.role) || 'Personagem'
  if (p.type === 'cidade' && p.capital) return 'Capital'
  if (p.type === 'evento' && p.when?.label) return p.when.label
  return typeLabel(p.type)
}

export const byTitle = (a: Page, b: Page) => a.title.localeCompare(b.title)

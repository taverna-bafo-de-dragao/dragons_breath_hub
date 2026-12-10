// Utilitários de apresentação dos poderes.
import { renderInline } from '../../../core/inline.js'

export const GLYPHS = ['Ο', 'Ζ', 'Ε', 'Ι', 'Δ', 'Γ', 'Β', 'Α', 'Λ', 'Ω', 'Φ']
// CD do Teste de Sobrecarga: 10 nos Níveis de Poder 1 e 2, +2 a cada dois Níveis (18 no 9 e no 10 · Φ)
export const cdSobrecarga = n => (n > 0 ? 10 + 2 * Math.floor((n - 1) / 2) : null)
export const LETTERS = ['Ômicron', 'Zeta', 'Épsilon', 'Iota', 'Delta', 'Gama', 'Beta', 'Alfa', 'Lambda', 'Ômega', 'Fi']
export const CATEGORIES = ['Proteção', 'Percepção', 'Criação', 'Mente', 'Energia', 'Ilusão', 'Entropia', 'Transformação']
export const TAGS = {
  'Θ': { name: 'Área', short: 'Área' },
  'Κ': { name: 'Concentração', short: 'Conc.' },
  'Ψ': { name: 'Psíquico', short: 'Psíq.' },
  'Ν': { name: 'Alvos múltiplos', short: 'Alvos' },
  'Τ': { name: 'Ritual', short: 'Ritual' },
  'Ξ': { name: 'Surto (caos)', short: 'Surto' },
  'Ρ': { name: 'Resistência a Poderes', short: 'Rô' },
  'Υ': { name: 'Zona antipoder', short: 'Antipoder' }
}

export function levelLabel(lv) {
  return lv === 0 ? `Técnica · Ômicron (Ο)` : `Nível de Poder ${lv} · ${LETTERS[lv]} (${GLYPHS[lv]})`
}

export function powerFields(p) {
  const f = []
  if (p.tempo) f.push(['Tempo', p.tempo])
  if (p.alc) f.push(['Alcance', p.alc])
  if (p.dur) f.push(['Duração', p.dur])
  if (p.area) f.push(['Área (Θ)', p.area])
  if (p.atq) f.push(['Ataque', p.atq])
  if (p.teste) f.push(['Teste de Integridade', p.teste])
  if (p.dano) f.push(['Dano', p.dano])
  if (p.sigma) f.push(['Dano (Σ)', p.sigma])
  if (p.cura) f.push(['Cura', p.cura])
  return f
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function powerSummaryHtml(p) {
  const fields = powerFields(p).slice(0, 5).map(([k, v]) => `<div><span>${k}</span> ${esc(v)}</div>`).join('')
  const eff = renderInline(p.e.split('\n')[0], { plain: true })
  return `<div class="tip-k">${esc(levelLabel(p.lv))} · ${esc(p.cat)}</div><div class="tip-t">${esc(p.n)}</div><div class="tip-f">${fields}</div><p>${eff.length > 320 ? eff.slice(0, 320).replace(/<[^>]*$/, '') + '…' : eff}</p><div class="tip-h">Clique para ver a ficha completa</div>`
}

export function costFlags(p) {
  const t = (p.tempo || '').toLowerCase()
  if (t.startsWith('reação')) return 'reacao'
  if (t.startsWith('ação rápida')) return 'rapida'
  if (t.startsWith('ação')) return 'acao'
  return 'longo'
}

export const DAMAGE_TYPES = ['Ácido', 'Concussão', 'Cortante', 'Elétrico', 'Energia', 'Fogo', 'Frio', 'Necrótico', 'Perfurante', 'Psíquico', 'Radiante', 'Trovão', 'Veneno']
export function damageTypes(p) {
  const s = `${p.dano || ''} ${p.sigma || ''}`
  return DAMAGE_TYPES.filter(d => new RegExp(d, 'i').test(s))
}

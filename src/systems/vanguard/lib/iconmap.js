// Consulta da Relação de Ícones do Projeto: Vanguarda (ver scripts/gen-icons.mjs).
import { TERMS } from '../../../core/icons.js'
import { svg } from '../../../core/iconmap.js'

export { svg }

const norm = s => String(s).replace(/\s*·\s*\d.*$/, '').replace(/\s*\{ch[^}]*\}/, '').trim()

const LOWER = Object.fromEntries(Object.entries(TERMS).map(([s, t]) => [s, Object.fromEntries(Object.entries(t).map(([k, v]) => [norm(k).toLowerCase(), v]))]))
function lookup(section, term) {
  const t = TERMS[section]
  if (!t) return null
  return t[term] || t[norm(term)] || LOWER[section][norm(term).toLowerCase()] || null
}

// Ícone de um título de seção do livro (procura nas seções da relação, na ordem de prioridade).
const HEADING_SECTIONS = ['Cabeçalhos do Cap. 3 (características, Especializações etc.)', 'Tópicos (Caps. 1, 2, 4, 5, 6)', 'Cabeçalhos (ch1.md)', 'Arquétipos', 'Origens e Linhagens']
export function headingIcon(text) {
  const t = norm(text)
  for (const s of HEADING_SECTIONS) { const r = lookup(s, t); if (r) return r.i }
  // variações de título do site em relação à relação
  const alias = { 'Gerando Parâmetros': 'Gerando atributos', 'Testes de Parâmetro': 'Testes de atributo', 'Vantagem e desvantagem': 'Vantagem e desvantagem', 'Bônus de Proficiência': 'Bônus de proficiência', 'Cargas Heroicas': null, 'Treinamentos de armas': 'Treinamentos de armas' }
  if (alias[t]) for (const s of HEADING_SECTIONS) { const r = lookup(s, alias[t]); if (r) return r.i }
  if (/^Linhagens /.test(t)) return 'account-group'
  if (/^Progressão d/.test(t)) return 'table-large'
  if (t === 'Cargas Heroicas') return 'flash'
  if (t === 'Lista de poderes') return 'lightning-bolt'
  if (t === 'Visão geral') return 'book-open-page-variant'
  return null
}

export const chapterIcon = num => lookup('Capítulos', `Capítulo ${num}`)?.i || null
export const archetypeIcon = name => lookup('Arquétipos', name)?.i || null
export const originIcon = name => lookup('Origens e Linhagens', name)?.i || null
export const lineageIcon = originIcon
export const specIcon = name => lookup('Cabeçalhos do Cap. 3 (características, Especializações etc.)', name)?.i || null
export const categoryIcon = cat => lookup('Categorias de poder', cat)?.i || null
export const fieldIcon = field => lookup('Ficha de poder', field)?.i || null
export const levelIcon = lv => `numeric-${lv}-circle`
export const paramIcon = name => lookup('Parâmetros', name)?.i || null

export const DAMAGE = Object.fromEntries(Object.entries(TERMS['Tipos de dano'] || {}).map(([k, v]) => [k, { i: v.i, c: v.c }]))
export const rule = term => lookup('Termos de regra', term)

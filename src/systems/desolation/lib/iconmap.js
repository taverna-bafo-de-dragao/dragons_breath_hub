// Ícones do Desolação a partir de icons.json (capítulos, Arquétipos, perks e títulos de seção).
import ICONS from '../icons.json'

// "Arma Favorita (1º Nível)" → "arma favorita"; "Infectado (ND ¼)" → "infectado"
const norm = s => String(s || '').replace(/\s*\((?:ND [^)]*|\d+º Nível)\)\s*$/i, '').trim().toLowerCase()
const low = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.toLowerCase(), v]))
const HEAD = ICONS.headings
const ARCH = low(ICONS.archetypes)
const PERK = low(ICONS.perks)

export const chapterIcon = num => ICONS.chapters[num] || null
export const archetypeIcon = name => ARCH[norm(name)] || null
export const perkIcon = name => PERK[norm(name)] || null
export const headingIcon = text => PERK[norm(text)] || HEAD[norm(text)] || ARCH[norm(text)] || null

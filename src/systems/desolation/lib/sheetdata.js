// Dados de criação do Desolação, lidos do próprio livro (caps. 1 a 6) para a ficha não divergir do texto.
import { chapterById } from './book.js'
import { walk } from '../../../core/markdown.js'
import { plainText } from '../../../core/inline.js'
import { splitItems } from './items.js'
import { ATTR_ICON } from './terms.js'

export const ATTRS = [
  { id: 'for', name: 'Força', ab: 'FOR' }, { id: 'des', name: 'Destreza', ab: 'DES' }, { id: 'con', name: 'Constituição', ab: 'CON' },
  { id: 'int', name: 'Inteligência', ab: 'INT' }, { id: 'sab', name: 'Sabedoria', ab: 'SAB' }, { id: 'car', name: 'Carisma', ab: 'CAR' }
].map(a => ({ ...a, icon: ATTR_ICON[a.name] }))
export const ATTR_BY_AB = Object.fromEntries(ATTRS.map(a => [a.ab, a.id]))
export const ATTR_BY_NAME = Object.fromEntries(ATTRS.map(a => [a.name, a.id]))
export const ATTR = Object.fromEntries(ATTRS.map(a => [a.id, a]))

const num = s => Number(String(s).replace('−', '-').replace('+', '')) || 0
const strip = s => plainText(s).replace(/\.$/, '').trim()
function tables(capId) {
  const out = []
  for (const p of chapterById[capId].pages) walk(p.blocks, b => { if (b.t === 'table') out.push(b) })
  return out
}
const table = (capId, first, second) => tables(capId).find(t => t.head[0] === first && (!second || t.head[1] === second))
// "FOR +2, INT −2" → { for: 2, int: -2 }
const mods = s => Object.fromEntries(splitItems(s).map(x => x.trim().split(/\s+/)).filter(([ab]) => ATTR_BY_AB[ab]).map(([ab, v]) => [ATTR_BY_AB[ab], num(v)]))

// ---------- Cap. 1 ----------
export const SKILLS = table('regras', 'Perícia', 'Atributo').rows.map(r => ({ name: r[0], attr: ATTR_BY_AB[r[1]], uso: r[2] }))
export const SKILL = Object.fromEntries(SKILLS.map(s => [s.name, s]))

// ---------- Cap. 2 ----------
export const INSTINCTS = table('criacao', 'Instinto').rows.map(r => ({ name: r[0], perk: r[1], mods: mods(r[2]), save: ATTR_BY_NAME[r[3]] }))
export const AGES = (() => { const t = table('criacao', 'Idade'); return t.rows.map(r => ({ name: r[0], mods: Object.fromEntries(t.head.slice(1).map((h, i) => [ATTR_BY_AB[h], r[i + 1] === '—' ? 0 : num(r[i + 1])])) })) })()
export const BUILDS = (() => {
  const t = table('criacao', 'Porte')
  return t.rows.map(r => ({ name: r[0], die: num(r[1].replace('d', '')), blood: num(r[2]), food: num(r[3]), mods: Object.fromEntries(t.head.slice(4).map((h, i) => [ATTR_BY_AB[h], r[i + 4] === '—' ? 0 : num(r[i + 4])])) }))
})()
export const BLOOD = table('criacao', 'd100', 'Tipo').rows.map(r => {
  const [a, b] = r[0].split('–').map(x => x === '00' ? 100 : Number(x))
  return { min: a, max: b ?? a, type: r[1] }
})
export const BLOOD_TYPES = BLOOD.map(b => b.type)
export const PROGRESSION = table('criacao', 'Nível', 'Dia').rows.map(r => ({ nivel: num(r[0]), dia: num(r[1]), titulo: r[2], prof: num(r[3]), ganhos: r[4] }))
export const APT_LEVELS = [2, 6, 7, 10]
export const IMPROVE_LEVELS = [4, 8, 9]
// Arquétipos que sabem o próprio Tipo Sanguíneo na criação
export const KNOW_BLOOD = ['Médicos', 'Militares', 'Socorristas']

// ---------- Cap. 3: Arquétipos, Especialidades e perks ----------
const fichaOf = ul => Object.fromEntries((ul?.items || []).map(it => it.md.match(/^\*\*([^*]+?):\*\*\s*(.*)$/)).filter(Boolean).map(m => [m[1], m[2]]))
function perksFrom(blocks, level) {
  const out = []
  let cur = null
  for (const b of blocks) {
    if (b.t === 'h' && b.level === level && b.lvl) { cur = { name: b.text.replace(/\s*\(\d+º Nível\)$/, ''), lvl: b.lvl, blocks: [] }; out.push(cur) }
    else if (b.t === 'h' && b.level <= level) cur = null
    else if (cur) cur.blocks.push(b)
  }
  return out
}
export const ARCHETYPES = chapterById.arquetipos.pages.filter(p => p.attrs.arquetipo).map(p => {
  const ficha = fichaOf(p.blocks.find(b => b.t === 'box' && b.name === 'ficha')?.children.find(c => c.t === 'ul'))
  const i0 = p.blocks.findIndex(b => b.t === 'h' && b.level === 2 && b.text === 'Vantagens do Arquétipo')
  const i1 = p.blocks.findIndex(b => b.t === 'h' && b.level === 2 && b.text === 'Especialidades')
  const tabs = p.blocks.find(b => b.t === 'box' && b.name === 'tabs')
  const specs = []
  let cur = null
  for (const c of tabs?.children || []) {
    if (c.t === 'h' && c.level === 3) { cur = { name: c.text, id: c.id, archetype: p.title, blocks: [] }; specs.push(cur) }
    else if (cur) cur.blocks.push(c)
  }
  for (const s of specs) {
    const perfil = s.blocks.find(b => b.t === 'box' && b.name === 'perfil')
    const f = fichaOf(perfil?.children.find(c => c.t === 'ul'))
    const protKey = Object.keys(f).find(k => k.startsWith('Proteção'))
    s.img = perfil?.arg || null
    s.desc = strip(perfil?.children.find(c => c.t === 'p')?.md || '')
    s.saves = splitItems(f['Testes de Resistência']).map(x => ATTR_BY_NAME[strip(x)]).filter(Boolean)
    s.bonus = mods(strip(f['Atributos'] || ''))
    s.main = Object.entries(s.bonus).find(([, v]) => v === 4)?.[0] || 'int'
    s.skills = splitItems(f['Perícias']).map(strip)
    s.profs = splitItems(f['Proficiências']).map(strip)
    s.equip = f['Equipamento'] || ''
    s.protection = { ca: num(protKey?.match(/CA (\d+)/)?.[1] || 10), md: f[protKey] || '' }
    s.resources = f['Recursos'] || ''
    s.perks = perksFrom(s.blocks, 4)
  }
  return {
    id: p.id, name: p.title, img: p.attrs.img, skill: strip(ficha['Perícia do Arquétipo'] || ''),
    quote: strip(p.blocks.find(b => b.t === 'p')?.md || '').replace(/^"|"$/g, ''),
    perks: i0 >= 0 ? perksFrom(p.blocks.slice(i0 + 1, i1 >= 0 ? i1 : undefined), 3) : [],
    specs
  }
})
export const ARCH_BY_ID = Object.fromEntries(ARCHETYPES.map(a => [a.id, a]))
export const SPECS = ARCHETYPES.flatMap(a => a.specs.map(s => ({ ...s, arch: a.id })))

// ---------- Cap. 4: Aptidões e Talentos ----------
export const APTITUDES = []
for (const b of chapterById.aptidoes.pages[0].blocks) if (b.t === 'box' && b.name === 'cards') {
  let cur = null
  for (const c of b.children) {
    if (c.t === 'h' && c.level === 3) { cur = { name: c.text, id: c.id, desc: '', fields: {} }; APTITUDES.push(cur) }
    else if (cur && c.t === 'p' && !cur.desc) cur.desc = strip(c.md)
    else if (cur && c.t === 'ul') Object.assign(cur.fields, fichaOf(c))
  }
}
for (const a of APTITUDES) {
  const per = strip(a.fields['Perícias'] || '')
  const ch = per.match(/^escolha (\d+) entre (.+)$/i)
  a.skills = ch ? [] : splitItems(per).map(strip)
  a.choice = ch ? { n: Number(ch[1]), from: splitItems(ch[2]).map(strip) } : null
  a.weapons = splitItems(strip(a.fields['Armas'] || '')).map(strip).filter(Boolean)
  a.equip = a.fields['Equipamento'] || ''
}
export const APT_BY_NAME = Object.fromEntries(APTITUDES.map(a => [a.name, a]))

export const TALENTS = table('aptidoes', 'Talento').rows.map(r => {
  const name = strip(r[0])
  const m = strip(r[1]).match(/^\+1 em (Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma)(?: ou (Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma))?/)
  const any = /^\+1 num atributo/.test(strip(r[1]))
  return { name, md: r[1], attrs: any ? ATTRS.map(a => a.id) : m ? [m[1], m[2]].filter(Boolean).map(n => ATTR_BY_NAME[n]) : [] }
})
export const TALENT = Object.fromEntries(TALENTS.map(t => [t.name, t]))

// ---------- Cap. 6: armas e roupas ----------
const eq = chapterById.equipamento.pages[0].blocks
export const WEAPONS = []
for (const b of eq) if (b.t === 'table' && b.head[0] === 'Arma') {
  // colunas lidas pelo cabeçalho (o Arsenal ganhou Calibre e Ruído / Peso / Tam.)
  const col = name => b.head.findIndex(h => strip(h).startsWith(name))
  const c = { tipo: col('Tipo'), cal: col('Calibre'), dano: col('Dano'), crit: col('Crítico'), alc: col('Alcance'), cap: col('Cap'), rpt: col('Ruído'), props: col('Propriedades'), cat: col('Categoria'), ameaca: col('Ameaça') }
  const fire = c.cal >= 0
  for (const r of b.rows) WEAPONS.push(fire
    ? { name: r[0], price: r[1], firearm: true, type: r[c.tipo], caliber: r[c.cal], dmg: strip(r[c.dano]), crit: r[c.crit], range: strip(r[c.alc]), cap: r[c.cap], noise: c.rpt >= 0 ? r[c.rpt].split('/')[0].trim() : '', weight: c.rpt >= 0 ? Number(r[c.rpt].split('/')[1]) : null, size: c.rpt >= 0 ? Number(r[c.rpt].split('/')[2]) : null, category: r[c.cat], props: r[c.props] }
    : { name: strip(r[0]), price: r[1], firearm: false, type: r[c.cat], dmg: strip(r[c.dano]), crit: r[c.ameaca], props: r[c.props], light: /Leve/.test(r[c.props]) })
}
export const WEAPON = Object.fromEntries(WEAPONS.map(w => [w.name, w]))

// Atalhos de proficiência (Cap. 3)
export const PROF_GROUPS = {
  'Armamento Leve': ['Revólver', 'Pistola', 'Submetralhadora'],
  'Armamento Tático': ['Escopeta', 'Rifle de Assalto', 'Fuzil de Atirador'],
  'Armas Brancas': ['Armas Improvisadas', 'Armas Modificadas', 'Ferramentas Leves', 'Ferramentas Pesadas', 'Lâminas Leves', 'Lâminas Pesadas', 'Bastões Leves', 'Bastões Pesados'],
  'Arcos e Bestas': ['Arcos', 'Bestas']
}
export const expandProfs = list => new Set(list.flatMap(p => PROF_GROUPS[p] || [p]))

// Esquiva pela roupa (Cap. 6): Total, Máx. +2 ou nenhuma
export function esquivaCap(protectionMd) {
  const first = strip(splitItems(protectionMd)[0] || '').toLowerCase()
  if (/traje|armadura/.test(first)) return 0
  if (/uniforme|macacão|avental de couro/.test(first)) return 2
  return Infinity
}

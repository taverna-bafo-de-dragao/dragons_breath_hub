// Dados estruturados para a Ficha de Personagem, extraídos do próprio texto do livro.
import { chapterById, powers } from './book.js'
import { walk, levelOf } from '../../../core/markdown.js'
import { plainText } from '../../../core/inline.js'

export const PARAMS = [
  { id: 'pot', name: 'Potência', abbr: 'POT' },
  { id: 'ref', name: 'Reflexos', abbr: 'REF' },
  { id: 'res', name: 'Resistência', abbr: 'RES' },
  { id: 'log', name: 'Lógica', abbr: 'LOG' },
  { id: 'esp', name: 'Espírito', abbr: 'ESP' },
  { id: 'mag', name: 'Magnetismo', abbr: 'MAG' }
]
export const PARAM_BY_NAME = Object.fromEntries(PARAMS.map(p => [p.name, p.id]))

// perícias de combate: definem a Jogada de Ataque com arma ou desarmada
export const COMBAT_SKILLS = ['Armas Brancas', 'Luta', 'Armas de Fogo', 'Arquearia']
export const SKILLS = [
  ['Acrobacia', 'ref'], ['Adestrar Animais', 'esp'], ['Armas Brancas', 'pot'], ['Armas de Fogo', 'ref'], ['Arquearia', 'ref'], ['Atletismo', 'pot'], ['Atuação', 'mag'], ['Ciências', 'log'],
  ['Enganação', 'mag'], ['Furtividade', 'ref'], ['História', 'log'], ['Intimidação', 'mag'], ['Intuição', 'esp'],
  ['Investigação', 'log'], ['Luta', 'pot'], ['Medicina', 'esp'], ['Natureza', 'log'], ['Ocultismo', 'log'], ['Percepção', 'esp'],
  ['Persuasão', 'mag'], ['Prestidigitação', 'ref'], ['Religião', 'log'], ['Sobrevivência', 'esp'], ['Tecnologia', 'log']
].map(([name, param]) => ({ name, param, combat: COMBAT_SKILLS.includes(name) }))
const SKILL_ALIAS = { 'Lidar com Animais': 'Adestrar Animais' }
const normSkill = s => SKILL_ALIAS[s.trim()] || s.trim()

const NUMWORD = { uma: 1, um: 1, duas: 2, dois: 2, três: 3, quatro: 4, cinco: 5 }
const allLevels = text => (String(text).match(/(\d+)º/g) || []).map(n => parseInt(n))
const splitList = s => s.replace(/\.$/, '').split(/,\s*|\s+e\s+|\s+ou\s+/).map(x => x.trim()).filter(Boolean)

// ---------- Linhagens ----------
export const ORIGINS = chapterById.origens.pages.filter(p => p.attrs.img).map(p => {
  const lineages = []
  const movement = {}
  walk(p.blocks, b => { if (b.t === 'table' && b.kind === 'linhagens') for (const r of b.rows) movement[r[0]] = r[2] })
  for (const b of p.blocks) if (b.t === 'box' && b.name === 'cards') {
    let cur = null
    for (const c of b.children) {
      if (c.t === 'h' && c.level === 3) { cur = { name: c.text, origin: p.title, blocks: [], movement: movement[c.text] || '—' }; lineages.push(cur) }
      else if (cur) cur.blocks.push(c)
    }
  }
  for (const l of lineages) {
    const first = l.blocks.find(b => b.t === 'p')
    l.concept = first ? plainText(first.md).split('.')[0] + '.' : ''
    l.text = l.blocks.map(b => b.md || (b.items || []).map(i => i.md).join(' ')).join(' ')
    const vn = l.text.match(/Visão Noturna\.\*\*\s*(\d+) m/)
    l.darkvision = vn ? Number(vn[1]) : 0
    l.ac = (l.text.match(/(?:Sem armadura, tem CA|Tem CA) (\d+)(?: base)?(?: \+ (Reflexos|Resistência))?/) || []).slice(1)
    l.variants = splitVariants(l.blocks)
  }
  return { id: p.id, name: p.title, cor: p.attrs.cor, img: p.attrs.img, lineages }
})
export const LINEAGES = ORIGINS.flatMap(o => o.lineages)

// Variantes de Linhagem: parágrafos "**Variante X.**", tabela com coluna "Variante"
// ou lista após "A variante soma um efeito:" / "Escolha um:". Cada variante guarda
// o bloco de origem (src) para manter a ordem dos traços.
function splitVariants(blocks) {
  const out = []
  blocks.forEach((b, i) => {
    const m = b.t === 'p' && b.md.match(/^\*\*(Variante [^*]+?)\.?\*\*/)
    if (m) out.push({ id: m[1].trim(), name: m[1].replace(/^Variante /, '').trim(), src: b, blocks: [b] })
    else if (b.t === 'table' && /^Variante$/i.test(b.head[0])) {
      for (const r of b.rows) out.push({ id: r[0], name: r[0], src: b, blocks: [{ ...b, rows: [r] }], grants: b.head.slice(1).map((h, k) => ({ lvl: parseInt(h) || 1, name: r[k + 1] })) })
    } else if (b.t === 'ul' && i > 0 && blocks[i - 1].t === 'p' && /(variante soma um efeito|Escolha um):\s*$/i.test(blocks[i - 1].md)) {
      for (const it of b.items) {
        const n = it.md.match(/^\*\*([^*:]+):?\*\*/)
        if (n) out.push({ id: n[1].trim(), name: n[1].trim(), src: b, blocks: [{ ...b, items: [it] }] })
      }
    }
  })
  return out.length >= 2 ? out : []
}

// Traços concedidos: os comuns mais os da variante escolhida (nenhuma variante se não houver escolha)
export function lineageBlocks(lin, variantId) {
  if (!lin) return []
  if (!lin.variants.length) return lin.blocks
  const srcs = new Set(lin.variants.map(v => v.src))
  const chosen = lin.variants.find(v => v.id === variantId)
  return lin.blocks.flatMap(b => !srcs.has(b) ? [b] : chosen && chosen.src === b ? chosen.blocks : [])
}

// ---------- Arquétipos ----------
function featureGroups(blocks) {
  // agrupa blocos em seções por h2/h3
  const out = []
  let h2 = null, cur = null
  for (const b of blocks) {
    if (b.t === 'h' && b.level === 2) { h2 = b.text; cur = null; continue }
    if (b.t === 'h' && b.level === 3) { cur = { h2, name: b.text, ch: b.ch, lvl: b.lvl, levels: allLevels(b.text), blocks: [] }; out.push(cur); continue }
    if (cur) cur.blocks.push(b)
  }
  return out
}

function parseSpec(head, blocks) {
  const feats = []
  let cur = null
  const extra = []
  for (const b of blocks) {
    if (b.t === 'p') {
      const m = b.md.match(/^\*\*([^*]+?)\.\*\*\s*(.*)$/) || b.md.match(/^\*\*([^*]+?)\*\*\s*(.*)$/)
      const lv = m ? levelOf(m[1]) : null
      if (m && lv) {
        const name = m[1].replace(/\s*\(\d+º[^)]*\)/, '').replace(/\s*\(\{ch[^}]*\}\)/, '').trim()
        const ch = (m[1].match(/\{ch\s*([^}]*)\}/) || [])[1] || null
        cur = { name, lvl: lv, levels: allLevels(m[1]), ch, md: [m[2]] }
        feats.push(cur)
        continue
      }
    }
    if (cur) cur.md.push(b.md || (b.items || []).map(i => '- ' + i.md).join('\n') || (b.t === 'table' ? '[tabela]' : ''))
    else if (b.t === 'p') extra.push(b.md)
    if (b.t === 'table' && /Poderes|NP/.test(b.head.join(' '))) {
      const tbl = { head: b.head, rows: b.rows }
      ;(feats.powerTables ||= []).push(tbl)
    }
  }
  return { name: head.text, id: head.id, img: head.attrs?.img, intro: extra.join(' '), features: feats, powerTables: feats.powerTables || [] }
}

export const ARCHETYPES = chapterById.arquetipos.pages.filter(p => p.attrs.arquetipo).map(p => {
  const a = { id: p.id, name: p.title, img: p.attrs.img, ficha: {}, prof: {}, power: {}, prog: null, features: [], specs: [] }
  walk(p.blocks, (b, ctx) => {
    if (b.t === 'box' && b.name === 'ficha') for (const c of b.children) if (c.t === 'ul') for (const it of c.items) {
      const m = it.md.match(/^\*\*([^*:]+):\*\*\s*(.*)$/); if (m) a.ficha[m[1]] = m[2]
    }
    if (b.t === 'table' && b.kind === 'progressao' && !a.prog) a.prog = { head: b.head, rows: b.rows }
    if (b.t === 'box' && b.name === 'tabs') {
      let head = null, buf = []
      const flush = () => { if (head) a.specs.push(parseSpec(head, buf)); buf = [] }
      for (const c of b.children) { if (c.t === 'h' && c.level === 3) { flush(); head = c } else buf.push(c) }
      flush()
    }
  })
  // listas de "Características do Arquétipo" e "Uso de Poderes"
  for (const b of p.blocks) if (b.t === 'ul') for (const it of b.items) {
    const m = it.md.match(/^\*\*([^*:]+):\*\*\s*(.*)$/)
    if (!m) continue
    const [, k, v] = m
    if (['Pontos de Vida', 'Níveis seguintes', 'Matriz de Vitalidade'].includes(k)) a.prof[k] = v
    else if (['Treinamentos', 'Ferramentas', 'Integridade', 'Perícias', 'Perícias de combate'].includes(k)) a.prof[k] = v
    else if (['Parâmetro de poder', 'CD de Poder', 'Jogada de Ataque de Poder', 'Técnicas', 'Poderes preparados', 'Poderes conhecidos', 'Técnicas e conhecidos'].includes(k)) a.power[k] = v
  }
  a.die = Number((a.prof['Matriz de Vitalidade'] || a.ficha['Matriz de Vitalidade'] || 'd8').replace(/\D/g, '')) || 8
  a.hpBase = Number((a.prof['Pontos de Vida'] || '').match(/\d+/)?.[0]) || 3 * a.die
  a.hpPer = Number((a.prof['Níveis seguintes'] || '').match(/\d+/)?.[0]) || a.die
  a.saves = (a.prof['Integridade'] || a.ficha['Testes de Integridade'] || '').split(/\s+e\s+|,\s*/).map(s => PARAM_BY_NAME[s.trim()]).filter(Boolean)
  a.trainings = (a.prof['Treinamentos'] || '').split('.')[0].split(/,\s*|\s+e\s+/).map(s => s.trim()).filter(Boolean)
  a.combatSkills = (a.prof['Perícias de combate'] || '').split(/,\s*|\s+e\s+/).map(s => s.trim()).filter(Boolean)
  a.tools = a.prof['Ferramentas'] || 'nenhuma'
  const per = a.prof['Perícias'] || ''
  const cm = per.match(/escolha (\w+) entre (.*)$/i)
  if (cm) a.skillChoice = { n: NUMWORD[cm[1].toLowerCase()] || 2, from: splitList(cm[2]).map(normSkill) }
  else { const q = per.match(/^(\w+) quaisquer/i); a.skillChoice = { n: q ? NUMWORD[q[1].toLowerCase()] || 3 : 2, from: SKILLS.map(s => s.name) } }
  a.powerParam = PARAM_BY_NAME[(a.power['Parâmetro de poder'] || '').trim()] || null
  a.specLevel = Number((a.ficha['Especialização'] || '2').match(/\d+/)?.[0]) || 3
  a.features = featureGroups(p.blocks).filter(f => f.lvl && f.h2 !== 'Especializações' && !/^Especializaç/.test(f.h2 || ''))
  const evo = a.features.find(f => /^Evolução/.test(f.name))
  a.evoLevels = evo ? evo.levels : [4, 7, 10]
  return a
})
export const ARCH_BY_ID = Object.fromEntries(ARCHETYPES.map(a => [a.id, a]))

// Valor de uma coluna da tabela de progressão num nível
export function progValue(a, level, colRe) {
  if (!a?.prog) return null
  const ci = a.prog.head.findIndex(h => colRe.test(h))
  if (ci < 0) return null
  const row = a.prog.rows.find(r => Number(r[0]) === level)
  return row ? row[ci] : null
}

// ---------- Antecedentes e Talentos ----------
const criacao = chapterById.criacao.pages[0]
export const BACKGROUNDS = []
const bgFeat = {}
export const TALENTS = []
{
  let h2 = null, h3 = null
  for (const b of criacao.blocks) {
    if (b.t === 'h') { if (b.level === 2) { h2 = b.text; h3 = null } else h3 = b.text; continue }
    if (b.t === 'table' && h2 === 'Antecedentes') for (const r of b.rows) BACKGROUNDS.push({ name: r[0], skills: r[1].split(/,\s*/).map(normSkill), tool: r[2], feature: r[3] })
    if (b.t === 'box' && b.name === 'grid') for (const c of b.children) if (c.t === 'ul') for (const it of c.items) {
      const m = it.md.match(/^\*\*([^*]+?)(?: \(\{ch[^}]*\}\))?\.\*\*\s*(.*)$/)
      if (!m) continue
      if (h3 === 'Características dos Antecedentes') bgFeat[m[1]] = it.md
      else if (h2 === 'Talentos') TALENTS.push({ name: m[1], md: it.md })
    }
  }
  for (const bg of BACKGROUNDS) bg.featureMd = bgFeat[bg.feature] || ''
}

// ---------- Equipamento ----------
const equip = chapterById.equipamento.pages[0]
export const WEAPON_TRAININGS = ['Armamento Leve', 'Armamento Tático', 'Armamento Pesado']
// Treinamento de cada categoria de proteção (coluna Tipo: "Média (Proteção Tática)")
export const armorTraining = a => (a?.type.match(/\(([^)]+)\)/) || [])[1] || 'Proteção Leve'
export const ARMORS = []
export const WEAPONS = []
{
  let h3 = null
  for (const b of equip.blocks) {
    if (b.t === 'h') { h3 = b.text; continue }
    if (b.t !== 'table') continue
    if (b.head[0] === 'Armadura') for (const r of b.rows) {
      const m = r[2].match(/^(\+)?(\d+)(?: \+ Ref)?(?: \(máx\. (\d+)\))?/)
      ARMORS.push({ name: r[0], type: r[1], shield: r[2].startsWith('+'), base: Number(m?.[2] || 10), addRef: /\+ Ref/.test(r[2]), maxRef: m?.[3] ? Number(m[3]) : null, pot: r[3], stealth: r[4], price: r[6] })
    }
    if (b.head[0] === 'Arma') {
      const training = WEAPON_TRAININGS.includes(h3) ? h3 : 'Armamento Pesado'
      for (const r of b.rows) {
        const props = r[2]
        const ranged = /Munição/.test(props)
        // perícia do ataque: arcos, bestas, lançadores, fundas e zarabatanas usam Arquearia; o resto à distância, Armas de Fogo
        const skill = !ranged ? 'Armas Brancas' : /arco|besta|lançador|funda|zarabatana/i.test(r[0]) ? 'Arquearia' : 'Armas de Fogo'
        WEAPONS.push({ name: r[0], dmg: r[1], props, training, ranged, skill, finesse: /Acuidade/i.test(props), price: r[4] })
      }
    }
  }
}

export { powers }

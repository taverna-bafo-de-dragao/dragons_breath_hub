// Fichas de personagem: criação, cálculo dos valores derivados e persistência local.
import { reactive, watch } from 'vue'
import { PARAMS, SKILLS, ARCH_BY_ID, LINEAGES, BACKGROUNDS, ARMORS, WEAPONS, TALENTS, progValue, lineageBlocks } from './sheetdata.js'
import { modOf, profOf } from '../../../core/dice.js'

const KEY = 'vg.fichas'
function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }

export const sheets = reactive(load())
watch(sheets, v => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* indisponível */ } }, { deep: true })

const uid = () => Math.random().toString(36).slice(2, 10)

export function blankSheet() {
  return {
    id: uid(), criada: Date.now(), etapa: 1,
    conceito: '', nome: '', civil: '', jogador: '', nivel: 1, xp: 0,
    origem: '', linhagem: '', linhagemVariante: '', arquetipo: '', espec: '', antecedente: '',
    base: { pot: 8, ref: 8, res: 8, log: 8, esp: 8, mag: 8 }, metodo: 'compra', rolados: [],
    bonusModo: '2-1', bonus2: '', bonus1: '', bonus111: [],
    evolucoes: {}, talentosExtra: [],
    periciasArq: [], periciasExtra: [], especialista: [], integridadeExtra: [],
    armadura: '', escudo: false, defesa: 'base', caBonus: 0, deslocExtra: 0,
    armas: [], poderes: [],
    itens: [], notasEquip: '',
    pvAtual: null, pvTemp: 0, cargasGastas: 0, exaustao: 0, condicoes: [], estab: { s: 0, f: 0 },
    aparencia: '', motivacao: '', codigo: '', vinculos: '', notas: ''
  }
}

export function createSheet() { const s = blankSheet(); sheets.unshift(s); return s }
export function duplicateSheet(s) { const c = JSON.parse(JSON.stringify(s)); c.id = uid(); c.criada = Date.now(); c.nome = (s.nome || 'Herói') + ' (cópia)'; sheets.unshift(c); return c }
export function deleteSheet(id) { const i = sheets.findIndex(s => s.id === id); if (i >= 0) sheets.splice(i, 1) }
export function importSheet(obj) { const s = { ...blankSheet(), etapa: 99, ...obj, id: uid() }; sheets.unshift(s); return s }

// ---------- cálculos ----------
export const XP_TABLE = [0, 900, 6500, 23000, 48000, 85000, 120000, 165000, 225000, 305000]
export const levelForXp = xp => { let l = 1; XP_TABLE.forEach((t, i) => { if (xp >= t) l = i + 1 }); return l }

export function derive(s) {
  const arch = ARCH_BY_ID[s.arquetipo] || null
  const lin = LINEAGES.find(l => l.name === s.linhagem) || null
  const linVariant = lin?.variants.find(v => v.id === s.linhagemVariante) || null
  const linBlocks = lineageBlocks(lin, s.linhagemVariante)
  const bg = BACKGROUNDS.find(b => b.name === s.antecedente) || null
  const L = Math.min(10, Math.max(1, Number(s.nivel) || 1))
  const prof = profOf(L)

  // Parâmetros finais: base + Linhagem + Evoluções
  const val = { ...s.base }
  const bonus = Object.fromEntries(PARAMS.map(p => [p.id, 0]))
  if (s.bonusModo === '2-1') { if (s.bonus2) bonus[s.bonus2] += 2; if (s.bonus1 && s.bonus1 !== s.bonus2) bonus[s.bonus1] += 1 }
  else if (s.bonusModo === '1-1-1') for (const p of new Set(s.bonus111)) if (p) bonus[p] += 1
  else if (s.bonusModo === '2') { if (s.bonus2) bonus[s.bonus2] += 2 }
  const evoLevels = (arch?.evoLevels || [4, 7, 10]).filter(l => l <= L)
  const evoBonus = Object.fromEntries(PARAMS.map(p => [p.id, 0]))
  const talents = []
  for (const lv of evoLevels) {
    const e = s.evolucoes[lv]
    if (!e) continue
    if (e.tipo === '+2' && e.a) evoBonus[e.a] += 2
    else if (e.tipo === '+1+1') { if (e.a) evoBonus[e.a] += 1; if (e.b) evoBonus[e.b] += 1 }
    else if (e.tipo === 'talento' && e.talento) talents.push(e.talento)
  }
  const final = {}
  for (const p of PARAMS) final[p.id] = Math.min(Math.min(20, (Number(val[p.id]) || 0) + bonus[p.id]) + evoBonus[p.id], 20)
  const mod = Object.fromEntries(PARAMS.map(p => [p.id, modOf(final[p.id])]))

  // Integridade e perícias
  const saveProf = new Set([...(arch?.saves || []), ...s.integridadeExtra])
  const saves = PARAMS.map(p => ({ ...p, prof: saveProf.has(p.id), total: mod[p.id] + (saveProf.has(p.id) ? prof : 0) }))
  const bgSkills = new Set(bg?.skills || [])
  const combatSkills = new Set(arch?.combatSkills || [])
  const skillProf = new Set([...bgSkills, ...combatSkills, ...s.periciasArq, ...s.periciasExtra])
  const skills = SKILLS.map(k => {
    const has = skillProf.has(k.name)
    const exp = has && s.especialista.includes(k.name)
    return { ...k, prof: has, exp, fromBg: bgSkills.has(k.name), fromArch: combatSkills.has(k.name), total: mod[k.param] + (has ? (exp ? 2 * prof : prof) : 0) }
  })
  const percepcao = skills.find(k => k.name === 'Percepção')
  const passiva = 10 + percepcao.total

  // PV
  const die = arch?.die || 8
  const hpExtra = (/Variante Resistente/.test(s.linhagemVariante || '') ? L : 0) + (talents.includes('Duro de Matar') || s.talentosExtra.includes('Duro de Matar') ? 2 * L : 0)
  const pvMax = 3 * die + mod.res + (L - 1) * (die + mod.res) + hpExtra

  // CA
  const armor = ARMORS.find(a => a.name === s.armadura && !a.shield) || null
  let ca, caFormula
  if (armor) {
    const r = armor.addRef ? (armor.maxRef != null ? Math.min(mod.ref, armor.maxRef) : mod.ref) : 0
    ca = armor.base + r; caFormula = `${armor.name}: ${armor.base}${armor.addRef ? ' + REF' + (armor.maxRef != null ? ` (máx. ${armor.maxRef})` : '') : ''}`
  } else {
    const opt = defenseOptions(s, arch, lin).find(o => o.id === s.defesa) || defenseOptions(s, arch, lin)[0]
    ca = opt.calc(mod); caFormula = opt.label
  }
  const shieldOk = s.escudo && s.defesa !== 'artista'
  if (shieldOk) ca += 2
  ca += Number(s.caBonus) || 0

  // Poderes
  const npMax = Number(progValue(arch, L, /^(Nível máx\.|NP máximo)$/)) || null
  const tecnicas = Number(progValue(arch, L, /^Téc\.$/)) || null
  // Uso de Poderes padronizado: poderes conhecidos ou preparados = nível + modificador do Parâmetro de poder (mínimo 1)
  const powKnown = !!(arch?.power['Poderes conhecidos'] || arch?.power['Técnicas e conhecidos'])
  const pp = arch?.powerParam
  const cdPoder = pp ? 8 + prof + mod[pp] : null
  const atqPoder = pp ? prof + mod[pp] : null
  const nPoderes = pp && npMax ? Math.max(1, L + mod[pp]) : null
  const poderesN = powKnown ? nPoderes : null
  const preparados = powKnown ? null : nPoderes
  const tecnicasN = tecnicas || null

  // Deslocamento
  const extraMov = lin?.movement && lin.movement !== '—' ? lin.movement : ''
  const desloc = 9 + (Number(s.deslocExtra) || 0)

  // Armas
  const trainings = new Set(arch?.trainings || [])
  const skillTotal = name => skills.find(k => k.name === name)
  const attacks = s.armas.map(name => {
    const w = WEAPONS.find(x => x.name === name)
    if (!w) return null
    const m = w.finesse ? Math.max(mod.pot, mod.ref) : w.ranged ? mod.ref : mod.pot
    const trained = trainings.has(w.training)
    const sk = skillTotal(w.skill)
    const dice = (w.dmg.match(/^\d+d\d+|^\d+/) || ['1'])[0]
    // ataque: Parâmetro + Bônus de Proficiência se proficiente na perícia de combate; sem o Treinamento, Desvantagem
    return { ...w, bonus: m + (sk?.prof ? prof : 0), skillProf: !!sk?.prof, trained, dmgExpr: `${dice}${m >= 0 ? '+' : ''}${m}`, type: w.dmg.replace(/^[\dd]+ (de )?/, '') }
  }).filter(Boolean)

  // Características por nível
  const feats = (arch?.features || []).filter(f => f.lvl <= L)
  const spec = arch?.specs.find(x => x.name === s.espec) || null
  const specFeats = (spec?.features || []).filter(f => f.lvl <= L)

  return {
    arch, lin, linVariant, linBlocks, preparados, tecnicasN, bg, spec, L, prof, final, bonus, evoBonus, mod, saves, skills, passiva, die, pvMax, ca, caFormula, shieldOk,
    npMax, tecnicas, poderesN, cdPoder, atqPoder, pp, desloc, extraMov, attacks, feats, specFeats, evoLevels, talents,
    cargas: 5 + L, iniciativa: mod.ref, specUnlocked: L >= (arch?.specLevel || 2)
  }
}

export function defenseOptions(s, arch, lin) {
  const opts = [{ id: 'base', label: 'Sem armadura: 10 + REF', calc: m => 10 + m.ref }]
  if (arch?.id === 'furia-incontrolavel') opts.push({ id: 'pele', label: 'Pele Resistente: 10 + REF + RES', calc: m => 10 + m.ref + m.res })
  if (arch?.id === 'artista-marcial') opts.push({ id: 'artista', label: 'Defesa sem Armadura: 10 + REF + ESP', calc: m => 10 + m.ref + m.esp })
  if (s.espec === 'Energia Elemental') opts.push({ id: 'couraca', label: 'Couraça Elemental: 13 + REF', calc: m => 13 + m.ref })
  if (lin?.ac?.length) {
    const [base, par] = lin.ac
    const id = par === 'Resistência' ? 'res' : 'ref'
    opts.push({ id: 'linhagem', label: `${lin.name}: ${base}${par ? ' + ' + (par === 'Resistência' ? 'RES' : 'REF') : ''}`, calc: m => Number(base) + (par ? m[id] : 0) })
  }
  return opts
}

export { PARAMS, SKILLS, ARCH_BY_ID, LINEAGES, BACKGROUNDS, ARMORS, WEAPONS, TALENTS }

// ---------- poderes concedidos (Especialização e Linhagem) ----------
import { powers as ALL_POWERS } from './book.js'
const POWER_NAMES = new Set(ALL_POWERS.map(p => p.n))
const POWER_SCAN = new RegExp('(?<![\\p{L}])(' + [...POWER_NAMES].sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}])', 'gu')
const IGNORE_IN_TEXT = new Set(['Voo', 'Visão Noturna', 'Telepatia', 'Teia', 'Escuridão'])

export function grantedPowers(s, d) {
  const out = []
  const seen = new Set()
  const add = (name, source, ok, note) => {
    const n = name.replace(/\s*\(.*\)$/, '').trim()
    if (!POWER_NAMES.has(n)) return
    const key = n + '|' + source
    if (seen.has(key)) return
    seen.add(key); out.push({ name: n, source, ok, note })
  }
  // tabelas de poderes da Especialização
  for (const t of d.spec?.powerTables || []) {
    if (t.head.some(h => /Téc\./.test(h))) continue
    const byNp = /^NP$/.test(t.head[0])
    for (const r of t.rows) {
      const req = r[0]
      const n = req === 'Técnica' ? 0 : parseInt(req)
      const ok = byNp ? (n === 0 || (d.npMax || 0) >= n) : d.L >= n
      const note = byNp ? (n === 0 ? 'Técnica' : `NP ${n}`) : `${n}º nível`
      r.slice(1).forEach((cell, ci) => {
        const col = t.head[ci + 1]
        for (const nm of cell.split(/,\s*/)) add(nm, d.spec.name + (col && col !== 'Poderes' ? ` (${col})` : ''), ok, note)
      })
    }
  }
  // poderes citados nos traços da Linhagem e nas características da Especialização
  const scan = (text, source, lvlOk = true, note = '') => {
    for (const m of String(text).matchAll(POWER_SCAN)) if (!IGNORE_IN_TEXT.has(m[1])) add(m[1], source, lvlOk, note)
  }
  if (d.lin) {
    const src = 'Linhagem ' + d.lin.name + (d.linVariant ? ' · ' + d.linVariant.name : '')
    if (d.linVariant?.grants) for (const g of d.linVariant.grants) add(g.name, src, d.L >= g.lvl, g.lvl + 'º nível')
    else for (const b of d.linBlocks) {
      const txt = b.md || (b.items || []).map(i => i.md).join(' ') || (b.rows || []).flat().join(' ')
      for (const m of String(txt).matchAll(POWER_SCAN)) {
        if (IGNORE_IN_TEXT.has(m[1])) continue
        const sentence = txt.slice(Math.max(txt.lastIndexOf('.', m.index), txt.lastIndexOf(';', m.index)) + 1, m.index)
        const lv = Number(sentence.match(/(?:no|do) (\d+)º/)?.[1]) || 1
        add(m[1], src, d.L >= lv, lv + 'º nível')
      }
    }
  }
  for (const f of d.spec?.features || []) if (/Aprende|Conhece|ganha|Ganha/.test(f.md.join(' '))) scan(f.md.join(' '), d.spec.name + ' · ' + f.name, d.L >= f.lvl, `${f.lvl}º nível`)
  return out
}

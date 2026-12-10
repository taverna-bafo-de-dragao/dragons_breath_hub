// Fichas de sobrevivente do Desolação: criação, valores derivados (Cap. 1 e 2) e persistência local.
import { reactive, watch } from 'vue'
import { ATTRS, SKILLS, SKILL, INSTINCTS, AGES, BUILDS, ARCH_BY_ID, APT_BY_NAME, TALENT, WEAPON, PROGRESSION,
  APT_LEVELS, IMPROVE_LEVELS, expandProfs, esquivaCap } from './sheetdata.js'
import { modOf } from '../../../core/dice.js'

const KEY = 'deso.fichas'
// o Arquétipo Sobreviventes passou a se chamar Exploradores
const RENAMED = { sobreviventes: 'exploradores' }
// Especialidades que mudaram de Arquétipo (Eletricista ↔ Artesão)
const MOVED = { Eletricista: 'tecnicos', Artesão: 'construtores' }
function migrate(s) {
  const arquetipo = MOVED[s.espec] || RENAMED[s.arquetipo] || s.arquetipo
  return arquetipo === s.arquetipo ? s : { ...s, arquetipo }
}
function load() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]').map(migrate) } catch { return [] }
}
export const sheets = reactive(load())
watch(sheets, v => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* indisponível */ } }, { deep: true })

const uid = () => Math.random().toString(36).slice(2, 10)

export function blankSheet() {
  return {
    id: uid(), criada: Date.now(), etapa: 1,
    nome: '', jogador: '', nivel: 1,
    instinto: '', instintoTR: '', idade: '', porte: '', sangue: '', sangueRolado: null,
    arquetipo: '', espec: '',
    aptidoes: [''],          // [Inicial, 2º, 6º, 7º, 10º]
    escolhas: {},            // perícia escolhida em Aptidões "escolha 1 entre..."
    trocas: {},              // "Aptidão|Perícia repetida" → perícia substituta
    melhorias: {},           // { 4: { tipo: '+2'|'+1+1'|'talento', a, b, talento, talentoAttr } }
    perito: [], estilo: '',
    armas: [], itens: [], comida: 3, agua: 2, marcas: null, marcasDados: [],
    caBonus: 0,
    pvAtual: null, pvTemp: 0, sangueAtual: null, sanidadeAtual: null, exaustao: 0, sangrando: false,
    inspiracao: false, infeccao: '', incubacao: '', morte: { s: 0, f: 0 }, condicoes: [],
    perdeu: '', surto: '', motivo: '', aparencia: '', notas: ''
  }
}
export function createSheet() { const s = blankSheet(); sheets.unshift(s); return s }
export function duplicateSheet(s) { const c = JSON.parse(JSON.stringify(s)); c.id = uid(); c.criada = Date.now(); c.nome = (s.nome || 'Sobrevivente') + ' (cópia)'; sheets.unshift(c); return c }
export function deleteSheet(id) { const i = sheets.findIndex(s => s.id === id); if (i >= 0) sheets.splice(i, 1) }
export function importSheet(obj) { const s = { ...blankSheet(), etapa: 99, ...obj, id: uid() }; sheets.unshift(s); return s }

export const findInstinct = n => INSTINCTS.find(x => x.name === n) || null
export const findAge = n => AGES.find(x => x.name === n) || null
export const findBuild = n => BUILDS.find(x => x.name === n) || null
export const findSpec = (archId, name) => ARCH_BY_ID[archId]?.specs.find(s => s.name === name) || null

// Perícias de uma Aptidão já resolvidas (escolha e trocas por perícia repetida)
export function aptitudeSkills(s, aptName, known) {
  const a = APT_BY_NAME[aptName]
  if (!a) return { list: [], repeated: [] }
  const raw = a.choice ? [s.escolhas[aptName]].filter(Boolean) : a.skills
  const list = [], repeated = []
  for (const k of raw) {
    if (known.has(k)) { repeated.push(k); const t = s.trocas[aptName + '|' + k]; if (t) { list.push(t); known.add(t) } }
    else { list.push(k); known.add(k) }
  }
  return { list, repeated }
}

export function derive(s) {
  const L = Math.min(10, Math.max(1, Number(s.nivel) || 1))
  const prog = PROGRESSION[L - 1]
  const inst = findInstinct(s.instinto), age = findAge(s.idade), build = findBuild(s.porte)
  const arch = ARCH_BY_ID[s.arquetipo] || null
  const spec = findSpec(s.arquetipo, s.espec)

  // ---- atributos: 10 + Instinto + Idade + Porte + Especialidade (máx. 18 na criação) + Melhorias (máx. 20)
  const parts = { inst: {}, age: {}, build: {}, spec: {}, melh: {} }
  const creation = {}, final = {}
  const talents = []
  for (const lv of IMPROVE_LEVELS) {
    const e = s.melhorias[lv]
    if (lv > L || !e) continue
    if (e.tipo === '+2' && e.a) parts.melh[e.a] = (parts.melh[e.a] || 0) + 2
    if (e.tipo === '+1+1') { if (e.a) parts.melh[e.a] = (parts.melh[e.a] || 0) + 1; if (e.b) parts.melh[e.b] = (parts.melh[e.b] || 0) + 1 }
    if (e.tipo === 'talento' && e.talento) {
      talents.push(e.talento)
      const t = TALENT[e.talento]
      const at = t?.attrs.length === 1 ? t.attrs[0] : e.talentoAttr
      if (t?.attrs.length && at) parts.melh[at] = (parts.melh[at] || 0) + 1
    }
  }
  for (const a of ATTRS) {
    parts.inst[a.id] = inst?.mods[a.id] || 0
    parts.age[a.id] = age?.mods[a.id] || 0
    parts.build[a.id] = build?.mods[a.id] || 0
    parts.spec[a.id] = spec?.bonus[a.id] || 0
    const raw = 10 + parts.inst[a.id] + parts.age[a.id] + parts.build[a.id] + parts.spec[a.id]
    creation[a.id] = Math.min(18, raw)
    final[a.id] = Math.min(20, creation[a.id] + (parts.melh[a.id] || 0))
  }
  const over18 = ATTRS.filter(a => 10 + parts.inst[a.id] + parts.age[a.id] + parts.build[a.id] + parts.spec[a.id] > 18).map(a => a.id)
  const mod = Object.fromEntries(ATTRS.map(a => [a.id, modOf(final[a.id])]))
  const has = t => talents.includes(t)

  // ---- Bônus de Proficiência: base do Nível + modificador de Inteligência
  const prof = prog.prof + mod.int

  // ---- Testes de Resistência: 2 da Especialidade + 1 do Instinto (se repetir, outro à escolha)
  const saveSet = new Set(spec?.saves || [])
  const instRepeated = !!(inst && saveSet.has(inst.save))
  if (inst) { if (!instRepeated) saveSet.add(inst.save); else if (s.instintoTR) saveSet.add(s.instintoTR) }
  for (const lv of IMPROVE_LEVELS) { const e = s.melhorias[lv]; if (lv <= L && e?.tipo === 'talento' && e.talento === 'Resiliente' && e.talentoAttr) saveSet.add(e.talentoAttr) }
  const saves = ATTRS.map(a => ({ ...a, prof: saveSet.has(a.id), total: mod[a.id] + (saveSet.has(a.id) ? prof : 0) }))

  // ---- Aptidões: Inicial + Pontos de Aptidão (2º, 6º, 7º e 10º Nível)
  const aptSlots = 1 + APT_LEVELS.filter(l => l <= L).length
  const aptNames = s.aptidoes.slice(0, aptSlots).filter(Boolean)

  // ---- perícias: assinatura do Arquétipo + 4 da Especialidade + Aptidões (+ Perito)
  const sources = {}
  const known = new Set()
  const addSkill = (k, src) => { if (!k) return; known.add(k); (sources[k] ||= []).push(src) }
  if (arch) addSkill(arch.skill, 'Arquétipo')
  for (const k of spec?.skills || []) addSkill(k, 'Especialidade')
  const aptInfo = {}
  for (const n of aptNames) {
    const r = aptitudeSkills(s, n, known)
    aptInfo[n] = r
    for (const k of r.list) (sources[k] ||= []).push(n)
  }
  if (has('Perito')) for (const k of s.perito) addSkill(k, 'Perito')
  const skills = SKILLS.map(k => ({ ...k, prof: known.has(k.name), src: sources[k.name] || [], total: mod[k.attr] + (known.has(k.name) ? prof : 0) }))

  // ---- valores derivados
  const die = build?.die || 8
  const pvMax = die + mod.con + (L - 1) * (die / 2 + 1 + mod.con) + (has('Durão') ? 2 * L : 0)
  const cap = esquivaCap(spec?.protection.md || '')
  const esquiva = cap === Infinity ? mod.des : Math.min(mod.des, cap)
  const caBase = spec?.protection.ca || 10
  const ca = caBase + esquiva + (Number(s.caBonus) || 0)
  const iniciativa = mod.des + (has('Alerta') ? 5 : 0)
  const desloc = Math.max(6, 9 + 1.5 * mod.des) + (has('Mobilidade') ? 3 : 0)
  const sanidade = Math.min(12, 7 + Math.max(1, mod.sab)) + (has('Mente de Aço') ? 2 : 0)
  const sangue = (build?.blood || 12) + (has('Coração Forte') ? 2 : 0)
  const carga = Math.round(7 * final.for * (has('Braço de Ferro') ? 1.5 : 1))
  const lideranca = Math.max(0, mod.car)
  const cdReceita = spec ? 8 + prof + mod[spec.main] : null
  const passiva = 10 + skills.find(k => k.name === 'Percepção').total

  // ---- perks: Instinto, Arquétipo (1º) e Especialidade (1º, 3º, 5º)
  const perks = [
    ...(inst ? [{ name: inst.perk, src: 'Instinto ' + inst.name, lvl: 1, md: `Gaste a **Inspiração** para ter sucesso automático num teste de ${ATTRS.find(a => a.id === inst.save).name}.` }] : []),
    ...(arch?.perks || []).map(p => ({ ...p, src: 'Arquétipo ' + arch.name })),
    ...(spec?.perks || []).map(p => ({ ...p, src: 'Especialidade ' + spec.name }))
  ]

  // ---- armas: Jogada de Ataque = atributo + Proficiência na categoria da arma
  const profSet = expandProfs([...(spec?.profs || []), ...aptNames.flatMap(n => APT_BY_NAME[n]?.weapons || [])])
  const attacks = s.armas.map(n => WEAPON[n]).filter(Boolean).map(w => {
    const m = w.firearm ? mod.des : w.light ? Math.max(mod.for, mod.des) : mod.for
    const trained = profSet.has(w.type)
    return { ...w, bonus: m + (trained ? prof : 0), trained }
  })

  return {
    L, prog, inst, age, build, arch, spec, parts, creation, final, over18, mod, prof, saves, instRepeated, skills, sources,
    aptSlots, aptNames, aptInfo, talents, pvMax, die, ca, caBase, esquiva, esquivaCap: cap, iniciativa, desloc, sanidade, sangue,
    carga, lideranca, cdReceita, passiva, perks, profSet, attacks,
    comidaDia: build?.food || 2, aguaDia: 1,
    melhoriaLevels: IMPROVE_LEVELS.filter(l => l <= L), aptLevels: APT_LEVELS.filter(l => l <= L)
  }
}

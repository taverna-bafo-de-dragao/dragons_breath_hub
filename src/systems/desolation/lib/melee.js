// Construção de armas brancas corpo a corpo (Cap. 10 – Oficina): Tipo (categoria de proficiência)
// + componentes de sucata, com as mesmas propriedades, limites e cores das armas de fogo.
// Arcos e bestas ficam para uma etapa própria. Os números seguem as tabelas do Cap. 10.
import { WEAPONS } from './sheetdata.js'
import { parseProps, fmtProps } from './firearms.js'

// propriedades que valem no corpo a corpo (Recuo, Estrondo e Capacidade não se aplicam)
export const MPROPS = ['Precisão', 'Perfuração', 'Alcance', 'Peso', 'Tamanho', 'Confiabilidade']
export const MLIMITS = { Precisão: [-5, 5], Perfuração: [-5, 5], Alcance: [-5, 5], Peso: [-5, 5], Tamanho: [-5, 5], Confiabilidade: [-5, 2] }
const DICE = [4, 6, 8, 10, 12]
const clamp = (v, a, z) => Math.min(z, Math.max(a, v))

// ---------- Tipos ----------
const T = (id, die, dmg, prec, crit, weight, size, conf, base, extra = {}) => ({ id, die, dmg, prec, crit, weight, size, conf, base, ...extra })
export const MTYPES = [
  T('Armas Improvisadas', 4, 'concussão ou cortante', 0, 2, 2, 2, -1, 5, { desc: 'Cano, garrafa, cadeira: o que estiver à mão.' }),
  T('Lâminas Leves', 4, 'cortante ou perfurante', 1, 2, 1, 1, 0, 0, { thrown: [6, 18], desc: 'Facas, canivetes e estiletes.' }),
  T('Lâminas Pesadas', 8, 'cortante', 1, 2, 2, 2, 0, 5, { desc: 'Facões, cutelos e espadas.' }),
  T('Bastões Leves', 6, 'concussão', 0, 2, 1, 2, 1, 0, { desc: 'Cassetetes e tacos curtos.' }),
  T('Bastões Pesados', 8, 'concussão', 0, 2, 3, 3, 1, 5, { desc: 'Tacos de beisebol e porretes.' }),
  T('Ferramentas Leves', 6, 'cortante ou concussão', 0, 2, 1, 2, 1, 10, { desc: 'Machadinhas, martelos e chaves.' }),
  T('Ferramentas Pesadas', 8, 'concussão ou perfurante', 0, 2, 3, 2, 1, 15, { desc: 'Pés de cabra, marretas e machados; abrem portas e caixas.' }),
  T('Armas Modificadas', 6, 'perfurante', 0, 2, 2, 4, -1, 0, { thrown: [6, 18], desc: 'Lanças e armas de haste montadas com sucata.' })
]
export const MTYPE = Object.fromEntries(MTYPES.map(t => [t.id, t]))

// ---------- Componentes ----------
// step: passos no dado (1d4 → 1d6 → 1d8 → 1d10 → 1d12); types: Tipos que aceitam a peça
const ALL = MTYPES.map(t => t.id)
const C = (id, props, extra = {}) => ({ id, props: parseProps(props), ...extra })
export const HEADS = [
  C('Padrão', '', { desc: 'A cabeça ou lâmina do próprio Tipo.' }),
  C('Lâmina curta', 'Precisão+', { step: -1, dmg: 'cortante ou perfurante', types: ['Armas Improvisadas', 'Lâminas Leves', 'Lâminas Pesadas', 'Armas Modificadas'], desc: 'Menor e mais controlável.' }),
  C('Lâmina longa', 'Tamanho+', { step: 1, dmg: 'cortante', types: ['Lâminas Leves', 'Lâminas Pesadas', 'Armas Modificadas'], desc: 'Golpe mais amplo.' }),
  C('Ponta', 'Perfuração+', { dmg: 'perfurante', types: ALL, desc: 'Ponta de metal afiada.' }),
  C('Maça', 'Peso+, Tamanho+', { step: 1, dmg: 'concussão', types: ['Armas Improvisadas', 'Bastões Leves', 'Bastões Pesados', 'Ferramentas Leves', 'Ferramentas Pesadas'], desc: 'Cabeça maciça de metal ou concreto.' }),
  C('Machado', 'Peso+, Tamanho+', { step: 2, dmg: 'cortante', crit: 3, types: ['Armas Improvisadas', 'Ferramentas Leves', 'Ferramentas Pesadas', 'Armas Modificadas'], desc: 'Lâmina larga de machado; crítico ×3.' })
]
export const GRIPS = [
  C('Padrão', '', { desc: 'O cabo de fábrica.' }),
  C('Curto', 'Tamanho−, Peso−', { desc: 'Serrado ou encurtado.' }),
  C('Longo', 'Tamanho+', { desc: 'Cabo mais longo.' }),
  C('Haste', 'Tamanho++, Peso+', { desc: 'Cabo de vassoura, cano ou haste de metal.' }),
  C('Reforçado', 'Confiabilidade+, Peso+', { desc: 'Cabo envolto em metal ou fita grossa.' })
]
export const WRAPS = [
  C('Nenhuma', ''),
  C('Fita', 'Precisão+', { desc: 'Fita isolante ou de tecido no cabo.' }),
  C('Couro', 'Precisão+, Confiabilidade+', { desc: 'Couro costurado no cabo.' })
]
export const EDGES = [
  C('Padrão', ''),
  C('Afiado', 'Perfuração+', { needsEdge: true, desc: 'Fio refeito na pedra.' }),
  C('Serrilhado', 'Perfuração+', { needsEdge: true, note: 'No Acerto Crítico, o alvo começa a **Sangrar**', desc: 'Dentes no fio.' }),
  C('Temperado', 'Confiabilidade++, Peso+', { desc: 'Metal aquecido e resfriado; resiste a quebrar.' })
]
export const ADDONS = [
  C('Nenhum', ''),
  C('Pregos ou parafusos', 'Perfuração+, Confiabilidade−', { note: 'O golpe também causa dano perfurante' }),
  C('Arame farpado', 'Confiabilidade−', { note: 'Quem é atingido começa a **Sangrar**' }),
  C('Lâmina na ponta', 'Tamanho+', { note: 'Ganha um ataque perfurante com o mesmo dado' }),
  C('Corrente', 'Alcance++, Tamanho+', { note: 'Pode ser arremessada a **3/9 m** e recolhida', thrownChain: [3, 9] }),
  C('Motor', 'Perfuração++, Peso++', { note: 'Ruído 5 e gasta combustível; liga com uma **Ação Bônus**', motor: true })
]
const byId = l => Object.fromEntries(l.map(x => [x.id, x]))
export const HEAD = byId(HEADS), GRIP = byId(GRIPS), WRAP = byId(WRAPS), EDGE = byId(EDGES), ADDON = byId(ADDONS)
export const MATERIALS = [
  { id: 'Improvisada', mult: 1, desc: 'Montada com sucata; vale como Comum.' },
  { id: 'Comum', mult: 1, desc: 'Ferramenta ou arma vendida em lojas.' },
  { id: 'Militar', mult: 2, desc: 'Feita para combate: aço de qualidade.' },
  { id: 'Exótica', mult: 6, desc: 'Peça rara ou artesanal, como uma katana.' }
]
export const MATERIAL = byId(MATERIALS)

// ---------- configuração ----------
const SLOT = { head: HEAD, grip: GRIP, wrap: WRAP, edge: EDGE, addon: ADDON }
const DEF = { head: 'Padrão', grip: 'Padrão', wrap: 'Nenhuma', edge: 'Padrão', addon: 'Nenhum' }
export function blankMelee(type = 'Armas Improvisadas', material = 'Improvisada') {
  return { kind: 'arma-branca', name: '', base: '', type, ...DEF, material, improvised: {} }
}
const edged = b => /cortante|perfurante/.test((HEAD[b.head]?.dmg) || MTYPE[b.type].dmg)
export function mtotals(b) {
  const t = {}
  for (const [k, list] of Object.entries(SLOT)) for (const [P, n] of Object.entries(list[b[k] || DEF[k]]?.props || {})) t[P] = (t[P] || 0) + n
  const ty = MTYPE[b.type]
  t.Precisão = (t.Precisão || 0) + ty.prec
  t.Confiabilidade = (t.Confiabilidade || 0) + ty.conf
  return t
}
function over(b, k, id) {
  const now = mtotals(b), next = mtotals({ ...b, [k]: id })
  return MPROPS.filter(P => { const [lo, hi] = MLIMITS[P], v = next[P] || 0, c = now[P] || 0; return (v > hi && v > c) || (v < lo && v < c) })
    .map(P => P + ((next[P] || 0) > 0 ? ' acima de +' + MLIMITS[P][1] : ' abaixo de ' + MLIMITS[P][0]))
}
export function moptions(b) {
  const lim = (k, x) => x.id === (b[k] || DEF[k]) ? '' : (r => r.length ? 'passa do limite: ' + r.join(', ') : '')(over(b, k, x.id))
  const mk = (k, list, rule) => list.map(x => ({ ...x, why: rule(x) || lim(k, x) }))
  return {
    head: mk('head', HEADS, x => x.types && !x.types.includes(b.type) ? 'não serve em ' + b.type : ''),
    grip: mk('grip', GRIPS, () => ''),
    wrap: mk('wrap', WRAPS, () => ''),
    edge: mk('edge', EDGES, x => x.needsEdge && !edged({ ...b }) ? 'só em armas de corte ou ponta' : ''),
    addon: mk('addon', ADDONS, () => '')
  }
}
export function mnormalize(b) {
  const o = moptions(b)
  for (const k of Object.keys(SLOT)) if (o[k].find(x => x.id === (b[k] || DEF[k]))?.why && !/passa do limite/.test(o[k].find(x => x.id === (b[k] || DEF[k])).why)) b[k] = DEF[k]
  return b
}

// ---------- ficha final ----------
export function mcompute(b) {
  const ty = MTYPE[b.type]
  if (!ty) return null
  const head = HEAD[b.head] || HEAD.Padrão, grip = GRIP[b.grip] || GRIP.Padrão, wrap = WRAP[b.wrap] || WRAP.Nenhuma, edge = EDGE[b.edge] || EDGE.Padrão, addon = ADDON[b.addon] || ADDON.Nenhum
  const parts = [['Cabeça', head.id, head.props], ['Cabo', grip.id, grip.props], ['Empunhadura', wrap.id, wrap.props], ['Acabamento', edge.id, edge.props], ['Acoplamento', addon.id, addon.props]]
  const sum = {}
  for (const [, , p] of parts) for (const k in p) sum[k] = (sum[k] || 0) + p[k]
  const improv = Object.keys(b.improvised || {}).filter(k => b.improvised[k] && b[k] && b[k] !== DEF[k]).length
  const raw = { ...sum }
  for (const P of MPROPS) sum[P] = clamp(sum[P] || 0, ...MLIMITS[P])
  const warnings = []
  const clipped = MPROPS.filter(P => (raw[P] || 0) !== sum[P])
  if (clipped.length) warnings.push(`Soma limitada (±5; Confiabilidade até +2): ${clipped.join(', ')}.`)

  const step = clamp(DICE.indexOf(ty.die) + (head.step || 0), 0, DICE.length - 1)
  const die = DICE[step]
  const prec = Math.max(0, clamp(ty.prec + sum.Precisão, -5, 5))
  const threat = 20 - prec
  const perf = Math.max(0, sum.Perfuração)
  const crit = head.crit || ty.crit
  const weight = Math.max(1, ty.weight + sum.Peso)
  const size = Math.max(1, ty.size + sum.Tamanho)
  const conf = clamp(ty.conf + sum.Confiabilidade - Math.min(2, improv), -5, 2)
  const dmgType = head.dmg || ty.dmg
  const dmg = `1d${die}${perf ? '+' + perf : ''}`
  const avg = (die + 1) / 2 + perf
  const thrownBase = ty.thrown || addon.thrownChain
  const thrown = thrownBase ? thrownBase.map(v => Math.max(3, Math.round(v * (1 + 0.25 * sum.Alcance) / 3) * 3)) : null
  const fragile = b.type === 'Armas Improvisadas' || b.material === 'Improvisada'

  const traits = []
  if (weight <= 1) traits.push('Leve')
  traits.push(size <= 2 ? 'Uma Mão' : 'Duas Mãos')
  if (size >= 4) traits.push('Haste')
  if (size >= 5) traits.push('Volumosa')
  if (weight >= 4) traits.push('Pesada')
  if (thrown) traits.push(`Arremesso ${thrown[0]}/${thrown[1]} m`)
  if (b.type === 'Ferramentas Pesadas' && head.id === 'Padrão') traits.push('Abre portas e caixas')
  if (conf > 0) traits.push('Resistente')
  if (conf < 0) traits.push('Frágil')

  const notes = []
  if (perf) notes.push(`**Perfuração ${perf}:** +${perf} no dano e ignora ${perf} de RD do alvo`)
  if (weight <= 1) notes.push('**Leve:** pode usar Destreza na Jogada de Ataque e lutar com uma arma em cada mão')
  if (weight >= 4) notes.push('**Pesada:** exige Força 13; sem isso, os ataques têm Desvantagem')
  if (size >= 4) notes.push('**Haste:** alcança alvos a até **3 m**')
  if (size >= 5) notes.push('**Volumosa:** Desvantagem em espaço fechado (corredor, veículo, porta) e contra alvos a até **1,5 m**')
  for (const x of [edge, addon]) if (x.note) notes.push(`**${x.id}:** ${x.note}`)
  const breakRange = conf === -1 ? 'num 1 ou 2 natural' : conf < 0 ? `num 1 a ${1 - conf} natural` : conf > 0 ? 'só com 1 natural seguido de 1 no **1d6**' : 'num 1 natural'
  const durability = `${fragile ? 'Quebra' : 'Fica Danificada (−1 no dano até a Manutenção)'} ${breakRange}`
  const melee = []
  if (addon.id === 'Lâmina na ponta') melee.push(`Ataque perfurante: **1d${die}${perf ? '+' + perf : ''}**`)

  // Valor: (Base do Tipo + Desempenho) × Material, arredondado para 5
  const mat = MATERIAL[b.material] || MATERIAL.Comum
  const perfRows = [
    ['Base do Tipo', b.type, ty.base],
    ['Dano médio', `${String(avg).replace('.', ',')} × 5`, avg * 5],
    ['Ameaça', `(20 − ${threat}) × 10`, (20 - threat) * 10],
    ['Crítico ×3', crit === 3 ? '+20' : '—', crit === 3 ? 20 : 0],
    ['Perfuração', `${perf} × 10`, perf * 10],
    ['Arremesso', thrown ? '+10' : '—', thrown ? 10 : 0],
    ['Motor', addon.motor ? '+100' : '—', addon.motor ? 100 : 0]
  ]
  const points = perfRows.reduce((s, r) => s + r[2], 0)
  const exact = points * mat.mult
  const price = Math.round(exact / 5) * 5

  return {
    type: ty, parts, sum, raw, warnings, notes, traits, melee,
    stats: { die, dmg, dmgType, avg, threat, crit, prec, perf, weight, size, conf, thrown, durability, noise: addon.motor ? 5 : 1 },
    value: { perf: perfRows, points, mult: mat.mult, matName: mat.id, exact, price }
  }
}
export { fmtProps }

// ---------- Operações de Montagem ----------
const OPS = { head: ['Trocar Cabeça', '1 hora', 13], grip: ['Trocar Cabo', '10 minutos', 10], wrap: ['Trocar Empunhadura', '10 minutos', 0], edge: ['Refazer Acabamento', '1 hora', 10], addon: ['Trocar Acoplamento', '10 minutos', 10] }
export function moperations(b, from) {
  const adj = k => b.improvised?.[k] ? -3 : 0
  if (!from || from.type !== b.type) return [{ op: 'Montar a arma do zero', time: '4 horas', cd: 15 + (Object.values(b.improvised || {}).some(Boolean) ? -3 : 0) }]
  return Object.keys(OPS).filter(k => (from[k] || DEF[k]) !== (b[k] || DEF[k]) || (b.improvised?.[k] && !from.improvised?.[k])).map(k => {
    const [op, time, cd] = OPS[k]
    return { op: `${op}: ${from[k] || DEF[k]} → ${b[k] || DEF[k]}`, time, cd: cd ? cd + adj(k) : 0 }
  })
}

// ---------- Arsenal (Cap. 6) como base ----------
// cada arma pronta é um Tipo + componentes; a configuração fica aqui para o Cap. 6 e a tela saírem iguais
export const MARSENAL_CFG = {
  'Arma improvisada (cano, garrafa, cadeira)': { type: 'Armas Improvisadas', material: 'Improvisada' },
  'Soco inglês': { type: 'Armas Improvisadas', grip: 'Curto', material: 'Comum' },
  'Canivete, estilete ou bisturi': { type: 'Lâminas Leves', material: 'Comum' },
  'Faca de caça ou faca militar': { type: 'Lâminas Leves', head: 'Lâmina longa', material: 'Comum' },
  'Facão': { type: 'Lâminas Pesadas', material: 'Comum' },
  'Cutelo': { type: 'Lâminas Pesadas', material: 'Comum' },
  'Katana': { type: 'Lâminas Pesadas', head: 'Lâmina longa', material: 'Exótica' },
  'Cassetete ou taco': { type: 'Bastões Leves', material: 'Comum' },
  'Taco de beisebol': { type: 'Bastões Pesados', material: 'Comum' },
  'Machadinha, martelo ou chave inglesa': { type: 'Ferramentas Leves', material: 'Comum' },
  'Pé de cabra, chave de roda ou forcado': { type: 'Ferramentas Pesadas', material: 'Comum' },
  'Marreta': { type: 'Ferramentas Pesadas', head: 'Maça', material: 'Comum' },
  'Machado de bombeiro': { type: 'Ferramentas Pesadas', head: 'Machado', material: 'Comum' },
  'Lança improvisada': { type: 'Armas Modificadas', material: 'Improvisada' }
}
export const MARSENAL = WEAPONS.filter(w => !w.firearm && MARSENAL_CFG[w.name])
export function fromMeleeArsenal(w) {
  const cfg = MARSENAL_CFG[w.name] || {}
  const b = blankMelee(cfg.type || 'Armas Improvisadas', cfg.material || 'Comum')
  Object.assign(b, cfg, { name: w.name, base: w.name })
  return b
}

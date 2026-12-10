// Fichas de Hipotético: criação (Militantes e Atributos), valores derivados (Defesas, Recursos,
// Limites, dados de dano, Colapso) e persistência local.
import { reactive, watch } from 'vue'
import { factions } from './book.js'
import { ATTR as ATTR_STYLE } from './terms.js'
import { powerCost, FIXED_LEVELS, migratePower } from './powers.js'

const KEY = 'hipo.fichas'
// fichas antigas: os 6 Poderes passam a ter os níveis fixos e o formato novo de Efeitos
const migrate = s => ({ ...s, poderes: FIXED_LEVELS.map((lv, i) => migratePower(s.poderes?.[i] || blankPower(lv), lv)) })
function load() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]').map(migrate) } catch { return [] }
}
export const sheets = reactive(load())
watch(sheets, v => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* indisponível */ } }, { deep: true })

// ---------- atributos (Cap. 2, 4 e 5), sempre nesta ordem ----------
// rec/arr: [nome, tipo]; o tipo já vem escrito como no livro (Ação, Internet (Ação Bônus)…)
const A = (id, name, o) => ({ id, name, icon: ATTR_STYLE[name][0], color: ATTR_STYLE[name][1], ...o })
const ACAO = 'Ação', NET = 'Internet (Ação Bônus)', AMBOS = 'Ação ou Internet (Ação Bônus)'
export const ATTRS = [
  A('mil', 'Militância', { dano: 'Manifestação', abalo: 'Invadir Redes Sociais', abala: 'com', defesa: 'op', impulsiona: 'ali', impulso: 'Patrocínio',
    especial: ['Ocupação', 'Militância contra CD de Opinião Pública', 'Toma 1 Território já ocupado do adversário.'],
    limite: 'Territórios novos por semana', rec: ['Ato de Revolta', ACAO], arr: ['Vaquinha', AMBOS], colapso: 'Desmobilizado' }),
  A('pop', 'Popularidade', { dano: 'Propaganda', abalo: 'Lançar Jingle', abala: 'ali', defesa: 'op', impulsiona: 'com', impulso: 'Slogan de Campanha',
    especial: ['Comício', 'Popularidade contra CD 15', '+2 em todas as suas Defesas até o seu próximo turno.'],
    limite: 'Territórios seus por região', rec: ['Pronunciamento Ao-Vivo', NET], arr: ['Campanha de Doação', AMBOS], colapso: 'Rejeitado' }),
  A('est', 'Estratégia', { dano: 'Ofensa Jurídica', abalo: 'Derrubar Publicação', abala: 'mil', defesa: 'fp', impulsiona: 'man', impulso: 'Jogada de Marketing',
    especial: ['Pesquisa Interna', 'Estratégia contra Foro Privilegiado do alvo', 'Vê os Poderes do alvo e bloqueia um até o seu próximo turno.'],
    limite: 'Viagens por turno', rec: ['Gestão de Crise', ACAO], arr: ['Investimentos', AMBOS], colapso: 'Perdido' }),
  A('ali', 'Aliados', { dano: 'Articular', abalo: 'Sabotagem', abala: 'est', defesa: 'fp', impulsiona: 'pop', impulso: 'Propaganda Gratuita',
    especial: ['Fugir pro Exterior', 'Aliados contra CD 15', 'Não pode ser alvo de Ataques ou Abalos até o seu próximo turno, nem conquista Territórios.'],
    limite: 'Poderes ativos ao mesmo tempo', rec: ['Velho Aliado', ACAO], arr: ['Jantar de Adesão', ACAO], colapso: 'Isolado' }),
  A('man', 'Manipulação', { dano: 'Enganação', abalo: 'Fake News', abala: 'pop', defesa: 'jc', impulsiona: 'mil', impulso: 'Ódio do Bem',
    especial: ['Criar Narrativa', 'Manipulação contra CD de Jogo de Cintura', 'O primeiro Ataque ou Abalo que te acertar vai para outro Hipotético da sua região.'],
    limite: 'Desvio de Dinheiro por teste', rec: ['Vídeo-Resposta', NET], arr: ['Rachadinha', ACAO], colapso: 'Exposto' }),
  A('com', 'Comunicação', { dano: 'Retórica', abalo: 'Corte-Rápido', abala: 'man', defesa: 'jc', impulsiona: 'est', impulso: 'Levantar Dados',
    especial: ['Debate', 'Comunicação Resistido contra o alvo', 'Quem vence ganha Cara de Pau; quem perde tem Desvantagem no próximo teste de Comunicação.'],
    limite: 'Semanas de duração dos efeitos que você impõe', rec: ['Live de Desabafo', NET], arr: ['Live do PIX', AMBOS], colapso: 'Censurado' })
]
export const ATTR = Object.fromEntries(ATTRS.map(a => [a.id, a]))
export const ATTR_BY_NAME = Object.fromEntries(ATTRS.map(a => [a.name, a]))
export const DEFESAS = {
  op: { id: 'op', name: 'Opinião Pública', attrs: ['pop', 'mil'], icon: 'shield-account', controle: 'exterior' },
  jc: { id: 'jc', name: 'Jogo de Cintura', attrs: ['com', 'man'], icon: 'shield-airplane', controle: 'internet' },
  fp: { id: 'fp', name: 'Foro Privilegiado', attrs: ['est', 'ali'], icon: 'shield-search', controle: 'df' }
}
// "8 + Popularidade + Militância"
export const defFormula = d => '8 + ' + d.attrs.map(a => ATTR[a].name).join(' + ')
// valores fixos da criação, em ordem decrescente (a validação compara a lista ordenada)
export const ARRAY = [8, 8, 6, 6, 4, 4]
// mesma soma dos valores fixos (4 + 4 + 6 + 6 + 8 + 8)
export const POINTS = 36
export const RECOMPENSAS = ['Depois do Primeiro Turno', 'Depois do Segundo Turno', 'Golpe final num Embate']
export const FASES = { eleicao1: 'Eleição · Primeiro Turno', eleicao2: 'Eleição · Segundo Turno', mandato: 'Mandato', padrinho: 'Padrinho Político' }

// dado de dano pelo valor do atributo: 1–2 sem dado, 3–4 d4 … 11–12 d12
export const damageDie = v => v <= 2 ? null : v <= 4 ? 4 : v <= 6 ? 6 : v <= 8 ? 8 : v <= 10 ? 10 : 12

export const findFaction = id => factions.find(f => f.id === id) || null
export const findBackground = (fid, bid) => findFaction(fid)?.backgrounds.find(b => b.id === bid) || null

// ---------- CRUD ----------
const uid = () => Math.random().toString(36).slice(2, 10)
const zeros = () => Object.fromEntries(ATTRS.map(a => [a.id, 0]))

export function blankPower(nivel = 'plausivel') {
  return { nome: '', attr: 'com', nivel, efeitos: [{ id: '', extra: 0 }], alvo: 'rival', extras: 0, alcance: 1, dur: 'inst', uso: 'Ação', desc: '', ativo: false }
}
export function blankSheet() {
  return {
    id: uid(), criada: Date.now(), etapa: 1,
    nome: '', militante: '', slogan: '', partido: '',
    faccao: '', background: '',
    metodo: 'array', base: zeros(), bonusAlt: '',
    recompensas: [], eleito: false,
    // marcadores de jogo
    fase: 'eleicao1', lado: '', semana: 1,
    integridade: null, orcamento: null, caraDePau: 1, processos: 0,
    abalos: zeros(), perseguicoes: zeros(), temp: zeros(),
    territorios: null, urnas: 0, controla: { internet: false, df: false, exterior: false },
    recontagem: { s: 0, f: 0 },
    // 1 Plausível, 2 Exagerados, 2 Absurdos e 1 Inconstitucional
    poderes: FIXED_LEVELS.map(lv => blankPower(lv)),
    aparencia: '', promessas: '', notas: ''
  }
}
export function createSheet() { const s = blankSheet(); sheets.unshift(s); return s }
export function duplicateSheet(s) { const c = JSON.parse(JSON.stringify(s)); c.id = uid(); c.criada = Date.now(); c.nome = (s.nome || 'Hipotético') + ' (cópia)'; sheets.unshift(c); return c }
export function deleteSheet(id) { const i = sheets.findIndex(s => s.id === id); if (i >= 0) sheets.splice(i, 1) }
export function importSheet(obj) { const s = migrate({ ...blankSheet(), etapa: 99, ...obj, id: uid() }); sheets.unshift(s); return s }

// ---------- distribuição ----------
export function pointsUsed(s) { return ATTRS.reduce((t, a) => t + (Number(s.base[a.id]) || 0), 0) }
export function arrayLeft(s) {
  const left = [...ARRAY]
  for (const a of ATTRS) { const i = left.indexOf(Number(s.base[a.id])); if (i >= 0) left.splice(i, 1) }
  return left
}
export function baseValid(s) {
  const v = ATTRS.map(a => Number(s.base[a.id]) || 0)
  if (s.metodo === 'array') return [...v].sort((a, b) => b - a).join() === ARRAY.join()
  return v.every(x => x >= 1 && x <= 8) && v.reduce((a, b) => a + b, 0) === POINTS
}

// ---------- valores derivados ----------
export function derive(s) {
  const faccao = findFaction(s.faccao)
  const bg = findBackground(s.faccao, s.background)
  const bgAttr = bg ? ATTR_BY_NAME[bg.attr]?.id : null
  // bônus do Background: se passar de 8 na criação, vai para outro atributo
  const bonusOver = bgAttr && (Number(s.base[bgAttr]) || 0) + 1 > 8
  const bonusTo = bonusOver ? s.bonusAlt : bgAttr
  const criacao = {}, perm = {}, cur = {}, recomp = zeros()
  for (const r of s.recompensas) if (r.attr) recomp[r.attr]++
  for (const a of ATTRS) {
    const b = Number(s.base[a.id]) || 0
    criacao[a.id] = Math.min(8, b + (bonusTo === a.id ? 1 : 0))
    perm[a.id] = Math.max(0, Math.min(12, criacao[a.id] + recomp[a.id]) + (s.eleito ? 1 : 0) - (s.perseguicoes[a.id] || 0))
    cur[a.id] = Math.max(0, perm[a.id] - (s.abalos[a.id] || 0) + (s.temp[a.id] || 0))
  }
  const colapso = ATTRS.filter(a => cur[a.id] === 0).map(a => a.colapso)
  const isolado = cur.ali === 0

  // Defesas: 8 + dois atributos, +1 para quem controla Exterior / Internet / Distrito Federal
  const tornozeleira = bg?.id === 'vitima-da-sociedade-com-tornozeleira'
  const defesas = Object.values(DEFESAS).map(d => {
    let v = 8 + cur[d.attrs[0]] + cur[d.attrs[1]] + (s.controla[d.controle] ? 1 : 0)
    if (d.id === 'fp' && tornozeleira) v += 1
    if (d.id === 'fp' && isolado) v = 10
    return { ...d, total: v }
  })

  const intMax = 20 + cur.mil + cur.est + cur.com
  const orcMax = 10 + cur.pop + cur.man + cur.ali
  const baseTerr = s.faccao === 'hashtag' ? 1 : 2
  const territorios = s.territorios ?? baseTerr

  const capitalista = bg?.id === 'capitalista-malvadao'
  const poderes = s.poderes.map(p => ({ ...p, custo: powerCost(p, { capitalista }) }))
  const ativos = poderes.filter(p => p.ativo && p.dur !== 'inst').length

  return {
    faccao, bg, bgAttr, bonusOver, bonusTo, criacao, perm, cur, recomp, colapso, defesas, def: Object.fromEntries(defesas.map(d => [d.id, d.total])),
    intMax, orcMax, territorios, baseTerr,
    caraMax: s.eleito ? Infinity : 1,
    dado: Object.fromEntries(ATTRS.map(a => [a.id, damageDie(cur[a.id])])),
    poderes, ativos, capitalista
  }
}

// Abalo e Perseguição pela ficha: a queda do atributo derruba também o valor atual do recurso ligado a ele
const RES_OF = { mil: 'integridade', est: 'integridade', com: 'integridade', pop: 'orcamento', man: 'orcamento', ali: 'orcamento' }
function dropResource(s, d, attr) {
  const k = RES_OF[attr]
  const max = k === 'integridade' ? d.intMax : d.orcMax
  s[k] = Math.max(0, (s[k] ?? max) - 1)
}
export function addAbalo(s, attr) {
  const d = derive(s)
  if (d.cur[attr] === 0) return 'Atributo em 0 não cai mais.'
  // três Abalos no mesmo atributo viram uma Perseguição: os −2 temporários viram −1 permanente,
  // então o atributo sobe 1 e o recurso não cai (quando o atributo volta, só o máximo sobe)
  if ((s.abalos[attr] || 0) + 1 >= 3) {
    s.abalos[attr] = 0; s.perseguicoes[attr] = (s.perseguicoes[attr] || 0) + 1; vitimizacao(s, d)
    return 'Três Abalos viraram uma Perseguição. Vitimização: +1 Cara de Pau.'
  }
  dropResource(s, d, attr)
  s.abalos[attr] = (s.abalos[attr] || 0) + 1
  return ''
}
export function addPerseguicao(s, attr) {
  const d = derive(s)
  // Fundo do poço: atributo em 0 não sofre Perseguição
  if (d.cur[attr] === 0) return 'Fundo do poço: atributo em 0 não sofre Perseguição.'
  dropResource(s, d, attr)
  s.perseguicoes[attr] = (s.perseguicoes[attr] || 0) + 1
  vitimizacao(s, d)
  return 'Vitimização: +1 Cara de Pau.'
}
function vitimizacao(s, d) { s.caraDePau = Math.min(d.caraMax, (s.caraDePau || 0) + 1) }

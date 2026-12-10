// Mapa de Apuração: estado da mesa da Suprema Corte (o Mestre), salvo neste navegador.
// Todos os Territórios começam neutros; ao serem conquistados, ganham a cor do Hipotético que os controla.
import { reactive, watch } from 'vue'
import { territories } from './book.js'
import { sheets, derive } from './sheets.js'

const KEY = 'hipo.apuracao'
// cores prontas: a cor de cada Facção
export const FACTION_COLORS = [
  { faccao: 'hashtag', nome: 'Hashtag', cor: '#e0463a' },
  { faccao: 'lamuria', nome: 'Mar de Lamúria', cor: '#e8a920' },
  { faccao: 'zap', nome: 'Zap & Cruzados', cor: '#4a92d2' }
]
export const MAJORITY = 23 // maioria das 45 Urnas

// turno: 1 = Primeiro Turno, 2 = Segundo Turno (só os finalistas disputam; o mapa recomeça neutro)
const blank = () => ({ candidatos: [], dono: {}, anuladas: {}, fechadas: {}, internet: null, turno: 1, finalistas: [] })
function load() {
  try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return blank() }
}
export const apuracao = reactive(load())
watch(apuracao, v => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* indisponível */ } }, { deep: true })

const uid = () => Math.random().toString(36).slice(2, 9)
export function addCandidato(nome, cor, fichaId = null) {
  const c = { id: uid(), nome: nome.trim() || 'Hipotético', cor, fichaId, mil: 4 }
  apuracao.candidatos.push(c)
  return c
}
// tirar um Hipotético devolve os Territórios dele (e a Internet) à neutralidade
export function removeCandidato(id) {
  apuracao.candidatos = apuracao.candidatos.filter(c => c.id !== id)
  for (const [uf, dono] of Object.entries(apuracao.dono)) if (dono === id) delete apuracao.dono[uf]
  if (apuracao.internet === id) apuracao.internet = null
}
export function setDono(code, id) {
  if (code === 'NET') { apuracao.internet = id || null; return }
  if (id) apuracao.dono[code] = id
  else delete apuracao.dono[code]
}
function limparMapa() { apuracao.dono = {}; apuracao.anuladas = {}; apuracao.fechadas = {}; apuracao.internet = null }
// zerar: o mapa volta a ser neutro e a eleição recomeça no Primeiro Turno
export function resetApuracao() { limparMapa(); apuracao.turno = 1; apuracao.finalistas = [] }
// Segundo Turno: todos os Territórios e Urnas viram neutros; só os dois finalistas disputam
export function iniciarSegundoTurno(ids) { limparMapa(); apuracao.turno = 2; apuracao.finalistas = [...ids] }
export const emDisputa = () => apuracao.turno === 2 ? apuracao.candidatos.filter(c => apuracao.finalistas.includes(c.id)) : apuracao.candidatos
// maioria das Urnas válidas: 23 das 45 (menos, se houver Urnas Anuladas)
export const maioria = validas => Math.floor(validas / 2) + 1

// Militância do Hipotético: a da ficha ligada a ele, ou o valor que o Mestre digitou
export function militancia(c) {
  const s = c?.fichaId && sheets.find(x => x.id === c.fichaId)
  return s ? derive(s).cur.mil : Math.max(0, Number(c?.mil) || 0)
}

// Internet: no fim do Primeiro Turno, quem a controla converte os Territórios neutros mais próximos dos seus,
// até a metade da sua Militância, arredondada para baixo (distância em Viagens; empate: mais Urnas primeiro)
export const limiteInternet = c => Math.floor(militancia(c) / 2)
const byCode = Object.fromEntries(territories.map(t => [t.code, t]))
export function projecaoInternet() {
  // a Internet só converte Territórios no fim do Primeiro Turno
  const dono = apuracao.turno === 1 ? apuracao.candidatos.find(c => c.id === apuracao.internet) : null
  if (!dono) return { dono: null, codes: [], urnas: 0 }
  const meus = territories.filter(t => apuracao.dono[t.code] === dono.id).map(t => t.code)
  if (!meus.length) return { dono, codes: [], urnas: 0, semBase: true }
  const dist = Object.fromEntries(meus.map(c => [c, 0]))
  const fila = [...meus]
  while (fila.length) {
    const c = fila.shift()
    for (const n of byCode[c]?.adj || []) if (dist[n] == null) { dist[n] = dist[c] + 1; fila.push(n) }
  }
  const neutros = territories.filter(t => !apuracao.dono[t.code] && dist[t.code] != null)
    .sort((a, b) => dist[a.code] - dist[b.code] || b.urnas - a.urnas || a.code.localeCompare(b.code))
  const codes = neutros.slice(0, limiteInternet(dono)).map(t => t.code)
  const urnas = codes.reduce((s, c) => s + (apuracao.anuladas[c] ? 0 : byCode[c].urnas), 0)
  return { dono, codes, urnas }
}

// placar: Territórios e Urnas de cada Hipotético (Urnas Anuladas valem 0), as Urnas que a Internet
// vai converter (+N) e a porcentagem dos votos válidos
export function placar() {
  const byId = Object.fromEntries(apuracao.candidatos.map(c => [c.id, { ...c, territorios: 0, urnas: 0, internet: apuracao.internet === c.id, netUrnas: 0 }]))
  let neutros = 0, urnasNeutras = 0, anuladas = 0
  for (const t of territories) {
    const urnas = apuracao.anuladas[t.code] ? 0 : t.urnas
    if (apuracao.anuladas[t.code]) anuladas += t.urnas
    const c = byId[apuracao.dono[t.code]]
    if (c) { c.territorios++; c.urnas += urnas } else { neutros++; urnasNeutras += urnas }
  }
  const net = projecaoInternet()
  if (net.dono && byId[net.dono.id]) byId[net.dono.id].netUrnas = net.urnas
  const validas = territories.reduce((s, t) => s + t.urnas, 0) - anuladas
  for (const c of Object.values(byId)) c.pct = validas ? c.urnas / validas * 100 : 0
  const lista = Object.values(byId).sort((a, b) => b.urnas - a.urnas || b.territorios - a.territorios)
  return { lista, neutros, urnasNeutras, anuladas, validas, net, maioria: maioria(validas) }
}

// Resultado ao Finalizar Apuração.
// Primeiro Turno: a Internet converte os seus Territórios, depois contam-se as Urnas. Quem tem a maioria é
// eleito; se ninguém tem, os 2 mais votados vão ao Segundo Turno.
// Segundo Turno: vence quem tem mais Urnas; empate se resolve com teste Resistido de Popularidade.
export function resultado() {
  const p = placar()
  const lista = p.lista
    .filter(c => apuracao.turno === 1 || apuracao.finalistas.includes(c.id))
    .map(c => ({ ...c, final: c.urnas + c.netUrnas }))
    .sort((a, b) => b.final - a.final || b.territorios - a.territorios)
  for (const c of lista) c.pctFinal = p.validas ? c.final / p.validas * 100 : 0
  const [a, b, c] = lista
  if (!a) return { ...p, tipo: 'vazio', lista }
  if (apuracao.turno === 1) {
    if (a.final >= p.maioria) return { ...p, tipo: 'eleito', eleito: a, lista }
    // empate na vaga do Segundo Turno: o Mestre decide entre os empatados
    return { ...p, tipo: 'segundo', finalistas: [a, b].filter(Boolean), empateVaga: !!(c && b && c.final === b.final), lista }
  }
  if (b && a.final === b.final) return { ...p, tipo: 'empate', empatados: [a, b], lista }
  return { ...p, tipo: 'eleito', eleito: a, lista }
}

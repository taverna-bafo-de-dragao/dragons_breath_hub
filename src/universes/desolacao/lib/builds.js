// Criações salvas da tela Construir (por enquanto, armas de fogo), guardadas neste navegador.
import { reactive, watch } from 'vue'
import { blankBuild } from './firearms.js'

const KEY = 'deso.criacoes'
// nomes antigos de componentes (Tiro Único, miras Ótica/De Combate...)
const RENAMED = { 'Tiro Único': 'Disparo Único', 'Ótica 1x': 'Mira Reflexiva', 'De Combate 3–4x': 'Mira Prismática', 'Telescópica 5–8x': 'Mira Telescópica', 'Térmica': 'Mira Térmica' }
const migrate = b => { for (const k of ['mechanism', 'sight']) if (RENAMED[b[k]]) b[k] = RENAMED[b[k]]; if (b.origin) migrate(b.origin); return b }
function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]').map(migrate) } catch { return [] } }
export const builds = reactive(load())
watch(builds, v => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* indisponível */ } }, { deep: true })

const uid = () => Math.random().toString(36).slice(2, 10)
export function createBuild(from) {
  const b = { id: uid(), kind: 'arma-de-fogo', criada: Date.now(), ...(from ? JSON.parse(JSON.stringify(from)) : blankBuild()) }
  // a configuração de partida, para listar as operações de Montagem
  b.origin = b.base ? JSON.parse(JSON.stringify({ ...b, origin: null })) : null
  builds.unshift(b)
  return b
}
export function deleteBuild(id) { const i = builds.findIndex(b => b.id === id); if (i >= 0) builds.splice(i, 1) }
export function duplicateBuild(b) { const c = JSON.parse(JSON.stringify(b)); c.id = uid(); c.criada = Date.now(); c.name = (b.name || 'Arma') + ' (cópia)'; builds.unshift(c); return c }

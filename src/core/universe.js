// Registro dos universos do HUB e universo ativo.
// O núcleo (renderização, busca, navegação) nunca importa um universo diretamente:
// consulta o ativo com U(). Cada universo se registra em src/universes/index.js.
import { reactive } from 'vue'

export const active = reactive({ id: null })
const REG = {}

export function registerUniverses(list) { for (const u of list) REG[u.id] = u }
export const universeList = () => Object.values(REG)
export const getUniverse = id => REG[id] || null
// universo ativo (reativo: lê active.id)
export const U = () => REG[active.id] || null

// rota dentro do universo ativo: up('/regras') → '/vanguarda/regras'
export function up(path = '', id = active.id) {
  if (!id) return path || '/'
  if (!path || path === '/') return `/${id}`
  return `/${id}${path.startsWith('/') ? path : '/' + path}`
}
// imagem do universo ativo: asset('arquetipos/x.jpg') → './img/vanguarda/arquetipos/x.jpg'
export const asset = (p, id = active.id) => p ? `./img/${id}/${p}` : null

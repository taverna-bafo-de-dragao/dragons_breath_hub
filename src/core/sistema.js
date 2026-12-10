// Registro dos sistemas do HUB e sistema ativo.
// O núcleo (renderização, busca, navegação) nunca importa um sistema diretamente:
// consulta o ativo com U(). Cada sistema se registra em src/systems/index.js.
import { reactive } from 'vue'

export const active = reactive({ id: null })
const REG = {}

export function registerSistemas(list) { for (const u of list) REG[u.id] = u }
export const sistemaList = () => Object.values(REG)
export const getSistema = id => REG[id] || null
// sistema ativo (reativo: lê active.id)
export const U = () => REG[active.id] || null

// rota dentro do sistema ativo: up('/regras') → '/vanguarda/regras'
export function up(path = '', id = active.id) {
  if (!id) return path || '/'
  if (!path || path === '/') return `/${id}`
  return `/${id}${path.startsWith('/') ? path : '/' + path}`
}
// imagem do sistema ativo: asset('archetypes/x.jpg') → './img/vanguard/archetypes/x.jpg'
// a pasta das imagens (public/img/<pasta>) tem nome em inglês; o id do sistema (rotas, dados) não muda
const IMG_DIR = { vanguarda: 'vanguard', desolacao: 'desolation', hipoteticos: 'hypotheticals' }
export const asset = (p, id = active.id) => p ? `./img/${IMG_DIR[id] ?? id}/${p}` : null

// Construção de armas de fogo (Cap. 10 – Oficina): componentes, propriedades, limites,
// ficha final e Valor das Armas. Usado pela tela Construir. Os números seguem as tabelas
// do Cap. 10; ao mudar uma regra lá, atualize aqui.
import { WEAPONS } from './sheetdata.js'

export const PROPS = ['Recuo', 'Perfuração', 'Alcance', 'Precisão', 'Estrondo', 'Peso', 'Tamanho', 'Capacidade', 'Confiabilidade']

// "Recuo+, Alcance−−" → { Recuo: 1, Alcance: -2 }
export function parseProps(str = '') {
  const out = {}
  for (const m of String(str).matchAll(/(Recuo|Perfuração|Alcance|Precisão|Estrondo|Peso|Tamanho|Capacidade|Confiabilidade)([+−-]{1,5})/g)) {
    const n = m[2].length * (m[2][0] === '+' ? 1 : -1)
    out[m[1]] = (out[m[1]] || 0) + n
  }
  return out
}
export const fmtProps = p => PROPS.filter(k => p[k]).map(k => k + (p[k] > 0 ? '+' : '−').repeat(Math.abs(p[k]))).join(', ')

// ---------- Tipos ----------
export const TYPES = [
  { id: 'Escopeta', range: [6, 12], dice: 2, threat: 20, crit: 2, prec: 2, vel: 0, noise: 4, weight: 4, size: 4, conf: 0, base: 200, def: { mechanism: 'Bombeamento', feed: 'Tubular', barrel: 'Simples', stock: 'Padrão (fixa)' }, desc: 'Cano liso e cartuchos de chumbo; devastadora de perto, inútil de longe.' },
  { id: 'Revólver', range: [12, 24], dice: 2, threat: 20, crit: 3, prec: 0, vel: 0, noise: 3, weight: 2, size: 2, conf: 1, base: 50, def: { mechanism: 'Ação Dupla', feed: 'Tambor', barrel: 'Simples', stock: 'Sem coronha' }, desc: 'Tambor giratório; simples, confiável e lento para recarregar.' },
  { id: 'Pistola', range: [15, 45], dice: 2, threat: 20, crit: 2, prec: 0, vel: 0, noise: 3, weight: 2, size: 2, conf: 0, base: 50, def: { mechanism: 'Semiautomática', feed: 'Carregador Pequeno', barrel: 'Simples', stock: 'Sem coronha' }, desc: 'Carregador no punho; leve, rápida e fácil de esconder.' },
  { id: 'Submetralhadora', range: [18, 54], dice: 2, threat: 20, crit: 3, prec: 1, vel: 1, noise: 3, weight: 3, size: 3, conf: 0, base: 250, def: { mechanism: 'Automática', feed: 'Carregador Grande', barrel: 'Simples', stock: 'Padrão (fixa)' }, desc: 'Compacta, com munição de pistola, feita para rajadas.' },
  { id: 'Metralhadora', range: [30, 90], dice: 3, threat: 20, crit: 2, prec: 0, vel: 1, noise: 5, weight: 5, size: 5, conf: -1, base: 300, def: { mechanism: 'Automática', feed: 'Fita', barrel: 'Simples', stock: 'Padrão (fixa)' }, desc: 'Fogo contínuo alimentado por fita; segura uma rua inteira.' },
  { id: 'Rifle de Assalto', range: [30, 120], dice: 2, threat: 20, crit: 3, prec: 1, vel: 1, noise: 4, weight: 4, size: 4, conf: 0, base: 250, def: { mechanism: 'Automática', feed: 'Carregador Grande', barrel: 'Simples', stock: 'Padrão (fixa)' }, desc: 'Fuzil militar de uso geral, preciso a média distância.' },
  { id: 'Fuzil de Atirador', range: [45, 140], dice: 2, threat: 20, crit: 2, prec: 2, vel: 2, noise: 4, weight: 3, size: 3, conf: 0, base: 0, def: { mechanism: 'Semiautomática', feed: 'Carregador Pequeno', barrel: 'Simples', stock: 'Padrão (fixa)' }, desc: 'Arma longa leve, de caça ou tiro esportivo.' },
  { id: 'Rifle de Precisão', range: [60, 480], dice: 3, threat: 20, crit: 3, prec: 3, vel: 2, noise: 5, weight: 5, size: 5, conf: 0, base: 250, def: { mechanism: 'Ferrolho', feed: 'Carregador Pequeno', barrel: 'Simples', stock: 'Padrão (fixa)' }, desc: 'Grosso calibre para um tiro certeiro a centenas de metros.' }
]
export const TYPE = Object.fromEntries(TYPES.map(t => [t.id, t]))

// ---------- Calibres ----------
const C = (id, ammo, die, props, types, price, use) => ({ id, ammo, die, props: parseProps(props), propsTxt: props, types, price, use })
export const CALIBERS = [
  C('.22 LR', 'Leve', 4, 'Estrondo−−, Alcance−, Perfuração−', ['Pistola', 'Revólver', 'Fuzil de Atirador'], 1, 'Tiro esportivo e caça miúda'),
  C('.32 S&W', 'Leve', 4, 'Estrondo−, Recuo−', ['Revólver'], 1, 'Revólveres antigos de bolso'),
  C('.38 Special', 'Leve', 4, 'Recuo−', ['Revólver'], 1, 'O revólver de defesa mais comum'),
  C('.380 ACP', 'Leve', 4, 'Recuo−, Alcance−', ['Pistola', 'Submetralhadora'], 1, 'Pistolas compactas de defesa'),
  C('9mm', 'Média', 6, '', ['Pistola', 'Submetralhadora', 'Fuzil de Atirador'], 3, 'Padrão de polícias e exércitos'),
  C('.40 S&W', 'Média', 6, 'Recuo+, Perfuração+', ['Pistola', 'Submetralhadora'], 5, 'Pistolas das polícias brasileiras'),
  C('.45 ACP', 'Média', 6, 'Recuo+, Estrondo−', ['Pistola', 'Submetralhadora'], 3, 'Projétil pesado; combina com silenciador'),
  C('.357 Magnum', 'Média', 6, 'Recuo+, Perfuração+, Estrondo+', ['Revólver', 'Fuzil de Atirador'], 6, 'Revólveres potentes e carabinas de alavanca'),
  C('.44 Magnum', 'Média', 6, 'Recuo++, Perfuração++, Estrondo+, Precisão−', ['Revólver', 'Fuzil de Atirador'], 7, 'Revólveres de caça'),
  C('5,7×28mm', 'Pesada', 8, 'Recuo−, Perfuração+', ['Pistola', 'Submetralhadora'], 4, 'Munição militar leve e rápida'),
  C('5,56×45mm', 'Pesada', 8, 'Perfuração+, Alcance+', ['Rifle de Assalto', 'Metralhadora', 'Fuzil de Atirador'], 6, 'Padrão dos fuzis de assalto'),
  C('7,62×51mm', 'Pesada', 8, 'Recuo+, Perfuração++, Alcance+, Estrondo+', ['Rifle de Assalto', 'Metralhadora', 'Fuzil de Atirador', 'Rifle de Precisão'], 9, 'Fuzis de batalha e metralhadoras'),
  C('.308 Win', 'Pesada', 8, 'Recuo+, Alcance+', ['Fuzil de Atirador', 'Rifle de Precisão'], 6, 'Caça grossa'),
  C('.300 Win Mag', 'Pesada', 10, 'Recuo++, Perfuração+, Alcance++, Estrondo+, Precisão−, Tamanho+', ['Fuzil de Atirador', 'Rifle de Precisão'], 11, 'Caça de longa distância'),
  C('.338 Lapua', 'Pesada', 10, 'Recuo++, Perfuração+, Alcance++, Estrondo++, Precisão−, Tamanho+', ['Rifle de Precisão'], 12, 'Atiradores de elite militares'),
  C('Calibre 20', 'Cartucho', 8, 'Recuo−', ['Escopeta'], 3, 'Espingardas leves de caça'),
  C('Calibre 16', 'Cartucho', 10, '', ['Escopeta'], 5, 'Espingardas rurais'),
  C('Calibre 12', 'Cartucho', 12, 'Recuo+, Estrondo+', ['Escopeta'], 8, 'Escopetas de polícia e caça grossa'),
  C('.50 AE', 'Antimaterial', 10, 'Recuo++, Perfuração++, Estrondo++, Peso+, Capacidade−, Precisão−', ['Pistola'], 11, 'Pistolas exóticas'),
  C('.50 BMG (12,7×99mm)', 'Antimaterial', 10, 'Recuo++, Perfuração+++, Alcance++, Estrondo++, Peso++, Precisão−, Tamanho+', ['Rifle de Precisão', 'Metralhadora'], 16, 'Metralhadoras pesadas e fuzis antimaterial')
]
export const CALIBER = Object.fromEntries(CALIBERS.map(c => [c.id, c]))
export const SCARCITY = { Leve: 'Comum', Cartucho: 'Comum', Média: 'Incomum', Pesada: 'Rara', Antimaterial: 'Muito Rara' }
// calibres intercambiáveis
const ALSO = { '.357 Magnum': ['.38 Special'], '.308 Win': ['7,62×51mm'], '7,62×51mm': ['.308 Win'] }
const caliberName = id => id.replace(' (12,7×99mm)', '')

// ---------- Mecanismo ----------
export const MECHANISMS = [
  { id: 'Disparo Único', extra: 0, mult: 1, props: {}, types: ['Escopeta', 'Fuzil de Atirador', 'Rifle de Precisão'], desc: 'Requer uma Ação de Recarregar para realizar uma nova Jogada de Ataque.' },
  { id: 'Ferrolho', extra: 0, mult: 1, props: { Precisão: 1 }, types: ['Fuzil de Atirador', 'Rifle de Precisão'], desc: 'Requer uma Ação Bônus para acionar o ferrolho e realizar uma nova Jogada de Ataque.' },
  { id: 'Alavanca', extra: 0, mult: 1, props: {}, types: ['Escopeta', 'Fuzil de Atirador'], desc: 'Requer uma Ação Bônus para acionar a alavanca e realizar uma nova Jogada de Ataque.' },
  { id: 'Bombeamento', extra: 0, mult: 1, props: {}, types: ['Escopeta'], desc: 'Requer uma Ação Bônus para liberar o cartucho e realizar uma nova Jogada de Ataque.' },
  { id: 'Ação Simples', extra: 0, mult: 1, props: { Precisão: 1 }, types: ['Revólver', 'Pistola'], desc: 'Realiza um disparo único por Jogada de Ataque.' },
  { id: 'Ação Dupla', extra: 1, extraDis: true, mult: 1.25, props: {}, types: ['Revólver', 'Pistola'], desc: 'Permite realizar um Disparo Extra (1) com Desvantagem por Jogada de Ataque.' },
  { id: 'Semiautomática', extra: 1, mult: 1.5, props: {}, types: ['Pistola', 'Submetralhadora', 'Rifle de Assalto', 'Fuzil de Atirador', 'Rifle de Precisão', 'Escopeta'], desc: 'Permite realizar um Disparo Extra (1) por Jogada de Ataque.' },
  { id: 'Automática', extra: 2, auto: true, mult: 2, props: {}, types: ['Pistola', 'Submetralhadora', 'Rifle de Assalto', 'Metralhadora', 'Escopeta'], expOnly: ['Pistola', 'Escopeta'], desc: 'Permite realizar um Disparo Extra (2) por Jogada de Ataque e realizar as ações Rajada e Disparo de Cobertura.' }
]
export const MECHANISM = Object.fromEntries(MECHANISMS.map(m => [m.id, m]))

// ---------- Alimentação ----------
export const FEEDS = [
  { id: 'Câmara', cap: 1, reload: 'Ação Bônus recarrega até 2', mechs: ['Disparo Único', 'Ferrolho'], types: ['Escopeta', 'Fuzil de Atirador', 'Rifle de Precisão'], props: {} },
  { id: 'Tambor', cap: 6, reload: 'Ação', mechs: ['Ação Simples', 'Ação Dupla'], types: ['Revólver'], props: {} },
  { id: 'Tubular', cap: 6, reload: 'Ação Bônus: 2 cartuchos; Ação: 4. Aceita recarga parcial', mechs: ['Bombeamento', 'Alavanca'], types: ['Escopeta', 'Fuzil de Atirador'], props: {} },
  { id: 'Carregador Pequeno', cap: 8, reload: 'Ação', mechs: ['Disparo Único', 'Ferrolho', 'Ação Simples', 'Ação Dupla', 'Semiautomática'], types: ['Pistola', 'Fuzil de Atirador', 'Rifle de Precisão'], props: {} },
  { id: 'Carregador Médio', cap: 15, reload: 'Ação', mechs: ['Semiautomática', 'Automática'], types: ['Pistola', 'Submetralhadora'], props: {} },
  { id: 'Carregador Grande', cap: 30, reload: 'Ação', mechs: ['Semiautomática', 'Automática'], types: ['Submetralhadora', 'Rifle de Assalto'], props: { Peso: 1 } },
  { id: 'Fita', cap: 100, reload: 'Ação e Ação Bônus', mechs: ['Automática'], types: ['Metralhadora'], props: { Peso: 1 } }
]
export const FEED = Object.fromEntries(FEEDS.map(f => [f.id, f]))

// ---------- Cano e Coronha ----------
export const BARRELS = [
  { id: 'Simples', props: {}, desc: 'O cano original de fábrica.' },
  { id: 'Duplo', props: { Peso: 1 }, needs: 'Disparo Único', desc: 'Dois canos; Câmara com 2. Pode disparar os dois num ataque: 2 munições, +1 dado de dano e Recuo+ nesse ataque.' },
  { id: 'Curto', props: { Alcance: -2, Tamanho: -1, Peso: -1 }, desc: 'Serrado ou curto de fábrica; fácil de esconder.' },
  { id: 'Pesado', props: { Precisão: 1, Peso: 1 }, desc: 'Grosso, não esquenta nem vibra; mais preciso.' },
  { id: 'Estendido', props: { Alcance: 1, Perfuração: 1, Tamanho: 1 }, desc: 'Longo; dá mais velocidade ao projétil.' }
]
export const BARREL = Object.fromEntries(BARRELS.map(b => [b.id, b]))
export const STOCKS = [
  { id: 'Sem coronha', props: { Peso: -1, Tamanho: -1, Recuo: 2, Precisão: -1 }, desc: 'Só o punho; leve, mas difícil de controlar numa arma longa.' },
  { id: 'Padrão (fixa)', props: {}, desc: 'A coronha original de fábrica.' },
  { id: 'Leve', props: { Peso: -1, Recuo: 1 }, desc: 'Esqueleto de metal ou dobrável.' },
  { id: 'Tática (ajustável)', props: { Precisão: 1, Peso: 1 }, desc: 'Ajustável ao corpo, com apoio de rosto.' },
  { id: 'Pesada', props: { Recuo: -2, Peso: 1, Precisão: 1 }, desc: 'Madeira maciça ou reforço de metal; permite coronhada (1d6 concussão).', melee: 'Coronhada: **1d6** concussão' },
  { id: 'Bullpup', props: { Tamanho: -1, Precisão: -1 }, desc: 'Mecanismo atrás do gatilho; encurta a arma sem encurtar o cano.' }
]
export const STOCK = Object.fromEntries(STOCKS.map(s => [s.id, s]))
const HANDGUN = t => t === 'Pistola' || t === 'Revólver'

// ---------- Modificadores ----------
// props: propriedades fixas; note: efeito situacional (não entra na conta)
export const SIGHTS = [
  { id: 'Mira de Ferro', props: {}, note: '' },
  { id: 'Mira Reflexiva', props: {}, note: '', acq: true },
  { id: 'Mira Holográfica', props: { Precisão: 1 }, note: '', acq: true },
  { id: 'Mira Prismática', props: { Precisão: 1, Alcance: 1 }, note: '', longRange: true },
  { id: 'Mira Telescópica', props: { Precisão: 2, Alcance: 2, Peso: 1, Recuo: -1, Tamanho: 1 }, note: 'Desvantagem contra alvos a até **9 m**', longRange: true },
  { id: 'Mira Térmica', props: { Precisão: 1, Alcance: 1, Peso: 1 }, note: 'Ignora escuridão, fumaça e neblina; gasta pilhas. Só revela criaturas quentes: os Infectados aparecem frios', longRange: true }
]
export const MUZZLES = [
  { id: 'Padrão', props: { Recuo: 1 }, note: '' },
  { id: 'Quebra-Chamas', props: { Precisão: 1 }, note: 'Disparar no escuro não revela sua posição para quem depende da visão' },
  { id: 'Freio de Boca', props: { Recuo: -2, Estrondo: 1, Precisão: 1 }, note: '' },
  { id: 'Compensador', props: { Recuo: -1 }, note: '' },
  { id: 'Silenciador', props: { Tamanho: 1, Perfuração: -1 }, note: 'Reduz o Ruído da arma pela metade (arredondado para cima)', improvNote: 'A cada disparo, role **1d6**; num 1, ele deixa de funcionar', silencer: true }
]
export const UNDER = [
  { id: 'Nenhum', props: {}, note: '' },
  { id: 'Empunhadura', props: { Recuo: -1 }, note: '' },
  { id: 'Empunhadura Vertical', props: { Recuo: -1, Precisão: 1, Peso: 1 }, note: '' },
  { id: 'Bipé', props: { Precisão: 1, Peso: 1 }, note: 'Montar custa uma **Ação Bônus**', bipod: true },
  { id: 'Lâmina-Tática', props: {}, note: 'Ataque corpo a corpo de **1d6** perfurante', minSize: 3, melee: 'Lâmina-Tática: **1d6** perfurante' },
  { id: 'Motosserra', props: { Peso: 2, Recuo: -1 }, note: 'Ataque corpo a corpo de **2d6** cortante, com Ruído 5; gasta combustível', melee: 'Motosserra: **2d6** cortante, Ruído 5' },
  { id: 'Lança-granadas', props: { Peso: 2, Tamanho: 1, Recuo: -1 }, note: 'Arma secundária de 1 disparo; recarga com uma **Ação**' }
]
export const SIDE = [
  { id: 'Nenhum', props: {}, note: '' },
  { id: 'Laser', props: {}, note: 'O ponto é visível', acq: true },
  { id: 'Lanterna', props: {}, note: 'Luz em cone de **9 m**; quem empunha a arma fica visível' }
]
// Munição: a carga do cartucho (o calibre continua o mesmo)
export const AMMO = [
  { id: 'Comum', props: {}, note: '' },
  { id: 'Sobrecarga (+P)', props: parseProps('Perfuração+, Recuo+, Estrondo+'), note: 'Carga reforçada', noShotgun: true },
  { id: 'Perfurante (AP)', props: parseProps('Perfuração++, Recuo+'), note: 'Núcleo de aço', noShotgun: true },
  { id: 'Competição (Match)', props: parseProps('Precisão+, Alcance+'), note: 'Fabricação precisa', noShotgun: true },
  { id: 'Subsônica', props: parseProps('Estrondo−−, Perfuração−'), note: 'Silenciosa' },
  { id: 'Balote', props: parseProps('Alcance++, Precisão+, Tamanho+'), note: 'Projétil único: a arma perde Dispersão', shotgunOnly: true }
]
// Carregador: só nas alimentações de carregador e tubular
export const MAGS = [
  { id: 'Padrão', props: {}, note: '' },
  { id: 'Estendido', props: parseProps('Capacidade++, Peso+'), feeds: ['Carregador Pequeno', 'Carregador Médio', 'Carregador Grande'] },
  { id: 'Carregador Tambor', props: parseProps('Capacidade++, Peso+, Confiabilidade−'), feeds: ['Carregador Médio', 'Carregador Grande'] },
  { id: 'Tubo Estendido', props: parseProps('Capacidade++, Tamanho+'), feeds: ['Tubular'] }
]
// Acabamento do mecanismo
export const FINISHES = [
  { id: 'Padrão', props: {}, note: '' },
  { id: 'Molas Reforçadas', props: parseProps('Confiabilidade+') },
  { id: 'Cromado', props: parseProps('Confiabilidade++, Peso+') },
  { id: 'Polido', props: parseProps('Confiabilidade+, Precisão+') }
]
const byId = list => Object.fromEntries(list.map(x => [x.id, x]))
export const AMMO_BY = byId(AMMO), MAG_BY = byId(MAGS), FINISH_BY = byId(FINISHES)
export const SIGHT = byId(SIGHTS), MUZZLE = byId(MUZZLES), UNDER_BY = byId(UNDER), SIDE_BY = byId(SIDE)

export const CATEGORIES = [
  { id: 'Improvisada', mult: 1, desc: 'Feita com peças achadas e sucata; vale como Civil.' },
  { id: 'Civil', mult: 1, desc: 'Vendida em lojas antes do colapso.' },
  { id: 'Policial', mult: 1.5, desc: 'Uso restrito às forças de segurança.' },
  { id: 'Militar', mult: 2.5, desc: 'Uso exclusivo das Forças Armadas.' },
  { id: 'Experimental', mult: 3, desc: 'Rara mesmo antes do fim.' }
]
export const CATEGORY = byId(CATEGORIES)

// ---------- configuração ----------
export function blankBuild(type = 'Pistola', category = 'Improvisada') {
  return applyDefaults({
    name: '', base: '', type, caliber: '', sight: 'Mira de Ferro', muzzle: 'Padrão', under: 'Nenhum', side: 'Nenhum',
    ammo: 'Comum', mag: 'Padrão', finish: 'Padrão',
    category, improvised: {}, offTable: false, factory: null
  })
}
// Configuração padrão do Tipo (Cap. 10): Mecanismo, Alimentação, Cano e Coronha; o calibre vira o primeiro permitido
export function applyDefaults(b) {
  const t = TYPE[b.type]
  Object.assign(b, t.def)
  if (!CALIBER[b.caliber]?.types.includes(b.type)) b.caliber = CALIBERS.find(c => c.types.includes(b.type)).id
  return b
}

// Limites: toda propriedade fica entre −5 e +5; Capacidade e Confiabilidade vão no máximo a +2.
// Precisão, Perfuração e Confiabilidade somam a base do Tipo.
export const LIMITS = Object.fromEntries(PROPS.map(k => [k, [-5, k === 'Capacidade' || k === 'Confiabilidade' ? 2 : 5]]))
const TYPE_BASE = { Precisão: 'prec', Perfuração: 'vel', Confiabilidade: 'conf' }
export const SLOTS = { caliber: () => CALIBER, mechanism: () => MECHANISM, feed: () => FEED, barrel: () => BARREL, stock: () => STOCK, sight: () => SIGHT, muzzle: () => MUZZLE, under: () => UNDER_BY, side: () => SIDE_BY, ammo: () => AMMO_BY, mag: () => MAG_BY, finish: () => FINISH_BY }
const DEFAULT = { ammo: 'Comum', mag: 'Padrão', finish: 'Padrão' }
export function totals(b) {
  const t = {}
  for (const [k, get] of Object.entries(SLOTS)) {
    const x = get()[b[k] || DEFAULT[k]]
    if (!x) continue
    const props = k === 'stock' && HANDGUN(b.type) && x.id === 'Sem coronha' ? {} : x.props
    for (const [P, n] of Object.entries(props)) t[P] = (t[P] || 0) + n
  }
  for (const [P, key] of Object.entries(TYPE_BASE)) t[P] = (t[P] || 0) + (TYPE[b.type]?.[key] || 0)
  return t
}
// propriedades que essa troca empurraria para fora do limite (ou mais para fora)
function overLimit(b, k, id) {
  const now = totals(b), next = totals({ ...b, [k]: id })
  return PROPS.filter(P => { const [lo, hi] = LIMITS[P], v = next[P] || 0, c = now[P] || 0; return (v > hi && v > c) || (v < lo && v < c) })
    .map(P => P + ((next[P] || 0) > 0 ? ' acima de +' + LIMITS[P][1] : ' abaixo de ' + LIMITS[P][0]))
}

// opções válidas para a configuração atual (o que não vale aparece com o motivo)
export function options(b) {
  const t = b.type
  const why = (ok, msg) => ok ? '' : msg
  const lim = (k, x) => x.id === (b[k] || DEFAULT[k]) ? '' : (r => r.length ? 'passa do limite: ' + r.join(', ') : '')(overLimit(b, k, x.id))
  const withLim = (k, list) => list.map(x => ({ ...x, why: x.why || lim(k, x) }))
  return {
    ammo: withLim('ammo', AMMO.map(x => ({ ...x, why: why(!(x.shotgunOnly && t !== 'Escopeta'), 'só em Escopeta') || why(!(x.noShotgun && t === 'Escopeta'), 'não existe em cartucho de Escopeta') }))),
    mag: withLim('mag', MAGS.map(x => ({ ...x, why: why(!x.feeds || x.feeds.includes(b.feed), 'não serve na Alimentação ' + b.feed) }))),
    finish: withLim('finish', FINISHES.map(x => ({ ...x, why: '' }))),
    caliber: CALIBERS.map(c => ({ ...c, why: why(c.types.includes(t), 'não é usado em ' + t) })),
    mechanism: MECHANISMS.map(m => ({ ...m, why: why(m.types.includes(t), 'não existe em ' + t) || why(!(m.expOnly?.includes(t)) || b.category === 'Experimental', 'em ' + t + ' só na categoria Experimental') })),
    feed: FEEDS.map(f => ({ ...f, why: why(f.types.includes(t), 'não é usada em ' + t) || why(f.mechs.includes(b.mechanism), 'incompatível com ' + b.mechanism) })),
    barrel: withLim('barrel', BARRELS.map(x => ({ ...x, why: why(!x.needs || x.needs === b.mechanism, 'exige Mecanismo ' + x.needs) }))),
    stock: withLim('stock', STOCKS.map(x => ({ ...x, why: '' }))),
    sight: withLim('sight', SIGHTS.map(x => ({ ...x, why: '' }))),
    muzzle: withLim('muzzle', MUZZLES.map(x => ({ ...x, why: '' }))),
    under: withLim('under', UNDER.map(x => ({ ...x, why: '' }))),
    side: withLim('side', SIDE.map(x => ({ ...x, why: '' })))
  }
}

// ajusta escolhas que ficaram inválidas depois de trocar o Tipo, o Mecanismo etc.
export function normalize(b) {
  if (b.offTable) return b
  const o = options(b)
  const first = list => list.find(x => !x.why)?.id
  if (o.caliber.find(x => x.id === b.caliber)?.why) b.caliber = first(o.caliber)
  if (o.mechanism.find(x => x.id === b.mechanism)?.why) b.mechanism = first(options(b).mechanism)
  if (options(b).feed.find(x => x.id === b.feed)?.why) b.feed = first(options(b).feed) || b.feed
  if (options(b).barrel.find(x => x.id === b.barrel)?.why) b.barrel = 'Simples'
  const ob = options(b)
  if (ob.ammo.find(x => x.id === (b.ammo || 'Comum'))?.why) b.ammo = 'Comum'
  if (ob.mag.find(x => x.id === (b.mag || 'Padrão'))?.why) b.mag = 'Padrão'
  return b
}

const round3 = v => Math.max(3, Math.round(v / 3) * 3)
const clamp = (v, a, z) => Math.min(z, Math.max(a, v))

// ---------- ficha final ----------
export function compute(b) {
  const type = TYPE[b.type], cal = CALIBER[b.caliber], mech = MECHANISM[b.mechanism], feed = FEED[b.feed]
  const barrel = BARREL[b.barrel], stock = STOCK[b.stock], sight = SIGHT[b.sight], muzzle = MUZZLE[b.muzzle], under = UNDER_BY[b.under], side = SIDE_BY[b.side]
  const ammo = AMMO_BY[b.ammo] || AMMO_BY.Comum, mag = MAG_BY[b.mag] || MAG_BY['Padrão'], finish = FINISH_BY[b.finish] || FINISH_BY['Padrão']
  if (!type || !cal || !mech || !feed || !barrel || !stock) return null
  const o = options({ ...b, offTable: false })
  // componentes fora das tabelas (os que já vêm assim numa arma do Arsenal não contam)
  const off = ['caliber', 'mechanism', 'feed', 'barrel'].filter(k => o[k].find(x => x.id === b[k])?.why && !/passa do limite/.test(o[k].find(x => x.id === b[k]).why) && b.factory?.allowed?.[k] !== b[k])
  const warnings = []

  // componentes e suas propriedades (o Sem coronha é neutro em Pistola e Revólver)
  const stockProps = HANDGUN(b.type) && b.stock === 'Sem coronha' ? {} : stock.props
  const parts = [
    ['Calibre', cal.id, cal.props], ['Mecanismo', mech.id, mech.props], ['Alimentação', feed.id, feed.props],
    ['Cano', barrel.id, barrel.props], ['Coronha', stock.id, stockProps], ['Mira', sight.id, sight.props],
    ['Boca', muzzle.id, muzzle.props], ['Acoplamento inferior', under.id, under.props], ['Acoplamento lateral', side.id, side.props],
    ['Munição', ammo.id, ammo.props], ['Carregador', mag.id, mag.props], ['Acabamento', finish.id, finish.props]
  ]
  const sum = {}
  for (const [, , p] of parts) for (const k in p) sum[k] = (sum[k] || 0) + p[k]
  // peças improvisadas e combinações fora das tabelas: Confiabilidade−, até −2
  const improvCount = Object.keys(b.improvised || {}).filter(k => b.improvised[k] && !['Nenhum', 'Padrão', 'Comum'].includes(b[k] || DEFAULT[k])).length + off.length
  const improvConf = -Math.min(2, improvCount)
  const raw = { ...sum }
  for (const k of PROPS) sum[k] = clamp(sum[k] || 0, LIMITS[k][0], LIMITS[k][1])
  const clipped = PROPS.filter(k => (raw[k] || 0) !== sum[k])
  const f = b.factory || {}

  // Perfuração total (Tipo + calibre + componentes) até +5: soma no dano e ignora o mesmo tanto de RD; negativa fica em 0
  const vel = Math.max(0, clamp(type.vel + sum.Perfuração, -5, 5) + (f.vel || 0))
  // ±25% por passo de Alcance, arredondado em múltiplos de 3 m (sem passos, vale o valor da tabela)
  const rangeK = 1 + 0.25 * sum.Alcance
  const fr = f.range || [1, 1]
  const range = [0, 1].map(i => { const v = type.range[i] * fr[i] * rangeK; return sum.Alcance ? round3(v) : Math.round(v) })
  // Precisão total (Tipo + componentes) até +5; negativa fica em 0 (a precisão padrão)
  const prec = Math.max(0, clamp(type.prec + sum.Precisão + (f.prec || 0), -5, 5))
  // cada ponto de Precisão amplia a margem de crítico em 1 (Ameaça entre 15 e 20)
  const threat = clamp(type.threat - prec + (f.threat || 0), 15, 20)
  // Recuo: −1 por passo nos ataques do Disparo Extra e da Rajada (Recuo negativo não dá bônus)
  const recoil = Math.max(0, sum.Recuo)
  // Aquisição (miras de ponto e Laser): +1 na Jogada de Ataque no alcance normal, sem acumular
  const acq = !!(sight.acq || side.acq)
  let noise = clamp(type.noise + sum.Estrondo + (f.noise || 0), 1, 5)
  const improvSilencer = muzzle.silencer && b.improvised?.muzzle
  // Silenciador: Ruído pela metade, arredondado para cima
  if (muzzle.silencer) noise = Math.ceil(noise / 2)
  const weight = Math.max(1, type.weight + sum.Peso + (f.weight || 0))
  const size = Math.max(1, type.size + sum.Tamanho + (f.size || 0))
  const baseCap = b.barrel === 'Duplo' && b.feed === 'Câmara' ? 2 : feed.cap
  const cap = Math.max(1, Math.floor(baseCap * (1 + 0.25 * sum.Capacidade) * (f.cap || 1)))
  const conf = clamp(type.conf + sum.Confiabilidade + improvConf, -5, 2)
  const dice = type.dice
  const crit = f.crit || type.crit
  const dmg = `${dice}d${cal.die}${vel ? (vel > 0 ? '+' : '−') + Math.abs(vel) : ''}`
  const avg = dice * (cal.die + 1) / 2 + vel
  const antimaterial = cal.ammo === 'Antimaterial'
  const support = /BMG/.test(cal.id)
  const hands = size <= 2 ? 'Uma Mão' : 'Duas Mãos'

  if (under.minSize && size < under.minSize) warnings.push(`${under.id} exige Tamanho ${under.minSize} ou mais.`)
  if (sight.acq && side.acq) warnings.push('A Aquisição não acumula: a mira e o Laser dão +1 no total.')
  if (off.length && !b.offTable) warnings.push('Há componentes incompatíveis com o Tipo.')
  if (clipped.length) warnings.push(`Soma limitada (±5; Capacidade e Confiabilidade até +2): ${clipped.join(', ')}.`)
  if (type.prec + sum.Precisão > 5) warnings.push('A Precisão total vai no máximo a +5.')
  if (type.vel + sum.Perfuração > 5) warnings.push('A Perfuração total vai no máximo a +5.')
  const infos = []
  if (type.threat - prec < 15) infos.push('A Ameaça mínima é 15; a Precisão excedente foi ignorada.')

  // propriedades de uso (Cap. 6)
  const traits = [mech.id]
  if (b.barrel === 'Duplo') traits.push('Cano Duplo')
  if (mech.auto) traits.push('Rajada', 'Disparo de Cobertura')
  traits.push(hands)
  if (b.type === 'Escopeta' && !ammo.shotgunOnly) traits.push('Dispersão')
  if (recoil && (mech.extra || mech.auto)) traits.push(`Recuo (${recoil})`)
  if (acq) traits.push('Aquisição')
  if (size >= 5) traits.push('Volumosa')
  if (weight >= 6) traits.push('Pesada')
  if (conf > 0) traits.push('Confiável')
  if (conf < 0) traits.push('Instável')
  if (antimaterial) traits.push('Antimaterial')
  if (support) traits.push('Apoio')

  const notes = [sight, muzzle, under, side].filter(x => x.note && !x.silencer).map(x => `**${x.id}:** ${x.note}`)
  if (sight.longRange) notes.unshift(`**${sight.id}:** ignora a Desvantagem do disparo de longo alcance`)
  if (acq) notes.unshift('**Aquisição:** +1 na Jogada de Ataque dentro do alcance normal')
  if (vel) notes.unshift(`**Perfuração ${vel}:** +${vel} no dano e ignora ${vel} de RD do alvo`)
  if (recoil && (mech.extra || mech.auto)) notes.push(`**Recuo ${recoil}:** −${recoil} na Jogada de Ataque do Disparo Extra${mech.auto ? ' e da Rajada' : ''}`)
  if (size >= 5) notes.push('**Volumosa:** Desvantagem em espaço fechado (corredor, veículo, porta) e contra alvos a até **1,5 m**')
  if (weight >= 6) notes.push(`**Pesada:** Desvantagem ao atirar depois de se deslocar no mesmo turno, a menos que esteja apoiada${under.bipod ? ' (o Bipé montado resolve)' : ' (Bipé, base ou veículo)'}`)
  if (muzzle.silencer) notes.unshift(`**${muzzle.id}${improvSilencer ? ' improvisado' : ''}:** ${muzzle.note}${improvSilencer ? '. ' + muzzle.improvNote : ''}`)
  if (mech.extraDis) notes.push('**Ação Dupla:** o ataque do Disparo Extra tem Desvantagem')
  const melee = [stock.melee, under.melee].filter(Boolean)
  const jam = conf === -1 ? 'num 1 ou 2 natural' : conf < 0 ? `num 1 a ${1 - conf} natural` : conf > 0 ? 'só com 1 natural seguido de 1 no **1d6**' : 'num 1 natural'

  // Valor das Armas (Cap. 10)
  const cat = CATEGORY[b.category] || CATEGORY.Civil
  const perf = [
    ['Base do Tipo', b.type, type.base],
    ['Dano médio', `${fmtN(avg)} × 5`, avg * 5],
    ['Ameaça', `(20 − ${threat}) × 10`, (20 - threat) * 10],
    ['Crítico ×3', crit === 3 ? '+20' : '—', crit === 3 ? 20 : 0],
    ['Alcance normal', `${range[0]} m × 5`, range[0] * 5],
    ['Capacidade', `${cap} × 2`, cap * 2],
    ['Munição', `${caliberName(cal.id)} (◘${cal.price}) × 10`, cal.price * 10],
    ['Aquisição', acq ? '+25' : '—', acq ? 25 : 0],
    ['Antimaterial', antimaterial ? '+150' : '—', antimaterial ? 150 : 0]
  ]
  const points = perf.reduce((s, r) => s + r[2], 0)
  const exact = points * mech.mult * cat.mult
  const price = Math.round(exact / 10) * 10

  return {
    type, cal, mech, feed, parts, sum, raw, off, warnings, infos, notes, melee, traits,
    stats: { threat, crit, vel, dmg, avg, range, prec, recoil, acq, noise, weight, size, cap, conf, jam, hands, reload: feed.reload, effect: mech.desc, extra: mech.extra },
    ammo: { name: caliberName(cal.id), load: ammo.id, type: cal.ammo, scarcity: SCARCITY[cal.ammo], price: Math.max(1, cal.price + Object.entries(ammo.props).reduce((a, [k, n]) => k === 'Capacidade' ? a : a + n, 0)), basePrice: cal.price, also: ALSO[cal.id] || [] },
    value: { perf, points, mech: mech.mult, cat: cat.mult, catName: cat.id, exact, price }
  }
}
const fmtN = n => String(Math.round(n * 10) / 10).replace('.', ',')

// ---------- Operações de Montagem (Cap. 10) ----------
const OPS = {
  sight: ['Trocar Mira', '1 minuto', 0], muzzle: ['Trocar Boca', '1 minuto', 0], side: ['Trocar acoplamento lateral', '1 minuto', 0],
  under: ['Trocar Acoplamento inferior', '10 minutos', 10], stock: ['Trocar Coronha', '1 hora', 13], barrel: ['Trocar Cano', '1 hora', 13],
  feed: ['Trocar Alimentação', '1 hora', 13], mechanism: ['Trocar Mecanismo', '8 horas', 16], caliber: ['Converter Calibre', '8 horas', 16],
  mag: ['Trocar Carregador', '1 minuto', 0], finish: ['Aplicar Acabamento', '8 horas', 13], ammo: ['Carregar outra Munição', '—', 0]
}
export function operations(b, from, res) {
  const adj = k => (b.improvised?.[k] ? -3 : 0) + (res?.off.includes(k) ? 5 : 0)
  if (!from || from.type !== b.type) {
    const any = Object.keys(OPS).some(k => adj(k))
    return [{ op: 'Montar uma arma do zero', time: '1 dia', cd: 18 + (res?.off.length ? 5 : 0) - (any && Object.values(b.improvised || {}).some(Boolean) ? 3 : 0), parts: res ? Math.round(res.value.price / 2) : 0 }]
  }
  return Object.keys(OPS).filter(k => (from[k] || DEFAULT[k]) !== (b[k] || DEFAULT[k]) || (b.improvised?.[k] && !from.improvised?.[k])).map(k => {
    const [op, time, cd] = OPS[k]
    return { op: `${op}: ${from[k] || DEFAULT[k]} → ${b[k] || DEFAULT[k]}`, time, cd: cd ? cd + adj(k) : 0 }
  })
}

// ---------- Arsenal como base ----------
// A arma pronta é convertida em componentes; a diferença entre a ficha do Arsenal e a
// conta dos componentes vira um "ajuste de fábrica", para a base sair igual ao Cap. 6.
const MECH_ORDER = ['Automática', 'Semiautomática', 'Ação Dupla', 'Ação Simples', 'Bombeamento', 'Alavanca', 'Ferrolho', 'Disparo Único']
export const ARSENAL = WEAPONS.filter(w => w.firearm)

export function fromArsenal(w) {
  const b = blankBuild(w.type, 'Civil')
  b.name = w.name; b.base = w.name
  b.caliber = CALIBERS.find(c => caliberName(c.id) === w.caliber || c.id === w.caliber)?.id || b.caliber
  b.mechanism = MECH_ORDER.find(m => w.props.includes(m)) || 'Semiautomática'
  b.category = CATEGORY[stripCat(w)] ? stripCat(w) : 'Civil'
  b.barrel = /Cano Duplo/.test(w.props) ? 'Duplo' : 'Simples'
  const cap = Number(w.cap) || 1
  const feeds = FEEDS.filter(f => f.types.includes(w.type) && f.mechs.includes(b.mechanism))
  b.feed = (feeds.sort((x, y) => Math.abs(x.cap - cap) - Math.abs(y.cap - cap))[0] || FEEDS[3]).id
  if (b.barrel === 'Duplo') b.feed = 'Câmara'
  const plain = compute(b)
  const allowed = Object.fromEntries(plain.off.map(k => [k, b[k]]))
  const [t, m] = String(w.crit).split('/').map(s => parseInt(s.replace(/\D/g, '')))
  const vel = (w.dmg.match(/[+−-](\d+)$/) ? Number(w.dmg.match(/([+−-])(\d+)$/)[2]) * (/[−-]\d+$/.test(w.dmg) ? -1 : 1) : 0)
  const rng = String(w.range).match(/(\d+)\D+(\d+)/)
  const kAlc = 1 + 0.25 * plain.sum.Alcance
  const s = plain.stats
  b.factory = {
    allowed,
    threat: t ? t - s.threat : 0,
    vel: vel - s.vel,
    range: rng ? [Number(rng[1]) / (TYPE[w.type].range[0] * kAlc), Number(rng[2]) / (TYPE[w.type].range[1] * kAlc)] : [1, 1],
    cap: cap / s.cap,
    prec: 0,
    noise: (Number(w.noise) || s.noise) - s.noise,
    weight: (w.weight || s.weight) - s.weight,
    size: (w.size || s.size) - s.size,
    crit: m
  }
  b.factoryPrice = Number(String(w.price).replace(/\./g, '')) || null
  return b
}
const stripCat = w => strip(w.category || '')
const strip = x => String(x).replace(/\*\*/g, '').trim()

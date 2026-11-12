// Efeitos do pixelfx (github.com/patch-gg/pixelfx, MIT): animações em pixel art desenhadas ao vivo,
// em código, com a paleta que o jogo pedir. Uma animação da carta (ou do padrão do elemento) que
// começa com "pixelfx:" — por exemplo "pixelfx:fire/fire-breath" — toca por aqui em vez de uma folha.
//
// A cor do passo (as 9 linhas das folhas do Godot: Laranja, Roxo, …) vira uma rampa de cores do
// escuro ao claro; sem cor, o efeito usa a paleta dele. O pacote só é baixado quando um efeito toca.

export const PIXELFX_PREFIX = 'pixelfx:'

/** Só as categorias que servem a um jogo de cartas (sem bichos, ficção científica, interface…). */
const MODULES = import.meta.glob([
  '/node_modules/pixelfx/src/fx/{arcane,explosions,fire,holy,ice,impacts,lightning,melee,nature,projectiles,shadow,spawn,status,water}/*.js',
  '!/node_modules/pixelfx/src/fx/**/_*.js',
])

/** Os efeitos disponíveis, "categoria/nome", em ordem. */
export const PIXELFX_IDS: string[] = Object.keys(MODULES)
  .map(p => p.replace(/^.*\/fx\//, '').replace(/\.js$/, ''))
  .sort()

const CATEGORY_LABELS: Record<string, string> = {
  arcane: 'Arcano', explosions: 'Explosões', fire: 'Fogo', holy: 'Sagrado', ice: 'Gelo', impacts: 'Impactos',
  lightning: 'Raio', melee: 'Corpo a corpo', nature: 'Natureza', projectiles: 'Projéteis', shadow: 'Sombra',
  spawn: 'Surgir e morrer', status: 'Condições', water: 'Água',
}
export const pixelFxCategory = (id: string): string => CATEGORY_LABELS[id.split('/')[0]] ?? id.split('/')[0]
export const pixelFxLabel = (id: string): string => id.split('/')[1]?.replace(/-/g, ' ') ?? id

/** Os efeitos por categoria, para os seletores do Mestre (valor = "pixelfx:categoria/nome"). */
export const PIXELFX_GROUPS: { label: string; items: { path: string; label: string }[] }[] = (() => {
  const out = new Map<string, { path: string; label: string }[]>()
  for (const id of PIXELFX_IDS) {
    const cat = `pixelfx · ${pixelFxCategory(id)}`
    if (!out.has(cat)) out.set(cat, [])
    out.get(cat)!.push({ path: PIXELFX_PREFIX + id, label: pixelFxLabel(id) })
  }
  return [...out].map(([label, items]) => ({ label, items }))
})()

export const isPixelFx =(path: string | null | undefined): boolean => !!path && path.startsWith(PIXELFX_PREFIX)
export const pixelFxId = (path: string): string => path.slice(PIXELFX_PREFIX.length)

/**
 * A rampa (escuro → claro) de cada linha de cor das folhas (EFFECT_COLOR_LABELS):
 * 0 Laranja, 1 Roxo, 2 Azul claro, 3 Verde, 4 Amarelo, 5 Branco, 6 Marrom, 7 Vermelho, 8 Azul escuro.
 */
export const PIXELFX_RAMPS: string[][] = [
  ['#3d1408', '#7a2410', '#c2401a', '#f26b1d', '#ff9a2e', '#ffc85a', '#ffe9a0', '#ffffff'],
  ['#1e0b33', '#3b1661', '#5e2596', '#8a3fd1', '#b06cf0', '#d3a3ff', '#efd9ff', '#ffffff'],
  ['#0c2a3a', '#13506b', '#1b819e', '#28b3cc', '#5adbe8', '#9cf0f5', '#d8fcff', '#ffffff'],
  ['#0d2610', '#1b4d1d', '#2e7a2b', '#4fa83a', '#7ccf52', '#b0e67e', '#e0f7c0', '#ffffff'],
  ['#3a2a06', '#6e520c', '#a88314', '#dbb425', '#f7d843', '#ffec82', '#fff8c7', '#ffffff'],
  ['#2a2a35', '#4f5063', '#7d8096', '#aab0c4', '#cdd3e2', '#e6eaf3', '#f6f8fc', '#ffffff'],
  ['#21130a', '#3f2614', '#63401f', '#8a5c2e', '#ad7d45', '#cba16b', '#e7cda0', '#fff3dd'],
  ['#33070a', '#661014', '#9e1a1f', '#d6262c', '#f2504a', '#ff8a7a', '#ffc8bd', '#ffffff'],
  ['#070b33', '#0f1966', '#18299e', '#2440d6', '#4a6cf2', '#82a0ff', '#c4d2ff', '#ffffff'],
]

/** Uma rampa de 8 tons (escuro → claro) em torno de uma cor livre. */
export function rampFromHex(hex: string): string[] {
  const n = parseInt(hex.slice(1), 16)
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  const mix = (k: number, to: number) => rgb.map(c => Math.round(c + (to - c) * k))
  const steps = [mix(0.8, 0), mix(0.62, 0), mix(0.42, 0), mix(0.2, 0), rgb, mix(0.35, 255), mix(0.68, 255), [255, 255, 255]]
  return steps.map(c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''))
}

type FxModule = { meta?: { size?: [number, number]; origin?: [number, number]; duration?: number; loop?: boolean } }
type Core = typeof import('pixelfx')

let corePromise: Promise<Core> | null = null
const loadCore = (): Promise<Core> => (corePromise ??= import('pixelfx'))
const modCache = new Map<string, Promise<FxModule | null>>()

/** O módulo de um efeito (null se não existir). */
export function loadPixelFx(id: string): Promise<FxModule | null> {
  let p = modCache.get(id)
  if (!p) {
    const load = MODULES[`/node_modules/pixelfx/src/fx/${id}.js`]
    p = load ? (load() as Promise<FxModule>).catch(() => null) : Promise.resolve(null)
    modCache.set(id, p)
  }
  return p
}

/** Um efeito tocando num canvas do tamanho dele: avance com step(dt) e desenhe o canvas onde quiser. */
export interface PixelFxRun {
  canvas: HTMLCanvasElement
  /** O ponto do efeito (pés, boca…) dentro do canvas, de 0 a 1. */
  anchor: { x: number; y: number }
  width: number
  height: number
  /** Duração de uma passada, em segundos (laços tocam uma vez e somem). */
  duration: number
  /** Avança e redesenha; devolve true quando terminou. */
  step(dt: number): boolean
}

/**
 * Prepara um efeito: canvas, quadro e paleta. `color` é a linha de cor (null = a paleta do efeito);
 * `flip` vira efeitos direcionais (que olham para a direita) para a esquerda.
 */
export async function createPixelFx(id: string, color: number | null, opts: { flip?: boolean; seed?: number; tint?: string | null } = {}): Promise<PixelFxRun | null> {
  const [core, mod] = await Promise.all([loadCore(), loadPixelFx(id)])
  if (!mod) return null
  const meta = mod.meta ?? {}
  const [w, h] = meta.size ?? [96, 96]
  const [ox, oy] = meta.origin ?? [w / 2, h / 2]
  const ramp = opts.tint && /^#[0-9a-f]{6}$/i.test(opts.tint) ? rampFromHex(opts.tint) : color != null ? PIXELFX_RAMPS[color] : undefined
  const fx = core.createFx(mod, {
    x: opts.flip ? w - ox : ox,
    y: oy,
    flip: !!opts.flip,
    seed: opts.seed ?? Math.floor(Math.random() * 1e6),
    ...(ramp ? { palette: ramp } : {}),
  })
  const frame = core.createFrame(w, h)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(w, h)
  const duration = meta.duration ?? 1
  const render = () => {
    core.clearFrame(frame)
    fx.draw(frame, 'both')
    core.composite(frame, image.data)
    ctx.putImageData(image, 0, 0)
  }
  render()
  return {
    canvas,
    anchor: { x: (opts.flip ? w - ox : ox) / w, y: oy / h },
    width: w,
    height: h,
    duration,
    step(dt: number): boolean {
      fx.update(Math.min(dt, 0.1))
      // laços (sopro, nuvem): uma passada e depois somem devagar
      if (meta.loop && fx.t >= duration) fx.stop()
      render()
      return fx.done()
    },
  }
}

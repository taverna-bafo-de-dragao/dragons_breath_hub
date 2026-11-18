// Efeitos do pixelfx (github.com/patch-gg/pixelfx, MIT): animações em pixel art desenhadas ao vivo,
// em código, com a paleta que o jogo pedir. Uma animação da carta (ou do padrão do elemento) que
// começa com "pixelfx:" — por exemplo "pixelfx:fire/fire-breath" — toca por aqui em vez de uma folha.
//
// A cor do passo (as 9 linhas das folhas do Godot: Laranja, Roxo, …) vira uma rampa de cores do
// escuro ao claro; sem cor, o efeito usa a paleta dele. O pacote só é baixado quando um efeito toca.

import { reactive } from 'vue'
import type { AnimMode } from './animChain'

export const PIXELFX_PREFIX = 'pixelfx:'

/** Só as categorias que servem a um jogo de cartas (sem bichos, ficção científica, interface…). */
const MODULES = import.meta.glob([
  '/node_modules/pixelfx/src/fx/{arcane,explosions,fire,holy,ice,impacts,lightning,melee,nature,projectiles,shadow,spawn,status,water,weather}/*.js',
  '!/node_modules/pixelfx/src/fx/**/_*.js',
])
/** As transições de tela (Mestre › Configurações › Transição de tela); fora dos seletores de animação. */
const TRANSITION_MODULES = import.meta.glob(['/node_modules/pixelfx/src/fx/transitions/*.js', '!/node_modules/pixelfx/src/fx/**/_*.js'])
/** Os pickups (itens da Masmorra, Mestre › Masmorras › Itens); fora dos seletores de animação. */
const PICKUP_MODULES = import.meta.glob(['/node_modules/pixelfx/src/fx/pickups/*.js', '!/node_modules/pixelfx/src/fx/**/_*.js'])
/** Os pickups disponíveis, "pickups/nome", em ordem. */
export const PICKUP_IDS: string[] = Object.keys(PICKUP_MODULES).map(p => p.replace(/^.*\/fx\//, '').replace(/\.js$/, '')).sort()

/** Os efeitos disponíveis, "categoria/nome", em ordem. */
export const PIXELFX_IDS: string[] = Object.keys(MODULES)
  .map(p => p.replace(/^.*\/fx\//, '').replace(/\.js$/, ''))
  .sort()

const CATEGORY_LABELS: Record<string, string> = {
  arcane: 'Arcano', explosions: 'Explosões', fire: 'Fogo', holy: 'Sagrado', ice: 'Gelo', impacts: 'Impactos',
  lightning: 'Raio', melee: 'Corpo a corpo', nature: 'Natureza', projectiles: 'Projéteis', shadow: 'Sombra',
  spawn: 'Surgir e morrer', status: 'Condições', water: 'Água', weather: 'Clima',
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

/**
 * O tipo de animação que o efeito pede, pelas marcas dele (o pixelfx marca efeitos direcionais, que
 * olham para a direita, e projéteis em voo): condições → Status; projétil em laço (flecha, bola de
 * fogo) → Projétil; golpes e conjurações de um personagem, e disparos → Ataque; sopros, jatos, raios e
 * ondas → Área; o resto → Alvo.
 */
export function modeFromMeta(id: string, meta: FxModule['meta']): AnimMode {
  const cat = id.split('/')[0]
  const tags = new Set(meta?.tags ?? [])
  if (cat === 'status') return 'status'
  if (tags.has('projectile') && meta?.loop) return 'projectile'
  if (cat === 'melee' || (meta?.actor && tags.has('directional'))) return 'attack'
  if (tags.has('projectile')) return 'attack'
  if (tags.has('directional') && ['stream', 'cone', 'breath', 'beam', 'wave', 'jet', 'funnel'].some(t => tags.has(t))) return 'area'
  return 'target'
}

/** Tipo automático de cada efeito já carregado (o Mestre mostra; o jogo usa). */
export const AUTO_MODES = reactive<Record<string, AnimMode>>({})
/** O tipo automático de uma animação: folhas do jogo são Alvo; pixelfx, pelas marcas (carrega se preciso). */
export async function autoMode(path: string | null | undefined): Promise<AnimMode> {
  if (!isPixelFx(path)) return 'target'
  const id = pixelFxId(path!)
  if (AUTO_MODES[id]) return AUTO_MODES[id]
  const mod = await loadPixelFx(id)
  return (AUTO_MODES[id] = modeFromMeta(id, mod?.meta))
}
/** O tipo já conhecido (sem esperar): null enquanto o efeito não carregou. */
export function autoModeNow(path: string | null | undefined): AnimMode | null {
  if (!isPixelFx(path)) return 'target'
  const id = pixelFxId(path!)
  if (!AUTO_MODES[id]) void autoMode(path)
  return AUTO_MODES[id] ?? null
}

export const isPixelFx = (path: string | null | undefined): boolean => !!path && path.startsWith(PIXELFX_PREFIX)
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

type FxModule = { meta?: { size?: [number, number]; origin?: [number, number]; duration?: number; loop?: boolean; actor?: number; tags?: string[] } }
type Core = typeof import('pixelfx')

let corePromise: Promise<Core> | null = null
const loadCore = (): Promise<Core> => (corePromise ??= import('pixelfx'))
const modCache = new Map<string, Promise<FxModule | null>>()

/** O módulo de um efeito (null se não existir). */
export function loadPixelFx(id: string): Promise<FxModule | null> {
  let p = modCache.get(id)
  if (!p) {
    const key = `/node_modules/pixelfx/src/fx/${id}.js`
    const load = MODULES[key] ?? TRANSITION_MODULES[key] ?? PICKUP_MODULES[key]
    p = load ? (load() as Promise<FxModule>).catch(() => null) : Promise.resolve(null)
    modCache.set(id, p)
  }
  return p
}

// --- o personagem do efeito --------------------------------------------------------------------
// Muitos efeitos (condições, cura, congelar, clarão do golpe…) são desenhados sobre um personagem:
// pintam a silhueta dele, espalham fagulhas pelo corpo. O pixelfx usa um boneco próprio; aqui ele
// vira a criatura do token (o sprite dela, do tamanho do boneco), ou um corpo invisível quando não
// há criatura. Assim nunca aparece o boneco do pixelfx.

/** O sprite de uma carta (como a Wiki exporta): folha com quadros lado a lado. */
export interface ActorSprite { src: string; frames: number; w: number; h: number }

type Actor = Record<string, unknown> & { mask: { w: number; h: number; data: Uint8Array }; pixels: Uint32Array; w: number; h: number }

const images = new Map<string, Promise<HTMLImageElement | null>>()
function loadImage(src: string): Promise<HTMLImageElement | null> {
  let p = images.get(src)
  if (!p) {
    p = new Promise(resolve => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => resolve(null)
      img.src = src
    })
    images.set(src, p)
  }
  return p
}

/** O 1º quadro do sprite, centrado num quadrado de lado n, ocupando `fill` dele (como o token). */
export async function spriteFrame(sprite: ActorSprite, n: number, fill = 1): Promise<ImageData | null> {
  const img = await loadImage(sprite.src)
  if (!img) return null
  const fw = sprite.frames > 1 ? sprite.w : img.width
  const fh = sprite.frames > 1 ? sprite.h : img.height
  const c = document.createElement('canvas')
  c.width = c.height = n
  const ctx = c.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  const k = (n * fill) / Math.max(fw, fh)
  const dw = Math.round(fw * k), dh = Math.round(fh * k)
  ctx.drawImage(img, 0, 0, fw, fh, Math.floor((n - dw) / 2), Math.floor((n - dh) / 2), dw, dh)
  return ctx.getImageData(0, 0, n, n)
}

/** O personagem: a criatura (sprite) no tamanho do boneco do pixelfx, ou um corpo invisível. */
async function actorFor(core: Core, size: 1 | 2, sprite: ActorSprite | null | undefined, fill: number): Promise<Actor> {
  const stock = core.stockActor(size) as unknown as Actor & { x: number; y: number; eyes?: number[][] }
  const n = stock.h
  const mask = new Uint8Array(n * n), pixels = new Uint32Array(n * n)
  const frame = sprite ? await spriteFrame(sprite, n, fill) : null
  if (frame) {
    const d = frame.data
    for (let i = 0; i < n * n; i++) {
      if (d[i * 4 + 3] < 128) continue
      mask[i] = 1
      pixels[i] = ((255 << 24) | (d[i * 4 + 2] << 16) | (d[i * 4 + 1] << 8) | d[i * 4]) >>> 0
    }
  }
  // sem criatura: o corpo fica vazio (o efeito some onde pintaria o boneco)
  const shift = Math.floor((n - stock.w) / 2)
  return {
    ...stock,
    mask: { w: n, h: n, data: mask },
    pixels,
    x: -Math.floor(n / 2),
    y: -n,
    w: n,
    h: n,
    ...(stock.eyes ? { eyes: stock.eyes.map(([x, y]) => [x + shift, y]) } : {}),
  }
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
  /**
   * Efeito sobre um personagem: o lado (em pixels do efeito) do quadrado que é a criatura, com os
   * pés no `anchor`. Para casar com o token, escale o canvas para esse quadrado cobrir o token.
   * null: o efeito não tem personagem (centralize como quiser).
   */
  actorSize: number | null
  /** Onde fica o centro do personagem, em pixels do efeito a partir do `anchor` (já girado). */
  actorOffset: { x: number; y: number }
  /** Avança e redesenha; devolve true quando terminou. */
  step(dt: number): boolean
}

/**
 * Prepara um efeito: canvas, quadro e paleta. `color` é a linha de cor (null = a paleta do efeito);
 * `flip` vira efeitos direcionais (que olham para a direita) para a esquerda.
 */
export async function createPixelFx(
  id: string,
  color: number | null,
  opts: {
    flip?: boolean; seed?: number; tint?: string | null; actor?: ActorSprite | null; actorFill?: number
    /** Gira o efeito (radianos; ele olha para a direita): o quadro vira um quadrado em volta da origem. */
    angle?: number
    /** Recomeça sozinho ao acabar e nunca termina (condições contínuas). */
    repeat?: boolean
  } = {},
): Promise<PixelFxRun | null> {
  const [core, mod] = await Promise.all([loadCore(), loadPixelFx(id)])
  if (!mod) return null
  const meta = mod.meta ?? {}
  const actor = meta.actor ? await actorFor(core, meta.actor === 2 ? 2 : 1, opts.actor, opts.actorFill ?? 1) : null
  const [mw, mh] = meta.size ?? [96, 96]
  const [mox, moy] = meta.origin ?? [mw / 2, mh / 2]
  // girado: um quadrado com a origem no meio, grande o bastante para o efeito em qualquer direção
  const rotated = opts.angle !== undefined
  const reach = Math.ceil(Math.max(Math.hypot(mox, moy), Math.hypot(mw - mox, moy), Math.hypot(mox, mh - moy), Math.hypot(mw - mox, mh - moy)))
  const w = rotated ? reach * 2 : mw, h = rotated ? reach * 2 : mh
  const ox = rotated ? (opts.flip ? w - reach : reach) : mox, oy = rotated ? reach : moy
  const ramp = opts.tint && /^#[0-9a-f]{6}$/i.test(opts.tint) ? rampFromHex(opts.tint) : color != null ? PIXELFX_RAMPS[color] : undefined
  const fxOptions = {
    x: opts.flip ? w - ox : ox,
    y: oy,
    flip: !!opts.flip,
    angle: opts.angle ?? 0,
    seed: opts.seed ?? Math.floor(Math.random() * 1e6),
    ...(ramp ? { palette: ramp } : {}),
    ...(actor ? { actor } : {}),
  }
  let fx = core.createFx(mod, fxOptions)
  // o centro do personagem (0, -h/2 no espaço do efeito), girado e espelhado como o efeito
  const ah = actor ? actor.h / 2 : 0, cs = Math.cos(opts.angle ?? 0), sn = Math.sin(opts.angle ?? 0)
  const actorOffset = { x: ah * sn, y: -ah * cs }
  const frame = core.createFrame(w, h)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(w, h)
  const duration = meta.duration ?? 1
  // alguns efeitos dependem de um corpo para se espalhar; sem ele (casa vazia) podem falhar: o
  // efeito então só termina, sem quebrar a fila de animações
  let broken = false
  const render = () => {
    if (broken) return
    try {
      core.clearFrame(frame)
      fx.draw(frame, 'both')
      core.composite(frame, image.data)
      ctx.putImageData(image, 0, 0)
    } catch { broken = true; ctx.clearRect(0, 0, w, h) }
  }
  render()
  if (broken) return null
  return {
    canvas,
    anchor: { x: (opts.flip ? w - ox : ox) / w, y: oy / h },
    width: w,
    height: h,
    duration,
    actorSize: actor ? actor.h : null,
    actorOffset,
    step(dt: number): boolean {
      if (broken) return true
      try { fx.update(Math.min(dt, 0.1)) } catch { broken = true; ctx.clearRect(0, 0, w, h); return true }
      if (opts.repeat) {
        // contínuo: laços seguem; efeitos de uma passada recomeçam
        if (!meta.loop && fx.done()) fx = core.createFx(mod, fxOptions)
        render()
        return broken
      }
      // laços (sopro, nuvem): uma passada e depois somem devagar
      if (meta.loop && fx.t >= duration) fx.stop()
      render()
      return broken || fx.done()
    },
  }
}

const reachCache = new Map<string, Promise<number>>()
/**
 * Até onde o efeito desenha para a frente (px do efeito, a partir da origem, sem girar): o maior x
 * com algo desenhado ao longo de uma passada. Serve para um golpe ou projétil terminar no centro do
 * alvo, e não passar dele. Calculado uma vez por efeito.
 */
export function effectReach(id: string): Promise<number> {
  let p = reachCache.get(id)
  if (!p) {
    p = (async () => {
      const run = await createPixelFx(id, null, { seed: 7 })
      if (!run) return 0
      const ctx = run.canvas.getContext('2d')!
      const ox = run.anchor.x * run.width
      let maxX = ox
      const steps = Math.max(6, Math.ceil(run.duration * 12))
      for (let i = 0; i < steps; i++) {
        if (run.step(run.duration / steps)) break
        const d = ctx.getImageData(0, 0, run.width, run.height).data
        for (let x = run.width - 1; x > maxX; x--) {
          let hit = false
          for (let y = 0; y < run.height; y++) if (d[(y * run.width + x) * 4 + 3] > 40) { hit = true; break }
          if (hit) { maxX = x; break }
        }
      }
      return Math.max(0, maxX - ox)
    })().catch(() => 0)
    reachCache.set(id, p)
  }
  return p
}

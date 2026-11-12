// Campo de batalha em PixiJS: grade 16×12, zonas de invocação, realces, tokens animados e
// efeitos. Só desenha: as regras vêm do motor, via MatchController.
//
// O tabuleiro é desenhado em "unidades de mundo" (casa de 64) e a câmera só muda a escala e a
// posição do contêiner. Com o mouse sobre a grade, a câmera fica no zoom máximo e acompanha o
// cursor; ela se afasta para mostrar o tabuleiro inteiro quando uma carta está sendo jogada ou um
// efeito acontece. No toque, o zoom é manual (pinça e arrasto).
import { CONFIG } from '../engine/config'
import { AnimatedSprite, Application, Assets, BlurFilter, Container, Graphics, GraphicsContext, Rectangle, Sprite, Text, Texture } from 'pixi.js'
import { HEIGHT, WIDTH, cellKey } from '../engine/board'
import { Ev, type MatchEvent } from '../engine/actions'
import { MatchManager } from '../engine/manager'
import type { CreatureInstance } from '../engine/creature'
import { CLASS_EFFECT_LABELS, CardType, ClassEffect, ELEMENT_LABELS, ELEMENT_STATUS_LADDER, StatusId } from '../engine/enums'
import { statusLabel } from '../engine/statuses'
import { cardType } from '../engine/cards'
import { gameIcon, statusElement } from '../icons'
import { WHITE_ROW, animChain, tintNumber, type AnimKind, type AnimStep } from './animChain'
import { defaultAnim, effectAnim } from './animDefaults'
import { createPixelFx, isPixelFx, pixelFxId } from './pixelfx'
import type { Cell } from '../engine/types'
import type { Highlight, MatchController } from './controller'
import { CARDS } from './setup'

export interface SpriteInfo { src: string; frames: number; w: number; h: number }

/** Tamanho da casa no mundo. Os sprites são 16×16: 64 = 4 px de tela por pixel no zoom 1. */
const WORLD = 64
/** Sprites de 16 px: a casa na tela é sempre múltiplo de 16 em repouso (pixel art nítida). */
const PIXEL = 16
/** Espaço reservado em cima (dica) e embaixo (mão) quando o tabuleiro inteiro aparece. */
const FIT_TOP = 46
/** A mão inteira (carta de 216 px + margem); no celular ela é desenhada em 60%. */
const FIT_BOTTOM = 240
const FIT_BOTTOM_NARROW = 150
const COLORS = {
  bg: 0x07080b,
  cellA: 0x161a22,
  cellB: 0x1a1f28,
  line: 0x262b36,
  mine: 0x8be04e,
  theirs: 0xff5a4f,
  hover: 0xffffff,
}
const HIGHLIGHT: Record<Highlight, { color: number; alpha: number; border?: boolean }> = {
  deploy: { color: 0x8be04e, alpha: 0.22, border: true },
  move: { color: 0x4ea3ff, alpha: 0.25, border: true },
  attack: { color: 0xff5a4f, alpha: 0.35, border: true },
  aim: { color: 0xff9d2e, alpha: 0.3, border: true },
  choose: { color: 0xf2c230, alpha: 0.35, border: true },
  ally: { color: 0x8be04e, alpha: 0.3, border: true },
  threat: { color: 0xff5a4f, alpha: 0.08 },
  area: { color: 0xff7326, alpha: 0.42, border: true },
}
const FONT = '"Barlow Condensed", "Arial Narrow", sans-serif'

/** Folhas de efeito do Godot: quadros de 64×64, 9 linhas de cor (EffectColor). */
const FX_BASE = './games/card-brawl-web/fx/'
const FX_FRAME = 64
const FX_ROWS = 9
type SheetName = 'summon' | 'attack' | 'death'
/** Linha da folha para cada elemento (GameEnums.ELEMENT_EFFECT_COLORS). */
const ELEMENT_ROW: Record<number, number> = { 0: 5, 1: 0, 2: 2, 3: 3, 4: 5, 5: 2, 6: 2, 7: 4, 8: 8, 9: 7, 10: 1, 11: 6, 12: 3 }
const RED_ROW = 7
/** Efeitos de classe sem um momento em que agem: a animação toca quando a criatura entra. */
const PASSIVE_CLASS_EFFECTS = new Set<number>([
  ClassEffect.THREATENING, ClassEffect.DEFENDER, ClassEffect.CHARGE, ClassEffect.FURY, ClassEffect.REACH, ClassEffect.DASH,
  ClassEffect.INITIATIVE, ClassEffect.STEALTH, ClassEffect.QUICK_ATTACK, ClassEffect.IMMUNITY,
])
/** Um ícone da barra de condições: o desenho, para onde ele vai, a fase da pulsação e se está saindo. */
interface StatusIcon { node: Graphics | Text; x: number; age: number; phase: number; leaving: number }
/** Ritmo dos ícones da barra: entrada, saída (ms) e a pulsação (período em ms, amplitude da escala). */
const STATUS_IN = 260
const STATUS_OUT = 260
const STATUS_PULSE = 1600
const STATUS_PULSE_SCALE = 0.1

/** Barra de condições: o que conta como melhoria (verde); o resto é penalidade (vermelho). */
const GOOD_STATUSES = new Set<number>([StatusId.ELEMENTAL_RESISTANCE, StatusId.FLYING, StatusId.INVISIBLE, StatusId.IMMORTAL])
const STATUS_UP = '#8be04e'
const STATUS_DOWN = '#ff6b5e'
/** Desenho de cada ícone da barra (14 px), feito uma vez por ícone e cor. */
const STATUS_ICONS = new Map<string, GraphicsContext>()
function statusIcon(name: string, color: string): GraphicsContext {
  const key = name + color
  let ctx = STATUS_ICONS.get(key)
  if (!ctx) {
    const def = gameIcon(name) ?? gameIcon('Debuff')!
    const fill = color || def.color || '#ffffff'
    const w = def.w ?? 24, h = def.h ?? 24
    // contorno escuro por trás (lê sobre qualquer casa) e o ícone por cima
    ctx = new GraphicsContext()
      .svg(`<svg viewBox="0 0 ${w} ${h}"><path fill="#000" stroke="#000" stroke-width="${w / 8}" stroke-linejoin="round" d="${def.path}"/><path fill="${fill}" d="${def.path}"/></svg>`)
    STATUS_ICONS.set(key, ctx)
  }
  return ctx
}

/** Cor do valor nas marcas: bônus, penalidade e neutro (condição). */
const BADGE_UP = 0x8be04e
const BADGE_DOWN = 0xff6b5e
const BADGE_NEUTRAL = 0xf2c230
/** Tom de cada elemento para os realces de área (GameEnums.ELEMENT_TINTS). */
const ELEMENT_TINT: Record<number, number> = {
  0: 0xd9d9e0, 1: 0xff7326, 2: 0x1fd1d1, 3: 0x8cbf4d, 4: 0xccf2ff, 5: 0x99e6ff, 6: 0x3b6cff,
  7: 0xfff7b3, 8: 0x734da6, 9: 0xe8343a, 10: 0xff66bf, 11: 0xbfd933, 12: 0x2e8a3a,
}
/** Quanto tempo a câmera fica afastada depois de uma carta jogada ou de um efeito. */

/**
 * Auras dos efeitos de classe (creature_token.gd, AURA_COLORS): um efeito de classe permanente
 * vira um pulso lento de cor no sprite. Só uma por vez; vale a primeira da lista.
 */
const AURA_COLORS: [number, number][] = [
  [ClassEffect.FURY, 0xff4d4d],
  [ClassEffect.AMPLIFIER, 0x6699ff],
  [ClassEffect.FAITH, 0xfff266],
  [ClassEffect.DASH, 0x66ff80],
]
/** Tom do sprite de uma criatura que já fez tudo neste turno (COLOR_SPENT). */
const SPENT_TINT = [0.55, 0.55, 0.6]

interface Token {
  lunge: { dx: number; dy: number; t: number } | null
  root: Container
  body: Container
  /** O sprite da criatura. */
  sprite: Sprite | null
  /** Opacidade do sprite (a sua criatura escondida fica quase transparente). */
  fade: number
  extent: number
  target: { x: number; y: number }
  owner: number
  /** Barra de condições logo abaixo do token, e a assinatura do que ela mostra (para só refazer quando muda). */
  statusBar: Container
  statusKey: string
  /** Ícones da barra por chave (ícone + cor + nº), para animar o que entra, fica e sai. */
  statusIcons: Map<string, StatusIcon>
  /** Halo atrás do sprite na cor da aura. */
  glow: Graphics
  /** Cor da aura do efeito de classe (null = sem aura). */
  aura: number | null
  /** Criatura do oponente escondida (Furtividade ou Invisível): não aparece nem tem ficha. */
  hidden: boolean
  /** Sem nada para fazer neste turno: o sprite fica acinzentado. */
  spent: boolean
}

/** Onde está a criatura com o mouse em cima, em px da tela (para a ficha de atributos). */
export interface HoverTip { id: number; x: number; y: number; size: number }

export class BoardScene {
  app = new Application()
  private grid = new Graphics()
  private marks = new Graphics()
  private hover = new Graphics()
  private tokens = new Container()
  private fx = new Container()
  private board = new Container()
  private tokenMap = new Map<number, Token>()
  private textures = new Map<string, Texture[]>()
  /** Casa em unidades de mundo (constante: a câmera escala o contêiner). */
  readonly cell = WORLD
  private ready = false
  /** Escala da HUD (a mão e o topo ocupam menos espaço quando ela encolhe). */
  private hud = 1
  private resizeObserver: ResizeObserver | null = null
  private sheets = new Map<SheetName, Texture[][]>()

  // --- câmera ---
  private cam = { scale: 1, x: 0, y: 0 }
  private fit = { scale: 1, x: 0, y: 0 }
  /** Zoom máximo, em múltiplos do encaixe (a roda do mouse ajusta). */
  private followZoom = CONFIG.anim_follow_zoom
  /** Zoom manual do toque (1 = tabuleiro inteiro) e deslocamento a partir do encaixe. */
  zoom = 1
  private pan = { x: 0, y: 0 }
  private mouse: { x: number; y: number } | null = null
  private wideUntil = 0
  private pointers = new Map<number, { x: number; y: number; type: string }>()
  private gesture: { moved: boolean; startDist: number; startZoom: number; last: { x: number; y: number } } | null = null
  private listeners: [string, EventListener][] = []
  private lastTip = ''

  constructor(private host: HTMLElement, private ctl: MatchController, private spriteFor: (cardId: string) => SpriteInfo | null) {}

  async init(): Promise<void> {
    await this.app.init({ background: COLORS.bg, antialias: false, resolution: Math.min(2, window.devicePixelRatio || 1), autoDensity: true, width: 800, height: 600 })
    this.host.appendChild(this.app.canvas)
    this.board.addChild(this.grid, this.marks, this.hover, this.tokens, this.fx)
    this.app.stage.addChild(this.board)
    this.bindGestures(this.app.canvas)
    void this.loadSheets()
    this.app.ticker.add(t => this.tick(t.deltaMS))
    this.resizeObserver = new ResizeObserver(() => this.layout())
    this.resizeObserver.observe(this.host)
    this.ready = true
    this.drawGrid()
    this.layout()
    this.cam = { ...this.fit }
  }

  destroy(): void {
    for (const [type, fn] of this.listeners) this.app.canvas.removeEventListener(type, fn)
    this.resizeObserver?.disconnect()
    this.ready = false
    this.ctl.ui.hoverTip = null
    this.app.destroy(true, { children: true })
  }

  // --- câmera -------------------------------------------------------------------------------

  /** O encaixe: o tabuleiro inteiro entre a dica (em cima) e a mão (embaixo). */
  private layout(): void {
    if (!this.ready) return
    const w = this.host.clientWidth, h = this.host.clientHeight
    if (!w || !h) return
    this.app.renderer.resize(w, h)
    // mudou o tamanho (girou o celular, saiu da tela cheia): a câmera volta ao encaixe
    this.mouse = null
    const top = FIT_TOP * this.hud, bottom = (w <= 760 ? FIT_BOTTOM_NARROW : FIT_BOTTOM) * this.hud
    const roomH = Math.max(120, h - top - bottom)
    let cell = Math.min(w / WIDTH, roomH / HEIGHT)
    // múltiplo de 16 (sprite nítido) quando isso perde pouco espaço; senão, múltiplo de 8
    const snapped = Math.floor(cell / PIXEL) * PIXEL
    cell = snapped >= cell * 0.85 ? snapped : Math.max(8, Math.floor(cell))
    const scale = cell / WORLD
    this.fit = { scale, x: Math.round((w - cell * WIDTH) / 2), y: Math.round(top + (roomH - cell * HEIGHT) / 2) }
    this.sync(true)
  }

  /** Troca a escala da HUD e refaz o encaixe do tabuleiro. */
  setHudScale(k: number): void {
    if (k === this.hud) return
    this.hud = k
    this.layout()
  }

  /** Para onde a câmera vai agora. */
  private cameraTarget(): { scale: number; x: number; y: number } {
    const w = this.host.clientWidth, h = this.host.clientHeight
    const wide = this.ctl.wantsWideView() || performance.now() < this.wideUntil
    // toque: zoom manual sobre o encaixe
    if (this.zoom > 1 && !wide) {
      const scale = this.fit.scale * this.zoom
      const bw = WORLD * WIDTH * scale, bh = WORLD * HEIGHT * scale
      const clamp = (v: number, size: number, room: number) => (size <= room ? 0 : Math.max(-(size - room) / 2, Math.min((size - room) / 2, v)))
      this.pan.x = clamp(this.pan.x, bw, w)
      this.pan.y = clamp(this.pan.y, bh, h)
      return { scale, x: (w - bw) / 2 + this.pan.x, y: (h - bh) / 2 + this.pan.y }
    }
    if (!this.mouse || wide) return this.fit
    // mouse sobre a grade: zoom máximo em torno do cursor. O ponto do tabuleiro sob o mouse (no
    // encaixe, que já deixa a grade acima da mão) continua sob o mouse depois do zoom, então a
    // casa apontada nunca vai parar atrás das cartas.
    let cell = this.fit.scale * WORLD * this.followZoom
    if (cell >= PIXEL * 2) cell = Math.round(cell / PIXEL) * PIXEL
    const scale = cell / WORLD
    const wx = (this.mouse.x - this.fit.x) / this.fit.scale
    const wy = (this.mouse.y - this.fit.y) / this.fit.scale
    return { scale, x: this.mouse.x - wx * scale, y: this.mouse.y - wy * scale }
  }

  private stepCamera(dt: number): void {
    const t = this.cameraTarget()
    const k = Math.min(1, dt / Math.max(1, CONFIG.anim_camera_ease))
    const c = this.cam
    c.scale += (t.scale - c.scale) * k
    c.x += (t.x - c.x) * k
    c.y += (t.y - c.y) * k
    // assenta exatamente no alvo (escala inteira por pixel do sprite)
    if (Math.abs(t.scale - c.scale) < 0.002 && Math.abs(t.x - c.x) < 0.5 && Math.abs(t.y - c.y) < 0.5) { c.scale = t.scale; c.x = t.x; c.y = t.y }
    this.board.scale.set(c.scale)
    this.board.x = Math.round(c.x)
    this.board.y = Math.round(c.y)
    if (this.mouse) this.updateHover(this.mouse.x, this.mouse.y)
    this.updateTip()
  }

  /** Toque: zoom em torno de um ponto. */
  setZoom(z: number, at?: { x: number; y: number }): void {
    const next = Math.max(1, Math.min(4, z))
    const w = this.host.clientWidth, h = this.host.clientHeight
    const p = at ?? { x: w / 2, y: h / 2 }
    const k = next / this.zoom
    this.pan.x = (this.pan.x - (p.x - w / 2)) * k + (p.x - w / 2)
    this.pan.y = (this.pan.y - (p.y - h / 2)) * k + (p.y - h / 2)
    this.zoom = next
  }

  resetCamera(): void { this.zoom = 1; this.pan = { x: 0, y: 0 } }

  /** Afasta a câmera por um instante (carta jogada, efeito). */
  showWide(ms = CONFIG.anim_wide_after_event): void { this.wideUntil = Math.max(this.wideUntil, performance.now() + ms) }

  private cellAt(x: number, y: number): Cell | null {
    const size = WORLD * this.board.scale.x
    const cx = Math.floor((x - this.board.x) / size)
    const cy = Math.floor((y - this.board.y) / size)
    if (cx < 0 || cy < 0 || cx >= WIDTH || cy >= HEIGHT) return null
    return { x: cx, y: cy }
  }

  private updateHover(x: number, y: number): void {
    const c = this.cellAt(x, y)
    const prev = this.ctl.ui.hover
    if (c?.x !== prev?.x || c?.y !== prev?.y) {
      this.ctl.ui.hover = c
      this.drawHover()
      // mirando: a prévia da área acompanha o cursor
      if (this.ctl.ui.mode === 'choose' || this.ctl.ui.mode === 'spell') this.drawMarks()
    }
  }

  /** A ficha de atributos acompanha a criatura sob o cursor. */
  private updateTip(): void {
    const c = this.ctl.ui.hover
    const occupant = c ? this.ctl.state.board.getOccupant(c) : 0
    const t = occupant ? this.tokenMap.get(occupant) : null
    let tip: HoverTip | null = null
    if (t && occupant && !t.hidden) {
      const s = this.board.scale.x
      tip = { id: occupant, x: Math.round(this.board.x + t.root.x * s), y: Math.round(this.board.y + t.root.y * s), size: Math.round(WORLD * t.extent * s) }
    }
    const key = tip ? `${tip.id}:${tip.x}:${tip.y}:${tip.size}` : ''
    if (key !== this.lastTip) { this.lastTip = key; this.ctl.ui.hoverTip = tip }
  }

  /** Mouse: acompanha e clica. Toque: toque, arrasto e pinça. Roda: ajusta o zoom máximo. */
  private bindGestures(canvas: HTMLCanvasElement): void {
    canvas.style.touchAction = 'none'
    const local = (e: PointerEvent | WheelEvent) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
    const on = (type: string, fn: (e: any) => void, opts?: AddEventListenerOptions) => { canvas.addEventListener(type, fn, opts); this.listeners.push([type, fn]) }
    const spread = () => { const [a, b] = [...this.pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y) }
    const touches = () => [...this.pointers.values()].filter(p => p.type !== 'mouse')
    // toque longo num token abre o menu de ações (no celular não há botão direito)
    let press: ReturnType<typeof setTimeout> | null = null
    const cancelPress = () => { if (press) clearTimeout(press); press = null }
    on('pointerdown', (e: PointerEvent) => {
      const p = local(e)
      // botão direito: o menu vem pelo contextmenu, não é clique na casa
      if (e.pointerType === 'mouse' && e.button !== 0) return
      this.pointers.set(e.pointerId, { ...p, type: e.pointerType })
      cancelPress()
      if (e.pointerType !== 'mouse' && this.pointers.size === 1) {
        press = setTimeout(() => {
          press = null
          const c = this.cellAt(p.x, p.y)
          if (!c || this.running || !this.gesture || this.gesture.moved) return
          this.gesture.moved = true
          this.ctl.openTokenMenu(c, e.clientX, e.clientY)
        }, 500)
      }
      if (this.pointers.size === 1) this.gesture = { moved: false, startDist: 0, startZoom: this.zoom, last: p }
      else if (touches().length === 2 && this.gesture) { this.gesture.moved = true; this.gesture.startDist = spread(); this.gesture.startZoom = this.zoom }
    })
    on('pointermove', (e: PointerEvent) => {
      const p = local(e)
      if (e.pointerType === 'mouse') { this.mouse = p; this.updateHover(p.x, p.y) }
      if (!this.pointers.has(e.pointerId) || !this.gesture) return
      this.pointers.set(e.pointerId, { ...p, type: e.pointerType })
      if (e.pointerType === 'mouse') return
      if (touches().length >= 2) {
        const pts = touches()
        if (this.gesture.startDist > 0) this.setZoom(this.gesture.startZoom * spread() / this.gesture.startDist, { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 })
        return
      }
      const dx = p.x - this.gesture.last.x, dy = p.y - this.gesture.last.y
      if (!this.gesture.moved && Math.hypot(dx, dy) < 8) return
      cancelPress()
      if (this.zoom > 1) {
        this.gesture.moved = true
        this.pan.x += dx; this.pan.y += dy
        this.gesture.last = p
      }
    })
    on('pointerup', (e: PointerEvent) => {
      cancelPress()
      if (!this.pointers.has(e.pointerId)) return
      const p = local(e)
      this.pointers.delete(e.pointerId)
      if (this.pointers.size === 0) {
        if (this.gesture && !this.gesture.moved) {
          const c = this.cellAt(p.x, p.y)
          if (c && !this.running) this.ctl.clickCell(c, { x: e.clientX, y: e.clientY })
        }
        this.gesture = null
      }
    })
    on('pointercancel', (e: PointerEvent) => { cancelPress(); this.pointers.delete(e.pointerId); if (!this.pointers.size) this.gesture = null })
    on('contextmenu', (e: MouseEvent) => {
      e.preventDefault()
      if (this.running) return
      const r = canvas.getBoundingClientRect()
      const c = this.cellAt(e.clientX - r.left, e.clientY - r.top)
      if (c) this.ctl.openTokenMenu(c, e.clientX, e.clientY)
    })
    on('pointerleave', (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      this.mouse = null
      this.ctl.ui.hover = null
      this.drawHover()
    })
    on('wheel', (e: WheelEvent) => {
      e.preventDefault()
      this.followZoom = Math.max(1, Math.min(3.5, this.followZoom * (e.deltaY < 0 ? 1.2 : 1 / 1.2)))
    }, { passive: false })
    on('dblclick', () => this.resetCamera())
  }

  // --- grade e realces ----------------------------------------------------------------------

  private drawGrid(): void {
    const g = this.grid, s = WORLD
    g.clear()
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
      g.rect(x * s + 1, y * s + 1, s - 2, s - 2).fill((x + y) % 2 ? COLORS.cellA : COLORS.cellB)
    }
    // zonas de invocação: as 4 linhas de cada lado, com uma borda discreta na cor do dono
    const mineTop = (this.ctl.human === 0 ? HEIGHT - CONFIG.deployment_rows : 0) * s
    const theirsTop = (this.ctl.human === 0 ? 0 : HEIGHT - CONFIG.deployment_rows) * s
    g.rect(0, mineTop, WIDTH * s, CONFIG.deployment_rows * s).fill({ color: COLORS.mine, alpha: 0.035 })
    g.rect(0, theirsTop, WIDTH * s, CONFIG.deployment_rows * s).fill({ color: COLORS.theirs, alpha: 0.035 })
    g.rect(1, mineTop + 1, WIDTH * s - 2, CONFIG.deployment_rows * s - 2).stroke({ width: 2, color: COLORS.mine, alpha: 0.25 })
    g.rect(1, theirsTop + 1, WIDTH * s - 2, CONFIG.deployment_rows * s - 2).stroke({ width: 2, color: COLORS.theirs, alpha: 0.25 })
    g.rect(0, 0, WIDTH * s, HEIGHT * s).stroke({ width: 3, color: COLORS.line })
  }

  private drawMarks(): void {
    const g = this.marks, s = WORLD
    g.clear()
    for (const [key, kind] of this.ctl.highlights()) {
      const x = key % 1000, y = Math.floor(key / 1000)
      const h = HIGHLIGHT[kind]
      g.rect(x * s + 1, y * s + 1, s - 2, s - 2).fill({ color: h.color, alpha: h.alpha })
      if (h.border) g.rect(x * s + 3, y * s + 3, s - 6, s - 6).stroke({ width: 2, color: h.color, alpha: 0.7 })
    }
    const sel = this.ctl.selectedCreature()
    if (sel) {
      const e = sel.getExtent()
      g.roundRect(sel.anchor.x * s - 1, sel.anchor.y * s - 1, e * s + 2, e * s + 2, 8).stroke({ width: 4, color: 0xffffff, alpha: 0.9 })
    }
  }

  private drawHover(): void {
    const g = this.hover, s = WORLD
    g.clear()
    const c = this.ctl.ui.hover
    if (!c) return
    g.rect(c.x * s + 1, c.y * s + 1, s - 2, s - 2).stroke({ width: 3, color: COLORS.hover, alpha: 0.5 })
  }

  // --- tokens: só o sprite (os atributos aparecem com o mouse em cima) -----------------------

  private async framesFor(cardId: string): Promise<Texture[] | null> {
    const info = this.spriteFor(cardId)
    if (!info) return null
    const cached = this.textures.get(info.src)
    if (cached) return cached
    const base = await Assets.load<Texture>(info.src)
    base.source.scaleMode = 'nearest'
    const frames: Texture[] = []
    const n = Math.max(1, info.frames)
    const fw = n > 1 ? info.w : base.width
    const fh = n > 1 ? info.h : base.height
    for (let i = 0; i < n; i++) frames.push(new Texture({ source: base.source, frame: new Rectangle(i * fw, 0, fw, fh) }))
    this.textures.set(info.src, frames)
    return frames
  }

  private makeToken(c: CreatureInstance): Token {
    const root = new Container()
    const body = new Container()
    const glow = new Graphics()
    glow.filters = [new BlurFilter({ strength: 14, quality: 3 })]
    const statusBar = new Container()
    root.addChild(glow, body, statusBar)
    this.tokens.addChild(root)
    const t: Token = { lunge: null, root, body, sprite: null, fade: 1, statusBar, statusKey: '', statusIcons: new Map(), glow, aura: null, hidden: false, spent: false, extent: c.getExtent(), target: { x: 0, y: 0 }, owner: c.ownerIndex }
    void this.framesFor(c.card.id).then(frames => {
      if (!frames || root.destroyed) return
      const sprite = frames.length > 1 ? new AnimatedSprite(frames) : new Sprite(frames[0])
      if (sprite instanceof AnimatedSprite) { sprite.animationSpeed = 0.09; sprite.play() }
      body.addChild(sprite)
      t.sprite = sprite
      this.sizeToken(t)
      this.paintToken(t)
    })
    return t
  }

  /** O sprite preenche o corpo da criatura, em escala inteira (16 px → 64 por casa). */
  private sizeToken(t: Token): void {
    const s = WORLD * t.extent
    const sprite = t.sprite
    if (!sprite) return
    const native = Math.max(sprite.texture.width, sprite.texture.height)
    sprite.scale.set(Math.max(1, Math.floor(s / native)))
    sprite.x = Math.floor((s - sprite.width) / 2)
    sprite.y = Math.floor((s - sprite.height) / 2)
  }

  private drawToken(t: Token, c: CreatureInstance): void {
    const s = WORLD * t.extent
    const mine = c.ownerIndex === this.ctl.human
    // escondida (Furtividade ativa ou Invisível): a do oponente some de vez; a sua fica bem
    // transparente
    const concealed = c.isConcealed() || c.hasStatus(StatusId.INVISIBLE)
    t.hidden = concealed && !mine
    t.root.alpha = t.hidden ? 0 : c.summonedThisTurn && c.ownerIndex === this.ctl.state.activePlayer ? 0.7 : 1
    t.fade = concealed && mine ? CONFIG.anim_hidden_alpha : 1
    // acinzentada quando não tem mais o que fazer — só no turno do dono (no Godot ficava cinza
    // também no turno do outro, quando nenhuma criatura dela pode agir mesmo)
    t.spent = c.ownerIndex === this.ctl.state.activePlayer && !c.canMove() && !c.canAttack()
    const effects = c.getClassEffects()
    const aura = AURA_COLORS.find(([e]) => effects.includes(e))?.[1] ?? null
    if (aura !== t.aura) {
      t.aura = aura
      t.glow.clear()
      if (aura !== null) t.glow.circle(s / 2, s / 2, s * 0.46).fill({ color: aura, alpha: 1 })
    }
    this.sizeToken(t)
    this.paintToken(t)
    // com animações na fila, a barra de condições espera o evento dela (refreshStatus)
    if (!this.running) this.drawStatusBar(t, c)
  }

  /** Atualiza a barra de condições de uma criatura (quando o evento da condição toca). */
  private refreshStatus(id: number): void {
    const t = this.tokenMap.get(id), c = this.ctl.state.getCreature(id)
    if (t && c) this.drawStatusBar(t, c)
  }

  /**
   * Condições em campo, logo abaixo do token: ícones pequenos, sem fundo, do canto inferior
   * esquerdo para a direita. Melhoria em verde, penalidade em vermelho, condição de elemento na cor
   * dele. As condições de elemento se somam em combo (Incendiar → Queimadura → Combustão): um ícone
   * do elemento para cada nível alcançado.
   */
  private drawStatusBar(t: Token, c: CreatureInstance): void {
    const entries: { icon: string; color: string }[] = []
    const elements = new Map<string, number>()
    for (const st of c.statuses) {
      const label = statusLabel(st.id)
      const el = statusElement(label)
      if (el) {
        // nível do combo: a posição na escada do elemento (+1), ou ao menos 1
        const id = Number(Object.entries(ELEMENT_LABELS).find(([, v]) => v === el)?.[0] ?? -1)
        const level = (ELEMENT_STATUS_LADDER[id] ?? []).indexOf(st.id) + 1
        elements.set(el, Math.max(elements.get(el) ?? 0, level || 1))
      } else entries.push({ icon: label, color: GOOD_STATUSES.has(st.id) ? STATUS_UP : STATUS_DOWN })
    }
    for (const [el, level] of elements) for (let i = 0; i < level; i++) entries.unshift({ icon: el, color: '' })
    const key = entries.map(e => e.icon + e.color).join('|') + ':' + t.extent
    if (key === t.statusKey) return
    t.statusKey = key
    const s = WORLD * t.extent
    const size = 14, gap = 2
    const fit = Math.max(1, Math.floor((s + gap) / (size + gap)))
    const shown = entries.length > fit ? entries.slice(0, fit - 1) : entries
    // chave de cada ícone: o mesmo ícone repetido (níveis do combo) ganha um número
    const seen = new Map<string, number>()
    const wanted = shown.map(e => {
      const base = e.icon + e.color
      const n = (seen.get(base) ?? 0) + 1
      seen.set(base, n)
      return { key: `${base}#${n}`, ...e }
    })
    if (shown.length < entries.length) wanted.push({ key: 'more', icon: '', color: '' })
    // o que saiu da barra encolhe e some; o que fica desliza para o lugar novo; o que entrou surge
    const keep = new Set(wanted.map(w => w.key))
    for (const [k, icon] of t.statusIcons) if (!keep.has(k) && !icon.leaving) icon.leaving = 1
    wanted.forEach((w, i) => {
      const x = i * (size + gap) + size / 2
      let icon = t.statusIcons.get(w.key)
      if (icon && icon.leaving) { icon.node.destroy(); t.statusIcons.delete(w.key); icon = undefined }
      if (icon) {
        icon.x = x
        if (w.key === 'more') (icon.node as Text).text = `+${entries.length - shown.length}`
        return
      }
      let node: Graphics | Text
      if (w.key === 'more') {
        node = new Text({ text: `+${entries.length - shown.length}`, style: { fontFamily: FONT, fontWeight: '800', fontSize: 13, fill: 0xffffff, stroke: { color: 0x000000, width: 4 } } })
        node.resolution = 2
      } else node = new Graphics(statusIcon(w.icon, w.color))
      // o desenho gira em torno do centro (para crescer e pulsar no lugar)
      node.pivot.set(node.width / 2, node.height / 2)
      node.x = x
      node.y = size / 2
      node.alpha = 0
      node.scale.set(0.3)
      t.statusBar.addChild(node)
      t.statusIcons.set(w.key, { node, x, age: 0, phase: Math.random() * Math.PI * 2, leaving: 0 })
    })
    t.statusBar.x = 1
    t.statusBar.y = s + 1
  }

  /**
   * Anima os ícones das barras: surgem crescendo (com um leve exagero), pulsam devagar enquanto a
   * condição dura, deslizam quando outro sai da frente e encolhem até sumir quando ela acaba.
   */
  private stepStatusIcons(dt: number): void {
    for (const t of this.tokenMap.values()) {
      for (const [k, icon] of t.statusIcons) {
        const n = icon.node
        if (n.destroyed) { t.statusIcons.delete(k); continue }
        icon.age += dt
        n.x += (icon.x - n.x) * Math.min(1, dt / 90)
        if (icon.leaving) {
          icon.leaving += dt
          const k2 = Math.min(1, icon.leaving / STATUS_OUT)
          n.alpha = 1 - k2
          n.scale.set(1 - 0.7 * k2)
          if (k2 >= 1) { n.destroy(); t.statusIcons.delete(k) }
          continue
        }
        const grow = Math.min(1, icon.age / STATUS_IN)
        // entrada: 0,3 → 1,15 → 1 (um "pop"); depois a pulsação
        const pop = grow < 1 ? 0.3 + 0.85 * Math.sin((grow * Math.PI) / 2) * (1 + 0.15 * Math.sin(grow * Math.PI)) : 1
        const pulse = grow < 1 ? 1 : 1 + STATUS_PULSE_SCALE * Math.sin((2 * Math.PI * icon.age) / STATUS_PULSE + icon.phase)
        n.alpha = grow
        n.scale.set(pop * pulse)
      }
    }
  }

  /** Relê o estado do motor: cria, move e remove tokens; repinta realces. */
  sync(instant = false): void {
    if (!this.ready) return
    // os eventos novos entram na fila antes: eles dizem que tokens ainda não podem aparecer
    // (invocação) e quais não podem sumir (morte) até a animação deles
    this.enqueue(this.ctl.pendingFx.splice(0))
    const alive = new Set<number>()
    for (const c of this.ctl.state.getCreatures()) {
      if (this.pendingReveal.has(c.instanceId)) continue
      alive.add(c.instanceId)
      let t = this.tokenMap.get(c.instanceId)
      if (!t || t.extent !== c.getExtent()) {
        if (t) t.root.destroy({ children: true })
        t = this.makeToken(c)
        this.tokenMap.set(c.instanceId, t)
        t.root.x = c.anchor.x * WORLD
        t.root.y = c.anchor.y * WORLD
      }
      t.target = { x: c.anchor.x * WORLD, y: c.anchor.y * WORLD }
      if (instant) { t.root.x = t.target.x; t.root.y = t.target.y }
      this.drawToken(t, c)
    }
    for (const [id, t] of this.tokenMap) {
      if (alive.has(id) || this.pendingDeath.has(id)) continue
      // guarda onde estava: o número do golpe que a matou ainda precisa aparecer ali
      this.lastSeen.set(id, { x: t.target.x, y: t.target.y, extent: t.extent })
      this.tokenMap.delete(id)
      this.fadeOut(t.root)
    }
    this.drawMarks()
    this.drawHover()
  }

  // --- efeitos visuais ------------------------------------------------------------------------

  private floats: { node: Text; life: number }[] = []
  private fading: Container[] = []
  private flashes: { node: Graphics; life: number; total: number }[] = []
  private lastSeen = new Map<number, { x: number; y: number; extent: number }>()

  // --- fila de animações ---------------------------------------------------------------------
  // Uma coisa de cada vez, na ordem dos eventos: a invocação espera a Splash Art; o token só
  // aparece durante a animação de invocação e só some depois da animação de morte; o efeito
  // seguinte só começa quando o anterior acaba. A partida espera a fila esvaziar (whenIdle).

  private queue: MatchEvent[] = []
  private running = false
  private idleWaiters: (() => void)[] = []
  /** Criaturas já no motor cujo token espera a animação de invocação. */
  private pendingReveal = new Set<number>()
  /** Criaturas mortas no motor cujo token espera a animação de morte. */
  private pendingDeath = new Set<number>()

  get animating(): boolean { return this.running }

  /** Resolve quando não há animação na fila. */
  whenIdle(): Promise<void> {
    return this.running ? new Promise(r => this.idleWaiters.push(r)) : Promise.resolve()
  }

  private enqueue(events: MatchEvent[]): void {
    if (!events.length) return
    for (const e of events) {
      if (e.type === Ev.CREATURE_SUMMONED) this.pendingReveal.add(e.data.creature_id)
      if (e.type === Ev.CREATURE_DIED && this.tokenMap.has(e.data.creature_id)) this.pendingDeath.add(e.data.creature_id)
    }
    this.queue.push(...events)
    if (!this.running) void this.runQueue()
  }

  private async runQueue(): Promise<void> {
    this.running = true
    this.ctl.ui.animating = true
    try {
      while (this.queue.length && this.ready) await this.play(this.queue.shift()!)
    } finally {
      this.running = false
      this.ctl.ui.animating = false
      // nada fica preso se a cena acabou no meio
      this.pendingReveal.clear()
      if (this.ready) this.sync()
      for (const w of this.idleWaiters.splice(0)) w()
    }
  }

  private wait(ms: number): Promise<void> { return new Promise(r => setTimeout(r, ms)) }

  /** Espera a Splash Art desta carta sair da tela (quando ela tem uma). */
  private async afterEntrance(cardId: string): Promise<void> {
    while (this.ready && this.ctl.ui.entrance?.cardId === cardId) await this.wait(60)
  }

  private async play(e: MatchEvent): Promise<void> {
    const d = e.data
    switch (e.type) {
      case Ev.CREATURE_DAMAGED:
        if (d.amount > 0) await this.badge(d.creature_id, [{ icon: 'Dano', text: `−${d.amount}`, color: BADGE_DOWN }])
        else if (d.source === 'resisted') await this.badge(d.creature_id, [{ icon: 'Resistência Elemental', text: '0', color: BADGE_NEUTRAL }])
        return
      case Ev.CREATURE_HEALED: if (d.amount > 0) await this.badge(d.creature_id, [{ icon: 'Cura', text: `+${d.amount}`, color: BADGE_UP }]); return
      case Ev.STATUS_APPLIED: {
        // a animação da condição (Mestre › Animações › Condições) e, depois dela, o selo
        const step = d.status ? effectAnim('statuses', d.status) : null
        const at = this.where(d.creature_id)
        if (step && at && !this.tokenMap.get(d.creature_id)?.hidden) await this.playStep(step, [at])
        if (d.status) await this.badge(d.creature_id, [{ icon: d.label, text: d.stacks > 1 ? `×${d.stacks}` : '', color: BADGE_NEUTRAL }])
        this.refreshStatus(d.creature_id)
        return
      }
      case Ev.CLASS_EFFECT_TRIGGERED: {
        const step = effectAnim('classEffects', d.effect)
        const at = this.where(d.creature_id)
        if (step && at && !this.tokenMap.get(d.creature_id)?.hidden) await this.playStep(step, [at])
        return
      }
      case Ev.STATUS_REMOVED: this.refreshStatus(d.creature_id); return
      case Ev.SUMMONER_HEALED: await this.summonerBadge(d.player, { icon: 'Cura', text: `+${d.amount}`, tone: 'up' }); return
      case Ev.CARD_PLAYED:
        // equipamento ou habilidade presos a uma criatura: a marca do tipo sobre ela
        if (d.creature_id) {
          const t = cardType(CARDS.get(d.card_id) ?? ({} as any))
          void this.badge(d.creature_id, [{ icon: t === CardType.ABILITY ? 'Habilidade' : 'Equipamento', text: '', color: BADGE_UP }])
        }
        this.showWide()
        await this.afterEntrance(d.card_id)
        return
      case Ev.CREATURE_SUMMONED: {
        this.showWide()
        await this.afterEntrance(d.card_id)
        const cell = Array.isArray(d.cell) ? { x: d.cell[0] * WORLD, y: d.cell[1] * WORLD } : null
        const at = cell ? { ...cell, extent: Number(d.extent) || 1 } : this.where(d.creature_id)
        // o token surge no meio da animação de invocação, nunca antes dela
        const reveal = () => { this.pendingReveal.delete(d.creature_id); this.sync(true) }
        const card = CARDS.get(d.card_id) as any
        if (at && card?.summon_animation_enabled !== false) {
          // a sequência da carta (folha própria ou a invocação padrão na cor do elemento); o token
          // surge no meio do 1º passo
          await this.playChain(card, 'summon', [at], defaultAnim('summon', card?.element), 0, reveal)
        }
        reveal()
        // efeitos de classe passivos (sem um momento em que agem): a animação deles ao entrar,
        // todos juntos; os outros tocam quando agem (CLASS_EFFECT_TRIGGERED)
        const creature = this.ctl.state.getCreature(d.creature_id)
        if (at && creature && !this.tokenMap.get(d.creature_id)?.hidden) {
          const steps = creature.getClassEffects().filter(e => PASSIVE_CLASS_EFFECTS.has(e)).map(e => effectAnim('classEffects', e)).filter((s): s is AnimStep => !!s)
          if (steps.length) await Promise.all(steps.map(s => this.playStep(s, [at])))
        }
        return
      }
      case Ev.CREATURE_ATTACKED: {
        const attacker = this.ctl.state.getCreature(d.attacker_id)
        this.lungeAt(d.attacker_id, this.where(d.defender_id))
        const el = attacker ? attacker.getAttackElement() : (CARDS.get(d.attacker_card_id) as any)?.element ?? 0
        const at = this.where(d.defender_id)
        const card = (attacker?.card ?? CARDS.get(d.attacker_card_id)) as any
        let sheet: Promise<unknown> = Promise.resolve()
        // sem folha ou cor escolhida, o ataque usa o padrão do elemento (Mestre > Animações)
        const fallback = defaultAnim('attack', el)
        if (at && card?.attack_animation_enabled !== false) sheet = this.playChain(card, 'attack', [at], fallback, fallback.color ?? RED_ROW)
        await Promise.all([this.wait(CONFIG.anim_attack_wait), sheet])
        return
      }
      case Ev.SUMMONER_DAMAGED: await this.hitSummoner(d.player, d.amount, d.attacker_id); return
      case Ev.CREATURE_DIED: {
        // o token fica até a animação de morte acabar, e só então some
        const at = this.where(d.creature_id)
        if (at) await this.playStep(defaultAnim('death', (CARDS.get(d.card_id) as any)?.element), [at])
        this.pendingDeath.delete(d.creature_id)
        this.sync()
        return
      }
      case Ev.EFFECT_RESOLVED:
        if (d.effect === 'stat_modifier' && d.creature_id) {
          const stats: [string, number][] = [['ATK corpo a corpo', d.atk], ['DEF', d.def], ['VEL', d.vel], ['Alcance', d.range]]
          const items = stats.filter(([, v]) => v).map(([icon, v]) => ({ icon, text: v > 0 ? `+${v}` : `−${-v}`, color: v > 0 ? BADGE_UP : BADGE_DOWN }))
          if (items.length) await this.badge(d.creature_id, items)
          return
        }
        if ((d.effect === 'class_effect_granted' || d.effect === 'class_effect_revoked') && d.creature_id) {
          const granted = d.effect === 'class_effect_granted'
          await this.badge(d.creature_id, [{ icon: CLASS_EFFECT_LABELS[d.class_effect] ?? 'Buff', text: granted ? '+' : '−', color: granted ? BADGE_UP : BADGE_DOWN }])
          return
        }
        this.showWide()
        if (Array.isArray(d.cells) && d.cells.length) {
          const card = CARDS.get(d.card_id) as any
          this.flashCells(d.cells, ELEMENT_TINT[card?.element ?? 0] ?? 0xffffff)
          // até 8 casas ao mesmo tempo (uma área grande vira um mar de animações); cada passo da
          // sequência toca em todas elas e o próximo espera
          const cells = (d.cells as number[][]).slice(0, 8).map(([x, y]) => ({ x: x * WORLD, y: y * WORLD, extent: 1 }))
          const played = card?.effect_animation_enabled !== false ? await this.playChain(card, 'effect', cells, defaultAnim('effect', card?.element), 0) : 0
          if (!played) await this.wait(CONFIG.anim_effect_wait)
        }
        return
    }
  }

  /**
   * Toca a sequência de animações da carta, um passo depois do outro, em todos os pontos de cada vez.
   * O 1º passo sem folha usa `fallback` (a padrão do jogo) na `fallbackRow`; um passo sem cor usa
   * `defaultRow`. `reveal` dispara no meio do 1º passo. Devolve quantos passos tocaram.
   */
  private async playChain(card: any, kind: AnimKind, spots: { x: number; y: number; extent: number }[], fallback: AnimStep | null, defaultRow: number, reveal?: () => void): Promise<number> {
    let played = 0
    for (const [i, step] of animChain(card, kind).entries()) {
      const mid0 = i === 0 && reveal ? 0.5 : -1
      // efeitos pixelfx: desenhados ao vivo; sem cor própria usam a do padrão ou a paleta do efeito
      const fxPath = step.animation ?? (i === 0 ? fallback?.animation ?? null : null)
      // cor livre: a do passo; no 1º passo sem folha própria, a do padrão
      const tint = step.tint ?? (!step.animation && i === 0 ? fallback?.tint ?? null : null)
      if (isPixelFx(fxPath)) {
        const color = step.animation ? step.color : fallback?.color ?? null
        await Promise.all(spots.map((at, j) => this.playPixelFx(pixelFxId(fxPath!), color, at, mid0, j === 0 && i === 0 ? reveal : undefined, false, tint)))
        played++
        continue
      }
      const own = step.animation ? await this.sheetByPath(step.animation) : null
      // 1º passo sem folha própria: a animação padrão do elemento (Mestre > Animações)
      const useDefault = !own && i === 0 && !step.animation && !!fallback?.animation
      const sheet = own ?? (useDefault ? await this.sheetByPath(fallback!.animation) : null)
      if (!sheet) continue
      const tinted = tintNumber(tint)
      const row = tinted !== null ? WHITE_ROW : own ? step.color ?? defaultRow : step.color ?? fallback?.color ?? defaultRow
      const fps = own ? step.fps ?? CONFIG.anim_fps : fallback?.fps ?? CONFIG.anim_fps
      const mid = i === 0 && reveal ? 0.5 : -1
      await Promise.all(spots.map((at, j) => this.playSheet(sheet, row, at, CONFIG.anim_sheet_scale, mid, j === 0 && i === 0 ? reveal : undefined, fps, tinted)))
      played++
    }
    return played
  }

  /** Toca um passo avulso (a animação padrão de morte, por exemplo). Sem folha, não toca nada. */
  private async playStep(step: AnimStep, spots: { x: number; y: number; extent: number }[]): Promise<void> {
    if (isPixelFx(step.animation)) {
      await Promise.all(spots.map(at => this.playPixelFx(pixelFxId(step.animation!), step.color, at, -1, undefined, false, step.tint)))
      return
    }
    const sheet = step.animation ? await this.sheetByPath(step.animation) : null
    if (!sheet) return
    const tinted = tintNumber(step.tint)
    await Promise.all(spots.map(at => this.playSheet(sheet, tinted !== null ? WHITE_ROW : step.color ?? 0, at, CONFIG.anim_sheet_scale, -1, undefined, step.fps ?? CONFIG.anim_fps, tinted)))
  }

  private rowFor(cardId: string): number { return ELEMENT_ROW[(CARDS.get(cardId) as any)?.element ?? 0] ?? 5 }

  private where(id: number): { x: number; y: number; extent: number } | null {
    const t = this.tokenMap.get(id)
    return t ? { x: t.target.x, y: t.target.y, extent: t.extent } : this.lastSeen.get(id) ?? null
  }

  /** Folhas que a carta escolhe (res://assets/animations/effects/N.png → fx/all/N.webp). */
  private cardSheets = new Map<string, Promise<Texture[][] | null>>()
  private sheetByPath(path: string | null | undefined): Promise<Texture[][] | null> {
    if (!path) return Promise.resolve(null)
    let p = this.cardSheets.get(path)
    if (!p) {
      const name = path.split('/').pop()!.replace(/\.png$/i, '')
      p = Assets.load<Texture>(`${FX_BASE}all/${name}.webp`).then(base => {
        base.source.scaleMode = 'nearest'
        const cols = Math.floor(base.width / FX_FRAME)
        const rows: Texture[][] = []
        for (let r = 0; r < FX_ROWS; r++) {
          const frames: Texture[] = []
          for (let c = 0; c < cols; c++) frames.push(new Texture({ source: base.source, frame: new Rectangle(c * FX_FRAME, r * FX_FRAME, FX_FRAME, FX_FRAME) }))
          rows.push(frames)
        }
        return rows
      }).catch(() => null)
      this.cardSheets.set(path, p)
    }
    return p
  }

  private async loadSheets(): Promise<void> {
    for (const name of ['summon', 'attack', 'death'] as SheetName[]) {
      try {
        const base = await Assets.load<Texture>(FX_BASE + name + '.webp')
        base.source.scaleMode = 'nearest'
        const cols = Math.floor(base.width / FX_FRAME)
        const rows: Texture[][] = []
        for (let r = 0; r < FX_ROWS; r++) {
          const frames: Texture[] = []
          for (let c = 0; c < cols; c++) frames.push(new Texture({ source: base.source, frame: new Rectangle(c * FX_FRAME, r * FX_FRAME, FX_FRAME, FX_FRAME) }))
          rows.push(frames)
        }
        this.sheets.set(name, rows)
      } catch { /* sem a folha, o efeito só não aparece */ }
    }
  }

  /**
   * Toca um efeito pixelfx centrado numa área do tabuleiro: desenhado quadro a quadro num canvas que
   * vira a textura de um Sprite. `color` é a linha de cor (null = a paleta do próprio efeito).
   */
  private async playPixelFx(id: string, color: number | null, at: { x: number; y: number; extent: number }, midAt = -1, onMid?: () => void, flip = false, tint: string | null = null): Promise<void> {
    // a criatura nesta casa vira o personagem do efeito (ocupando o token como o sprite dela)
    const size = WORLD * at.extent
    const look = this.creatureLookAt(at)
    const run = await createPixelFx(id, color, { flip, tint, actor: look?.sprite ?? null, actorFill: look?.fill ?? 1 }).catch(() => null)
    if (!run || this.app.renderer == null) { onMid?.(); return }
    const texture = Texture.from(run.canvas)
    texture.source.scaleMode = 'nearest'
    const sprite = new Sprite(texture)
    if (run.actorSize) {
      // efeito sobre o personagem: o quadrado dele cobre o token, pés na base da casa
      sprite.anchor.set(run.anchor.x, run.anchor.y)
      sprite.scale.set(size / run.actorSize)
      sprite.x = at.x + size / 2
      sprite.y = at.y + size
    } else {
      sprite.anchor.set(0.5)
      sprite.scale.set((size * CONFIG.anim_sheet_scale * CONFIG.anim_pixelfx_size) / Math.max(run.width, run.height))
      sprite.x = at.x + size / 2
      sprite.y = at.y + size / 2
    }
    this.fx.addChild(sprite)
    return new Promise(resolve => {
      let elapsed = 0, midDone = false, done = false
      const fireMid = () => { if (!midDone && onMid) { midDone = true; onMid() } }
      const speed = Math.max(0.1, CONFIG.anim_pixelfx_speed)
      const tick = (t: { deltaMS: number }) => {
        const dt = (t.deltaMS / 1000) * speed
        elapsed += dt
        if (midAt >= 0 && elapsed >= run.duration * midAt) fireMid()
        const ended = run.step(dt)
        texture.source.update()
        if (ended) finish()
      }
      const finish = () => {
        if (done) return
        done = true
        fireMid()
        this.app.ticker.remove(tick)
        if (!sprite.destroyed) sprite.destroy()
        texture.destroy(true)
        resolve()
      }
      this.app.ticker.add(tick)
      // reserva pelo relógio (aba em segundo plano): a fila não pode travar
      const ms = (run.duration * 1000) / speed
      if (onMid) setTimeout(fireMid, ms * Math.max(0, midAt) + 150)
      setTimeout(finish, ms + 800)
    })
  }

  /** O sprite da criatura que ocupa exatamente esta área (e quanto do token ele ocupa). */
  private creatureLookAt(at: { x: number; y: number; extent: number }): { sprite: SpriteInfo; fill: number } | null {
    for (const [id, t] of this.tokenMap) {
      if (t.target.x !== at.x || t.target.y !== at.y || t.extent !== at.extent) continue
      const c = this.ctl.state.getCreature(id)
      const sprite = c ? this.spriteFor(c.card.id) : null
      if (!sprite) return null
      // o token desenha o sprite em escala inteira, centrado: o mesmo aqui
      const s = WORLD * t.extent, native = Math.max(sprite.w, sprite.h)
      return { sprite, fill: Math.min(1, (native * Math.max(1, Math.floor(s / native))) / s) }
    }
    return null
  }

  /** Toca uma folha de efeito centrada numa área do tabuleiro (em unidades de mundo). */
  private playSheet(name: SheetName | Texture[][], row: number, at: { x: number; y: number; extent: number }, scale = CONFIG.anim_sheet_scale, midAt = -1, onMid?: () => void, fps = CONFIG.anim_fps, tint: number | null = null): Promise<void> {
    const rows = typeof name === 'string' ? this.sheets.get(name) : name
    const frames = rows?.[Math.max(0, Math.min(FX_ROWS - 1, row))]
    if (!frames?.length) return Promise.resolve()
    const anim = new AnimatedSprite(frames)
    anim.loop = false
    anim.animationSpeed = Math.max(1, fps) / 60
    if (tint !== null) anim.tint = tint
    anim.anchor.set(0.5)
    const size = WORLD * at.extent
    anim.scale.set((size * scale) / FX_FRAME)
    anim.x = at.x + size / 2
    anim.y = at.y + size / 2
    this.fx.addChild(anim)
    return new Promise(resolve => {
      const mid = midAt >= 0 ? Math.floor(frames.length * midAt) : -1
      let midDone = false, done = false
      const fireMid = () => { if (!midDone && onMid) { midDone = true; onMid() } }
      const finish = () => {
        if (done) return
        done = true
        fireMid()
        if (!anim.destroyed) anim.destroy()
        resolve()
      }
      if (onMid) anim.onFrameChange = f => { if (f >= mid) fireMid() }
      anim.onComplete = finish
      // reserva pelo relógio: sem quadros (aba em segundo plano), a fila não pode travar
      const ms = (frames.length / Math.max(1, fps)) * 1000
      if (onMid) setTimeout(fireMid, ms * Math.max(0, midAt) + 150)
      setTimeout(finish, ms + 300)
      anim.play()
    })
  }

  private lungeAt(attackerId: number, target: { x: number; y: number; extent: number } | null): void {
    const t = this.tokenMap.get(attackerId)
    if (!t || !target) return
    const s = WORLD
    const ax = t.target.x + (t.extent * s) / 2, ay = t.target.y + (t.extent * s) / 2
    const bx = target.x + (target.extent * s) / 2, by = target.y + (target.extent * s) / 2
    const len = Math.hypot(bx - ax, by - ay) || 1
    t.lunge = { dx: (bx - ax) / len, dy: (by - ay) / len, t: 0 }
  }

  /** O invocador não tem token: a fileira dele pisca e o golpe aparece na frente do atacante. */
  /**
   * Golpe no invocador: ele fica fora do tabuleiro, então a animação toca no avatar dele (no painel)
   * e o atacante investe para além da borda.
   */
  private async hitSummoner(player: number, amount: number, attackerId?: number): Promise<void> {
    const s = WORLD
    const beyond = player === 0 ? HEIGHT : -1
    const attacker = attackerId ? this.tokenMap.get(attackerId) : null
    const c = attackerId ? this.ctl.state.getCreature(attackerId) : null
    // o ataque padrão do elemento de quem bate (Mestre > Animações), tocado no avatar
    const step = defaultAnim('attack', c ? c.getAttackElement() : 0)
    const row = step.color ?? RED_ROW
    if (attacker) this.lungeAt(attackerId!, { x: attacker.target.x, y: beyond * s, extent: 1 })
    const rows = step.animation && !isPixelFx(step.animation) ? await this.sheetByPath(step.animation) : null
    const frames = rows?.[row]?.length ?? 0
    const fps = Math.max(1, step.fps ?? CONFIG.anim_fps)
    const pixel = isPixelFx(step.animation) ? { id: pixelFxId(step.animation!), color: step.color } : undefined
    const name = pixel ? undefined : step.animation?.split('/').pop()?.replace(/\.png$/i, '')
    const tinted = tintNumber(step.tint) !== null
    this.ctl.ui.summonerFx[player] = { key: ++this.fxKey, src: name ? `${FX_BASE}all/${name}.webp` : undefined, pixel, tint: step.tint ?? null, row: tinted ? WHITE_ROW : row, fps, badge: { icon: 'Dano', text: `−${amount}`, tone: 'down' } }
    await this.wait(Math.max(CONFIG.anim_summoner_hit, frames ? (frames / fps) * 1000 : 0))
  }

  private async summonerBadge(player: number, badge: { icon: string; text: string; tone: 'up' | 'down' }): Promise<void> {
    this.ctl.ui.summonerFx[player] = { key: ++this.fxKey, badge }
    await this.wait(CONFIG.anim_badge_gap)
  }
  private fxKey = 0

  /**
   * Marca sobre o token: o ícone (e o valor, quando há) aparece por cima enquanto o token escurece,
   * e some em seguida. Uma marca nova no mesmo token troca a anterior. A fila espera um intervalo
   * curto antes do próximo evento, para as marcas não se atropelarem.
   */
  private badges = new Map<number, { node: Container; life: number; total: number }>()
  private async badge(id: number, items: { icon: string; text: string; color: number }[]): Promise<void> {
    const at = this.where(id)
    if (!at) return
    const t = this.tokenMap.get(id)
    if (t?.hidden) return
    const s = WORLD * at.extent
    const node = new Container()
    const dim = new Graphics().roundRect(2, 2, s - 4, s - 4, 6).fill({ color: 0x05060a, alpha: CONFIG.anim_badge_dim })
    node.addChild(dim)
    const iconSize = Math.min(30, s * 0.42)
    const rowH = items.length > 1 ? Math.min(iconSize + 4, (s - 8) / items.length) : s
    const size = items.length > 1 ? rowH - 4 : iconSize
    items.forEach((it, i) => {
      const line = new Container()
      const def = gameIcon(it.icon) ?? gameIcon('Buff')!
      const color = def.color ?? `#${it.color.toString(16).padStart(6, '0')}`
      const icon = new Graphics().svg(`<svg viewBox="0 0 ${def.w ?? 24} ${def.h ?? 24}"><path fill="${color}" d="${def.path}"/></svg>`)
      icon.scale.set(size / (def.w ?? 24))
      line.addChild(icon)
      if (it.text) {
        const label = new Text({ text: it.text, style: { fontFamily: FONT, fontWeight: '800', fontSize: size * 0.95, fill: it.color, stroke: { color: 0x000000, width: 5 } } })
        label.resolution = 2
        label.x = size + 3
        label.y = (size - label.height) / 2
        line.addChild(label)
      }
      line.x = (s - line.width) / 2
      line.y = items.length > 1 ? 4 + i * rowH + (rowH - size) / 2 : (s - size) / 2
      node.addChild(line)
    })
    node.x = at.x
    node.y = at.y
    this.badges.get(id)?.node.destroy({ children: true })
    this.fx.addChild(node)
    this.badges.set(id, { node, life: CONFIG.anim_badge, total: CONFIG.anim_badge })
    await this.wait(CONFIG.anim_badge_gap)
  }

  private flashCells(cells: number[][], color: number): void {
    const g = new Graphics(), s = WORLD
    for (const [x, y] of cells) g.rect(x * s + 2, y * s + 2, s - 4, s - 4).fill({ color, alpha: 0.45 }).stroke({ width: 3, color, alpha: 0.9 })
    this.fx.addChild(g)
    this.flashes.push({ node: g, life: CONFIG.anim_summoner_flash, total: CONFIG.anim_summoner_flash })
  }



  private fadeOut(node: Container): void { this.fading.push(node) }

  /** Pulso da aura (0 → pico → 0, senoide) e o tom do sprite: cinza se gasto, puxado para a cor da aura. */
  private auraClock = 0
  private paintToken(t: Token): void {
    const sprite = t.sprite
    const period = Math.max(100, CONFIG.anim_aura_period)
    const k = t.aura === null ? 0 : (0.5 - 0.5 * Math.cos((2 * Math.PI * this.auraClock) / period))
    const base = t.spent ? SPENT_TINT : [1, 1, 1]
    if (sprite) {
      sprite.alpha = t.fade
      if (t.aura === null && !t.spent) sprite.tint = 0xffffff
      else {
        const a = t.aura ?? 0xffffff, strength = k * CONFIG.anim_aura_peak
        const ch = [(a >> 16) & 255, (a >> 8) & 255, a & 255].map(v => v / 255)
        const rgb = base.map((b, i) => Math.round(255 * b * (1 + (ch[i] - 1) * strength)))
        sprite.tint = (rgb[0] << 16) | (rgb[1] << 8) | rgb[2]
      }
    }
    t.glow.visible = t.aura !== null
    if (t.aura !== null) t.glow.alpha = t.fade * k * CONFIG.anim_aura_glow
  }

  private tick(dt: number): void {
    this.stepCamera(dt)
    this.auraClock += dt
    this.stepStatusIcons(dt)
    for (const t of this.tokenMap.values()) {
      this.paintToken(t)
      t.root.x += (t.target.x - t.root.x) * Math.min(1, dt / Math.max(1, CONFIG.anim_token_move))
      t.root.y += (t.target.y - t.root.y) * Math.min(1, dt / Math.max(1, CONFIG.anim_token_move))
      if (t.lunge) {
        // investida: vai e volta em 260 ms, um terço de casa na direção do alvo
        t.lunge.t += dt
        const k = Math.sin(Math.PI * Math.min(1, t.lunge.t / CONFIG.anim_lunge)) * WORLD * 0.35
        t.root.x = t.target.x + t.lunge.dx * k
        t.root.y = t.target.y + t.lunge.dy * k
        if (t.lunge.t >= CONFIG.anim_lunge) { t.lunge = null; t.root.x = t.target.x; t.root.y = t.target.y }
      }
    }
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i]
      f.life -= dt
      f.node.alpha = Math.max(0, f.life / f.total)
      if (f.life <= 0) { f.node.destroy(); this.flashes.splice(i, 1) }
    }
    for (const [id, b] of this.badges) {
      b.life -= dt
      const age = b.total - b.life
      b.node.alpha = Math.max(0, Math.min(1, age / 120, b.life / 320))
      const t = this.tokenMap.get(id)
      if (t) { b.node.x = t.root.x; b.node.y = t.root.y }
      if (b.life <= 0) { b.node.destroy({ children: true }); this.badges.delete(id) }
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i]
      f.life -= dt
      f.node.y -= dt * 0.05
      f.node.alpha = Math.min(1, f.life / 300)
      if (f.life <= 0) { f.node.destroy(); this.floats.splice(i, 1) }
    }
    for (let i = this.fading.length - 1; i >= 0; i--) {
      const n = this.fading[i]
      n.alpha -= dt / 400
      if (n.alpha <= 0) { n.destroy({ children: true }); this.fading.splice(i, 1) }
    }
  }
}

export { cellKey }

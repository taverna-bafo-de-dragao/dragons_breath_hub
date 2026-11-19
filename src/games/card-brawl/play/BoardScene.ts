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
import { MatchState } from '../engine/state'
import type { CreatureInstance } from '../engine/creature'
import { CLASS_EFFECT_LABELS, CardType, ClassEffect, ELEMENT_LABELS, ELEMENT_STATUS_LADDER, StatusId, TargetShape } from '../engine/enums'
import { statusLabel } from '../engine/statuses'
import { cardType } from '../engine/cards'
import { gameIcon, statusElement } from '../icons'
import { WHITE_ROW, aimOffset, animChain, tintNumber, type AnimAim, type AnimKind, type AnimMode, type AnimStep } from './animChain'
import { DAMAGE_ANIM_ID, EFFECT_ANIMS, defaultAnim, defaultChain, effectAnim } from './animDefaults'
import { autoMode, autoModeNow, createPixelFx, effectReach, isPixelFx, loadPixelFx, pixelFxId } from './pixelfx'
import type { Cell } from '../engine/types'
import type { Highlight, MatchController, SummonerFx } from './controller'
import { CARDS } from './setup'
import { playEventSound, playSound } from './audio'
import { ScreenFx } from './screenFx'
import { ELEMENT_BOARD_TINT, hexColor, mixColor, weatherOf } from './scenarioLook'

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
  range: { color: 0xff9d2e, alpha: 0.1 },
}
const FONT = '"Barlow Condensed", "Arial Narrow", sans-serif'
/** Resultados de um efeito num alvo: os de alvos diferentes tocam um de cada vez ou juntos (anim_targets_parallel). */
const PER_TARGET = new Set<string>([Ev.CREATURE_DAMAGED, Ev.CREATURE_HEALED, Ev.STATUS_APPLIED, Ev.STATUS_REMOVED, Ev.CREATURE_MOVED, Ev.CREATURE_DIED])
/** "Tudo ao mesmo tempo": também os efeitos de classe que agem (um por criatura) entram nos pacotes. */
const PER_TARGET_ALL = new Set<string>([...PER_TARGET, Ev.CLASS_EFFECT_TRIGGERED])
/** O que vem junto de um efeito resolvido (os resultados dele), até o próximo efeito. */
const EFFECT_RESULTS = new Set<string>([...PER_TARGET_ALL, Ev.SUMMONER_DAMAGED, Ev.SUMMONER_HEALED, Ev.CARD_DRAWN, Ev.EXP_CHANGED])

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
/** Transparência das casas que uma aura atinge. */
const AURA_AREA_ALPHA = 0.16
/** Área de ameaça: cor das suas criaturas, das do oponente, e a transparência. */
const THREAT_MINE = 0x8be04e
const THREAT_FOE = 0xff5a4f
const THREAT_ALPHA = 0.1
/** Tom do sprite de uma criatura que já fez tudo neste turno (COLOR_SPENT). */
const SPENT_TINT = [0.55, 0.55, 0.6]

interface Token {
  lunge: { dx: number; dy: number; t: number } | null
  /** Para onde o sprite olha: 1 = direita (as do jogador), -1 = esquerda (as do oponente); vira ao atacar. */
  facing: 1 | -1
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
  spent: boolean  /** Animações contínuas das condições (Status), presas ao token, por condição. */
  statusFx: Map<number, Live | null>
  /** A carta da criatura (o token fica até a animação de morte, quando ela já saiu do motor). */
  cardId: string
}


type Spot = { x: number; y: number; extent: number }
type Point = { x: number; y: number }
/** De onde parte uma animação: a área de uma criatura, ou só um ponto (o avatar do invocador). */
type Origin = { spot: Spot | null; point: Point; avatar?: number }
/** O que tocar: um efeito pixelfx ou uma linha de uma folha do jogo. */
type Visual =
  | { pixel: { id: string; color: number | null; tint: string | null } }
  | { sheet: Texture[][]; row: number; fps: number; tint: number | null }
/** Uma animação pronta: o nó no tabuleiro e como avançá-la. */
interface Live {
  node: Sprite
  /** Efeito pixelfx: o lado do personagem em px (null sem personagem) e o centro dele a partir da âncora. */
  actorSize: number | null
  actorOffset: Point
  pixel: boolean
  /** Folha espelhada (sobre um token virado para a esquerda); o pixelfx espelha no próprio efeito. */
  mirror?: boolean
  /** Duração de uma passada, em segundos reais. */
  duration: number
  /** Avança dt segundos; true quando acabou. */
  step(dt: number): boolean
  destroy(): void
}
/** O personagem padrão do pixelfx tem 38 px de altura: é a escala dos efeitos que partem de uma criatura. */
const PIXELFX_BODY = 38

/** Onde está a criatura com o mouse em cima, em px da tela (para a ficha de atributos). */
export interface HoverTip { id: number; x: number; y: number; size: number }

export class BoardScene {
  app = new Application()
  private grid = new Graphics()
  /** Animações que saem do tabuleiro (até o avatar no painel), numa camada por cima da tela. */
  private screen = new ScreenFx()
  /** Clima do cenário no fundo do tabuleiro (pixelfx, em laço) e as regiões do Ambiente. */
  private weatherLayer = new Container()
  private weatherMask = new Graphics()
  private weather: Live | null = null
  private regionsG = new Graphics()
  /** As casas que as auras das criaturas atingem, na cor do elemento, transparentes. */
  private aurasG = new Graphics()
  private aurasKey = ''
  /** As áreas de ameaça dos Ameaçadores, dos dois lados (verde as suas, vermelho as do oponente). */
  private threatG = new Graphics()
  private threatKey = ''
  /** O que já está desenhado do cenário (para só refazer quando muda). */
  private scenarioKey = ''
  private marks = new Graphics()
  /** Destaque das casas de um efeito em área enquanto ele toca (sob os tokens). */
  private areaLayer = new Container()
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
  /** O token sob o cursor (para o som de cursor tocar só ao trocar de token). */
  private hoverToken = 0
  /** Carta invocada ou efeito especial ativado: zoom mínimo até a fila de animações acabar. */
  private holdWide = false
  private pointers = new Map<number, { x: number; y: number; type: string }>()
  private gesture: { moved: boolean; startDist: number; startZoom: number; last: { x: number; y: number } } | null = null
  private listeners: [string, EventListener][] = []
  private lastTip = ''

  constructor(private host: HTMLElement, private ctl: MatchController, private spriteFor: (cardId: string) => SpriteInfo | null) {}

  async init(): Promise<void> {
    await this.app.init({ background: COLORS.bg, antialias: false, resolution: Math.min(2, window.devicePixelRatio || 1), autoDensity: true, width: 800, height: 600 })
    this.host.appendChild(this.app.canvas)
    this.board.addChild(this.grid, this.weatherLayer, this.weatherMask, this.regionsG, this.threatG, this.aurasG, this.marks, this.areaLayer, this.hover, this.tokens, this.fx)
    this.weatherLayer.mask = this.weatherMask
    this.app.stage.addChild(this.board)
    this.bindGestures(this.app.canvas)
    void this.loadSheets()
    for (const step of Object.values(EFFECT_ANIMS.statuses)) if (isPixelFx(step.animation)) void autoMode(step.animation)
    this.app.ticker.add(t => this.tick(t.deltaMS))
    this.resizeObserver = new ResizeObserver(() => this.layout())
    this.resizeObserver.observe(this.host)
    this.ready = true
    this.drawGrid()
    this.layout()
    this.cam = { ...this.fit }
  }

  destroy(): void {
    this.screen.destroy()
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
    const wide = this.ctl.wantsWideView() || this.holdWide || performance.now() < this.wideUntil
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
      // o cursor passou para outro token (visível): o som de cursor
      const id = c ? this.ctl.state.board.getOccupant(c) : 0
      const t = id ? this.tokenMap.get(id) : null
      const over = t && !t.hidden ? id : 0
      if (over !== this.hoverToken) { this.hoverToken = over; if (over) playEventSound('cursor') }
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
    // sob um cenário, as casas puxam para a cor do elemento dele (RULE_CHANGES #19)
    const sc = this.ctl.state.scenario?.card
    const tint = sc ? ELEMENT_BOARD_TINT[sc.element] ?? null : null
    const cellA = tint !== null ? mixColor(COLORS.cellA, tint, 0.16) : COLORS.cellA
    const cellB = tint !== null ? mixColor(COLORS.cellB, tint, 0.2) : COLORS.cellB
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
      g.rect(x * s + 1, y * s + 1, s - 2, s - 2).fill((x + y) % 2 ? cellA : cellB)
    }
    // zonas de invocação: do lado de cada um até a fileira da frente (as fileiras de invocação, ou a
    // criatura dele mais avançada: RULE_CHANGES #20), com uma borda discreta na cor do dono
    const fronts = this.deployFronts()
    this.frontsKey = fronts.join(',')
    for (const index of [0, 1]) {
      const top = index === 0 ? fronts[0] : 0
      const rows = index === 0 ? HEIGHT - fronts[0] : fronts[1] + 1
      const color = index === this.ctl.human ? COLORS.mine : COLORS.theirs
      g.rect(0, top * s, WIDTH * s, rows * s).fill({ color, alpha: 0.035 })
      g.rect(1, top * s + 1, WIDTH * s - 2, rows * s - 2).stroke({ width: 2, color, alpha: 0.25 })
    }
    g.rect(0, 0, WIDTH * s, HEIGHT * s).stroke({ width: 3, color: COLORS.line })
  }

  /** A fileira da frente da zona de invocação de cada jogador (0 e 1). */
  private deployFronts(): number[] { return [0, 1].map(i => this.ctl.manager.deploymentFrontRow(i)) }
  /** As fileiras da frente com que a grade foi desenhada (a zona cresce com as criaturas). */
  private frontsKey = ''

  private drawMarks(): void {
    if (this.deployFronts().join(',') !== this.frontsKey) this.drawGrid()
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
    // o cursor tem o tamanho do corpo da criatura que se move ou entra (onde ela ficaria)
    const c = this.ctl.hoverArea()
    if (!c) return
    const size = s * c.extent
    g.rect(c.x * s + 1, c.y * s + 1, size - 2, size - 2).stroke({ width: 3, color: COLORS.hover, alpha: c.ok ? (c.extent > 1 ? 0.85 : 0.5) : 0.25 })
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
    const t: Token = { lunge: null, facing: c.ownerIndex === this.ctl.human ? 1 : -1, root, body, sprite: null, fade: 1, statusBar, statusKey: '', statusIcons: new Map(), statusFx: new Map(), cardId: c.card.id, glow, aura: null, hidden: false, spent: false, extent: c.getExtent(), target: { x: 0, y: 0 }, owner: c.ownerIndex }
    void this.framesFor(c.card.id).then(frames => {
      if (root.destroyed) return
      if (!frames) {
        // objeto do Ambiente sem sprite: um bloco na cor dele
        const obj = (c.card as any).object as { color?: string | null; icon?: string | null; icon_path?: string | null } | undefined
        // objeto com ícone (do jogo, ou do Material Design com o desenho gravado): ocupa o token, na cor do objeto
        const icon = obj?.icon ? (obj.icon.startsWith('mdi:') ? (obj.icon_path ? { path: obj.icon_path } : null) : gameIcon(obj.icon)) : null
        if (c.isObject && icon) {
          body.addChild(this.iconSprite(icon, obj?.color, WORLD * t.extent))
          return
        }
        if (c.isObject) {
          const s = WORLD * t.extent
          const color = hexColor(obj?.color) ?? 0x6b6f78
          const block = new Graphics()
            .roundRect(6, 6, s - 12, s - 12, 8).fill(color)
            .roundRect(6, 6, s - 12, s - 12, 8).stroke({ width: 3, color: mixColor(color, 0x000000, 0.45) })
            .roundRect(12, 12, s - 24, (s - 24) * 0.35, 5).fill({ color: 0xffffff, alpha: 0.12 })
          body.addChild(block)
        }
        return
      }
      const sprite = frames.length > 1 ? new AnimatedSprite(frames) : new Sprite(frames[0])
      if (sprite instanceof AnimatedSprite) { sprite.animationSpeed = 0.09; sprite.play() }
      body.addChild(sprite)
      t.sprite = sprite
      this.sizeToken(t)
      this.paintToken(t)
    })
    return t
  }

  /**
   * Um ícone do jogo como sprite de `size` (unidades de mundo): o desenho (SVG) num canvas, na cor
   * pedida ou na do ícone, com um contorno escuro para destacar do tabuleiro.
   */
  private iconSprite(icon: { path: string; color?: string; w?: number; h?: number }, color: string | null | undefined, size: number): Sprite {
    const px = Math.ceil(size * 2)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = px
    const ctx = canvas.getContext('2d')!
    const vw = icon.w ?? 24, vh = icon.h ?? 24
    const k = (px * 0.82) / Math.max(vw, vh)
    ctx.translate((px - vw * k) / 2, (px - vh * k) / 2)
    ctx.scale(k, k)
    const path = new Path2D(icon.path)
    ctx.lineJoin = 'round'
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)'
    ctx.lineWidth = 2.4
    ctx.stroke(path)
    ctx.fillStyle = color || icon.color || '#d9d9e0'
    ctx.fill(path)
    const sprite = new Sprite(Texture.from(canvas))
    sprite.width = sprite.height = size
    return sprite
  }

  /** O sprite preenche o corpo da criatura, em escala inteira (16 px → 64 por casa). */
  private sizeToken(t: Token): void {
    const s = WORLD * t.extent
    const sprite = t.sprite
    if (!sprite) return
    const native = Math.max(sprite.texture.width, sprite.texture.height)
    const k = Math.max(1, Math.floor(s / native))
    const w = sprite.texture.width * k, h = sprite.texture.height * k
    // virado para a esquerda: espelhado (flip h), no mesmo lugar
    sprite.scale.set(k * t.facing, k)
    sprite.x = Math.floor((s - w) / 2) + (t.facing < 0 ? w : 0)
    sprite.y = Math.floor((s - h) / 2)
  }

  private drawToken(t: Token, c: CreatureInstance): void {
    const s = WORLD * t.extent
    // trocou de lado (Controle Mental): olha para o lado do novo dono
    if (t.owner !== c.ownerIndex) { t.owner = c.ownerIndex; this.turnToken(t, c.ownerIndex === this.ctl.human ? 1 : -1) }
    const mine = c.ownerIndex === this.ctl.human
    // com um efeito dela ainda na fila (condição, efeito de classe, controle), a aparência espera a
    // animação dele: o que o motor já aplicou não aparece antes
    const frozen = this.running && this.queuedEffectFor(c.instanceId)
    // escondida (Furtividade ativa ou Invisível): a do oponente some de vez; a sua fica bem
    // transparente
    const concealed = frozen ? t.hidden || t.fade < 1 : c.isConcealed() || c.hasStatus(StatusId.INVISIBLE)
    if (!frozen) t.hidden = concealed && !mine
    t.root.alpha = t.hidden ? 0 : c.summonedThisTurn && c.ownerIndex === this.ctl.state.activePlayer ? 0.7 : 1
    if (!frozen) t.fade = concealed && mine ? CONFIG.anim_hidden_alpha : 1
    // acinzentada quando não tem mais o que fazer — só no turno do dono (no Godot ficava cinza
    // também no turno do outro, quando nenhuma criatura dela pode agir mesmo)
    t.spent = c.ownerIndex === this.ctl.state.activePlayer && !c.canMove() && !c.canAttack()
    const effects = c.getClassEffects()
    // quem emite uma aura (efeito Contínuo) brilha na cor do elemento da carta; senão, a do efeito de classe
    const fromCard = c.auraSource ? ELEMENT_BOARD_TINT[c.auraSource.element] ?? ELEMENT_BOARD_TINT[0] : null
    const aura = frozen ? t.aura : fromCard ?? AURA_COLORS.find(([e]) => effects.includes(e))?.[1] ?? null
    if (aura !== t.aura) {
      t.aura = aura
      t.glow.clear()
      if (aura !== null) t.glow.circle(s / 2, s / 2, s * 0.46).fill({ color: aura, alpha: 1 })
    }
    this.sizeToken(t)
    this.paintToken(t)
    // com animações na fila, a barra de condições espera o evento dela (refreshStatus)
    if (!this.running) { this.drawStatusBar(t, c); this.syncStatusFx(t, c) }
  }

  /** Atualiza o token e a barra de condições de uma criatura (quando o evento do efeito toca). */
  private refreshStatus(id: number): void {
    const t = this.tokenMap.get(id), c = this.ctl.state.getCreature(id)
    if (t && c) { this.drawToken(t, c); this.drawStatusBar(t, c); this.syncStatusFx(t, c) }
  }

  /** Há um efeito sobre esta criatura ainda na fila (condição, efeito de classe, atributo, controle)? */
  private queuedEffectFor(id: number): boolean {
    return this.queue.some(e => e.data?.creature_id === id && (e.type === Ev.STATUS_APPLIED || e.type === Ev.STATUS_REMOVED || e.type === Ev.EFFECT_RESOLVED))
  }

  /**
   * Condições com animação do tipo Status: um laço preso ao token enquanto a condição durar. Liga o
   * que falta e desliga o que acabou (a condição saiu ou a criatura morreu).
   */
  private syncStatusFx(t: Token, c: CreatureInstance): void {
    const want = new Map<number, AnimStep>()
    for (const st of c.statuses) {
      const step = effectAnim('statuses', st.id)
      if (!step) continue
      const mode = step.mode ?? autoModeNow(step.animation)
      if (mode === null) { void autoMode(step.animation).then(() => this.refreshStatus(c.instanceId)); continue }
      if (mode === 'status' && CONFIG.anim_status_loop >= 1) want.set(st.id, step)
    }
    for (const [id, live] of t.statusFx) {
      if (want.has(id)) continue
      live?.destroy()
      t.statusFx.delete(id)
    }
    for (const [id, step] of want) {
      if (t.statusFx.has(id)) continue
      t.statusFx.set(id, null)
      void (async () => {
        const visual = await this.visualOf(step.animation!, step.color ?? (isPixelFx(step.animation) ? null : 0), step.fps ?? CONFIG.anim_fps, step.tint ?? null)
        const local = { x: 0, y: 0, extent: t.extent }
        const sprite = this.spriteFor(c.card.id)
        const s = WORLD * t.extent, native = sprite ? Math.max(sprite.w, sprite.h) : 16
        const look = sprite ? { sprite, fill: Math.min(1, (native * Math.max(1, Math.floor(s / native))) / s) } : null
        // espelhada como o token (virado para a esquerda)
        const live = visual ? await this.makeLive(visual, { look, repeat: true, flip: CONFIG.anim_status_flip >= 1 && t.facing < 0 }) : null
        // a condição pode ter acabado (ou o token sumido) enquanto carregava
        if (!live) { if (t.statusFx.get(id) === null) t.statusFx.delete(id); return }
        if (t.root.destroyed || t.statusFx.get(id) !== null) { live.destroy(); return }
        this.placeOnSpot(live, local, step.aim ?? null, { fit: CONFIG.anim_status_fit_actor >= 1, scale: CONFIG.anim_status_scale })
        t.root.addChild(live.node)
        t.statusFx.set(id, live)
        playSound(step.sound)
      })()
    }
  }

  /** Desliga as animações contínuas de um token (ele saiu do tabuleiro). */
  private clearStatusFx(t: Token): void {
    for (const live of t.statusFx.values()) live?.destroy()
    t.statusFx.clear()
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

  /**
   * O cenário em jogo no tabuleiro: casas na cor do elemento, o clima no fundo e as regiões do
   * Ambiente. Só refaz quando o cenário ou as regiões mudam.
   */
  private syncScenario(): void {
    const st = this.ctl.state
    const key = `${st.scenario?.card.id ?? ''}|${st.regions.map(r => r.id + ':' + r.cells.join('.')).join(',')}`
    if (key === this.scenarioKey) return
    const cardChanged = key.split('|')[0] !== this.scenarioKey.split('|')[0]
    this.scenarioKey = key
    this.drawGrid()
    this.drawRegions()
    if (cardChanged) void this.setWeather()
  }

  /**
   * Áreas de ameaça (Ameaçador, RULE_CHANGES #24): as casas em volta de cada Ameaçador, para os dois
   * jogadores — ninguém entra nem sai delas por conta própria. Verde as do jogador, vermelho as do
   * oponente; o Ameaçador escondido do oponente não mostra a área.
   */
  private drawThreats(): void {
    const st = this.ctl.state
    const sources = st.getCreatures().filter(c => !c.isObject && !this.pendingReveal.has(c.instanceId) && c.hasClassEffect(ClassEffect.THREATENING) && !(c.ownerIndex !== this.ctl.human && (c.isConcealed() || c.hasStatus(StatusId.INVISIBLE))))
    const key = sources.map(c => `${c.instanceId}:${c.ownerIndex}:${c.anchor.x},${c.anchor.y}:${c.getExtent()}`).join('|')
    if (key === this.threatKey) return
    this.threatKey = key
    const g = this.threatG, s = WORLD
    g.clear()
    for (const c of sources) {
      const color = c.ownerIndex === this.ctl.human ? THREAT_MINE : THREAT_FOE
      const body = new Set(c.getFootprint().map(f => f.y * 1000 + f.x))
      for (const cell of MatchState.threatArea(c)) {
        if (body.has(cell.y * 1000 + cell.x)) continue
        g.rect(cell.x * s + 1, cell.y * s + 1, s - 2, s - 2).fill({ color, alpha: THREAT_ALPHA })
        g.rect(cell.x * s + 3, cell.y * s + 3, s - 6, s - 6).stroke({ width: 2, color, alpha: THREAT_ALPHA * 2.6 })
      }
    }
  }

  /** Auras: as casas que cada criatura com aura atinge, na cor do elemento dela (só refaz quando mudam). */
  private drawAuras(): void {
    const st = this.ctl.state
    const sources = st.getCreatures().filter(c => c.auraSource && c.auraSource.cells.length && !this.pendingReveal.has(c.instanceId) && !(c.ownerIndex !== this.ctl.human && (c.isConcealed() || c.hasStatus(StatusId.INVISIBLE))))
    const key = sources.map(c => `${c.instanceId}:${c.auraSource!.element}:${c.auraSource!.cells.join('.')}`).join('|')
    if (key === this.aurasKey) return
    this.aurasKey = key
    const g = this.aurasG, s = WORLD
    g.clear()
    for (const c of sources) {
      const color = ELEMENT_BOARD_TINT[c.auraSource!.element] ?? 0xffffff
      for (const k of c.auraSource!.cells) {
        const x = k % 1000, y = Math.floor(k / 1000)
        g.rect(x * s + 2, y * s + 2, s - 4, s - 4).fill({ color, alpha: AURA_AREA_ALPHA })
      }
    }
  }

  /** Regiões: as casas na cor da região (ou do elemento do cenário), com a borda marcada. */
  private drawRegions(): void {
    const g = this.regionsG, s = WORLD
    g.clear()
    const st = this.ctl.state
    for (const r of st.regions) {
      const color = hexColor(r.color) ?? ELEMENT_BOARD_TINT[st.scenario?.card.element ?? 0] ?? 0xffffff
      for (const k of r.cells) {
        const x = k % 1000, y = Math.floor(k / 1000)
        g.rect(x * s + 1, y * s + 1, s - 2, s - 2).fill({ color, alpha: 0.2 })
        g.rect(x * s + 4, y * s + 4, s - 8, s - 8).stroke({ width: 2, color, alpha: 0.45 })
      }
    }
  }

  /** O clima do cenário: um efeito pixelfx em laço cobrindo o tabuleiro, por trás de tudo. */
  private async setWeather(): Promise<void> {
    this.weather?.destroy()
    this.weather = null
    const want = weatherOf(this.ctl.state.scenario?.card ?? null)
    const s = WORLD
    this.weatherMask.clear().rect(0, 0, WIDTH * s, HEIGHT * s).fill(0xffffff)
    if (!want) return
    const key = this.scenarioKey
    const live = await this.makeLive({ pixel: { id: want.id, color: want.color, tint: want.tint } }, { repeat: true })
    if (!live) return
    // outro cenário entrou enquanto carregava
    if (key !== this.scenarioKey || this.weather) { live.destroy(); return }
    const n = live.node
    n.anchor.set(0.5)
    n.position.set((WIDTH * s) / 2, (HEIGHT * s) / 2)
    n.scale.set(Math.max((WIDTH * s) / n.texture.width, (HEIGHT * s) / n.texture.height))
    n.alpha = CONFIG.anim_weather_alpha
    this.weatherLayer.addChild(n)
    this.weather = live
  }

  /** Relê o estado do motor: cria, move e remove tokens; repinta realces. */
  sync(instant = false): void {
    if (!this.ready) return
    this.syncScenario()
    this.drawThreats()
    this.drawAuras()
    // os eventos novos entram na fila antes: eles dizem que tokens ainda não podem aparecer
    // (invocação) e quais não podem sumir (morte) até a animação deles
    this.enqueue(this.ctl.pendingFx.splice(0))
    const alive = new Set<number>()
    for (const c of this.ctl.state.getCreatures()) {
      if (this.pendingReveal.has(c.instanceId)) continue
      alive.add(c.instanceId)
      let t = this.tokenMap.get(c.instanceId)
      if (!t || t.extent !== c.getExtent()) {
        if (t) { this.clearStatusFx(t); t.root.destroy({ children: true }) }
        t = this.makeToken(c)
        this.tokenMap.set(c.instanceId, t)
        t.root.x = c.anchor.x * WORLD
        t.root.y = c.anchor.y * WORLD
      }
      // movida por um efeito que ainda não tocou: fica onde está até a fila chegar no movimento
      const held = this.heldPos.get(c.instanceId)
      t.target = held ? { ...held } : { x: c.anchor.x * WORLD, y: c.anchor.y * WORLD }
      if (instant) { t.root.x = t.target.x; t.root.y = t.target.y }
      this.drawToken(t, c)
    }
    for (const [id, t] of this.tokenMap) {
      if (alive.has(id) || this.pendingDeath.has(id)) continue
      // guarda onde estava: o número do golpe que a matou ainda precisa aparecer ali
      this.lastSeen.set(id, { x: t.target.x, y: t.target.y, extent: t.extent })
      this.tokenMap.delete(id)
      this.clearStatusFx(t)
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
  /**
   * Criaturas que o motor já moveu (empurrão, puxão, troca, movimento): o token fica nesta posição
   * até a fila tocar o evento do movimento, para nada mudar antes da carta e das animações.
   */
  private heldPos = new Map<number, Point>()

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
      if (e.type === Ev.CREATURE_MOVED && !this.heldPos.has(e.data.creature_id)) {
        const t = this.tokenMap.get(e.data.creature_id)
        if (t) this.heldPos.set(e.data.creature_id, { ...t.target })
      }
      // vida e DEF ficam como estavam até a animação do evento tocar
      const d = e.data, ui = this.ctl.ui
      if (e.type === Ev.CREATURE_DAMAGED && !(d.creature_id in ui.defShown)) ui.defShown[d.creature_id] = d.current_def + (d.amount ?? 0)
      if (e.type === Ev.CREATURE_HEALED && !(d.creature_id in ui.defShown)) ui.defShown[d.creature_id] = d.current_def - (d.amount ?? 0)
      if (e.type === Ev.SUMMONER_DAMAGED && !(d.player in ui.hpShown)) ui.hpShown[d.player] = d.hp + (d.amount ?? 0)
      if (e.type === Ev.SUMMONER_HEALED && !(d.player in ui.hpShown)) ui.hpShown[d.player] = d.hp - (d.amount ?? 0)
    }
    this.queue.push(...events)
    if (!this.running) void this.runQueue()
  }

  private async runQueue(): Promise<void> {
    this.running = true
    this.ctl.ui.animating = true
    try {
      while (this.queue.length && this.ready) {
        // o mesmo resultado (dano, cura, condição, morte) em vários alvos seguidos: juntos ou um de
        // cada vez, com o intervalo entre eles (Mestre › Configurações › Animações)
        const bundles = this.takeTargetBundles()
        const playBundle = async (b: MatchEvent[]) => { for (const e of b) await this.play(e) }
        if (bundles.length > 1 && (CONFIG.anim_targets_parallel >= 1 || CONFIG.anim_all_parallel >= 1)) await Promise.all(bundles.map(playBundle))
        else for (const [i, b] of bundles.entries()) {
          if (i > 0 && CONFIG.anim_target_gap > 0) await this.wait(CONFIG.anim_target_gap)
          await playBundle(b)
        }
      }
    } finally {
      this.running = false
      this.ctl.ui.animating = false
      // a última animação da carta acabou: a câmera volta (depois do respiro de sempre)
      if (this.holdWide) { this.holdWide = false; this.showWide() }
      // fila vazia: o painel e as fichas mostram o estado de verdade
      for (const k of Object.keys(this.ctl.ui.defShown)) delete this.ctl.ui.defShown[Number(k)]
      for (const k of Object.keys(this.ctl.ui.hpShown)) delete this.ctl.ui.hpShown[Number(k)]
      // nada fica preso se a cena acabou no meio
      this.pendingReveal.clear()
      this.heldPos.clear()
      if (this.ready) this.sync()
      for (const w of this.idleWaiters.splice(0)) w()
    }
  }

  private wait(ms: number): Promise<void> { return new Promise(r => setTimeout(r, ms)) }

  /**
   * O próximo evento da fila e, se ele é o resultado de um efeito num alvo, os resultados seguintes
   * em outros alvos, em pacotes por criatura (dano → condição → movimento de um alvo, depois os do
   * próximo). Os pacotes tocam um de cada vez ou juntos; dentro de um pacote, sempre em ordem. Para
   * quando a mesma criatura volta depois de outra (golpes Cumulativos seguem em ordem) ou quando
   * chega um evento de outro tipo.
   */
  /** O tipo do último evento que não era resultado num alvo (para saber se os seguintes vêm de um efeito). */
  private lastEvent = ''

  private takeTargetBundles(): MatchEvent[][] {
    const first = this.queue.shift()!
    // só os resultados de um efeito (logo depois do EFFECT_RESOLVED); golpe e revide de um ataque seguem em ordem.
    // "Tudo ao mesmo tempo" (Mestre › Configurações): qualquer sequência de resultados em criaturas
    const all = CONFIG.anim_all_parallel >= 1
    const target = (e: MatchEvent): number | undefined => ((all ? PER_TARGET_ALL : PER_TARGET).has(e.type) ? e.data?.creature_id : undefined)
    // "Tudo ao mesmo tempo": efeitos ativados em seguida (Concentração de várias criaturas no início
    // do turno, por exemplo) tocam juntos, cada um com os seus resultados em ordem
    if (all && first.type === Ev.EFFECT_RESOLVED && first.data?.trigger !== undefined && this.queue[0]?.type !== undefined) {
      const blocks: MatchEvent[][] = [[first]]
      while (this.queue.length) {
        const next = this.queue[0]
        if (next.type === Ev.EFFECT_RESOLVED && next.data?.trigger !== undefined) { blocks.push([this.queue.shift()!]); continue }
        if (!EFFECT_RESULTS.has(next.type)) break
        blocks[blocks.length - 1].push(this.queue.shift()!)
      }
      this.lastEvent = Ev.EFFECT_RESOLVED
      if (blocks.length > 1) return blocks
      // um efeito só: os resultados dele voltam para a fila e seguem o caminho de sempre (por alvo)
      this.queue.unshift(...blocks[0].slice(1))
      return [[first]]
    }
    const afterEffect = all || this.lastEvent === Ev.EFFECT_RESOLVED
    if (target(first) !== undefined && !afterEffect) return [[first]]
    if (target(first) === undefined) { this.lastEvent = first.type; return [[first]] }
    const bundles: MatchEvent[][] = [[first]]
    const seen = new Set<number>([target(first)!])
    const byId = new Map<number, MatchEvent[]>([[target(first)!, bundles[0]]])
    let current = target(first)!
    while (this.queue.length) {
      const next = this.queue[0]
      const id = target(next)
      // o invocador atingido junto com um alvo vai no pacote desse alvo
      if (id === undefined) {
        if (next.type === Ev.SUMMONER_DAMAGED || next.type === Ev.SUMMONER_HEALED) { bundles[bundles.length - 1].push(this.queue.shift()!); continue }
        break
      }
      if (id !== current) {
        // a mesma criatura de novo: tudo junto, no pacote dela (em ordem); senão, para aqui
        if (seen.has(id)) {
          if (!all) break
          byId.get(id)!.push(this.queue.shift()!)
          continue
        }
        bundles.push([])
        byId.set(id, bundles[bundles.length - 1])
        seen.add(id)
        current = id
      }
      byId.get(current)!.push(this.queue.shift()!)
    }
    return bundles
  }

  /** Espera a Splash Art desta carta sair da tela (quando ela tem uma). */
  private async afterEntrance(cardId: string): Promise<void> {
    while (this.ready && (this.ctl.isEntering(cardId) || this.ctl.ui.entrance?.cardId === cardId)) await this.wait(60)
  }

  private async play(e: MatchEvent): Promise<void> {
    const d = e.data
    switch (e.type) {
      case Ev.CREATURE_MOVED: {
        // a vez do movimento na fila: o token desliza para a casa nova
        const id = d.creature_id
        if (this.heldPos.has(id) && Array.isArray(d.to)) {
          this.heldPos.set(id, { x: d.to[0] * WORLD, y: d.to[1] * WORLD })
          this.sync()
          if (d.forced) await this.wait(CONFIG.anim_forced_move)
        }
        return
      }
      case Ev.CREATURE_DAMAGED: {
        if (d.amount > 0) {
          // Dano (Mestre › Animações › Condições): toca no alvo junto com a marca, sem segurar o jogo;
          // a DEF nova aparece quando a animação acaba
          const step = effectAnim('statuses', DAMAGE_ANIM_ID)
          const at = this.where(d.creature_id)
          const id = d.creature_id, def = d.current_def
          if (step && at && !this.tokenMap.get(id)?.hidden) void this.playStep({ ...step, mode: step.mode ?? 'target' }, [at]).then(() => { if (this.running) this.ctl.ui.defShown[id] = def })
          else this.ctl.ui.defShown[id] = def
          await this.badge(id, [{ icon: 'Dano', text: `−${d.amount}`, color: BADGE_DOWN }])
          return
        } else if (d.source === 'resisted') await this.badge(d.creature_id, [{ icon: 'Resistência Elemental', text: '0', color: BADGE_NEUTRAL }])
        this.ctl.ui.defShown[d.creature_id] = d.current_def
        return
      }
      case Ev.CREATURE_HEALED:
        this.ctl.ui.defShown[d.creature_id] = d.current_def
        if (d.amount > 0) await this.badge(d.creature_id, [{ icon: 'Cura', text: `+${d.amount}`, color: BADGE_UP }])
        return
      case Ev.STATUS_APPLIED: {
        // a animação da condição (Mestre › Animações › Condições) e, depois dela, o selo
        const step = d.status ? effectAnim('statuses', d.status) : null
        const at = this.where(d.creature_id)
        // Status: a animação fica no token enquanto a condição durar (syncStatusFx); outro tipo toca uma vez
        // (Tipos › Status › Repetir desligado: toca uma vez, como Alvo)
        const continuous = !!step && CONFIG.anim_status_loop >= 1 && (step.mode ?? await autoMode(step.animation)) === 'status'
        if (continuous) this.refreshStatus(d.creature_id)
        else if (step && at && !this.tokenMap.get(d.creature_id)?.hidden) await this.playStep(step, [at])
        if (d.status) await this.badge(d.creature_id, [{ icon: d.label, text: d.stacks > 1 ? `×${d.stacks}` : '', color: BADGE_NEUTRAL }])
        this.refreshStatus(d.creature_id)
        return
      }
      case Ev.CLASS_EFFECT_TRIGGERED: {
        const step = effectAnim('classEffects', d.effect)
        const at = this.where(d.creature_id)
        // em paralelo: a animação do efeito de classe não segura a fila
        if (step && at && !this.tokenMap.get(d.creature_id)?.hidden) void this.playStep(step, [at])
        return
      }
      case Ev.STATUS_REMOVED: this.refreshStatus(d.creature_id); return
      case Ev.SUMMONER_HEALED: this.ctl.ui.hpShown[d.player] = d.hp; await this.summonerBadge(d.player, { icon: 'Cura', text: `+${d.amount}`, tone: 'up' }); return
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
        if (d.object) {
          // objeto do Ambiente: surge junto com o cenário, sem Splash Art nem animação de invocação
          this.pendingReveal.delete(d.creature_id)
          this.sync(true)
          return
        }
        this.holdWide = true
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
          await this.playChain(card, 'summon', [at], defaultChain('summon', card?.element), 0, reveal)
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
        if (at && card?.attack_animation_enabled !== false) sheet = this.playChain(card, 'attack', [at], defaultChain('attack', el), fallback.color ?? RED_ROW, undefined, this.creatureOrigin(d.attacker_id))
        await Promise.all([this.wait(CONFIG.anim_attack_wait), sheet])
        return
      }
      case Ev.SUMMONER_DAMAGED:
        // criatura morta: o Dano (Invocador) do elemento dela voa de onde ela estava até o avatar
        if (d.death_of) await this.deathToSummoner(d)
        else await this.hitSummoner(d.player, d.amount, d.attacker_id, d.hp)
        return
      case Ev.CREATURE_DIED: {
        // o token fica até a animação de morte acabar, e só então some
        const at = this.where(d.creature_id)
        if (at) await this.playSteps(defaultChain('death', (CARDS.get(d.card_id) as any)?.element), [at])
        this.pendingDeath.delete(d.creature_id)
        this.sync()
        return
      }
      case Ev.EFFECT_RESOLVED:
        if (d.effect === 'scenario_changed' || d.effect === 'scenario_expired') { this.syncScenario(); return }
        if (d.effect === 'region_placed') {
          this.syncScenario()
          if (Array.isArray(d.cells)) this.flashCells(d.cells, hexColor(d.color) ?? 0xffffff)
          return
        }
        if (d.effect === 'stat_modifier' && d.creature_id) {
          const stats: [string, number][] = [['ATK corpo a corpo', d.atk], ['DEF', d.def], ['VEL', d.vel], ['Alcance', d.range]]
          const items = stats.filter(([, v]) => v).map(([icon, v]) => ({ icon, text: v > 0 ? `+${v}` : `−${-v}`, color: v > 0 ? BADGE_UP : BADGE_DOWN }))
          if (items.length) await this.badge(d.creature_id, items)
          this.refreshStatus(d.creature_id)
          return
        }
        if ((d.effect === 'class_effect_granted' || d.effect === 'class_effect_revoked') && d.creature_id) {
          const granted = d.effect === 'class_effect_granted'
          await this.badge(d.creature_id, [{ icon: CLASS_EFFECT_LABELS[d.class_effect] ?? 'Buff', text: granted ? '+' : '−', color: granted ? BADGE_UP : BADGE_DOWN }])
          this.refreshStatus(d.creature_id)
          return
        }
        this.showWide()
        // efeito em área (de qualquer jogador): as casas da área ficam destacadas da ativação até o
        // fim da animação do efeito
        const areaMark = this.markArea(d)
        {
          // efeito especial ativado (com ou sem casas atingidas): zoom mínimo até a última animação, a
          // carta apresentada no centro e, depois, a Ativação na origem (ou no avatar, numa magia)
          const activated = CARDS.get(d.card_id) as any
          if (!d.region && d.trigger !== undefined && activated) {
            this.holdWide = true
            if (CONFIG.ui_card_present_effect) {
              playEventSound('splash')
              await this.ctl.presentCard(activated.id)
            }
            await this.playActivation(activated, d.source_id ? this.creatureOrigin(d.source_id) : null, typeof d.owner === 'number' ? d.owner : -1)
          }
        }
        if ((Array.isArray(d.cells) && d.cells.length) || (Array.isArray(d.players) && d.players.length)) {
          const card = CARDS.get(d.card_id) as any
          this.flashCells(d.cells, ELEMENT_TINT[card?.element ?? 0] ?? 0xffffff)
          // até 8 casas ao mesmo tempo (uma área grande vira um mar de animações); cada passo da
          // sequência toca em todas elas e o próximo espera
          const cells = this.spotsOfCells((d.cells ?? []) as number[][]).slice(0, 8)
          // Ataque, Área e Projétil partem de quem ativou; numa magia, do avatar do invocador
          const origin = d.region ? null : d.source_id ? this.creatureOrigin(d.source_id) : typeof d.owner === 'number' ? this.summonerOrigin(d.owner) : null
          // Cumulativo: um golpe por escolha; a rodada k toca nos alvos que levaram mais de k golpes
          const rounds = Array.isArray(d.hits) && d.hits.length ? this.hitRounds(d.hits as number[][]) : [cells]
          let played = 0
          // invocadores atingidos: a mesma sequência no avatar, junto com a das criaturas
          const players: number[] = Array.isArray(d.players) && card?.effect_animation_enabled !== false ? d.players : []
          // cada invocador atingido: a sequência uma vez por golpe (Cumulativo: o mesmo invocador várias vezes)
          const perPlayer = [...new Set(players)].map(p => ({ p, n: players.filter(x => x === p).length }))
          const onAvatars = Promise.all(perPlayer.map(async ({ p, n }) => { for (let k = 0; k < n; k++) await this.playChainOnAvatar(card, p, origin, d.hit !== false && k === 0) }))
          // só o invocador foi atingido por um alvo único: nada a tocar no tabuleiro (área continua na área)
          const onlySummoner = d.hit === false && players.length > 0 && card?.special_effect?.pattern?.shape === TargetShape.SINGLE
          for (const spots of onlySummoner ? [] : rounds) {
            played += card?.effect_animation_enabled !== false ? await this.playChain(card, 'effect', spots, defaultChain('effect', card?.element), 0, undefined, origin, d.hit !== false, this.areaSpot(d.area, d.aim)) : 0
          }
          await onAvatars
          if (!played && !players.length) await this.wait(CONFIG.anim_effect_wait)
        }
        if (areaMark) this.fadeOut(areaMark)
        return
    }
  }

  /** Os passos da sequência da carta: os dela, com o padrão do elemento no lugar do 1º sem folha. */
  private chainSteps(card: any, kind: AnimKind, defaults: AnimStep[]): AnimStep[] {
    const own = animChain(card, kind)
    const steps: AnimStep[] = []
    if (own[0]?.animation) steps.push(own[0])
    else if (defaults.length) {
      const first = own[0]
      steps.push({ ...defaults[0], color: first?.color ?? defaults[0].color, tint: first?.tint ?? defaults[0].tint, mode: first?.mode ?? defaults[0].mode, sound: first?.sound ?? defaults[0].sound, aim: first?.aim ?? defaults[0].aim }, ...defaults.slice(1))
    }
    steps.push(...own.slice(1))
    return steps
  }

  /**
   * A sequência de efeito num invocador atingido: o avatar dele (o sprite no painel) é o alvo.
   * Ataque e Projétil voam de quem ativou até ele; os outros tipos tocam sobre o sprite.
   */
  private async playChainOnAvatar(card: any, player: number, origin: Origin | null, silent: boolean): Promise<void> {
    for (const step of this.chainSteps(card, 'effect', defaultChain('effect', card?.element))) {
      if (!step.animation) continue
      const mode = step.mode ?? await autoMode(step.animation)
      if ((mode === 'attack' || mode === 'projectile') && origin) {
        if (!silent) playSound(step.sound)
        const from = origin.avatar !== undefined ? this.avatarScreen(origin.avatar) : this.screenPoint(origin.point)
        await this.screen.fly(step, from, this.avatarScreen(player, step.aim ?? null), this.cellOnScreen())
      } else await this.playOnAvatar(player, [step], undefined, silent)
    }
  }

  /**
   * Toca a sequência de animações da carta, um passo depois do outro, em todos os pontos de cada vez.
   * O 1º passo sem folha usa `fallback` (a padrão do jogo) na `fallbackRow`; um passo sem cor usa
   * `defaultRow`. `reveal` dispara no meio do 1º passo. `origin` é de onde partem Ataque, Área e
   * Projétil (a criatura que agiu, ou o avatar numa magia). Devolve quantos passos tocaram.
   */
  private async playChain(card: any, kind: AnimKind, spots: Spot[], defaults: AnimStep[], defaultRow: number, reveal?: () => void, origin: Origin | null = null, perTarget = true, area: Spot | null = null): Promise<number> {
    // a sequência da carta; o 1º passo sem folha própria vira a sequência padrão do elemento (a cor,
    // a cor livre e o tipo que a carta escolheu nele valem para o 1º passo padrão)
    const steps = this.chainSteps(card, kind, defaults)
    let played = 0
    for (const [i, step] of steps.entries()) {
      const path = step.animation
      if (!path) continue
      const visual = await this.visualOf(path, isPixelFx(path) ? step.color : step.color ?? defaultRow, step.fps ?? CONFIG.anim_fps, step.tint ?? null)
      if (!visual) continue
      const mode = step.mode ?? await autoMode(path)
      playSound(step.sound)
      await this.playVisual(visual, mode, spots, origin, i === 0 && reveal ? 0.5 : -1, i === 0 ? reveal : undefined, perTarget, step.aim ?? null, step, area)
      played++
    }
    return played
  }

  /** Toca um passo avulso (efeito de classe, condição…) nos pontos. Sem folha, não toca nada. */
  private async playStep(step: AnimStep, spots: Spot[], origin: Origin | null = null): Promise<void> {
    if (!step.animation) return
    const visual = await this.visualOf(step.animation, step.color ?? (isPixelFx(step.animation) ? null : 0), step.fps ?? CONFIG.anim_fps, step.tint ?? null)
    if (!visual) return
    const mode = step.mode ?? await autoMode(step.animation)
    playSound(step.sound)
    await this.playVisual(visual, mode, spots, origin, -1, undefined, true, step.aim ?? null, step)
  }

  /** Uma sequência de passos (a morte padrão, por exemplo), um depois do outro. */
  private async playSteps(steps: AnimStep[], spots: Spot[], origin: Origin | null = null): Promise<void> {
    for (const step of steps) await this.playStep(step, spots, origin)
  }

  /**
   * Ativação do efeito especial: na criatura que ativou ou, numa magia (sem criatura), no avatar do
   * invocador. A sequência da carta, ou a padrão do elemento.
   */
  private async playActivation(card: any, origin: Origin | null, owner: number): Promise<void> {
    if (card?.activation_animation_enabled === false) return
    const own = animChain(card, 'activation')
    const defaults = defaultChain('activation', card?.element)
    const steps = own[0]?.animation ? own : [...(defaults.length ? [{ ...defaults[0], color: own[0]?.color ?? defaults[0].color, tint: own[0]?.tint ?? defaults[0].tint }, ...defaults.slice(1)] : []), ...own.slice(1)]
    if (!steps.some(s => s.animation)) return
    if (origin?.spot) {
      // na própria criatura (sempre sobre ela, qualquer que seja o tipo)
      for (const s of steps) if (s.animation) await this.playStep({ ...s, mode: 'target' }, [origin.spot])
      return
    }
    if (owner >= 0) await this.playOnAvatar(owner, steps)
  }

  /** Toca passos no avatar de um invocador (no painel), um depois do outro, e espera cada um. */
  private async playOnAvatar(player: number, steps: AnimStep[], badge?: SummonerFx['badge'], silent = false): Promise<void> {
    for (const [i, step] of steps.entries()) {
      if (!step.animation) continue
      if (!silent) playSound(step.sound)
      const last = i === steps.length - 1
      if (isPixelFx(step.animation)) {
        const mod = await loadPixelFx(pixelFxId(step.animation))
        const secs = (mod?.meta?.duration ?? 1) / Math.max(0.1, CONFIG.anim_pixelfx_speed)
        this.ctl.ui.summonerFx[player] = { key: ++this.fxKey, pixel: { id: pixelFxId(step.animation), color: step.color }, tint: step.tint ?? null, ...(last && badge ? { badge } : {}) }
        await this.wait(secs * 1000)
      } else {
        const rows = await this.sheetByPath(step.animation)
        const tinted = tintNumber(step.tint) !== null
        const row = tinted ? WHITE_ROW : step.color ?? 0
        const fps = Math.max(1, step.fps ?? CONFIG.anim_fps)
        const name = step.animation.split('/').pop()?.replace(/\.png$/i, '')
        this.ctl.ui.summonerFx[player] = { key: ++this.fxKey, src: `${FX_BASE}all/${name}.webp`, row, fps, tint: step.tint ?? null, ...(last && badge ? { badge } : {}) }
        await this.wait(((rows?.[row]?.length ?? 8) / fps) * 1000)
      }
    }
  }

  /**
   * Dano ao invocador por uma criatura morta: o Dano (Invocador) do elemento dela parte de onde ela
   * estava e vai até o avatar; só então a vida cai (e o selo aparece).
   */
  private async deathToSummoner(d: Record<string, any>): Promise<void> {
    const ext = Number(d.extent) || 1
    const spot = Array.isArray(d.cell) ? { x: d.cell[0] * WORLD, y: d.cell[1] * WORLD, extent: ext } : this.where(d.death_of)
    const steps = defaultChain('summoner_damage', d.element)
    if (spot && steps.length) {
      // por cima do tabuleiro e dos painéis, da casa da criatura até o avatar
      const from = this.screenPoint(this.centerOf(spot))
      for (const step of steps) { playSound(step.sound); await this.screen.fly(step, from, this.avatarScreen(d.player, step.aim), this.cellOnScreen()) }
    }
    await this.avatarDamage(d.player, d.amount, d.hp)
  }

  /**
   * O invocador sofreu dano: a animação de Dano padrão (Mestre › Animações › Condições › Dano) toca
   * no avatar, com o selo; a vida só cai depois dela.
   */
  private async avatarDamage(player: number, amount: number, hp?: number): Promise<void> {
    const badge = { icon: 'Dano', text: `−${amount}`, tone: 'down' as const }
    const step = effectAnim('statuses', DAMAGE_ANIM_ID)
    // Dano no avatar (com a marca) em paralelo: a vida nova aparece quando ele acaba
    if (step) {
      void this.playOnAvatar(player, [step], badge).then(() => { if (hp !== undefined && this.running) this.ctl.ui.hpShown[player] = hp })
      await this.wait(CONFIG.anim_badge_gap)
      return
    }
    this.ctl.ui.summonerFx[player] = { key: ++this.fxKey, badge }
    await this.wait(CONFIG.anim_summoner_hit)
    if (hp !== undefined) this.ctl.ui.hpShown[player] = hp
  }

  /** Um ponto do tabuleiro (unidades de mundo) em px da tela. */
  private screenPoint(p: Point): Point {
    const g = this.board.toGlobal(p)
    const r = (this.app.canvas as HTMLCanvasElement).getBoundingClientRect()
    return { x: r.left + g.x, y: r.top + g.y }
  }
  /** O tamanho de uma casa na tela, em px. */
  private cellOnScreen(): number {
    const a = this.board.toGlobal({ x: 0, y: 0 }), b = this.board.toGlobal({ x: WORLD, y: 0 })
    return Math.max(8, Math.abs(b.x - a.x))
  }
  /** O meio do avatar de um invocador na tela (ou além da borda do tabuleiro, se o painel não estiver lá). */
  private avatarScreen(player: number, side: AnimAim | null = null): Point {
    // o sprite do avatar (.cbw-sprite) é o alvo; sem ele, o quadro do avatar
    const el = document.querySelector(`.sa[data-seat="${player}"] .cbw-sprite`) ?? document.querySelector(`.sa[data-seat="${player}"]`)
    const r = el?.getBoundingClientRect()
    const o = aimOffset(side)
    if (r && r.width) return { x: r.left + r.width / 2 + o.x * r.width, y: r.top + r.height / 2 + o.y * r.height }
    return this.screenPoint(this.summonerOrigin(player).point)
  }

  /** O que tocar para uma animação: o efeito pixelfx ou a linha da folha (a cor livre tinge a Branca). */
  private async visualOf(path: string, color: number | null, fps: number, tint: string | null): Promise<Visual | null> {
    if (isPixelFx(path)) return { pixel: { id: pixelFxId(path), color, tint } }
    const sheet = await this.sheetByPath(path)
    if (!sheet) return null
    const tinted = tintNumber(tint)
    return { sheet, row: tinted !== null ? WHITE_ROW : color ?? 0, fps, tint: tinted }
  }

  /**
   * Toca uma animação conforme o tipo dela, em cada alvo (até 8), todos ao mesmo tempo:
   * - Ataque: partindo da origem, virada para cada alvo (sem alvo atingido, `perTarget` falso: uma
   *   vez só, virada para o meio da área);
   * - Área: como Alvo, mas uma vez só, sem virar, sobre a área escolhida (centrada nela, do tamanho dela);
   * - Projétil: um por alvo (até 8), voando da origem até ele;
   * - Alvo (e Status num passo avulso): sobre cada alvo, como sempre.
   * Sem origem conhecida, tudo toca sobre os alvos.
   */
  private async playVisual(v: Visual, mode: AnimMode, spots: Spot[], origin: Origin | null, midAt = -1, onMid?: () => void, perTarget = true, side: AnimAim | null = null, step: AnimStep | null = null, area: Spot | null = null): Promise<void> {
    const targets = spots.slice(0, 8)
    // Área: como Alvo, mas uma vez só, sem virar nem espelhar, sobre a área escolhida (centrada nela,
    // do tamanho dela); sem a área, sobre o alvo (vários: no meio deles). O Local não vale aqui
    if (mode === 'area' && (area || targets.length)) {
      const c = area ? null : this.centroid(targets)
      let at: Spot = area ?? (targets.length === 1 ? targets[0] : { x: c!.x - WORLD / 2, y: c!.y - WORLD / 2, extent: 1 })
      // Tipos › Área: do tamanho da área, ou de uma casa no centro dela
      if (CONFIG.anim_area_fit < 1 && at.extent > 1) { const m = this.centerOf(at); at = { x: m.x - WORLD / 2, y: m.y - WORLD / 2, extent: 1 } }
      const live = await this.makeLive(v, { look: this.creatureLookAt(at), flip: CONFIG.anim_area_flip >= 1 && this.facesLeftAt(at) })
      if (!live) { onMid?.(); return }
      this.placeOnSpot(live, at, null, { scale: CONFIG.anim_area_scale })
      this.fx.addChild(live.node)
      await this.runLive(live, { midAt, onMid })
      return
    }
    // partindo do avatar (magia): o painel fica por cima do tabuleiro, então Ataque e Projétil voam
    // numa camada por cima da tela, do avatar até cada alvo
    if (origin?.avatar !== undefined && step?.animation && targets.length && (mode === 'attack' || mode === 'projectile')) {
      const from = this.avatarScreen(origin.avatar)
      const ends = targets.map(t => this.screenPoint(this.hitPoint(t, side)))
      let fired = false
      const fireMid = () => { if (!fired) { fired = true; onMid?.() } }
      await Promise.all(ends.map(to => this.screen.fly(step, from, to, this.cellOnScreen()).then(fireMid)))
      fireMid()
      return
    }
    if (origin && targets.length && mode === 'attack') {
      // Ataque: um para cada alvo (sem alvo atingido: uma vez só, virada para o meio da área)
      // o ponto atingido em cada alvo (centro, ou uma borda do token)
      const points = targets.map(t => this.hitPoint(t, side))
      const each = perTarget && CONFIG.anim_attack_per_target >= 1
      const aims = each ? points : [{ x: points.reduce((n, p) => n + p.x, 0) / points.length, y: points.reduce((n, p) => n + p.y, 0) / points.length }]
      const rotate = CONFIG.anim_attack_rotate >= 1
      await this.forEachTarget(aims, CONFIG.anim_attack_parallel >= 1, async (to, j) => {
        if (Math.hypot(to.x - origin.point.x, to.y - origin.point.y) < 1) return
        const aim = this.aimFor(origin.point, to, rotate, CONFIG.anim_attack_flip >= 1)
        const live = await this.makeLive(v, { ...aim, look: origin.spot ? this.creatureLookAt(origin.spot) : null })
        if (!live) { if (j === 0) onMid?.(); return }
        // o golpe não passa da casa do alvo: no máximo até a borda de lá dela (alvo colado encolhe o efeito)
        const reach = 'pixel' in v && CONFIG.anim_attack_shrink >= 1 ? await effectReach(v.pixel.id) : 0
        const extent = each ? targets[j]?.extent ?? 1 : 1
        this.placeAtOrigin(live, origin, to, aim.angle ?? 0, reach, Math.hypot(to.x - origin.point.x, to.y - origin.point.y) + (WORLD * extent) / 2, rotate)
        live.node.scale.set(live.node.scale.x * CONFIG.anim_attack_scale, live.node.scale.y * CONFIG.anim_attack_scale)
        this.fx.addChild(live.node)
        await this.runLive(live, { midAt, onMid: j === 0 ? onMid : undefined })
      })
      return
    }
    if (origin && targets.length && mode === 'projectile') {
      // Tipos › Projétil: um por alvo, ou um só até o meio dos alvos
      const ends = CONFIG.anim_projectile_per_target >= 1 || targets.length === 1 ? targets.map(t => this.hitPoint(t, side)) : [this.centroid(targets)]
      const rotate = CONFIG.anim_projectile_rotate >= 1
      await this.forEachTarget(ends, CONFIG.anim_projectile_parallel >= 1, async (to, j) => {
        if (Math.hypot(to.x - origin.point.x, to.y - origin.point.y) < 1) return
        const aim = this.aimFor(origin.point, to, rotate, CONFIG.anim_projectile_flip >= 1)
        const live = await this.makeLive(v, aim)
        if (!live) { if (j === 0) onMid?.(); return }
        const size = WORLD * (origin.spot?.extent ?? 1)
        const k = (live.pixel ? size / (live.actorSize ?? PIXELFX_BODY) : (size * CONFIG.anim_sheet_scale) / FX_FRAME) * CONFIG.anim_projectile_scale
        live.node.scale.set(k)
        if (!live.pixel && aim.flip) live.node.scale.x *= -1
        live.node.position.set(origin.point.x, origin.point.y)
        this.fx.addChild(live.node)
        // com um ponto escolhido (Atingir), a ponta do projétil para nele; no Padrão, voa até o alvo como sempre
        const dist = Math.hypot(to.x - origin.point.x, to.y - origin.point.y)
        const tip = side && 'pixel' in v ? Math.min((await effectReach(v.pixel.id)) * k, dist * 0.9) : 0
        const end = { x: to.x - ((to.x - origin.point.x) / dist) * tip, y: to.y - ((to.y - origin.point.y) / dist) * tip }
        const time = Math.max(0.18, Math.hypot(end.x - origin.point.x, end.y - origin.point.y) / (WORLD * Math.max(0.5, CONFIG.anim_projectile_speed)))
        await this.runLive(live, { midAt, onMid: j === 0 ? onMid : undefined, move: { from: origin.point, to: end, time } })
      })
      return
    }
    // Alvo (e o que cai aqui sem origem): Tipos › Alvo
    let on: Spot[] = spots
    if (CONFIG.anim_target_per_target < 1 && spots.length > 1) { const c = this.centroid(spots); on = [{ x: c.x - WORLD / 2, y: c.y - WORLD / 2, extent: 1 }] }
    await this.forEachTarget(on, CONFIG.anim_target_parallel >= 1, async (at, j) => {
      const live = await this.makeLive(v, { look: this.creatureLookAt(at), flip: CONFIG.anim_target_flip >= 1 && this.facesLeftAt(at) })
      if (!live) { if (j === 0) onMid?.(); return }
      this.placeOnSpot(live, at, side, { fit: CONFIG.anim_target_fit_actor >= 1, scale: CONFIG.anim_target_scale })
      this.fx.addChild(live.node)
      await this.runLive(live, { midAt, onMid: j === 0 ? onMid : undefined })
    })
  }

  /** Toca para cada alvo: todos juntos ou um depois do outro (Mestre › Animações › Tipos). */
  private async forEachTarget<T>(list: T[], parallel: boolean, play: (item: T, j: number) => Promise<void>): Promise<void> {
    if (parallel) { await Promise.all(list.map(play)); return }
    for (const [j, item] of list.entries()) await play(item, j)
  }

  /** Giro e espelho para apontar de `from` para `to`: sem girar, só espelha para o lado do alvo. */
  private aimFor(from: Point, to: Point, rotate: boolean, flip: boolean): { angle?: number; flip: boolean } {
    if (rotate) { const a = this.aimFrom(from, to); return flip ? a : { angle: Math.atan2(to.y - from.y, to.x - from.x), flip: false } }
    return { flip: flip && to.x < from.x - 1e-6 }
  }

  /**
   * As casas de um efeito como alvos: a casa de uma criatura vira o corpo inteiro dela (o meio de um
   * 2x2 é o alvo), uma vez por criatura; casa vazia continua uma casa.
   */
  private spotsOfCells(cells: number[][]): Spot[] {
    const out: Spot[] = []
    const seen = new Set<number>()
    for (const [x, y] of cells) {
      const px = x * WORLD + WORLD / 2, py = y * WORLD + WORLD / 2
      let hit: [number, Token] | null = null
      for (const entry of this.tokenMap) {
        const t = entry[1], s = WORLD * t.extent
        if (px >= t.target.x && px < t.target.x + s && py >= t.target.y && py < t.target.y + s) { hit = entry; break }
      }
      if (hit) {
        if (seen.has(hit[0])) continue
        seen.add(hit[0])
        out.push({ x: hit[1].target.x, y: hit[1].target.y, extent: hit[1].extent })
      } else out.push({ x: x * WORLD, y: y * WORLD, extent: 1 })
    }
    return out
  }

  /** Golpes de um efeito Cumulativo em rodadas: a 1ª com cada alvo, a 2ª com quem levou 2 ou mais… */
  private hitRounds(hits: number[][]): Spot[][] {
    const count = new Map<string, { spot: Spot; n: number }>()
    for (const h of hits) {
      const spot = this.spotsOfCells([h])[0]
      if (!spot) continue
      const key = `${spot.x},${spot.y}`
      const entry = count.get(key)
      if (entry) entry.n++; else count.set(key, { spot, n: 1 })
    }
    const most = Math.max(0, ...[...count.values()].map(e => e.n))
    return Array.from({ length: most }, (_, k) => [...count.values()].filter(e => e.n > k).map(e => e.spot).slice(0, 8))
  }

  /** O ponto de um alvo que a animação atinge: o meio do token, ou o meio de uma das bordas. */
  private hitPoint(at: Spot, side: AnimAim | null | undefined): Point {
    const c = this.centerOf(at), o = aimOffset(side), s = WORLD * at.extent
    return { x: c.x + o.x * s, y: c.y + o.y * s }
  }

  /** A área de um efeito como um quadrado: centrado na casa mirada ou no meio da área, do lado dela. */
  private areaSpot(cells: unknown, aim?: unknown): Spot | null {
    if (!Array.isArray(cells) || !cells.length) return null
    // mirada (Cruz, Explosão, Quadrado): centrada na casa mirada, do tamanho da área em volta dela
    // (cortada na borda do tabuleiro, a área não desloca a animação para fora da mira)
    if (Array.isArray(aim) && aim.length === 2) {
      const [ax, ay] = aim as number[]
      const r = Math.max(0, ...(cells as number[][]).map(([x, y]) => Math.max(Math.abs(x - ax), Math.abs(y - ay))))
      const extent = 2 * r + 1
      return { x: (ax + 0.5) * WORLD - (extent * WORLD) / 2, y: (ay + 0.5) * WORLD - (extent * WORLD) / 2, extent }
    }
    // sem casa mirada (Pessoal, Linha, Cone, Tudo): centrada na área
    const xs = (cells as number[][]).map(c => c[0]), ys = (cells as number[][]).map(c => c[1])
    const x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, y0 = Math.min(...ys), y1 = Math.max(...ys) + 1
    const extent = Math.max(x1 - x0, y1 - y0)
    return { x: ((x0 + x1) / 2) * WORLD - (extent * WORLD) / 2, y: ((y0 + y1) / 2) * WORLD - (extent * WORLD) / 2, extent }
  }

  private centerOf(at: Spot): Point { const s = WORLD * at.extent; return { x: at.x + s / 2, y: at.y + s / 2 } }
  private centroid(spots: Spot[]): Point {
    const cs = spots.map(a => this.centerOf(a))
    return { x: cs.reduce((n, c) => n + c.x, 0) / cs.length, y: cs.reduce((n, c) => n + c.y, 0) / cs.length }
  }
  /**
   * O giro para um efeito que olha para a direita apontar de `from` para `to`. Para a esquerda ele é
   * espelhado em vez de virado de cabeça para baixo (o "para cima" do efeito continua para cima).
   */
  private aimFrom(from: Point, to: Point): { angle: number; flip: boolean } {
    const dx = to.x - from.x, dy = to.y - from.y
    if (Math.hypot(dx, dy) < 1e-6) return { angle: 0, flip: false }
    return dx < -1e-6 ? { angle: Math.atan2(-dy, -dx), flip: true } : { angle: Math.atan2(dy, dx), flip: false }
  }

  /** A origem numa criatura (onde o token está, ou estava). */
  private creatureOrigin(id: number): Origin | null {
    const spot = this.where(id)
    return spot ? { spot, point: this.centerOf(spot) } : null
  }
  /** A origem no invocador: o avatar dele no painel, trazido para o tabuleiro (ou além da borda dele). */
  private summonerOrigin(player: number): Origin {
    const el = document.querySelector(`.sa[data-seat="${player}"]`)
    const canvas = this.app.canvas as HTMLCanvasElement
    if (el && canvas) {
      const r = el.getBoundingClientRect(), c = canvas.getBoundingClientRect()
      if (r.width && c.width) {
        const p = this.board.toLocal({ x: r.left + r.width / 2 - c.left, y: r.top + r.height / 2 - c.top })
        return { spot: null, point: { x: p.x, y: p.y }, avatar: player }
      }
    }
    return { spot: null, point: { x: (WIDTH * WORLD) / 2, y: (player === 0 ? HEIGHT + 0.5 : -0.5) * WORLD }, avatar: player }
  }

  /** Prepara uma animação (efeito pixelfx desenhado ao vivo, ou folha), já girada se for o caso. */
  private async makeLive(v: Visual, o: { angle?: number; flip?: boolean; look?: { sprite: SpriteInfo; fill: number } | null; repeat?: boolean } = {}): Promise<Live | null> {
    if ('pixel' in v) {
      const run = await createPixelFx(v.pixel.id, v.pixel.color, {
        tint: v.pixel.tint, angle: o.angle, flip: o.flip, repeat: o.repeat, actor: o.look?.sprite ?? null, actorFill: o.look?.fill ?? 1,
      }).catch(() => null)
      if (!run || this.app.renderer == null) return null
      const texture = Texture.from(run.canvas)
      texture.source.scaleMode = 'nearest'
      const node = new Sprite(texture)
      node.anchor.set(run.anchor.x, run.anchor.y)
      const speed = Math.max(0.1, CONFIG.anim_pixelfx_speed)
      return {
        node, pixel: true, actorSize: run.actorSize, actorOffset: run.actorOffset, duration: run.duration / speed,
        step: dt => { const ended = run.step(dt * speed); texture.source.update(); return ended },
        destroy: () => { if (!node.destroyed) node.destroy(); texture.destroy(true) },
      }
    }
    const frames = v.sheet[Math.max(0, Math.min(FX_ROWS - 1, v.row))]
    if (!frames?.length) return null
    const anim = new AnimatedSprite(frames)
    anim.loop = !!o.repeat
    anim.animationSpeed = Math.max(1, v.fps) / 60
    if (v.tint !== null) anim.tint = v.tint
    anim.anchor.set(0.5)
    if (o.angle !== undefined) anim.rotation = o.flip ? -o.angle : o.angle
    let ended = false
    anim.onComplete = () => { ended = true }
    anim.play()
    return {
      node: anim, pixel: false, mirror: !!o.flip && o.angle === undefined, actorSize: null, actorOffset: { x: 0, y: 0 }, duration: frames.length / Math.max(1, v.fps),
      step: () => ended,
      destroy: () => { if (!anim.destroyed) anim.destroy() },
    }
  }

  /** Sobre um alvo: um efeito com personagem cobre o token (a criatura dele); o resto fica centrado. */
  private placeOnSpot(live: Live, at: Spot, side: AnimAim | null = null, opts: { fit?: boolean; scale?: number } = {}): void {
    const size = WORLD * at.extent
    const n = live.node
    const o = aimOffset(side)
    const k = opts.scale ?? 1
    if (live.pixel && live.actorSize && opts.fit !== false) {
      n.scale.set((size / live.actorSize) * k)
      n.position.set(at.x + size / 2, at.y + size)
    } else if (live.pixel) {
      n.anchor.set(0.5)
      n.scale.set(((size * CONFIG.anim_sheet_scale * CONFIG.anim_pixelfx_size) / Math.max(n.texture.width, n.texture.height)) * k)
      n.position.set(at.x + size / 2, at.y + size / 2)
    } else {
      n.scale.set(((size * CONFIG.anim_sheet_scale) / FX_FRAME) * k)
      n.position.set(at.x + size / 2, at.y + size / 2)
    }
    if (live.mirror) n.scale.x = -Math.abs(n.scale.x)
    // o ponto atingido: o meio do token, ou uma borda dele
    n.position.set(n.position.x + o.x * size, n.position.y + o.y * size)
  }

  /**
   * Na origem, virado para o alvo: o personagem do efeito (golpe) fica sobre a criatura de origem;
   * sem personagem (sopro, jato), o efeito sai da borda dela. Na escala do personagem do pixelfx.
   */
  private placeAtOrigin(live: Live, origin: Origin, to: Point, angle: number, reach = 0, limit = 0, rotate = true): void {
    const size = WORLD * (origin.spot?.extent ?? 1)
    const n = live.node, from = origin.point
    const len = Math.hypot(to.x - from.x, to.y - from.y) || 1
    const ux = (to.x - from.x) / len, uy = (to.y - from.y) / len
    if (live.pixel) {
      // `reach`: até onde o efeito desenha à frente; se passaria do alvo, encolhe para terminar nele
      let k = size / (live.actorSize ?? PIXELFX_BODY)
      const stop = limit > 0 ? limit : len
      if (reach > 0 && reach * k > stop) k = stop / reach
      n.scale.set(k)
      if (live.actorSize) n.position.set(from.x - live.actorOffset.x * k, from.y - live.actorOffset.y * k)
      else n.position.set(from.x + ux * size * 0.4, from.y + uy * size * 0.4)
    } else {
      n.scale.set((size * CONFIG.anim_sheet_scale) / FX_FRAME)
      n.rotation = rotate ? Math.atan2(uy, ux) : 0
      if (!rotate && live.mirror) n.scale.x = -Math.abs(n.scale.x)
      void angle
      n.position.set(from.x + ux * size * 0.6, from.y + uy * size * 0.6)
    }
  }

  /** Avança uma animação até acabar (ou chegar, se voa). `midAt` dispara `onMid` nessa fração. */
  private runLive(live: Live, o: { midAt?: number; onMid?: () => void; move?: { from: Point; to: Point; time: number } } = {}): Promise<void> {
    return new Promise(resolve => {
      let elapsed = 0, midDone = false, done = false
      const span = o.move ? o.move.time : live.duration
      const fireMid = () => { if (!midDone && o.onMid) { midDone = true; o.onMid() } }
      const tick = (t: { deltaMS: number }) => {
        const dt = t.deltaMS / 1000
        elapsed += dt
        if ((o.midAt ?? -1) >= 0 && elapsed >= span * (o.midAt ?? 0)) fireMid()
        const ended = live.step(dt)
        if (o.move) {
          const k = Math.min(1, elapsed / o.move.time)
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
          live.node.position.set(o.move.from.x + (o.move.to.x - o.move.from.x) * e, o.move.from.y + (o.move.to.y - o.move.from.y) * e)
          if (k >= 1) finish()
        } else if (ended) finish()
      }
      const finish = () => {
        if (done) return
        done = true
        fireMid()
        this.app.ticker.remove(tick)
        live.destroy()
        resolve()
      }
      this.app.ticker.add(tick)
      // reserva pelo relógio (aba em segundo plano): a fila não pode travar
      if (o.onMid) setTimeout(fireMid, span * 1000 * Math.max(0, o.midAt ?? 0) + 150)
      setTimeout(finish, span * 1000 + 800)
    })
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

  /** O sprite da criatura que ocupa exatamente esta área (e quanto do token ele ocupa). */
  private creatureLookAt(at: { x: number; y: number; extent: number }): { sprite: SpriteInfo; fill: number; flip: boolean } | null {
    for (const [id, t] of this.tokenMap) {
      if (t.target.x !== at.x || t.target.y !== at.y || t.extent !== at.extent) continue
      // pela carta do token: na morte, a criatura já saiu do motor, mas o corpo dela ainda é o personagem
      void id
      const sprite = this.spriteFor(t.cardId)
      if (!sprite) return null
      // o token desenha o sprite em escala inteira, centrado: o mesmo aqui
      const s = WORLD * t.extent, native = Math.max(sprite.w, sprite.h)
      return { sprite, fill: Math.min(1, (native * Math.max(1, Math.floor(s / native))) / s), flip: t.facing < 0 }
    }
    return null
  }

  /** O token neste lugar olha para a esquerda? (as animações sobre ele são espelhadas como ele) */
  private facesLeftAt(at: { x: number; y: number; extent: number }): boolean {
    for (const t of this.tokenMap.values()) if (t.target.x === at.x && t.target.y === at.y && t.extent === at.extent) return t.facing < 0
    // sem token ainda (invocação): pelo lado da criatura que está ali no motor
    const c = this.ctl.state.getCreatureAt({ x: Math.round(at.x / WORLD), y: Math.round(at.y / WORLD) })
    return !!c && !c.isObject && c.ownerIndex !== this.ctl.human
  }

  /** Vira o token para um lado (o sprite e as animações contínuas presas nele). */
  private turnToken(t: Token, facing: 1 | -1): void {
    if (t.facing === facing) return
    t.facing = facing
    this.sizeToken(t)
    // as condições em laço refazem espelhadas como o token
    const id = [...this.tokenMap].find(([, x]) => x === t)?.[0]
    if (id !== undefined && t.statusFx.size) { this.clearStatusFx(t); this.refreshStatus(id) }
  }

  private lungeAt(attackerId: number, target: { x: number; y: number; extent: number } | null): void {
    const t = this.tokenMap.get(attackerId)
    if (!t || !target) return
    const s = WORLD
    const ax = t.target.x + (t.extent * s) / 2, ay = t.target.y + (t.extent * s) / 2
    const bx = target.x + (target.extent * s) / 2, by = target.y + (target.extent * s) / 2
    // ao atacar, vira para o lado do alvo (alvo na mesma coluna: continua como está)
    if (Math.abs(bx - ax) > 1) this.turnToken(t, bx < ax ? -1 : 1)
    const len = Math.hypot(bx - ax, by - ay) || 1
    t.lunge = { dx: (bx - ax) / len, dy: (by - ay) / len, t: 0 }
  }

  /** O invocador não tem token: a fileira dele pisca e o golpe aparece na frente do atacante. */
  /**
   * Golpe no invocador: ele fica fora do tabuleiro, então a animação toca no avatar dele (no painel)
   * e o atacante investe para além da borda.
   */
  private async hitSummoner(player: number, amount: number, attackerId?: number, hp?: number): Promise<void> {
    const s = WORLD
    const beyond = player === 0 ? HEIGHT : -1
    const attacker = attackerId ? this.tokenMap.get(attackerId) : null
    const c = attackerId ? this.ctl.state.getCreature(attackerId) : null
    const card = c?.card as any
    // a sequência de ataque da criatura tem prioridade; sem folha própria, o ataque padrão do
    // elemento de quem bate (Mestre > Animações), como no ataque a outra criatura
    const el = c ? c.getAttackElement() : 0
    const defaults = defaultChain('attack', el)
    const steps = card?.attack_animation_enabled === false ? [] : card ? this.chainSteps(card, 'attack', defaults) : defaults
    const fallbackRow = defaultAnim('attack', el).color ?? RED_ROW
    if (attacker) this.lungeAt(attackerId!, { x: attacker.target.x, y: beyond * s, extent: 1 })
    let waited = false
    for (const step of steps) {
      if (!step.animation) continue
      const mode = step.mode ?? await autoMode(step.animation)
      playSound(step.sound)
      // projétil: voa do atacante até o avatar; os outros tipos tocam sobre o avatar
      if (mode === 'projectile' && attacker) {
        const from = this.creatureOrigin(attackerId!)
        if (from) await this.screen.fly(step, this.screenPoint(from.point), this.avatarScreen(player, step.aim), this.cellOnScreen())
        waited = true
        continue
      }
      const pixel = isPixelFx(step.animation) ? { id: pixelFxId(step.animation), color: step.color } : undefined
      const name = pixel ? undefined : step.animation.split('/').pop()?.replace(/\.png$/i, '')
      const tinted = tintNumber(step.tint) !== null
      const row = step.color ?? fallbackRow
      const fps = Math.max(1, step.fps ?? CONFIG.anim_fps)
      this.ctl.ui.summonerFx[player] = { key: ++this.fxKey, src: name ? `${FX_BASE}all/${name}.webp` : undefined, pixel, tint: step.tint ?? null, row: tinted ? WHITE_ROW : row, fps }
      let ms = 0
      if (pixel) ms = (((await loadPixelFx(pixel.id))?.meta?.duration ?? 1) / Math.max(0.1, CONFIG.anim_pixelfx_speed)) * 1000
      else ms = (((await this.sheetByPath(step.animation))?.[row]?.length ?? 0) / fps) * 1000
      await this.wait(waited ? ms : Math.max(CONFIG.anim_summoner_hit, ms))
      waited = true
    }
    await this.avatarDamage(player, amount, hp)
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

  /**
   * Destaca as casas de um efeito em área (Pessoal, Linha, Cone, Cruz, Explosão, Quadrado, Tudo),
   * na cor do elemento da carta. Devolve o desenho, que some quando o efeito termina.
   */
  private markArea(d: any): Graphics | null {
    if (d.region || !Array.isArray(d.area) || !d.area.length) return null
    const card = CARDS.get(d.card_id) as any
    const shape = card?.special_effect?.pattern?.shape
    if (shape === undefined || shape === TargetShape.SELF || shape === TargetShape.SINGLE) return null
    const color = ELEMENT_TINT[card?.element ?? 0] ?? 0xffffff, s = WORLD
    const g = new Graphics()
    for (const [x, y] of d.area as number[][]) g.rect(x * s + 2, y * s + 2, s - 4, s - 4).fill({ color, alpha: 0.28 }).stroke({ width: 2, color, alpha: 0.8 })
    this.areaLayer.addChild(g)
    return g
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
    this.weather?.step(dt / 1000)
    for (const t of this.tokenMap.values()) {
      for (const live of t.statusFx.values()) live?.step(dt / 1000)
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

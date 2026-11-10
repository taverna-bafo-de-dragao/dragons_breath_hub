// Campo de batalha em PixiJS: grade 16×12, zonas de invocação, realces, tokens animados e
// efeitos (números de dano, morte). Só desenha: as regras vêm do motor, via MatchController.
import { AnimatedSprite, Application, Assets, Container, Graphics, Rectangle, Sprite, Text, Texture } from 'pixi.js'
import { HEIGHT, WIDTH, cellKey } from '../engine/board'
import { Ev, type MatchEvent } from '../engine/actions'
import { DEPLOYMENT_ROWS, MatchManager } from '../engine/manager'
import { CARDS } from './setup'
import type { CreatureInstance } from '../engine/creature'
import type { Cell } from '../engine/types'
import type { Highlight, MatchController } from './controller'

export interface SpriteInfo { src: string; frames: number; w: number; h: number }

const COLORS = {
  bg: 0x0b0d11,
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
/** Tom de cada elemento para os realces de área (GameEnums.ELEMENT_TINTS). */
const ELEMENT_TINT: Record<number, number> = {
  0: 0xd9d9e0, 1: 0xff7326, 2: 0x4099ff, 3: 0x8cbf4d, 4: 0xccf2ff, 5: 0x99e6ff, 6: 0xffe64d,
  7: 0xfff7b3, 8: 0x734da6, 9: 0xcc66ff, 10: 0xff66bf, 11: 0xbfd933, 12: 0x7acc4d,
}
const MIN_ZOOM = 1
const MAX_ZOOM = 3

interface Token {
  lunge: { dx: number; dy: number; t: number } | null
  root: Container
  plate: Graphics
  body: Container
  atk: Text
  def: Text
  extent: number
  target: { x: number; y: number }
  owner: number
}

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
  cell = 48
  private ready = false
  private resizeObserver: ResizeObserver | null = null
  private sheets = new Map<SheetName, Texture[][]>()
  /** Câmera: zoom sobre o tamanho que cabe na tela, e deslocamento em px. */
  zoom = 1
  private pan = { x: 0, y: 0 }
  private fit = { cell: 48, x: 0, y: 0 }
  private pointers = new Map<number, { x: number; y: number }>()
  private gesture: { moved: boolean; startDist: number; startZoom: number; last: { x: number; y: number } } | null = null
  private listeners: [string, EventListener][] = []

  constructor(private host: HTMLElement, private ctl: MatchController, private spriteFor: (cardId: string) => SpriteInfo | null) {}

  async init(): Promise<void> {
    await this.app.init({ background: COLORS.bg, antialias: true, resolution: Math.min(2, window.devicePixelRatio || 1), autoDensity: true, width: 800, height: 600 })
    this.host.appendChild(this.app.canvas)
    this.board.addChild(this.grid, this.marks, this.hover, this.tokens, this.fx)
    this.app.stage.addChild(this.board)
    this.app.stage.eventMode = 'static'
    this.app.stage.on('pointermove', e => {
      const c = this.cellAt(e.global.x, e.global.y)
      const prev = this.ctl.ui.hover
      if (c?.x !== prev?.x || c?.y !== prev?.y) { this.ctl.ui.hover = c; this.drawHover() }
    })
    this.app.stage.on('pointerleave', () => { this.ctl.ui.hover = null; this.drawHover() })
    this.bindGestures(this.app.canvas)
    void this.loadSheets()
    this.app.ticker.add(t => this.tick(t.deltaMS))
    this.resizeObserver = new ResizeObserver(() => this.layout())
    this.resizeObserver.observe(this.host)
    this.ready = true
    this.layout()
  }

  destroy(): void {
    for (const [type, fn] of this.listeners) this.app.canvas.removeEventListener(type, fn)
    this.resizeObserver?.disconnect()
    this.ready = false
    this.app.destroy(true, { children: true })
  }

  /** Ajusta o tamanho da casa ao espaço disponível (o tabuleiro inteiro na tela no zoom 1). */
  private layout(): void {
    if (!this.ready) return
    const w = this.host.clientWidth, h = this.host.clientHeight
    if (!w || !h) return
    this.app.renderer.resize(w, h)
    this.app.stage.hitArea = new Rectangle(0, 0, w, h)
    const cell = Math.max(16, Math.floor(Math.min(w / WIDTH, h / HEIGHT)))
    this.fit = { cell, x: Math.floor((w - cell * WIDTH) / 2), y: Math.floor((h - cell * HEIGHT) / 2) }
    this.applyCamera(true)
  }

  /** Aplica zoom e deslocamento; com zoom, o arrasto para nas bordas do tabuleiro. */
  private applyCamera(redraw = false): void {
    const w = this.host.clientWidth, h = this.host.clientHeight
    const cell = Math.max(16, Math.round(this.fit.cell * this.zoom))
    const changed = cell !== this.cell
    this.cell = cell
    const bw = cell * WIDTH, bh = cell * HEIGHT
    // deslocamento a partir do centro: até metade do que sobra para fora da tela
    const clamp = (v: number, size: number, room: number) => (size <= room ? 0 : Math.max(-(size - room) / 2, Math.min((size - room) / 2, v)))
    this.pan.x = clamp(this.pan.x, bw, w)
    this.pan.y = clamp(this.pan.y, bh, h)
    this.board.x = Math.floor((w - bw) / 2 + this.pan.x)
    this.board.y = Math.floor((h - bh) / 2 + this.pan.y)
    if (changed || redraw) {
      this.drawGrid()
      this.sync(true)
    }
  }

  /** Zoom em torno de um ponto da tela (o ponto fica parado sob o dedo ou o cursor). */
  setZoom(z: number, at?: { x: number; y: number }): void {
    const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z))
    if (Math.abs(next - this.zoom) < 1e-3) return
    const w = this.host.clientWidth, h = this.host.clientHeight
    const p = at ?? { x: w / 2, y: h / 2 }
    const k = next / this.zoom
    this.pan.x = (this.pan.x - (p.x - w / 2)) * k + (p.x - w / 2)
    this.pan.y = (this.pan.y - (p.y - h / 2)) * k + (p.y - h / 2)
    this.zoom = next
    this.applyCamera()
  }

  resetCamera(): void { this.zoom = 1; this.pan = { x: 0, y: 0 }; this.applyCamera() }

  /** Toque/clique, arrasto (com zoom), pinça e roda do mouse, direto no canvas. */
  private bindGestures(canvas: HTMLCanvasElement): void {
    canvas.style.touchAction = 'none'
    const local = (e: PointerEvent | WheelEvent) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
    const on = (type: string, fn: (e: any) => void, opts?: AddEventListenerOptions) => { canvas.addEventListener(type, fn, opts); this.listeners.push([type, fn]) }
    const spread = () => { const [a, b] = [...this.pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y) }
    on('pointerdown', (e: PointerEvent) => {
      const p = local(e)
      this.pointers.set(e.pointerId, p)
      if (this.pointers.size === 1) this.gesture = { moved: false, startDist: 0, startZoom: this.zoom, last: p }
      else if (this.pointers.size === 2 && this.gesture) { this.gesture.moved = true; this.gesture.startDist = spread(); this.gesture.startZoom = this.zoom }
    })
    on('pointermove', (e: PointerEvent) => {
      if (!this.pointers.has(e.pointerId) || !this.gesture) return
      const p = local(e)
      this.pointers.set(e.pointerId, p)
      if (this.pointers.size >= 2) {
        const pts = [...this.pointers.values()]
        const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 }
        if (this.gesture.startDist > 0) this.setZoom(this.gesture.startZoom * spread() / this.gesture.startDist, mid)
        return
      }
      const dx = p.x - this.gesture.last.x, dy = p.y - this.gesture.last.y
      if (!this.gesture.moved && Math.hypot(dx, dy) < 8) return
      if (this.zoom > MIN_ZOOM) {
        this.gesture.moved = true
        this.pan.x += dx; this.pan.y += dy
        this.gesture.last = p
        this.applyCamera()
      }
    })
    const end = (e: PointerEvent) => {
      if (!this.pointers.has(e.pointerId)) return
      const p = local(e)
      this.pointers.delete(e.pointerId)
      if (this.pointers.size === 0) {
        if (this.gesture && !this.gesture.moved) {
          const c = this.cellAt(p.x, p.y)
          if (c) this.ctl.clickCell(c)
        }
        this.gesture = null
      }
    }
    on('pointerup', end)
    on('pointercancel', (e: PointerEvent) => { this.pointers.delete(e.pointerId); if (!this.pointers.size) this.gesture = null })
    on('wheel', (e: WheelEvent) => { e.preventDefault(); this.setZoom(this.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), local(e)) }, { passive: false })
    on('dblclick', () => this.resetCamera())
  }

  private cellAt(x: number, y: number): Cell | null {
    const cx = Math.floor((x - this.board.x) / this.cell)
    const cy = Math.floor((y - this.board.y) / this.cell)
    if (cx < 0 || cy < 0 || cx >= WIDTH || cy >= HEIGHT) return null
    return { x: cx, y: cy }
  }

  private drawGrid(): void {
    const g = this.grid, s = this.cell
    g.clear()
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
      g.rect(x * s + 1, y * s + 1, s - 2, s - 2).fill((x + y) % 2 ? COLORS.cellA : COLORS.cellB)
    }
    // zonas de invocação: as 4 linhas de cada lado, com uma borda discreta na cor do dono
    const mineTop = (this.ctl.human === 0 ? HEIGHT - DEPLOYMENT_ROWS : 0) * s
    const theirsTop = (this.ctl.human === 0 ? 0 : HEIGHT - DEPLOYMENT_ROWS) * s
    g.rect(0, mineTop, WIDTH * s, DEPLOYMENT_ROWS * s).fill({ color: COLORS.mine, alpha: 0.035 })
    g.rect(0, theirsTop, WIDTH * s, DEPLOYMENT_ROWS * s).fill({ color: COLORS.theirs, alpha: 0.035 })
    g.rect(0.5, mineTop + 0.5, WIDTH * s - 1, DEPLOYMENT_ROWS * s - 1).stroke({ width: 1, color: COLORS.mine, alpha: 0.25 })
    g.rect(0.5, theirsTop + 0.5, WIDTH * s - 1, DEPLOYMENT_ROWS * s - 1).stroke({ width: 1, color: COLORS.theirs, alpha: 0.25 })
    g.rect(0, 0, WIDTH * s, HEIGHT * s).stroke({ width: 2, color: COLORS.line })
  }

  private drawMarks(): void {
    const g = this.marks, s = this.cell
    g.clear()
    for (const [key, kind] of this.ctl.highlights()) {
      const x = key % 1000, y = Math.floor(key / 1000)
      const h = HIGHLIGHT[kind]
      g.rect(x * s + 1, y * s + 1, s - 2, s - 2).fill({ color: h.color, alpha: h.alpha })
      if (h.border) g.rect(x * s + 2, y * s + 2, s - 4, s - 4).stroke({ width: 1.5, color: h.color, alpha: 0.7 })
    }
    const sel = this.ctl.selectedCreature()
    if (sel) {
      const e = sel.getExtent()
      g.roundRect(sel.anchor.x * s - 1, sel.anchor.y * s - 1, e * s + 2, e * s + 2, 6).stroke({ width: 3, color: 0xffffff, alpha: 0.9 })
    }
  }

  private drawHover(): void {
    const g = this.hover, s = this.cell
    g.clear()
    const c = this.ctl.ui.hover
    if (!c) return
    g.rect(c.x * s + 1, c.y * s + 1, s - 2, s - 2).stroke({ width: 2, color: COLORS.hover, alpha: 0.5 })
  }

  // --- tokens ------------------------------------------------------------------------------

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
    const plate = new Graphics()
    const body = new Container()
    const style = { fontFamily: FONT, fontWeight: '800' as const, fontSize: 13, fill: 0xffffff }
    const atk = new Text({ text: '', style: { ...style, fill: 0xffd2cb } })
    const def = new Text({ text: '', style: { ...style, fill: 0xd2efff } })
    root.addChild(plate, body, atk, def)
    this.tokens.addChild(root)
    const t: Token = { lunge: null, root, plate, body, atk, def, extent: c.getExtent(), target: { x: 0, y: 0 }, owner: c.ownerIndex }
    void this.framesFor(c.card.id).then(frames => {
      if (!frames || root.destroyed) return
      const sprite = frames.length > 1 ? new AnimatedSprite(frames) : new Sprite(frames[0])
      if (sprite instanceof AnimatedSprite) { sprite.animationSpeed = 0.09; sprite.play() }
      body.addChild(sprite)
      this.sizeToken(t)
    })
    return t
  }

  /** Faixa de baixo do token (selos de ATK/DEF e barra de vida), em px. */
  private stripHeight(): number { return Math.max(13, Math.round(this.cell * 0.3)) }

  private sizeToken(t: Token): void {
    const s = this.cell * t.extent
    const sprite = t.body.children[0] as Sprite | undefined
    if (sprite) {
      // pixel art: escala inteira quando cabe; senão, a maior que caiba acima da faixa
      const room = s - this.stripHeight() - 4
      const native = Math.max(sprite.texture.width, sprite.texture.height)
      const whole = Math.floor(room / native)
      sprite.scale.set(whole >= 2 ? whole : room / native)
      sprite.x = Math.floor((s - sprite.width) / 2)
      sprite.y = Math.max(2, Math.floor((room - sprite.height) / 2) + 2)
    }
  }

  private drawToken(t: Token, c: CreatureInstance): void {
    const s = this.cell * t.extent
    const mine = c.ownerIndex === this.ctl.human
    const color = mine ? COLORS.mine : COLORS.theirs
    const strip = this.stripHeight()
    const fs = Math.max(10, Math.round(strip * 0.78))
    t.plate.clear()
    t.plate.roundRect(2, 2, s - 4, s - 4, 6).fill({ color: 0x0b0d11, alpha: 0.6 }).stroke({ width: 2, color, alpha: 0.9 })
    // faixa de baixo: selo de ATK (vermelho) à esquerda, DEF (azul) à direita, vida no meio
    t.atk.text = String(c.getAtk())
    t.def.text = String(Math.max(0, c.currentDef))
    t.atk.style.fontSize = fs
    t.def.style.fontSize = fs
    const badge = (x: number, w: number, fill: number) => t.plate.roundRect(x, s - strip - 2, w, strip, 3).fill({ color: fill, alpha: 0.95 })
    const aw = Math.max(strip, t.atk.width + 6), dw = Math.max(strip, t.def.width + 6)
    badge(3, aw, 0x5a1712)
    badge(s - 3 - dw, dw, 0x0f3550)
    t.atk.x = 3 + (aw - t.atk.width) / 2; t.atk.y = s - strip - 2 + (strip - t.atk.height) / 2
    t.def.x = s - 3 - dw + (dw - t.def.width) / 2; t.def.y = t.atk.y
    const ratio = Math.max(0, Math.min(1, c.currentDef / c.getMaxDef()))
    const bx = 3 + aw + 2, bw = s - 6 - aw - dw - 4
    if (bw > 4) {
      t.plate.rect(bx, s - strip / 2 - 3, bw, 3).fill({ color: 0x000000, alpha: 0.7 })
      t.plate.rect(bx, s - strip / 2 - 3, bw * ratio, 3).fill(ratio > 0.5 ? 0x5fcf5a : ratio > 0.25 ? 0xf2c230 : 0xff5a4f)
    }
    t.root.alpha = c.summonedThisTurn && c.ownerIndex === this.ctl.state.activePlayer ? 0.7 : 1
    this.sizeToken(t)
  }

  /** Relê o estado do motor: cria, move e remove tokens; repinta realces. */
  sync(instant = false): void {
    if (!this.ready) return
    const alive = new Set<number>()
    for (const c of this.ctl.state.getCreatures()) {
      alive.add(c.instanceId)
      let t = this.tokenMap.get(c.instanceId)
      if (!t || t.extent !== c.getExtent()) {
        if (t) t.root.destroy({ children: true })
        t = this.makeToken(c)
        this.tokenMap.set(c.instanceId, t)
        instant = true
        t.root.x = c.anchor.x * this.cell
        t.root.y = c.anchor.y * this.cell
      }
      t.target = { x: c.anchor.x * this.cell, y: c.anchor.y * this.cell }
      if (instant) { t.root.x = t.target.x; t.root.y = t.target.y }
      this.drawToken(t, c)
    }
    for (const [id, t] of this.tokenMap) {
      if (alive.has(id)) continue
      // guarda onde estava: o número do golpe que a matou ainda precisa aparecer ali
      this.lastSeen.set(id, { x: t.target.x, y: t.target.y, extent: t.extent })
      this.tokenMap.delete(id)
      this.fadeOut(t.root)
    }
    this.drawMarks()
    this.drawHover()
    this.playFx(this.ctl.pendingFx.splice(0))
  }

  // --- efeitos visuais --------------------------------------------------------------------

  private floats: { node: Text; life: number }[] = []
  private fading: Container[] = []

  private playFx(events: MatchEvent[]): void {
    for (const e of events) {
      const d = e.data
      switch (e.type) {
        case Ev.CREATURE_DAMAGED: if (d.amount > 0) this.floatAtCreature(d.creature_id, `−${d.amount}`, 0xff6b5e); break
        case Ev.CREATURE_HEALED: this.floatAtCreature(d.creature_id, `+${d.amount}`, 0x8be04e); break
        case Ev.STATUS_APPLIED: if (d.status) this.floatAtCreature(d.creature_id, d.label, 0xf2c230, 14); break
        case Ev.CREATURE_SUMMONED: this.sheetAtCreature('summon', d.creature_id, this.rowFor(d.card_id)); break
        case Ev.CREATURE_ATTACKED: {
          const attacker = this.ctl.state.getCreature(d.attacker_id)
          this.lungeAt(d.attacker_id, this.where(d.defender_id))
          const el = attacker ? attacker.getAttackElement() : (CARDS.get(d.attacker_card_id) as any)?.element ?? 0
          this.sheetAtCreature('attack', d.defender_id, el ? ELEMENT_ROW[el] ?? RED_ROW : RED_ROW)
          break
        }
        case Ev.SUMMONER_DAMAGED: this.hitSummoner(d.player, d.attacker_id); break
        case Ev.CREATURE_DIED: this.sheetAtCreature('death', d.creature_id, this.rowFor(d.card_id)); break
        case Ev.EFFECT_RESOLVED:
          if (Array.isArray(d.cells) && d.cells.length) this.flashCells(d.cells, ELEMENT_TINT[(CARDS.get(d.card_id) as any)?.element ?? 0] ?? 0xffffff)
          break
      }
    }
  }

  private rowFor(cardId: string): number { return ELEMENT_ROW[(CARDS.get(cardId) as any)?.element ?? 0] ?? 5 }

  private where(id: number): { x: number; y: number; extent: number } | null {
    const t = this.tokenMap.get(id)
    return t ? { x: t.target.x, y: t.target.y, extent: t.extent } : this.lastSeen.get(id) ?? null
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

  /** Toca uma folha de efeito centrada numa área do tabuleiro (em px do tabuleiro). */
  private playSheet(name: SheetName, row: number, at: { x: number; y: number; extent: number }, scale = 1.5): void {
    const frames = this.sheets.get(name)?.[Math.max(0, Math.min(FX_ROWS - 1, row))]
    if (!frames?.length) return
    const anim = new AnimatedSprite(frames)
    anim.loop = false
    anim.animationSpeed = 15 / 60
    anim.anchor.set(0.5)
    const size = this.cell * at.extent
    anim.scale.set((size * scale) / FX_FRAME)
    anim.x = at.x + size / 2
    anim.y = at.y + size / 2
    anim.onComplete = () => anim.destroy()
    this.fx.addChild(anim)
    anim.play()
  }

  private sheetAtCreature(name: SheetName, id: number, row: number): void {
    const at = this.where(id)
    if (at) this.playSheet(name, row, at)
  }

  private lungeAt(attackerId: number, target: { x: number; y: number; extent: number } | null): void {
    const t = this.tokenMap.get(attackerId)
    if (!t || !target) return
    const s = this.cell
    const ax = t.target.x + (t.extent * s) / 2, ay = t.target.y + (t.extent * s) / 2
    const bx = target.x + (target.extent * s) / 2, by = target.y + (target.extent * s) / 2
    const len = Math.hypot(bx - ax, by - ay) || 1
    t.lunge = { dx: (bx - ax) / len, dy: (by - ay) / len, t: 0 }
  }

  /** O invocador não tem token: a fileira dele pisca e o golpe aparece na frente do atacante. */
  private hitSummoner(player: number, attackerId?: number): void {
    const row = MatchManager.summonerRow(player)
    const s = this.cell
    const g = new Graphics()
    g.rect(0, row * s, WIDTH * s, s).fill({ color: 0xff5a4f, alpha: 0.35 })
    this.fx.addChild(g)
    this.flashes.push({ node: g, life: 500, total: 500 })
    const attacker = attackerId ? this.tokenMap.get(attackerId) : null
    if (attacker) {
      const c = this.ctl.state.getCreature(attackerId!)
      this.lungeAt(attackerId!, { x: attacker.target.x, y: row * s, extent: 1 })
      this.playSheet('attack', c ? ELEMENT_ROW[c.getAttackElement()] ?? RED_ROW : RED_ROW, { x: attacker.target.x + ((attacker.extent - 1) * s) / 2, y: row * s, extent: 1 })
    }
  }

  private flashes: { node: Graphics; life: number; total: number }[] = []

  private flashCells(cells: number[][], color: number): void {
    const g = new Graphics(), s = this.cell
    for (const [x, y] of cells) g.rect(x * s + 2, y * s + 2, s - 4, s - 4).fill({ color, alpha: 0.45 }).stroke({ width: 2, color, alpha: 0.9 })
    this.fx.addChild(g)
    this.flashes.push({ node: g, life: 650, total: 650 })
  }

  private lastSeen = new Map<number, { x: number; y: number; extent: number }>()

  private floatAtCreature(id: number, text: string, color: number, size = 20): void {
    const at = this.where(id)
    if (!at) return
    const node = new Text({ text, style: { fontFamily: FONT, fontWeight: '800', fontSize: size, fill: color, stroke: { color: 0x000000, width: 4 } } })
    const s = this.cell * at.extent
    node.x = at.x + s / 2 - node.width / 2
    node.y = at.y + s / 3
    this.fx.addChild(node)
    this.floats.push({ node, life: 900 })
  }

  private fadeOut(node: Container): void { this.fading.push(node) }

  private tick(dt: number): void {
    for (const t of this.tokenMap.values()) {
      t.root.x += (t.target.x - t.root.x) * Math.min(1, dt / 90)
      t.root.y += (t.target.y - t.root.y) * Math.min(1, dt / 90)
      if (t.lunge) {
        // investida: vai e volta em 260 ms, um terço de casa na direção do alvo
        t.lunge.t += dt
        const k = Math.sin(Math.PI * Math.min(1, t.lunge.t / 260)) * this.cell * 0.35
        t.root.x = t.target.x + t.lunge.dx * k
        t.root.y = t.target.y + t.lunge.dy * k
        if (t.lunge.t >= 260) { t.lunge = null; t.root.x = t.target.x; t.root.y = t.target.y }
      }
    }
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i]
      f.life -= dt
      f.node.alpha = Math.max(0, f.life / f.total)
      if (f.life <= 0) { f.node.destroy(); this.flashes.splice(i, 1) }
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i]
      f.life -= dt
      f.node.y -= dt * 0.035
      f.node.alpha = Math.min(1, f.life / 300)
      if (f.life <= 0) { f.node.destroy(); this.floats.splice(i, 1) }
    }
    for (let i = this.fading.length - 1; i >= 0; i--) {
      const n = this.fading[i]
      n.alpha -= dt / 400
      n.scale.set(n.scale.x * (1 - dt / 2000))
      if (n.alpha <= 0) { n.destroy({ children: true }); this.fading.splice(i, 1) }
    }
  }
}

export { cellKey }

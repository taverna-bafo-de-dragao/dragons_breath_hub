// Animações que saem do tabuleiro: uma camada transparente por cima da tela inteira (do tabuleiro
// e dos painéis), onde um efeito voa de um ponto a outro em px da tela — da criatura morta até o
// avatar do invocador, por exemplo. O canvas do tabuleiro termina na borda dele; esta camada não.
import { CONFIG } from '../engine/config'
import { createPixelFx, effectReach, isPixelFx, pixelFxId } from './pixelfx'
import type { AnimStep } from './animChain'

const FX_BASE = './games/card-brawl-web/fx/'
const FX_FRAME = 64
/** Altura do personagem padrão do pixelfx: a escala que casa o efeito com uma casa do tabuleiro. */
const PIXELFX_BODY = 38

type Point = { x: number; y: number }

export class ScreenFx {
  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private flights = new Set<(now: number) => void>()
  private raf = 0
  private last = 0

  /** A camada (criada na primeira vez), do tamanho da janela. */
  private layer(): CanvasRenderingContext2D {
    if (!this.canvas) {
      const c = document.createElement('canvas')
      c.className = 'cb-screen-fx'
      c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:60;image-rendering:pixelated'
      document.body.appendChild(c)
      this.canvas = c
      this.ctx = c.getContext('2d')!
    }
    const dpr = window.devicePixelRatio || 1
    const w = Math.round(window.innerWidth * dpr), h = Math.round(window.innerHeight * dpr)
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h }
    this.ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.ctx!.imageSmoothingEnabled = false
    return this.ctx!
  }

  private loop = (now: number) => {
    const ctx = this.layer()
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    for (const f of [...this.flights]) f(now)
    this.raf = this.flights.size ? requestAnimationFrame(this.loop) : 0
    if (!this.flights.size) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  }
  private start(): void { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop) } }

  /**
   * Um passo de animação voando de `from` a `to` (px da tela), virado para o destino, na escala de
   * uma casa de `cellPx`. Efeito pixelfx em laço durante o voo; folha do jogo, quadro a quadro.
   */
  async fly(step: AnimStep, from: Point, to: Point, cellPx: number): Promise<void> {
    if (!step.animation) return
    const full = Math.hypot(to.x - from.x, to.y - from.y)
    if (full < 1) return
    // com um ponto escolhido (Atingir), a ponta do efeito para nele; no Padrão, voa até o destino
    if (step.aim && isPixelFx(step.animation)) {
      const tip = Math.min((await effectReach(pixelFxId(step.animation))) * (cellPx / PIXELFX_BODY), full * 0.9)
      to = { x: to.x - ((to.x - from.x) / full) * tip, y: to.y - ((to.y - from.y) / full) * tip }
    }
    const dist = Math.hypot(to.x - from.x, to.y - from.y)
    const time = Math.max(0.35, dist / (Math.max(1, cellPx) * Math.max(0.5, CONFIG.anim_projectile_speed)))
    const angle = Math.atan2(to.y - from.y, to.x - from.x)
    const left = to.x < from.x
    let draw: (ctx: CanvasRenderingContext2D, dt: number) => void
    if (isPixelFx(step.animation)) {
      const run = await createPixelFx(pixelFxId(step.animation), step.color ?? null, { tint: step.tint ?? null, repeat: true })
      if (!run) return
      const k = cellPx / (run.actorSize ?? PIXELFX_BODY)
      const speed = Math.max(0.1, CONFIG.anim_pixelfx_speed)
      draw = (ctx, dt) => {
        run.step(dt * speed)
        ctx.drawImage(run.canvas, -run.anchor.x * run.width * k, -run.anchor.y * run.height * k, run.width * k, run.height * k)
      }
    } else {
      const name = step.animation.split('/').pop()!.replace(/\.png$/i, '')
      const img = new Image()
      img.src = `${FX_BASE}all/${name}.webp`
      await new Promise(r => { img.onload = r; img.onerror = r })
      if (!img.width) return
      const frames = Math.max(1, Math.floor(img.width / FX_FRAME))
      const row = step.tint ? 5 : step.color ?? 0
      const fps = Math.max(1, step.fps ?? CONFIG.anim_fps)
      const size = cellPx * CONFIG.anim_sheet_scale
      let t = 0
      draw = (ctx, dt) => {
        t += dt
        const f = Math.floor(t * fps) % frames
        ctx.drawImage(img, f * FX_FRAME, row * FX_FRAME, FX_FRAME, FX_FRAME, -size / 2, -size / 2, size, size)
      }
    }
    return new Promise(resolve => {
      let elapsed = 0, prev = performance.now(), done = false
      const flight = (now: number) => {
        const dt = Math.min(0.1, (now - prev) / 1000)
        prev = now
        elapsed += dt
        const p = Math.min(1, elapsed / time)
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
        const ctx = this.ctx!
        ctx.save()
        ctx.translate(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e)
        ctx.rotate(angle)
        // indo para a esquerda, o efeito vira de ponta-cabeça ao girar: espelha para o "para cima" ficar em cima
        if (left) ctx.scale(1, -1)
        draw(ctx, dt)
        ctx.restore()
        if (p >= 1) finish()
      }
      const finish = () => {
        if (done) return
        done = true
        this.flights.delete(flight)
        resolve()
      }
      this.flights.add(flight)
      this.start()
      // reserva pelo relógio (aba em segundo plano): a fila não pode travar
      setTimeout(finish, time * 1000 + 600)
    })
  }

  destroy(): void {
    if (this.raf) cancelAnimationFrame(this.raf)
    this.flights.clear()
    this.canvas?.remove()
    this.canvas = null
  }
}

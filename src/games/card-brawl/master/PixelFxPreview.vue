<script setup lang="ts">
// Prévia de um efeito pixelfx como o jogo o desenha: a cor escolhida vira a paleta, e o efeito toca
// em laço (uma passada, uma pausa curta, de novo). O botão recomeça com outra semente.
import { onBeforeUnmount, ref, watch } from 'vue'
import { RotateCcw, Play, Pause } from 'lucide-vue-next'
import { createPixelFx, spriteFrame, type ActorSprite, type PixelFxRun } from '../play/pixelfx'
import { img, loadWiki, wiki } from '../data.js'
import { CONFIG } from '../engine/config'

const props = withDefaults(defineProps<{ id: string; color?: number | null; size?: number; tint?: string | null }>(), { color: null, size: 160, tint: null })

const canvas = ref<HTMLCanvasElement | null>(null)
const playing = ref(true)
let run: PixelFxRun | null = null
let raf = 0
let last = 0
let pauseUntil = 0
let token = 0
// efeitos sobre um personagem tocam sobre uma criatura de exemplo (no jogo, a do token)
const EXAMPLE = 'halfling_bard'
let actor: ActorSprite | null = null
let actorImage: HTMLCanvasElement | null = null

function draw(): void {
  const c = canvas.value
  if (!c || !run) return
  const ctx = c.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, c.width, c.height)
  const k = Math.min(c.width / run.width, c.height / run.height)
  const w = run.width * k, h = run.height * k
  const x = (c.width - w) / 2, y = (c.height - h) / 2
  if (run.actorSize && actorImage) {
    const side = run.actorSize * k
    ctx.drawImage(actorImage, x + run.anchor.x * w - side / 2, y + run.anchor.y * h - side, side, side)
  }
  ctx.drawImage(run.canvas, x, y, w, h)
}
async function start(): Promise<void> {
  const mine = ++token
  if (!actor) {
    await loadWiki()
    const sp = (wiki.byId as Record<string, any>)[EXAMPLE]?.sprite as ActorSprite | undefined
    actor = sp ? { ...sp, src: img(sp.src) } : null
    const frame = actor ? await spriteFrame(actor, 64) : null
    if (frame) {
      actorImage = document.createElement('canvas')
      actorImage.width = actorImage.height = 64
      actorImage.getContext('2d')!.putImageData(frame, 0, 0)
    }
  }
  const r = await createPixelFx(props.id, props.color ?? null, { tint: props.tint, actor })
  if (mine !== token) return
  run = r
  last = performance.now()
  draw()
}
function frame(now: number): void {
  raf = requestAnimationFrame(frame)
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  if (!run || !playing.value || now < pauseUntil) return
  if (run.step(dt * Math.max(0.1, CONFIG.anim_pixelfx_speed))) {
    pauseUntil = now + 500
    void start()
  }
  draw()
}
const restart = () => { pauseUntil = 0; void start() }
const toggle = () => { playing.value = !playing.value; last = performance.now() }

watch(() => [props.id, props.color, props.tint], restart, { immediate: true })
raf = requestAnimationFrame(frame)
onBeforeUnmount(() => { cancelAnimationFrame(raf); token++ })
</script>

<template>
  <div class="anim">
    <canvas ref="canvas" :width="size" :height="size" class="anim-canvas"></canvas>
    <div class="anim-bar">
      <button :title="playing ? 'Pausar' : 'Tocar'" @click="toggle"><component :is="playing ? Pause : Play" :size="14" /></button>
      <button title="Recomeçar" @click="restart"><RotateCcw :size="14" /></button>
    </div>
  </div>
</template>

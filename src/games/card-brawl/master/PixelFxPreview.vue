<script setup lang="ts">
// Prévia de um efeito pixelfx como o jogo o desenha: a cor escolhida vira a paleta, e o efeito toca
// em laço (uma passada, uma pausa curta, de novo). O botão recomeça com outra semente.
import { onBeforeUnmount, ref, watch } from 'vue'
import { RotateCcw, Play, Pause } from 'lucide-vue-next'
import { createPixelFx, type PixelFxRun } from '../play/pixelfx'
import { CONFIG } from '../engine/config'

const props = withDefaults(defineProps<{ id: string; color?: number | null; size?: number; tint?: string | null }>(), { color: null, size: 160, tint: null })

const canvas = ref<HTMLCanvasElement | null>(null)
const playing = ref(true)
let run: PixelFxRun | null = null
let raf = 0
let last = 0
let pauseUntil = 0
let token = 0

function draw(): void {
  const c = canvas.value
  if (!c || !run) return
  const ctx = c.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, c.width, c.height)
  const k = Math.min(c.width / run.width, c.height / run.height)
  const w = run.width * k, h = run.height * k
  ctx.drawImage(run.canvas, (c.width - w) / 2, (c.height - h) / 2, w, h)
}
async function start(): Promise<void> {
  const mine = ++token
  const r = await createPixelFx(props.id, props.color ?? null, { tint: props.tint })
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

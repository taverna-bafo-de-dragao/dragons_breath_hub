<script setup lang="ts">
// O clima da Masmorra: um efeito da pasta weather do pixelfx em laço, cobrindo a tela da exploração
// (como o clima do cenário cobre o tabuleiro), na opacidade de "Clima do cenário" (Configurações).
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { CONFIG } from '../../engine/config'
import { createPixelFx, type PixelFxRun } from '../pixelfx'

const props = defineProps<{ weather: { id: string; color: number | null; tint: string | null } | null }>()
const canvas = ref<HTMLCanvasElement | null>(null)
let run: PixelFxRun | null = null
let token = 0
let raf = 0
let last = 0
let fallback: ReturnType<typeof setInterval> | null = null

async function start(): Promise<void> {
  const mine = ++token
  run = null
  const w = props.weather
  if (!w) return
  const r = await createPixelFx(w.id, w.color, { tint: w.tint })
  if (mine === token) run = r
}
function tick(now: number): void {
  const dt = Math.min(0.1, (now - (last || now)) / 1000)
  last = now
  const c = canvas.value
  if (!c) return
  const box = c.parentElement
  if (box && (c.width !== box.clientWidth || c.height !== box.clientHeight)) { c.width = box.clientWidth; c.height = box.clientHeight }
  const ctx = c.getContext('2d')!
  ctx.clearRect(0, 0, c.width, c.height)
  if (!run) return
  // o efeito em laço recomeça sozinho; a escala cobre a tela inteira, sem distorcer
  if (run.step(dt * Math.max(0.1, CONFIG.anim_pixelfx_speed ?? 1))) { void start(); return }
  ctx.imageSmoothingEnabled = false
  const k = Math.max(c.width / run.width, c.height / run.height)
  ctx.drawImage(run.canvas, (c.width - run.width * k) / 2, (c.height - run.height * k) / 2, run.width * k, run.height * k)
}
function frame(now: number): void { raf = requestAnimationFrame(frame); tick(now) }
watch(() => props.weather && `${props.weather.id}|${props.weather.color}|${props.weather.tint}`, () => void start(), { immediate: true })
onMounted(() => {
  raf = requestAnimationFrame(frame)
  fallback = setInterval(() => { const now = performance.now(); if (now - last > 250) tick(now) }, 120)
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); if (fallback) clearInterval(fallback); token++ })
</script>

<template>
  <canvas v-if="weather" ref="canvas" class="wl" :style="{ opacity: CONFIG.anim_weather_alpha }" aria-hidden="true"></canvas>
</template>

<style scoped>
.wl { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; image-rendering: pixelated; z-index: 4; }
</style>

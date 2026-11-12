<script setup lang="ts">
// Toca uma folha de animação do Godot como o jogo: quadros de 64×64 da linha da cor escolhida,
// no FPS da carta. Dá para pausar e avançar quadro a quadro.
import { onBeforeUnmount, ref, watch } from 'vue'
import { Play, Pause, SkipBack, SkipForward, Repeat } from 'lucide-vue-next'

const props = withDefaults(defineProps<{ src: string; frames: number; row?: number; fps?: number; size?: number; tint?: string | null }>(), { row: 0, fps: 15, size: 160, tint: null })
const FRAME = 64

const canvas = ref<HTMLCanvasElement | null>(null)
const frame = ref(0)
const playing = ref(true)
const loop = ref(true)
let image: HTMLImageElement | null = null
let timer: ReturnType<typeof setInterval> | null = null

function draw(): void {
  const c = canvas.value
  if (!c || !image?.complete) return
  const ctx = c.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, c.width, c.height)
  // cor livre: a linha Branca multiplicada pela cor, mantendo a transparência do quadro
  const row = props.tint ? 5 : props.row
  ctx.drawImage(image, frame.value * FRAME, row * FRAME, FRAME, FRAME, 0, 0, c.width, c.height)
  if (props.tint) {
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = props.tint
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.globalCompositeOperation = 'destination-in'
    ctx.drawImage(image, frame.value * FRAME, row * FRAME, FRAME, FRAME, 0, 0, c.width, c.height)
    ctx.globalCompositeOperation = 'source-over'
  }
}
function tick(): void {
  if (frame.value + 1 >= props.frames) {
    if (loop.value) frame.value = 0
    else { playing.value = false; restart() }
  } else frame.value++
  draw()
}
function restart(): void {
  if (timer) clearInterval(timer)
  timer = playing.value ? setInterval(tick, 1000 / Math.max(1, props.fps)) : null
}
function step(d: number): void {
  playing.value = false
  restart()
  frame.value = (frame.value + d + props.frames) % props.frames
  draw()
}
const toggle = () => { playing.value = !playing.value; restart() }

watch(() => props.src, src => {
  frame.value = 0
  image = new Image()
  image.onload = draw
  image.src = src
}, { immediate: true })
watch(() => [props.row, props.fps, props.tint], () => { restart(); draw() })
watch(canvas, draw)
restart()
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <div class="anim">
    <canvas ref="canvas" :width="size" :height="size" class="anim-canvas"></canvas>
    <div class="anim-bar">
      <button title="Quadro anterior" @click="step(-1)"><SkipBack :size="14" /></button>
      <button :title="playing ? 'Pausar' : 'Tocar'" @click="toggle"><Pause v-if="playing" :size="14" /><Play v-else :size="14" /></button>
      <button title="Próximo quadro" @click="step(1)"><SkipForward :size="14" /></button>
      <button :class="{ on: loop }" title="Repetir" @click="loop = !loop"><Repeat :size="14" /></button>
    </div>
  </div>
</template>

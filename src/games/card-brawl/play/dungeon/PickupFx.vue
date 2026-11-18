<script setup lang="ts">
// Um pickup do pixelfx do tamanho de uma casa do mapa (itens e chaves da Masmorra): em laço, ou uma
// vez só (`once`, o brilho de pegar o item), avisando com `done`.
import { onBeforeUnmount, ref, watch } from 'vue'
import { createPixelFx, type PixelFxRun } from '../pixelfx'

const props = withDefaults(defineProps<{ id: string; tint?: string | null; size?: number; once?: boolean }>(), { tint: null, size: 40, once: false })
const emit = defineEmits<{ (e: 'done'): void }>()
const canvas = ref<HTMLCanvasElement | null>(null)
let run: PixelFxRun | null = null
let raf = 0
let last = 0
let token = 0

async function start(): Promise<void> {
  const mine = ++token
  const r = await createPixelFx(props.id, null, { tint: props.tint })
  if (mine !== token) return
  run = r
}
function frame(now: number): void {
  raf = requestAnimationFrame(frame)
  const dt = Math.min(0.1, (now - (last || now)) / 1000)
  last = now
  const c = canvas.value
  if (!c || !run) return
  if (run.step(dt)) {
    if (props.once) { run = null; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); emit('done'); return }
    void start()
    return
  }
  const ctx = c.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, c.width, c.height)
  const k = Math.min(c.width / run.width, c.height / run.height)
  ctx.drawImage(run.canvas, (c.width - run.width * k) / 2, (c.height - run.height * k) / 2, run.width * k, run.height * k)
}
watch(() => [props.id, props.tint], () => void start(), { immediate: true })
raf = requestAnimationFrame(frame)
onBeforeUnmount(() => { cancelAnimationFrame(raf); token++ })
</script>

<template>
  <canvas ref="canvas" :width="size * 2" :height="size * 2" :style="{ width: size + 'px', height: size + 'px' }" class="pfx"></canvas>
</template>

<style scoped>
.pfx { image-rendering: pixelated; pointer-events: none; }
</style>

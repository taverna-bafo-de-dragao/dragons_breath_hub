<script setup lang="ts">
// Um número que "conta": gira por valores aleatórios (do mesmo tamanho) e para no valor certo.
// `delay` atrasa o começo (para os números de uma tela pararem um depois do outro).
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { CONFIG } from '../engine/config'

const props = withDefaults(defineProps<{ value: number; delay?: number; prefix?: string }>(), { delay: 0, prefix: '' })
const shown = ref<string>('')
let timer: ReturnType<typeof setInterval> | null = null
let start: ReturnType<typeof setTimeout> | null = null
let stop: ReturnType<typeof setTimeout> | null = null

const fmt = (n: number) => props.prefix + String(n)
function random(): number {
  const v = Math.abs(props.value)
  const digits = Math.max(1, String(Math.round(v)).length)
  const n = Math.floor(Math.random() * Math.pow(10, digits))
  return props.value < 0 ? -n : n
}
onMounted(() => {
  shown.value = fmt(0)
  start = setTimeout(() => {
    timer = setInterval(() => { shown.value = fmt(random()) }, 45)
    stop = setTimeout(() => { if (timer) clearInterval(timer); timer = null; shown.value = fmt(props.value) }, Math.max(0, CONFIG.ui_result_count))
  }, props.delay)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer); if (start) clearTimeout(start); if (stop) clearTimeout(stop) })
</script>

<template><span class="count-up">{{ shown }}</span></template>

<script setup lang="ts">
// A carta comprada: aparece de costas sobre o Baralho, vira (flip) e voa até o lugar dela na mão.
// Fica por cima de tudo (teleportada para o body), em pixels da tela; a carta na mão só aparece
// quando ela chega (`done`). Tempos: Mestre › Configurações › Animações.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { CONFIG } from '../engine/config'
import GameCard from './GameCard.vue'
import CardBack from './CardBack.vue'

export interface Box { x: number; y: number; w: number; h: number }
const props = defineProps<{ id: string; from: Box; to: Box }>()
const emit = defineEmits<{ (e: 'done'): void }>()

const CARD_W = 136
const el = ref<HTMLElement | null>(null)
const flip = ref<HTMLElement | null>(null)
let finished = false
let guard = 0
const finish = () => { if (finished) return; finished = true; window.clearTimeout(guard); emit('done') }

onMounted(async () => {
  const flipMs = Math.max(0, CONFIG.anim_draw_flip), flyMs = Math.max(0, CONFIG.anim_draw_fly)
  // aba em segundo plano: a animação pode não andar; a carta chega mesmo assim
  guard = window.setTimeout(finish, flipMs + flyMs + 600)
  const box = el.value, card = flip.value
  if (!box || !card || !box.animate) { finish(); return }
  try {
    await card.animate([{ transform: 'translateY(0) rotateY(180deg)' }, { transform: 'translateY(-10%) rotateY(90deg)', offset: 0.5 }, { transform: 'translateY(0) rotateY(0deg)' }],
      { duration: flipMs, easing: 'ease-out', fill: 'forwards' }).finished
    const { from, to } = props
    const k = to.w / from.w
    await box.animate([{ transform: 'translate(0, 0) scale(1)' }, { transform: `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(${k})` }],
      { duration: flyMs, easing: 'cubic-bezier(.3, .7, .3, 1)', fill: 'forwards' }).finished
  } catch { /* cancelada: termina igual */ }
  finish()
})
onBeforeUnmount(() => window.clearTimeout(guard))
</script>

<template>
  <div ref="el" class="dfl" :style="{ left: from.x + 'px', top: from.y + 'px', width: from.w + 'px', height: from.h + 'px', '--k': from.w / CARD_W }">
    <div ref="flip" class="dfl-flip">
      <div class="dfl-face dfl-back"><CardBack :width="CARD_W" /></div>
      <div class="dfl-face dfl-front"><GameCard :id="id" /></div>
    </div>
  </div>
</template>

<style scoped>
.dfl { --cb: #8be04e; --foe: #ff5a4f; position: fixed; z-index: 60; pointer-events: none; transform-origin: 0 0; perspective: 900px; }
.dfl-flip { position: absolute; inset: 0; transform-style: preserve-3d; transform: rotateY(180deg); }
/* cada face é uma carta da mão (136 × 216) reduzida para o tamanho dela na tela */
.dfl-face { position: absolute; left: 0; top: 0; width: 136px; height: 216px; transform-origin: 0 0; backface-visibility: hidden; }
.dfl-front { transform: scale(var(--k)); }
.dfl-front :deep(.gc) { height: 216px; box-shadow: 4px 4px 0 #000; }
.dfl-back { transform: scale(var(--k)) translateX(136px) rotateY(180deg); transform-origin: 0 0; }
</style>

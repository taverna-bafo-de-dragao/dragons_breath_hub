<script setup lang="ts">
// O verso de uma carta: o mesmo na mão do oponente, no Baralho e na carta vencida virando no
// resultado. `width` em px (a altura segue a proporção da carta, 136 × 216); sem largura, ocupa o pai.
import { computed } from 'vue'

const props = withDefaults(defineProps<{ width?: number | null }>(), { width: null })
const style = computed(() => (props.width ? { width: props.width + 'px', height: Math.round((props.width * 216) / 136) + 'px', '--k': props.width / 136 } : {}))
</script>

<template>
  <span class="cback" :class="{ fill: !width }" :style="style" aria-hidden="true">
    <span class="cback-frame"><img :src="'./games/card-brawl-web/emblem-pixel.png'" alt="" /></span>
  </span>
</template>

<style scoped>
.cback { --k: 1; position: relative; display: block; flex: none; box-sizing: border-box; border: calc(2px * var(--k) + 1px) solid #000; border-radius: calc(6px * var(--k) + 1px); background: repeating-linear-gradient(45deg, #1a2414 0 calc(8px * var(--k)), #0b0d11 calc(8px * var(--k)) calc(16px * var(--k))); box-shadow: inset 0 0 0 calc(2px * var(--k)) var(--cb, #8be04e); overflow: hidden; }
.cback.fill { position: absolute; inset: 0; width: auto; height: auto; }
.cback-frame { position: absolute; inset: 9%; display: grid; place-items: center; border: max(1px, calc(1px * var(--k))) solid color-mix(in srgb, var(--cb, #8be04e) 45%, transparent); border-radius: calc(4px * var(--k)); background: radial-gradient(circle, rgba(139, 224, 78, .14), transparent 70%); }
.cback-frame img { width: 62%; image-rendering: pixelated; filter: drop-shadow(0 calc(2px * var(--k)) 0 #000); }
</style>

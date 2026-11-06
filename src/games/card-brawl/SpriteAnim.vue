<script setup>
// Animação de uma tira horizontal de sprites (pixel art), como o token da criatura no tabuleiro.
import { computed } from 'vue'
import { img } from './data.js'
const props = defineProps({ sprite: Object, scale: { type: Number, default: 6 }, fps: { type: Number, default: 6 } })
const style = computed(() => {
  const s = props.sprite, k = props.scale
  return {
    width: s.w * k + 'px', height: s.h * k + 'px',
    backgroundImage: `url("${img(s.src)}")`,
    backgroundSize: `${s.w * s.frames * k}px ${s.h * k}px`,
    '--end': `${-s.w * s.frames * k}px`,
    animation: `cbw-strip ${s.frames / props.fps}s steps(${s.frames}) infinite`
  }
})
</script>

<template><span class="cbw-sprite" :style="style" role="img" aria-label="Animação do token"></span></template>

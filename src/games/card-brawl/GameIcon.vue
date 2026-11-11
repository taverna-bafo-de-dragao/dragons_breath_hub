<script setup>
// Ícone do Card Brawl Tactics pelo nome (ver icons.ts), no padrão do HUB: SVG na cor do elemento.
import { computed } from 'vue'
import { gameIcon } from './icons'

const props = defineProps({ name: String, size: { type: [Number, String], default: 16 }, color: String })
const def = computed(() => gameIcon(props.name))
</script>

<template>
  <svg v-if="def" class="gi" :viewBox="`0 0 ${def.w ?? 24} ${def.h ?? 24}`" :width="size" :height="size" :style="{ width: size + 'px', height: size + 'px', color: color || def.color || null }" role="img" :aria-label="name"><path fill="currentColor" :d="def.path" /></svg>
</template>

<style>
.gi { flex: none; display: inline-block; vertical-align: middle; }
</style>

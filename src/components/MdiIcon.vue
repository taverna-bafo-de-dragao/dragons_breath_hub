<script setup>
import { computed } from 'vue'
import { PATHS } from '../core/icons.js'

const props = defineProps({ name: String, size: { type: [Number, String], default: 20 }, color: String })
const p = computed(() => PATHS[props.name])
const vb = computed(() => typeof p.value === 'object' ? `0 0 ${p.value.w} ${p.value.h}` : '0 0 24 24')
const d = computed(() => typeof p.value === 'object' ? p.value.d : p.value)
</script>

<template>
  <svg v-if="p" class="mi" :viewBox="vb" :width="size" :height="size" :style="{ width: size + 'px', height: size + 'px', color: color || null }" aria-hidden="true"><path fill="currentColor" :d="d" /></svg>
</template>

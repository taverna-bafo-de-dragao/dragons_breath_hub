<script setup>
import { computed } from 'vue'
import { store } from '../core/store.js'

const style = computed(() => {
  const t = store.tip
  if (!t) return {}
  const w = Math.min(340, window.innerWidth - 20)
  let left = Math.max(10, Math.min(t.x - w / 2, window.innerWidth - w - 10))
  const below = t.y + 10
  const style = { left: left + 'px' }
  if (below + 220 > window.innerHeight && t.top > 240) style.bottom = (window.innerHeight - t.top + 10) + 'px'
  else style.top = below + 'px'
  return style
})
</script>

<template>
  
    <div v-if="store.tip" class="tip" :class="store.tip.kind" :style="style" v-html="store.tip.html" role="tooltip"></div>
  
</template>

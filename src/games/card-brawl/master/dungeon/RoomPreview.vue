<script setup lang="ts">
// Desenho de uma sala: as casas da forma (a mesma geometria das áreas de efeito) no raio dado.
import { computed } from 'vue'
import { TargetShape } from '../../engine/enums'
import { blastCells, coneCells, crossCells, squareCells } from '../../engine/targeting'

const props = withDefaults(defineProps<{ shape: number; radius: number; size?: number; color?: string }>(), { size: 150, color: '#8be04e' })
const cells = computed(() => {
  const r = Math.max(1, props.radius)
  const o = { x: 0, y: 0 }
  switch (props.shape) {
    case TargetShape.SQUARE: return squareCells(o, 2 * r + 1)
    case TargetShape.BLAST: return blastCells(o, r)
    case TargetShape.CROSS: return crossCells(o, r)
    case TargetShape.CONE: return coneCells(o, { x: 0, y: 1 }, r)
    default: return [o]
  }
})
const box = computed(() => {
  const xs = cells.value.map(c => c.x), ys = cells.value.map(c => c.y)
  const minX = Math.min(...xs), minY = Math.min(...ys)
  const w = Math.max(...xs) - minX + 1, h = Math.max(...ys) - minY + 1
  return { minX, minY, w, h, side: Math.max(w, h) }
})
</script>

<template>
  <figure class="rp">
    <svg :width="size" :height="size" :viewBox="`${box.minX - (box.side - box.w) / 2 - 0.5} ${box.minY - (box.side - box.h) / 2 - 0.5} ${box.side + 1} ${box.side + 1}`" aria-hidden="true">
      <rect v-for="c in cells" :key="c.x + ':' + c.y" :x="c.x + 0.06" :y="c.y + 0.06" width="0.88" height="0.88" :fill="color" fill-opacity="0.75" />
    </svg>
    <figcaption>{{ cells.length }} casas · {{ box.w }}×{{ box.h }}</figcaption>
  </figure>
</template>

<style scoped>
.rp { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.rp svg { background: #0b0d11; border: 1px solid var(--line-2); border-radius: 3px; }
.rp figcaption { font: 600 12px var(--font-ui); color: var(--ink-3); }
</style>

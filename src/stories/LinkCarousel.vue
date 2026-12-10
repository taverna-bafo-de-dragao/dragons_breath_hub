<script setup lang="ts">
// Carrossel de páginas (Vínculos, Contém, Organizações vinculadas, Mencionado em): um cartão por página
// com o ícone, o nome e o rótulo (do vínculo, ou de como ela cita esta). Rola na horizontal (arrastar, roda ou setas); as setas somem quando tudo cabe.
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import PageIcon from './PageIcon.vue'
import { pageBadge } from './ui'
import type { Page } from './types'

const props = defineProps<{ items: { page: Page; label: string }[]; base: string }>()
const track = ref<HTMLElement | null>(null)
const canPrev = ref(false)
const canNext = ref(false)
function update() {
  const t = track.value
  if (!t) return
  canPrev.value = t.scrollLeft > 2
  canNext.value = t.scrollLeft + t.clientWidth < t.scrollWidth - 2
}
const go = (dir: number) => track.value?.scrollBy({ left: dir * track.value.clientWidth * 0.8, behavior: 'smooth' })
let ro: ResizeObserver | null = null
onMounted(() => {
  update()
  if (typeof ResizeObserver !== 'undefined' && track.value) { ro = new ResizeObserver(update); ro.observe(track.value) }
})
onBeforeUnmount(() => ro?.disconnect())
watch(() => props.items.length, () => nextTick(update))
</script>

<template>
  <div class="hs-car">
    <button v-show="canPrev || canNext" type="button" class="hs-car-btn" :disabled="!canPrev" aria-label="Anteriores" @click="go(-1)"><ChevronLeft :size="18" /></button>
    <ul ref="track" class="hs-car-track" @scroll.passive="update">
      <li v-for="(it, i) in items" :key="i">
        <RouterLink class="hs-car-card" :to="`${base}/${it.page.id}`" :title="`${it.label}: ${it.page.title}`">
          <span class="hs-car-ic"><PageIcon :page="it.page" /></span>
          <b>{{ it.page.title }}</b>
          <small v-if="it.label">{{ it.label }}</small>
          <span class="hs-badge">{{ pageBadge(it.page) }}</span>
        </RouterLink>
      </li>
    </ul>
    <button v-show="canPrev || canNext" type="button" class="hs-car-btn" :disabled="!canNext" aria-label="Próximos" @click="go(1)"><ChevronRight :size="18" /></button>
  </div>
</template>

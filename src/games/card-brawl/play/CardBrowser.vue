<script setup lang="ts">
// Navegador de cartas da coleção e do construtor de baralho: busca por nome, faixa de Nível e os
// 10 filtros do Godot. Mostra as cartas aos poucos (são mais de mil) e marca as cópias.
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-vue-next'
import { FILTER_AXES, byLevelThenName, queryCards, type FilterAxis } from '../engine/economy/query'
import type { CardData } from '../engine/types'
import GameCard from './GameCard.vue'
import { CARDS } from './setup'

const props = withDefaults(defineProps<{
  /** Cópias por carta (na coleção: as que tem; no construtor: as que sobram). */
  count: (id: string) => number
  ownedOnly?: boolean
  /** Mostrar cartas com contagem zero (apagadas). */
  showMissing?: boolean
  selected?: string
}>(), { ownedOnly: false, showMissing: true, selected: '' })
const emit = defineEmits<{ (e: 'pick', id: string): void }>()

const PAGE = 48
const q = reactive({ name: '', minLvl: 0, maxLvl: 20, filters: {} as Partial<Record<FilterAxis, number>> })
const open = ref(false)
const shown = ref(PAGE)
const sentinel = ref<HTMLElement | null>(null)

const results = computed<CardData[]>(() => {
  const list = queryCards(CARDS.all(), { name: q.name, minLvl: q.minLvl, maxLvl: q.maxLvl, filters: q.filters, ownedOnly: props.ownedOnly }, props.count)
  return (props.showMissing ? list : list.filter(c => props.count(c.id) > 0)).sort(byLevelThenName)
})
const visible = computed(() => results.value.slice(0, shown.value))
const active = computed(() => Object.values(q.filters).filter(v => v !== undefined && v >= 0).length)
watch(() => [q.name, q.minLvl, q.maxLvl, JSON.stringify(q.filters), props.ownedOnly], () => { shown.value = PAGE })

function setFilter(key: FilterAxis, raw: string): void {
  const v = Number(raw)
  if (v < 0) delete q.filters[key]
  else q.filters[key] = v
}
function clear(): void { q.name = ''; q.minLvl = 0; q.maxLvl = 20; q.filters = {} }

let io: IntersectionObserver | null = null
onMounted(() => {
  io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting) && shown.value < results.value.length) shown.value += PAGE
  }, { rootMargin: '400px' })
  if (sentinel.value) io.observe(sentinel.value)
})
onBeforeUnmount(() => io?.disconnect())
</script>

<template>
  <section class="cbx">
    <div class="cbx-bar">
      <label class="cbx-search"><Search :size="16" /><input v-model="q.name" type="search" placeholder="Buscar carta…" /></label>
      <label class="cbx-lvl">Nível <input v-model.number="q.minLvl" type="number" min="0" max="20" /> a <input v-model.number="q.maxLvl" type="number" min="0" max="20" /></label>
      <button class="cb-btn" :class="{ on: open || active }" @click="open = !open"><SlidersHorizontal :size="15" /> Filtros<span v-if="active"> ({{ active }})</span></button>
      <button class="cb-btn ghost" title="Limpar filtros" @click="clear"><RotateCcw :size="15" /></button>
      <slot name="bar" />
      <span class="cbx-count">{{ results.length }} carta(s)</span>
    </div>
    <div v-if="open" class="cbx-filters">
      <select v-for="axis in FILTER_AXES" :key="axis.key" :value="q.filters[axis.key] ?? -1" @change="setFilter(axis.key, ($event.target as HTMLSelectElement).value)">
        <option :value="-1">{{ axis.any }}</option>
        <option v-for="(label, value) in axis.labels" :key="value" :value="value">{{ label }}</option>
      </select>
    </div>
    <ul class="cbx-grid">
      <li v-for="c in visible" :key="c.id" :class="{ missing: count(c.id) <= 0, chosen: selected === c.id }">
        <button class="cbx-card" @click="emit('pick', c.id)">
          <GameCard :id="c.id" />
          <span v-if="count(c.id) > 0" class="cbx-qty">×{{ count(c.id) }}</span>
        </button>
      </li>
    </ul>
    <p v-if="!results.length" class="cbx-empty">Nenhuma carta com esses filtros.</p>
    <div ref="sentinel" class="cbx-sentinel"></div>
  </section>
</template>

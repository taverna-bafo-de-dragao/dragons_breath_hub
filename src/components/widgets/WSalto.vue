<script setup>
import { ref, computed } from 'vue'
import { modOf } from '../../core/dice.js'
const pot = ref(12)
const run = ref(true)
const fmt = n => n.toFixed(2).replace(/\.?0+$/, '').replace('.', ',')
const dist = computed(() => (0.3 * (pot.value || 0)) * (run.value ? 1 : 0.5))
const alt = computed(() => Math.max(0, 0.3 * (3 + modOf(pot.value || 0))) * (run.value ? 1 : 0.5))
</script>

<template>
  <div class="w-row">
    <label>Valor de Potência <input type="number" min="1" max="30" v-model.number="pot" /></label>
    <label><input type="checkbox" v-model="run" /> Com 3 m de corrida</label>
  </div>
  <div class="w-row" style="gap:30px">
    <span class="w-out">{{ fmt(dist) }} m<small>distância</small></span>
    <span class="w-out">{{ fmt(alt) }} m<small>altura</small></span>
  </div>
</template>

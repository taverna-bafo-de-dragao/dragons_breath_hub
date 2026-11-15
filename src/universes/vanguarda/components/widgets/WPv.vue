<script setup>
import { ref, computed } from 'vue'
import { archetypes } from '../../lib/book.js'
import { modOf, fmtMod } from '../../../../core/dice.js'
const dieOf = a => Number(String(a?.ficha['Matriz de Vitalidade'] || 'd8').replace(/\D/g, '')) || 8
const arq = ref(archetypes[0]?.id)
const res = ref(14)
const lvl = ref(1)
const die = computed(() => dieOf(archetypes.find(a => a.id === arq.value)))
const m = computed(() => modOf(res.value || 10))
const L = computed(() => Math.min(10, Math.max(1, lvl.value || 1)))
const pv = computed(() => 3 * die.value + m.value + (L.value - 1) * (die.value + m.value))
</script>

<template>
  <div class="w-row">
    <label>Arquétipo <select v-model="arq"><option v-for="a in archetypes" :key="a.id" :value="a.id">{{ a.name }} (d{{ dieOf(a) }})</option></select></label>
    <label>Resistência <input type="number" min="1" max="30" v-model.number="res" /></label>
    <label>Nível <input type="number" min="1" max="10" v-model.number="lvl" /></label>
  </div>
  <div class="w-row"><span class="w-out">{{ pv }}<small>PV máximos · Matrizes {{ L }}d{{ die }} · Resistência {{ fmtMod(m) }}</small></span></div>
</template>

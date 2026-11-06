<script setup>
import { ref, computed } from 'vue'
const T = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000]
const xp = ref(1000)
const lvl = computed(() => { let l = 1; for (let i = 0; i < T.length; i++) if ((xp.value || 0) >= T[i]) l = i + 1; return l })
const nextT = computed(() => T[lvl.value] ?? null)
const pct = computed(() => nextT.value ? (((xp.value || 0) - T[lvl.value - 1]) / (nextT.value - T[lvl.value - 1])) * 100 : 100)
const tier = computed(() => lvl.value <= 4 ? 'protege o bairro' : lvl.value <= 10 ? 'protege a cidade' : lvl.value <= 16 ? 'protege o país e o mundo' : 'protege a realidade')
</script>

<template>
  <div class="w-row"><label>XP <input type="number" min="0" step="100" v-model.number="xp" style="width:120px" /></label>
    <span class="w-out">Nível {{ lvl }}<small>{{ tier }}</small></span></div>
  <div class="budget"><div :style="{ width: pct + '%' }"></div></div>
  <p class="w-note" v-if="nextT">Faltam {{ (nextT - (xp || 0)).toLocaleString('pt-BR') }} XP para o nível {{ lvl + 1 }}.</p>
</template>

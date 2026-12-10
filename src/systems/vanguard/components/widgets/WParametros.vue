<script setup>
import { ref, computed } from 'vue'
import { modOf, fmtMod, rollDie } from '../../../../core/dice.js'
const NAMES = ['Potência', 'Reflexos', 'Resistência', 'Lógica', 'Espírito', 'Magnetismo']
const COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 }
const vals = ref([8, 8, 8, 8, 8, 8])
const spent = computed(() => vals.value.reduce((s, v) => s + (COST[v] ?? 0), 0))
const pointBuy = computed(() => vals.value.every(v => v >= 8 && v <= 15))
function inc(i) { const v = vals.value[i]; if (v < 15 && spent.value - COST[v] + COST[v + 1] <= 27) vals.value[i]++ }
function dec(i) { if (vals.value[i] > 8) vals.value[i]-- }
const rolled = ref([])
function rollSet() {
  rolled.value = Array.from({ length: 6 }, () => {
    const d = [1, 2, 3, 4].map(() => rollDie(6)).sort((a, b) => b - a)
    return d[0] + d[1] + d[2]
  })
}
</script>

<template>
  <div class="ficha" style="margin:0 0 10px;box-shadow:none">
    <div v-for="(n, i) in NAMES" :key="n">
      <span>{{ n }}</span>
      <div class="w-row" style="margin:4px 0 0">
        <button class="btn sm icon ghost" @click="dec(i)" :aria-label="'Diminuir ' + n">−</button>
        <b style="font:30px/1 var(--font-display);min-width:30px;text-align:center">{{ vals[i] }}</b>
        <button class="btn sm icon ghost" @click="inc(i)" :aria-label="'Aumentar ' + n">+</button>
        <span style="color:var(--ink-3)">{{ fmtMod(modOf(vals[i])) }}</span>
      </div>
    </div>
  </div>
  <div class="w-row">
    <span class="w-out" :style="{ color: spent === 27 ? 'var(--green)' : 'var(--ink)' }">{{ 27 - spent }}<small>pontos restantes de 27</small></span>
    <button class="btn sm ghost" @click="vals = [15, 14, 13, 12, 10, 8]">Arranjo padrão</button>
    <button class="btn sm ghost" @click="vals = [8, 8, 8, 8, 8, 8]">Zerar</button>
    <button class="btn sm" @click="rollSet">Rolar 4d6 ×6</button>
  </div>
  <p class="w-note" v-if="!pointBuy">Valores fora da compra de pontos.</p>
  <p v-if="rolled.length" class="w-note" style="font-size:15px">Valores rolados (o menor dado de cada rolagem foi descartado): <b>{{ rolled.join(' · ') }}</b> · total {{ rolled.reduce((a, b) => a + b, 0) }}</p>
</template>

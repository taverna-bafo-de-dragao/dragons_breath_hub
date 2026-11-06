<script setup>
import { ref, computed } from 'vue'
import { rollDie } from '../../core/dice.js'
const v = ref(1)
const d = ref(0)
const rolls = ref([])
const net = computed(() => (v.value || 0) - (d.value || 0))
const kept = computed(() => {
  if (!rolls.value.length) return -1
  const m = net.value > 0 ? Math.max(...rolls.value) : net.value < 0 ? Math.min(...rolls.value) : rolls.value[0]
  return rolls.value.indexOf(m)
})
function go() { rolls.value = Array.from({ length: Math.abs(net.value) + 1 }, () => rollDie(20)) }
</script>

<template>
  <div class="w-row">
    <label>Vantagens <input type="number" min="0" max="5" v-model.number="v" /></label>
    <label>Desvantagens <input type="number" min="0" max="5" v-model.number="d" /></label>
    <button class="btn sm" @click="go">Rolar</button>
  </div>
  <p class="w-note">Resultado líquido: <b>{{ net > 0 ? net + ' Vantagem(ns)' : net < 0 ? -net + ' Desvantagem(ns)' : 'rolagem normal' }}</b> → rola {{ Math.abs(net) + 1 }}d20 e usa o {{ net > 0 ? 'maior' : net < 0 ? 'menor' : 'resultado' }}.</p>
  <div class="d20s" v-if="rolls.length"><span v-for="(r, i) in rolls" :key="i" class="d20" :class="{ kept: i === kept }">{{ r }}</span></div>
</template>

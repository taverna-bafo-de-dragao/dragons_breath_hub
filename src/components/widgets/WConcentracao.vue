<script setup>
import { ref, computed } from 'vue'
import { doRoll } from '../../core/store.js'
const dmg = ref(12)
const bonus = ref(2)
const cd = computed(() => Math.max(10, Math.floor((dmg.value || 0) / 2)))
const res = ref(null)
function test() {
  const b = Number(bonus.value) || 0
  const r = doRoll('1d20' + (b >= 0 ? '+' : '') + b, { label: 'Concentração' })
  if (r) res.value = r.total >= cd.value
}
</script>

<template>
  <div class="w-row">
    <label>Dano sofrido <input type="number" min="0" v-model.number="dmg" /></label>
    <label>Bônus em Resistência <input type="number" v-model.number="bonus" /></label>
    <span class="w-out">CD {{ cd }}<small>Integridade (Resistência)</small></span>
    <button class="btn sm" @click="test">Testar</button>
    <b v-if="res !== null" :style="{ color: res ? 'var(--green)' : 'var(--red)' }">{{ res ? 'Manteve a Concentração' : 'O poder termina' }}</b>
  </div>
</template>

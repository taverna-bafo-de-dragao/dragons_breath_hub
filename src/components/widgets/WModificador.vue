<script setup>
import { ref } from 'vue'
import { modOf, fmtMod } from '../../core/dice.js'
const NAMES = ['Potência', 'Reflexos', 'Resistência', 'Lógica', 'Espírito', 'Magnetismo']
const vals = ref([10, 10, 10, 10, 10, 10])
</script>

<template>
  <div class="ficha" style="margin:0;box-shadow:none">
    <div v-for="(n, i) in NAMES" :key="n">
      <span>{{ n }}</span>
      <div class="w-row" style="margin:4px 0 0"><input type="number" min="1" max="30" v-model.number="vals[i]" :aria-label="n" /><b style="font:36px/1 var(--font-display)">{{ fmtMod(modOf(vals[i] || 0)) }}</b></div>
    </div>
  </div>
  <p class="w-note">Modificador = (valor − 10) ÷ 2, arredondado para baixo.</p>
</template>

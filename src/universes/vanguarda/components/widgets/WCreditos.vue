<script setup>
import { ref, computed } from 'vue'
const lvl = ref(1)
const total = computed(() => {
  let t = 300
  for (let l = 2; l <= Math.min(20, lvl.value || 1); l++) t += l <= 4 ? 100 : l <= 10 ? 500 : 2500
  return t
})
</script>

<template>
  <div class="w-row"><label>Nível inicial do herói <input type="number" min="1" max="20" v-model.number="lvl" /></label>
    <span class="w-out">{{ total.toLocaleString('pt-BR') }} cr<small>para gastar na criação</small></span></div>
</template>

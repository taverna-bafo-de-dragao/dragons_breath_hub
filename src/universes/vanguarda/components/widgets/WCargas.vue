<script setup>
import { ref, computed, watch } from 'vue'
const lvl = ref(1)
const max = computed(() => 5 + Math.min(10, Math.max(1, lvl.value || 1)))
const used = ref(0)
watch(max, m => { if (used.value > m) used.value = m })
function clickPip(i) { const avail = max.value - used.value; used.value = i <= avail ? max.value - i + 1 : max.value - i }
</script>

<template>
  <div class="w-row">
    <label>Nível <input type="number" min="1" max="10" v-model.number="lvl" /></label>
    <span class="w-out">{{ max - used }}<small>de {{ max }} disponíveis</small></span>
  </div>
  <div class="pips">
    <button v-for="i in max" :key="i" class="pip" :class="{ off: i > max - used }" @click="clickPip(i)" :aria-label="'Carga ' + i">
      <svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>
    </button>
  </div>
  <div class="w-row" style="margin-top:10px">
    <button class="btn sm" :disabled="used >= max" @click="used++">Gastar 1</button>
    <button class="btn sm ghost" @click="used = Math.max(0, used - 1)">Concessão do Mestre (+1)</button>
    <button class="btn sm ghost" @click="used = 0">Recuperação</button>
  </div>
</template>

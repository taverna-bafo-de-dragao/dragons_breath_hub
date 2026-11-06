<script setup>
import { ref, computed } from 'vue'
import { rollDie } from '../../core/dice.js'
const s = ref(0)
const f = ref(0)
const log = ref([])
const pv = ref(false)
const over = computed(() => s.value >= 3 || f.value >= 3 || pv.value)
const state = computed(() => pv.value ? 'Recuperou 1 PV!' : s.value >= 3 ? 'Estável' : f.value >= 3 ? 'Morto' : 'Morrendo')
const last = ref(null)
function roll() {
  if (over.value) return
  const r = rollDie(20)
  last.value = r
  if (r === 20) pv.value = true
  else if (r === 1) f.value = Math.min(3, f.value + 2)
  else if (r >= 10) s.value++
  else f.value++
  log.value.unshift(r)
}
function carga() { if (last.value != null && last.value < 10 && last.value !== 1 && f.value > 0 && !over.value) { f.value--; s.value++; last.value = 10 } }
function reset() { s.value = 0; f.value = 0; log.value = []; pv.value = false; last.value = null }
</script>

<template>
  <div class="stab">
    <div>Sucessos <i v-for="i in 3" :key="'s' + i" :class="{ s: i <= s }"></i></div>
    <div>Falhas <i v-for="i in 3" :key="'f' + i" :class="{ f: i <= f }"></i></div>
    <div><b :style="{ color: state === 'Morto' ? 'var(--red)' : state === 'Morrendo' ? 'var(--ink)' : 'var(--green)' }">{{ state }}</b></div>
  </div>
  <div class="w-row" style="margin-top:10px">
    <button class="btn sm" @click="roll" :disabled="over">Rolar d20</button>
    <button class="btn sm ghost" @click="carga" title="Agarrar-se à vida: ao falhar, transforma a falha em sucesso">Gastar 1 Carga Heroica</button>
    <button class="btn sm ghost" @click="reset">Reiniciar</button>
    <span class="w-note" v-if="log.length" style="margin:0">Rolagens: {{ log.join(', ') }}</span>
  </div>
</template>

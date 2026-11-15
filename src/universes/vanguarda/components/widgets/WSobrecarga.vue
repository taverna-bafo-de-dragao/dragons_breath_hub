<script setup>
import { ref } from 'vue'
import { rollDie, fmtMod } from '../../../../core/dice.js'
import { GLYPHS as GLY, cdSobrecarga } from '../../lib/powerfmt.js'
const res = ref(2)
const np = ref(1)
const unlocked = ref([])
const exaustao = ref(0)
const log = ref([])
function activate() {
  const n = np.value
  if (unlocked.value.includes(n)) { log.value.unshift(`NP ${n}: já liberado na cena, sem teste.`); return }
  const b = Number(res.value) || 0
  const d = rollDie(20)
  const t = d + b
  const cd = cdSobrecarga(n)
  if (t >= cd) { unlocked.value.push(n); log.value.unshift(`NP ${n}: ${d} ${fmtMod(b)} = ${t} contra CD ${cd} → sucesso, NP liberado.`) }
  else { exaustao.value++; log.value.unshift(`NP ${n}: ${d} ${fmtMod(b)} = ${t} contra CD ${cd} → falha, +1 Exaustão Η (o poder é ativado mesmo assim).`) }
}
function scene() { unlocked.value = []; log.value.unshift('— Nova cena: os Níveis de Poder voltam a ficar bloqueados —') }
</script>

<template>
  <div class="w-row">
    <label>Bônus em Integridade (Resistência) <input type="number" v-model.number="res" /></label>
    <label>Nível de Poder
      <select v-model.number="np"><option v-for="n in 10" :key="n" :value="n">{{ n }} · {{ GLY[n] }} (CD {{ cdSobrecarga(n) }})</option></select></label>
    <button class="btn sm" @click="activate">Ativar poder</button>
    <button class="btn sm ghost" @click="scene">Nova cena</button>
  </div>
  <div class="w-row">
    <span class="chip on" v-for="n in [...unlocked].sort((a, b) => a - b)" :key="n">{{ GLY[n] }} {{ n }} liberado</span>
    <span class="w-note" style="margin:0">Exaustão Η: <b :style="{ color: exaustao ? 'var(--red)' : 'inherit' }">{{ exaustao }}</b>
      <button v-if="exaustao" class="btn sm ghost" style="margin-left:6px" @click="exaustao--">Recuperação (−1)</button></span>
  </div>
  <ul class="history" v-if="log.length"><li v-for="(l, i) in log.slice(0, 6)" :key="i">{{ l }}</li></ul>
</template>

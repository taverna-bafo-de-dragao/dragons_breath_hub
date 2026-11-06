<script setup>
import { ref, computed } from 'vue'
import { rollDie } from '../../core/dice.js'
const list = ref([])
const name = ref('')
const mod = ref(0)
const turn = ref(0)
const round = ref(1)
const sorted = computed(() => [...list.value].sort((a, b) => b.v - a.v))
function add() {
  if (!name.value.trim()) return
  list.value.push({ n: name.value.trim(), m: Number(mod.value) || 0, v: rollDie(20) + (Number(mod.value) || 0) })
  name.value = ''
  mod.value = 0
}
function remove(c) { list.value.splice(list.value.indexOf(c), 1); if (turn.value >= list.value.length) turn.value = 0 }
function next() { turn.value++; if (turn.value >= sorted.value.length) { turn.value = 0; round.value++ } }
function reset() { list.value = []; turn.value = 0; round.value = 1 }
</script>

<template>
  <form class="w-row" @submit.prevent="add">
    <input type="text" v-model="name" placeholder="Herói ou grupo de inimigos" aria-label="Nome" />
    <label>Reflexos <input type="number" v-model.number="mod" /></label>
    <button class="btn sm" type="submit">Rolar e adicionar</button>
  </form>
  <ul class="init-list" v-if="sorted.length">
    <li v-for="(c, i) in sorted" :key="c.n + i" :class="{ cur: i === turn }"><b>{{ c.v }}</b>{{ c.n }}
      <span style="margin-left:auto;color:var(--ink-3);font-size:13px">mod {{ c.m >= 0 ? '+' : '' }}{{ c.m }}</span>
      <button class="btn sm ghost" type="button" @click="remove(c)" aria-label="Remover">×</button></li>
  </ul>
  <div class="w-row" v-if="sorted.length">
    <button class="btn sm" @click="next">Próximo turno</button>
    <span class="w-note" style="margin:0">Rodada {{ round }} · cerca de {{ (round - 1) * 6 }} s decorridos</span>
    <button class="btn sm ghost" @click="reset">Encerrar combate</button>
  </div>
</template>

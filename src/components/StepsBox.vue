<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({ node: { type: Object, required: true } })
const items = computed(() => props.node.children.flatMap(c => c.items || []))
let saved = []
try { saved = JSON.parse(localStorage.getItem('vg.passos') || '[]') } catch { saved = [] }
const done = ref(saved)
watch(done, v => { try { localStorage.setItem('vg.passos', JSON.stringify(v)) } catch { /* indisponível */ } }, { deep: true })
function toggle(i) { const k = done.value.indexOf(i); k >= 0 ? done.value.splice(k, 1) : done.value.push(i) }
</script>

<template>
  <div>
    <p class="w-note" style="margin-bottom:0">Marque os passos conforme cria o seu herói ({{ done.length }}/{{ items.length }}).
      <button v-if="done.length" class="btn sm ghost" style="margin-left:8px" @click="done = []">Recomeçar</button></p>
    <ol class="passos">
      <li v-for="(it, i) in items" :key="i" :class="{ done: done.includes(i) }" @click="toggle(i)" v-html="it.html"></li>
    </ol>
  </div>
</template>

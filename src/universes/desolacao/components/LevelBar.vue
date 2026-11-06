<script setup>
// Seletor de Nível nas páginas de Arquétipo: destaca as Vantagens já alcançadas.
import { computed } from 'vue'
import { PROGRESSION } from '../lib/sheetdata.js'

const props = defineProps({ modelValue: Number })
const emit = defineEmits(['update:modelValue'])
const lv = computed({ get: () => props.modelValue || 1, set: v => emit('update:modelValue', Number(v)) })
const row = computed(() => PROGRESSION[lv.value - 1] || {})
</script>

<template>
  <div class="lvlbar">
    <label for="lvl">Nível do sobrevivente</label>
    <span class="big">{{ lv }}</span>
    <input id="lvl" type="range" min="1" max="10" v-model="lv" aria-label="Nível do sobrevivente" />
    <div class="stats">
      <span><b>{{ row.titulo }}</b></span>
      <span>Dia <b>{{ row.dia }}</b></span>
      <span>Prof. <b>+{{ row.prof }}</b> + INT</span>
    </div>
  </div>
</template>

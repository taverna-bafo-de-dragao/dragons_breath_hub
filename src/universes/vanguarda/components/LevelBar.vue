<script setup>
import { computed } from 'vue'
import { profOf } from '../../../core/dice.js'

const props = defineProps({ modelValue: Number, ficha: Object })
const emit = defineEmits(['update:modelValue'])
const lv = computed({ get: () => props.modelValue, set: v => emit('update:modelValue', Number(v)) })
const die = computed(() => Number((props.ficha?.['Matriz de Vitalidade'] || 'd8').replace(/\D/g, '')) || 8)
const cargas = computed(() => 5 + Math.floor(lv.value / 2))
const pvBase = computed(() => 3 * die.value + (lv.value - 1) * die.value)
</script>

<template>
  <div class="lvlbar">
    <label for="lvl">Nível do herói</label>
    <span class="big">{{ lv }}</span>
    <input id="lvl" type="range" min="1" max="20" v-model="lv" aria-label="Nível do herói" />
    <div class="stats">
      <span>Prof. <b>+{{ profOf(lv) }}</b></span>
      <span>Cargas Heroicas <b>{{ cargas }}</b></span>
      <span title="Sem o modificador de Resistência">PV base <b>{{ pvBase }}</b> + Res × {{ lv }}</span>
    </div>
  </div>
</template>

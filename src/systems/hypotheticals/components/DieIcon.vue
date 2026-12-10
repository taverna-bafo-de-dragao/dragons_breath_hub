<script setup>
// Dado como ícone (dice-d4 … dice-d20). Com count, repete o ícone: 2 dados = dois ícones
// (acima de MAX_DIE_ICONS mostra "7 × ícone").
import { computed } from 'vue'
import MdiIcon from '../../../components/MdiIcon.vue'
import { DIE_ICON, MAX_DIE_ICONS } from '../lib/terms.js'
const props = defineProps({ n: { type: [Number, String], required: true }, count: { type: [Number, String], default: 1 }, size: { type: Number, default: 18 } })
const c = computed(() => Math.max(1, Number(props.count) || 1))
</script>

<template>
  <span class="die" :title="c + 'd' + n">
    <template v-if="c <= MAX_DIE_ICONS"><MdiIcon v-for="i in c" :key="i" :name="DIE_ICON[n]" :size="size" class="die-ic" /></template>
    <template v-else>{{ c }} × <MdiIcon :name="DIE_ICON[n]" :size="size" class="die-ic" /></template>
  </span>
</template>

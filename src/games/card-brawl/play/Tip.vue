<script setup lang="ts">
// Envolve uma parte da carta: com o mouse em cima, mostra o popup (ícone + título, descrição).
import { onBeforeUnmount } from 'vue'
import { hideTip, showTip, type TipContent } from './tip'

const props = defineProps<{ tip: TipContent }>()
onBeforeUnmount(hideTip)
</script>

<template>
  <span class="gc-tip" @mouseenter="showTip($event, props.tip)" @mouseleave="hideTip"><slot /></span>
</template>

<script setup lang="ts">
// "Cor livre" de uma animação: qualquer cor, por cima da linha de cor. Numa folha do jogo, a folha
// toca na linha Branca tingida com esta cor; num efeito pixelfx, a cor vira a paleta inteira.
import { X, Palette } from 'lucide-vue-next'

defineProps<{ value: string | null | undefined }>()
const emit = defineEmits<{ (e: 'update', v: string | null): void }>()
</script>

<template>
  <label class="mf tint-field">
    <span class="mf-label"><Palette :size="13" /> Cor livre</span>
    <span class="tint-row">
      <input type="color" :value="value || '#ffffff'" @input="emit('update', ($event.target as HTMLInputElement).value)" />
      <code>{{ value || 'nenhuma' }}</code>
      <button v-if="value" type="button" class="tint-clear" title="Sem cor livre (usa a linha de cor)" @click.prevent="emit('update', null)"><X :size="13" /></button>
    </span>
  </label>
</template>

<style scoped>
.tint-row { display: flex; align-items: center; gap: 6px; }
.tint-row input[type='color'] { width: 34px; height: 26px; padding: 0; border: 1px solid rgba(255, 255, 255, 0.2); background: none; cursor: pointer; }
.tint-row code { font-size: 12px; opacity: 0.8; }
.tint-clear { display: inline-flex; padding: 3px; border: 0; background: rgba(255, 255, 255, 0.08); color: inherit; cursor: pointer; border-radius: 3px; }
</style>

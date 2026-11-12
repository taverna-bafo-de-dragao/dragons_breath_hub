<script setup lang="ts">
// "Cor livre" de uma animação ou do clima: qualquer cor (seletor) ou a de um elemento (um clique),
// por cima da linha de cor. Numa folha do jogo, a folha toca na linha Branca tingida com esta cor;
// num efeito pixelfx, a cor vira a paleta inteira.
import { X, Palette } from 'lucide-vue-next'
import { ELEMENT_LABELS } from '../engine/enums'
import { ELEMENT_BOARD_TINT } from '../play/scenarioLook'
import GameIcon from '../GameIcon.vue'

defineProps<{ value: string | null | undefined }>()
const emit = defineEmits<{ (e: 'update', v: string | null): void }>()

/** As cores dos elementos (as mesmas das casas do tabuleiro sob o cenário). */
const ELEMENT_COLORS = Object.entries(ELEMENT_LABELS).map(([v, label]) => ({ label, hex: '#' + (ELEMENT_BOARD_TINT[Number(v)] ?? 0xffffff).toString(16).padStart(6, '0') }))
</script>

<template>
  <div class="mf tint-field">
    <span class="mf-label"><Palette :size="13" /> Cor livre</span>
    <span class="tint-row">
      <input type="color" title="Escolher qualquer cor" :value="value || '#ffffff'" @input="emit('update', ($event.target as HTMLInputElement).value)" />
      <code>{{ value || 'nenhuma' }}</code>
      <button v-if="value" type="button" class="tint-clear" title="Sem cor livre (usa a linha de cor)" @click.prevent="emit('update', null)"><X :size="13" /></button>
    </span>
    <span class="tint-elements">
      <button v-for="e in ELEMENT_COLORS" :key="e.label" type="button" :class="{ on: (value || '').toLowerCase() === e.hex }" :title="`Cor de ${e.label}`" @click.prevent="emit('update', e.hex)">
        <GameIcon :name="e.label" :size="14" :style="{ color: e.hex }" />
      </button>
    </span>
  </div>
</template>

<style scoped>
.tint-row { display: flex; align-items: center; gap: 6px; }
.tint-row input[type='color'] { width: 34px; height: 26px; padding: 0; border: 1px solid rgba(255, 255, 255, 0.2); background: none; cursor: pointer; }
.tint-row code { font-size: 12px; opacity: 0.8; }
.tint-clear { display: inline-flex; padding: 3px; border: 0; background: rgba(255, 255, 255, 0.08); color: inherit; cursor: pointer; border-radius: 3px; }
.tint-elements { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
.tint-elements button { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 4px; background: rgba(255, 255, 255, 0.04); cursor: pointer; }
.tint-elements button:hover { border-color: rgba(255, 255, 255, 0.45); }
.tint-elements button.on { border-color: #fff; background: rgba(255, 255, 255, 0.14); }
</style>

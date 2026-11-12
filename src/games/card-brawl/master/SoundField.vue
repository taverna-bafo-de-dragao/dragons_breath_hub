<script setup lang="ts">
// Som de uma animação: um dos arquivos de public/games/card-brawl-web/sfx (ou nenhum), com um botão
// para ouvir. No jogo, o som toca junto com a animação.
import { Volume2, Music2 } from 'lucide-vue-next'
import SFX from 'virtual:card-brawl-sfx'
import { previewSound } from '../play/audio'

defineProps<{ value: string | null | undefined }>()
const emit = defineEmits<{ (e: 'update', v: string | null): void }>()

const label = (path: string) => path.replace(/^sfx\//, '').replace(/\.(wav|mp3|ogg)$/i, '').replace(/[_-]+/g, ' ')
</script>

<template>
  <label class="mf sound-field">
    <span class="mf-label"><Music2 :size="13" /> Som</span>
    <span class="sound-row">
      <select :value="value ?? ''" @change="emit('update', ($event.target as HTMLSelectElement).value || null)">
        <option value="">— nenhum —</option>
        <option v-for="f in SFX" :key="f" :value="f">{{ label(f) }}</option>
        <option v-if="value && !SFX.includes(value)" :value="value">{{ value }} (não encontrado)</option>
      </select>
      <button type="button" class="sound-play" :disabled="!value" title="Ouvir" @click.prevent="previewSound(value)"><Volume2 :size="14" /></button>
    </span>
  </label>
</template>

<style scoped>
.sound-row { display: flex; align-items: center; gap: 6px; }
.sound-row select { flex: 1; min-width: 0; }
.sound-play { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border: 1px solid rgba(255, 255, 255, 0.18); border-radius: 4px; background: rgba(255, 255, 255, 0.05); color: inherit; cursor: pointer; }
.sound-play:disabled { opacity: 0.35; cursor: default; }
</style>

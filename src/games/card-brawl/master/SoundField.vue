<script setup lang="ts">
// Som de uma animação ou evento: um dos arquivos de public/games/card-brawl-web/sfx (com subpastas) ou
// nenhum. Escolha a pasta e o som (ou busque pelo nome em todas as pastas), com um botão para ouvir.
import { computed, ref, watch } from 'vue'
import { Volume2, Music2 } from 'lucide-vue-next'
import SFX from 'virtual:card-brawl-sfx'
import { previewSound } from '../play/audio'

const props = defineProps<{ value: string | null | undefined }>()
const emit = defineEmits<{ (e: 'update', v: string | null): void }>()

const folderOf = (path: string) => path.replace(/^sfx\//, '').split('/').slice(0, -1).join('/')
const fileLabel = (path: string) => path.split('/').pop()!.replace(/\.(wav|mp3|ogg)$/i, '').replace(/[_-]+/g, ' ')
const folderLabel = (f: string) => (f ? f.replace(/\//g, ' › ').replace(/_/g, ' ') : '(raiz)')
/** As pastas que têm sons, em ordem. */
const FOLDERS = [...new Set(SFX.map(folderOf))].sort((a, b) => a.localeCompare(b))

const folder = ref(props.value ? folderOf(props.value) : FOLDERS.includes('system') ? 'system' : FOLDERS[0] ?? '')
watch(() => props.value, v => { if (v) folder.value = folderOf(v) })
const q = ref('')
const norm = (t: string) => t.toLowerCase().replace(/[\s_-]+/g, '')
/** Os sons da pasta escolhida; com busca, de todas as pastas (até 300). */
const files = computed(() => {
  const n = norm(q.value.trim())
  if (n) return SFX.filter(f => norm(f).includes(n)).slice(0, 300)
  return SFX.filter(f => folderOf(f) === folder.value)
})
const missing = computed(() => !!props.value && !SFX.includes(props.value))
</script>

<template>
  <div class="mf sound-field">
    <span class="mf-label"><Music2 :size="13" /> Som</span>
    <span class="sound-row">
      <select v-model="folder" class="sound-folder" title="Pasta" :disabled="!!q.trim()">
        <option v-for="f in FOLDERS" :key="f" :value="f">{{ folderLabel(f) }}</option>
      </select>
      <input v-model="q" type="search" class="sound-search" placeholder="Buscar em todas…" />
    </span>
    <span class="sound-row">
      <select :value="value ?? ''" @change="emit('update', ($event.target as HTMLSelectElement).value || null)">
        <option value="">— nenhum —</option>
        <option v-if="value && !files.includes(value)" :value="value">{{ missing ? `${value} (não encontrado)` : `${folderLabel(folderOf(value))} › ${fileLabel(value)}` }}</option>
        <option v-for="f in files" :key="f" :value="f">{{ q.trim() ? `${folderLabel(folderOf(f))} › ${fileLabel(f)}` : fileLabel(f) }}</option>
      </select>
      <button type="button" class="sound-play" :disabled="!value" title="Ouvir" @click.prevent="previewSound(value)"><Volume2 :size="14" /></button>
    </span>
  </div>
</template>

<style scoped>
.sound-row { display: flex; align-items: center; gap: 6px; }
.sound-row + .sound-row { margin-top: 4px; }
.sound-row select { flex: 1; min-width: 0; }
.sound-folder { max-width: 50%; }
.sound-search { flex: 1; min-width: 0; }
.sound-play { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border: 1px solid rgba(255, 255, 255, 0.18); border-radius: 4px; background: rgba(255, 255, 255, 0.05); color: inherit; cursor: pointer; }
.sound-play:disabled { opacity: 0.35; cursor: default; }
</style>

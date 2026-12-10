<script setup lang="ts">
// Seletor do ícone da página, como o de ícones do Mestre no card-brawl-web: busca e grade. Abas
// "Brasões" (só Facção, Grupo e Nação) e "Material Design" (a biblioteca inteira, carregada quando o
// seletor abre). "Padrão do tipo" volta ao ícone do tipo.
import { computed, onMounted, ref } from 'vue'
import { RotateCcw, Search, X } from 'lucide-vue-next'
import { EMBLEM_TAB, emblemSetOf, imagesOf } from '../images'
import { TYPE_ICONS, mdiName, type PageIconChoice } from '../pageIcons'
import { typeLabel } from '../ui'
import type { Page } from '../types'

const props = defineProps<{ page: Pick<Page, 'type' | 'image' | 'icon'> }>()
const emit = defineEmits<{ icon: [choice: PageIconChoice | null]; emblem: [key: string]; close: [] }>()

const dialog = ref<HTMLDialogElement | null>(null)
const emblemSet = computed(() => emblemSetOf(props.page.type))
const tab = ref<'brasoes' | 'mdi'>(emblemSet.value ? 'brasoes' : 'mdi')
const query = ref('')
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const emblems = computed(() => {
  if (!emblemSet.value) return []
  const n = norm(query.value.trim())
  return imagesOf(emblemSet.value).filter(o => !n || norm(o.label).includes(n))
})

const LIMIT = 300
const mdi = ref<Record<string, string> | null>(null)
async function loadMdi() {
  if (mdi.value) return
  mdi.value = { ...(await import('@mdi/js')) } as unknown as Record<string, string>
}
const mdiMatches = computed(() => {
  if (!mdi.value) return []
  const n = query.value.trim().toLowerCase().replace(/[\s_-]+/g, '')
  return Object.keys(mdi.value).filter(k => k.startsWith('mdi') && (!n || k.toLowerCase().includes(n)))
})

onMounted(() => { dialog.value?.showModal(); void loadMdi() })
const backdrop = (e: MouseEvent) => { if (e.target === dialog.value) emit('close') }
const pickMdi = (k: string) => { emit('icon', { name: mdiName(k), path: mdi.value![k] }); emit('close') }
const pickEmblem = (key: string) => { emit('emblem', key); emit('close') }
const reset = () => { emit('icon', null); emit('close') }
</script>

<template>
  <dialog ref="dialog" class="hs-picker" aria-label="Escolher ícone" @close="emit('close')" @click="backdrop">
    <div class="hs-picker-box">
      <header class="hs-picker-head">
        <h2>Ícone</h2>
        <div class="hs-search">
          <Search :size="15" />
          <input v-model="query" type="search" :placeholder="tab === 'mdi' ? 'Buscar em inglês: crown, sword…' : 'Buscar'" aria-label="Buscar ícone" autofocus />
        </div>
        <button class="btn ghost sm icon" aria-label="Fechar" @click="emit('close')"><X :size="16" /></button>
      </header>
      <div class="hs-ip-bar">
        <span v-if="emblemSet" class="hs-style" role="tablist">
          <button type="button" role="tab" :class="{ on: tab === 'brasoes' }" :aria-selected="tab === 'brasoes'" @click="tab = 'brasoes'">{{ EMBLEM_TAB[emblemSet] ?? 'Brasões' }}</button>
          <button type="button" role="tab" :class="{ on: tab === 'mdi' }" :aria-selected="tab === 'mdi'" @click="tab = 'mdi'">Material Design</button>
        </span>
        <button type="button" class="btn ghost sm hs-ip-reset" :title="`Ícone padrão de ${typeLabel(page.type)}`" @click="reset">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" :d="TYPE_ICONS[page.type]" /></svg>
          <RotateCcw :size="13" /> Padrão do tipo
        </button>
      </div>

      <div class="hs-picker-body">
        <template v-if="tab === 'brasoes'">
          <p v-if="!emblems.length" class="hs-empty">Nada encontrado para "{{ query }}".</p>
          <div class="hs-grid square">
            <button v-for="o in emblems" :key="o.key" type="button" class="hs-tile" :class="{ on: page.image === o.key }" :title="o.label" @click="pickEmblem(o.key)">
              <span class="hs-tile-img"><img :src="o.url" alt="" loading="lazy" /></span>
              <span class="hs-tile-label">{{ o.label }}</span>
            </button>
          </div>
        </template>
        <template v-else>
          <p v-if="!mdi" class="hs-empty">Carregando ícones…</p>
          <p v-else-if="!mdiMatches.length" class="hs-empty">Nada encontrado para "{{ query }}". A busca é em inglês.</p>
          <p v-else-if="mdiMatches.length > LIMIT" class="hs-meta hs-ip-count">{{ mdiMatches.length }} ícones; mostrando {{ LIMIT }}. Refine a busca.</p>
          <div class="hs-ip-grid">
            <button v-for="k in mdiMatches.slice(0, LIMIT)" :key="k" type="button" :class="{ on: page.icon?.name === mdiName(k) }" :title="mdiName(k)" :aria-label="mdiName(k)" @click="pickMdi(k)">
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" :d="mdi![k]" /></svg>
            </button>
          </div>
        </template>
      </div>
    </div>
  </dialog>
</template>

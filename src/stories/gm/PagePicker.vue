<script setup lang="ts">
// Seletor de páginas em grade (Liderança e Alianças da Cidade): ícone da página (brasão, ícone
// escolhido ou o padrão do tipo) e nome, agrupados por tipo. Clicar marca ou desmarca; o diálogo fica
// aberto para escolher vários. Esc, clique fora ou o X fecham. Com `create` (o nome do tipo), dá para
// criar uma página nova só nesta campanha (emite `create` com o título).
import { computed, onMounted, ref } from 'vue'
import { Plus, Search, X } from 'lucide-vue-next'
import PageIcon from '../PageIcon.vue'
import { typeLabel, byTitle } from '../ui'
import type { Page } from '../types'

const props = defineProps<{ title: string; pages: Page[]; selected: string[]; create?: string }>()
const emit = defineEmits<{ toggle: [id: string]; close: []; create: [title: string] }>()
const newTitle = ref('')
function doCreate() {
  const t = newTitle.value.trim() || query.value.trim()
  if (t) { emit('create', t); newTitle.value = '' }
}

const dialog = ref<HTMLDialogElement | null>(null)
const query = ref('')
const groups = computed(() => {
  const q = query.value.trim().toLowerCase()
  const list = [...props.pages].filter(p => !q || p.title.toLowerCase().includes(q)).sort(byTitle)
  const out: { type: string; items: Page[] }[] = []
  for (const p of list) {
    const g = out.find(x => x.type === p.type)
    if (g) g.items.push(p)
    else out.push({ type: p.type, items: [p] })
  }
  return out.sort((a, b) => typeLabel(a.type).localeCompare(typeLabel(b.type)))
})

onMounted(() => dialog.value?.showModal())
const backdrop = (e: MouseEvent) => { if (e.target === dialog.value) emit('close') }
</script>

<template>
  <dialog ref="dialog" class="hs-picker" :aria-label="title" @close="emit('close')" @click="backdrop">
    <div class="hs-picker-box">
      <header class="hs-picker-head">
        <h2>{{ title }}</h2>
        <slot name="tools" />
        <div class="hs-search">
          <Search :size="15" />
          <input v-model="query" type="search" placeholder="Buscar" aria-label="Buscar página" autofocus />
        </div>
        <button class="btn ghost sm icon" aria-label="Fechar" @click="emit('close')"><X :size="16" /></button>
      </header>

      <div class="hs-picker-body">
        <form v-if="create" class="hs-picker-new" @submit.prevent="doCreate">
          <input v-model="newTitle" type="text" :placeholder="query.trim() || `Nome (${create})`" :aria-label="`Nome da nova página (${create})`" />
          <button type="submit" class="btn ghost sm" :disabled="!(newTitle.trim() || query.trim())"><Plus :size="14" /> Criar nesta campanha</button>
        </form>
        <p v-if="!pages.length" class="hs-empty">Nenhuma página disponível.{{ create ? '' : ' Crie a página antes (Nova página).' }}</p>
        <p v-else-if="!groups.length" class="hs-empty">Nada encontrado para "{{ query }}".</p>
        <section v-for="g in groups" :key="g.type">
          <h3>{{ typeLabel(g.type) }}</h3>
          <div class="hs-grid">
            <button v-for="p in g.items" :key="p.id" type="button" class="hs-tile" :class="{ on: selected.includes(p.id) }"
              :aria-pressed="selected.includes(p.id)" :title="p.title" @click="emit('toggle', p.id)">
              <span class="hs-tile-img">
                <PageIcon :page="p" />
              </span>
              <span class="hs-tile-label">{{ p.title }}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  </dialog>
</template>

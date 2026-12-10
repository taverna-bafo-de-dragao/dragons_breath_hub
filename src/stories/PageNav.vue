<script setup lang="ts">
// Barra lateral de uma Campanha (gerenciador e Wiki): voltar, nome, busca, as páginas por categoria
// e os lugares em árvore. O slot `actions` recebe botões extras (no gerenciador, "Nova página").
import { computed, ref, watch } from 'vue'
import { ArrowLeft, Search } from 'lucide-vue-next'
import { pagesOf } from './model'
import { CATEGORIES, TREE_CATEGORIES, categoryOf, type Campaign, type Category } from './types'
import { byTitle, pageBadge } from './ui'
import PageIcon from './PageIcon.vue'
import PageTree from './PageTree.vue'
import { MASTER_ONLY_TYPES } from './rules'

// player: Wiki dos jogadores, sem as categorias que só o Mestre vê (raças, classes, antecedentes, talentos, magias)
const props = defineProps<{ campaign: Campaign; pageId: string; base: string; backTo: string; backLabel: string; home: boolean; player?: boolean }>()

const query = ref('')
const found = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  return pagesOf(props.campaign).filter(p => p.title.toLowerCase().includes(q) || p.tags.some(t => t.toLowerCase().includes(q)) || p.summary.toLowerCase().includes(q)).sort(byTitle)
})
const listOf = (cat: Category) => pagesOf(props.campaign).filter(p => categoryOf(p.type) === cat).sort(byTitle)
const masterCats = new Set(MASTER_ONLY_TYPES.map(categoryOf))
const flatCats = computed(() => CATEGORIES.filter(c => c.id !== 'localizacao' && !(props.player && masterCats.has(c.id))))
// as categorias começam recolhidas, menos a da página aberta
const catOfPage = (id: string) => { const p = pagesOf(props.campaign).find(x => x.id === id); return p ? categoryOf(p.type) : null }
const closedCats = ref(new Set<Category>(CATEGORIES.map(c => c.id).filter(c => c !== catOfPage(props.pageId))))
watch(() => props.pageId, id => {
  const c = catOfPage(id)
  if (c && closedCats.value.has(c)) { const s = new Set(closedCats.value); s.delete(c); closedCats.value = s }
})
const toggleCat = (c: Category) => { const s = new Set(closedCats.value); s.has(c) ? s.delete(c) : s.add(c); closedCats.value = s }
</script>

<template>
  <aside class="hs-side">
    <RouterLink class="hs-back" :to="backTo"><ArrowLeft :size="15" /> {{ backLabel }}</RouterLink>
    <RouterLink class="hs-camp" :class="{ on: home }" :to="base">{{ campaign.name }}</RouterLink>
    <div class="hs-search">
      <Search :size="15" />
      <input v-model="query" type="search" placeholder="Buscar página ou marcador" aria-label="Buscar página" />
    </div>
    <slot name="actions" />

    <template v-if="query.trim()">
      <p class="hs-side-h">{{ found.length }} resultado(s)</p>
      <ul class="hs-list">
        <li v-for="p in found" :key="p.id">
          <RouterLink :to="`${base}/${p.id}`" :class="{ on: p.id === pageId }"><PageIcon class="hs-mini-token" :page="p" /><span>{{ p.title }}</span><span class="hs-badge">{{ pageBadge(p) }}</span></RouterLink>
        </li>
      </ul>
    </template>
    <template v-else>
      <section v-for="cat in flatCats" :key="cat.id">
        <button class="hs-side-h" :aria-expanded="!closedCats.has(cat.id)" @click="toggleCat(cat.id)">{{ cat.label }} <span>{{ listOf(cat.id).length }}</span></button>
        <PageTree v-if="!closedCats.has(cat.id) && TREE_CATEGORIES.includes(cat.id)" :campaign="campaign" :parent="null" :current="pageId" :href-base="base" :category="cat.id" />
        <ul v-else-if="!closedCats.has(cat.id)" class="hs-list">
          <li v-for="p in listOf(cat.id)" :key="p.id">
            <RouterLink :to="`${base}/${p.id}`" :class="{ on: p.id === pageId }"><PageIcon class="hs-mini-token" :page="p" /><span>{{ p.title }}</span><span class="hs-badge">{{ pageBadge(p) }}</span></RouterLink>
          </li>
        </ul>
      </section>
      <section>
        <button class="hs-side-h" :aria-expanded="!closedCats.has('localizacao')" @click="toggleCat('localizacao')">Localização <span>{{ listOf('localizacao').length }}</span></button>
        <PageTree v-if="!closedCats.has('localizacao')" :campaign="campaign" :parent="null" :current="pageId" :href-base="base" />
      </section>
    </template>
  </aside>
</template>

<script setup lang="ts">
// Árvore (recursiva) dos lugares ou das organizações: cada nó abre a página; a seta recolhe os filhos.
import { computed, ref } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import { childrenOf } from './model'
import { pageBadge } from './ui'
import PageIcon from './PageIcon.vue'
import type { Campaign, Category } from './types'

const props = defineProps<{ campaign: Campaign; parent: string | null; current: string; hrefBase: string; depth?: number; category?: Category }>()
const nodes = computed(() => childrenOf(props.campaign, props.parent, props.category))
const closed = ref(new Set<string>())
const toggle = (id: string) => { const s = new Set(closed.value); s.has(id) ? s.delete(id) : s.add(id); closed.value = s }
const hasKids = (id: string) => childrenOf(props.campaign, id).length > 0
</script>

<template>
  <ul class="hs-tree" :class="{ root: !depth }">
    <li v-for="n in nodes" :key="n.id">
      <div class="hs-node" :class="{ on: n.id === current }">
        <button v-if="hasKids(n.id)" class="hs-twist" :class="{ open: !closed.has(n.id) }" :aria-label="closed.has(n.id) ? 'Abrir' : 'Recolher'" @click="toggle(n.id)">
          <ChevronRight :size="14" />
        </button>
        <span v-else class="hs-twist-pad"></span>
        <RouterLink :to="`${hrefBase}/${n.id}`" class="hs-node-link" :title="n.title">
          <PageIcon class="hs-node-ic" :page="n" />
          <span class="hs-node-title">{{ n.title }}</span>
          <span class="hs-badge">{{ pageBadge(n) }}</span>
        </RouterLink>
      </div>
      <PageTree v-if="hasKids(n.id) && !closed.has(n.id)" :campaign="campaign" :parent="n.id" :current="current" :href-base="hrefBase" :depth="(depth ?? 0) + 1" />
    </li>
  </ul>
</template>

<script setup lang="ts">
// Reputação do personagem com organizações (Nação, Facção, Grupo), antes do bloco de estatísticas:
// para cada uma, o ícone (brasão) da organização, o nome embaixo, o número do rank (−5 a +5; 0 é neutro)
// e, abaixo, o renome (preenchido ou calculado pelo rank); ranks negativos usam a cor de perigo.
import { computed } from 'vue'
import PageIcon from './PageIcon.vue'
import { rankRequirement, rankText, renownOf, type Reputation } from './sheet'
import type { Campaign } from './types'

const props = defineProps<{ reputations: Reputation[]; campaign: Campaign; href?: (id: string) => string }>()
const list = computed(() => props.reputations
  .map(r => ({ ...r, page: props.campaign.pages[r.org] ?? null }))
  .filter(r => r.page))
</script>

<template>
  <section v-if="list.length" class="hs-rep" aria-label="Reputação">
    <b class="hs-rep-h">Reputação</b>
    <ul>
      <li v-for="r in list" :key="r.org" :class="{ neg: r.level < 0 }" :title="[r.page!.title, `Rank ${rankText(r.level)}`, `${renownOf(r)} de renome`, rankRequirement(r.level)].filter(Boolean).join(' · ')">
        <component :is="href ? 'a' : 'span'" :href="href ? href(r.org) : undefined" class="hs-rep-ic"><PageIcon :page="r.page!" /></component>
        <span class="hs-rep-name">{{ r.page!.title }}</span>
        <b class="hs-rep-rank" :aria-label="`Rank ${rankText(r.level)}`">{{ rankText(r.level) }}</b>
        <small>{{ renownOf(r) }} de renome</small>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
// Cabeçalho do personagem: splash art de fundo, token redondo, nome e as insígnias em três linhas:
// classes (com subclasse e nível), raça e antecedente, divindades, talentos. Usado no gerenciador e na Wiki dos jogadores.
// Some quando não há nada para mostrar.
import { computed } from 'vue'
import { imageUrl } from './images'
import { useCampaign } from './campaignContext'
import PageIcon from './PageIcon.vue'
import type { Choice, Sheet } from './sheet'
import type { Page } from './types'

const props = defineProps<{ title: string; sheet: Sheet; role?: string }>()
const token = computed(() => imageUrl(props.sheet.token))
const splash = computed(() => imageUrl(props.sheet.splash))

// Raça e divindades apontam para páginas: com a campanha aberta, mostram o nome e o ícone atuais dela
const campaign = useCampaign()
interface Badge { key: string; label: string; name: string; url: string; page: Page | null }
const filled = (c: Choice | null | undefined): c is Choice => !!c && !!(c.name.trim() || c.image || c.page)
function badge(key: string, label: string, c: Choice, extra = ''): Badge {
  const page = c.page ? campaign?.value?.pages[c.page] ?? null : null
  return { key, label, name: (page?.title ?? (c.name.trim() || '—')) + extra, url: page ? '' : imageUrl(c.image), page }
}

const rows = computed(() => {
  const s = props.sheet
  const sub = (id?: string) => (id ? campaign?.value?.pages[id]?.title ?? '' : '')
  const classes = s.classes.filter(filled).map((c, i) => badge(`c${i}`, 'Classe', c, (sub(c.subclass) ? ` · ${sub(c.subclass)}` : '') + (c.level !== null ? ` ${c.level}` : '')))
  const origin = [
    filled(s.race) ? badge('race', 'Raça', s.race) : null,
    filled(s.background) ? badge('bg', 'Antecedente', s.background) : null,
  ].filter(Boolean) as Badge[]
  const deities = s.deities.filter(filled).map((d, i) => badge(`d${i}`, 'Divindade', d))
  const feats = s.feats.filter(filled).map((d, i) => badge(`f${i}`, 'Talento', d))
  return [
    { id: 'classes', items: classes },
    { id: 'origin', items: origin },
    { id: 'deities', items: deities },
    { id: 'feats', items: feats },
  ].filter(r => r.items.length)
})
const visible = computed(() => !!(token.value || splash.value || rows.value.length))
</script>

<template>
  <header v-if="visible" class="hs-ch" :class="{ 'has-splash': splash }">
    <div v-if="splash" class="hs-ch-splash"><img :src="splash" alt="" /></div>
    <div class="hs-ch-id">
      <span v-if="token" class="hs-ch-token"><img :src="token" :alt="`Token de ${title}`" /></span>
      <div>
        <span v-if="role" class="hs-ch-role">{{ role }}</span>
        <h2 class="hs-ch-name">{{ title }}</h2>
      </div>
    </div>
    <div v-if="rows.length" class="hs-ch-badges">
      <ul v-for="r in rows" :key="r.id" class="hs-ch-row" :class="r.id">
        <li v-for="b in r.items" :key="b.key" :title="b.label">
          <PageIcon v-if="b.page" class="hs-ch-pic" :page="b.page" />
          <img v-else-if="b.url" :src="b.url" alt="" />
          <span><small>{{ b.label }}</small>{{ b.name }}</span>
        </li>
      </ul>
    </div>
  </header>
</template>

<script setup lang="ts">
// Wiki dos jogadores (#/campanhas/:campanha/:pagina?): lê a campanha publicada em
// dragons_breath_lore/campaigns/<id>.json. Só leitura; quem edita é o Mestre, no gerenciador (npm run dev).
// Também mostra o modelo de um sistema (#/sistemas/:sistema/:pagina?): raças, classes, magias…
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { BookOpen, CalendarDays, LayoutGrid } from 'lucide-vue-next'
import stories from '../../hub/campanhas.js'
import { pagesOf, timeline } from '../model'
import { CATEGORIES, categoryOf, type Campaign } from '../types'
import { byTitle, pageBadge } from '../ui'
import PageIcon from '../PageIcon.vue'
import { loadPublished } from './load'
import { loadTemplate } from '../systems'
import { playerView } from '../rules'
import PageNav from '../PageNav.vue'
import PageView from './PageView.vue'
import TimelineView from '../TimelineView.vue'
import { provideCampaign } from '../campaignContext'
import '../campanhas.css'

const route = useRoute()
const systemId = computed(() => String(route.params.sistema ?? ''))
const id = computed(() => systemId.value || String(route.params.campanha ?? ''))
const pageId = computed(() => String(route.params.pagina ?? ''))
const base = computed(() => (systemId.value ? `/sistemas/${id.value}` : `/campanhas/${id.value}`))

const state = ref<'loading' | 'ready' | 'missing' | 'error'>('loading')
const message = ref('')
const campaign = ref<Campaign | null>(null)
provideCampaign(campaign)

watch(id, async v => {
  state.value = 'loading'
  campaign.value = null
  const r = systemId.value
    ? await loadTemplate(v).then(t => (t ? { ok: true as const, campaign: t, issues: [] } : { ok: false as const, notFound: true, message: 'Sistema não encontrado.' }))
    : await loadPublished(v)
  if (v !== id.value) return
  if (r.ok) { campaign.value = r.campaign; state.value = 'ready' }
  else { message.value = r.message; state.value = r.notFound ? 'missing' : 'error' }
}, { immediate: true })

/** O que o jogador navega: sem raças, classes, antecedentes, talentos e magias (só nas fichas). O modelo
 * do sistema (#/sistemas, só no npm run dev) é visão do Mestre e mostra tudo. */
const view = computed(() => (campaign.value && !systemId.value ? playerView(campaign.value) : campaign.value))
const page = computed(() => (view.value && pageId.value ? view.value.pages[pageId.value] ?? null : null))
const story = computed(() => (stories as { id: string; name: string; images: string[] }[]).find(s => s.id === id.value) ?? null)
const events = computed(() => (view.value ? timeline(view.value) : []))
/** Destaques da página inicial: as páginas de cada categoria, as com resumo primeiro. */
const sections = computed(() => {
  const c = view.value
  if (!c) return []
  return CATEGORIES.map(cat => ({
    ...cat,
    pages: pagesOf(c).filter(p => categoryOf(p.type) === cat.id && (cat.id !== 'localizacao' || p.parent === null))
      .sort((a, b) => Number(!!b.summary.trim()) - Number(!!a.summary.trim()) || byTitle(a, b)),
  })).filter(s => s.pages.length)
})

watch([campaign, page], () => {
  const name = campaign.value?.name ?? story.value?.name ?? 'Campanhas'
  document.title = page.value ? `${page.value.title} · ${name}` : name
}, { immediate: true })
</script>

<template>
  <div class="hs">
    <div v-if="state === 'loading'" class="hs-empty hs-wide" aria-live="polite">Carregando…</div>

    <div v-else-if="state !== 'ready'" class="hs-empty hs-wide">
      <h2>{{ story?.name ?? 'Campanhas' }}</h2>
      <p>{{ message }}</p>
      <RouterLink class="btn" to="/"><LayoutGrid :size="16" /> Voltar ao Hub</RouterLink>
    </div>

    <div v-else-if="campaign && view" class="hs-editor hs-wiki">
      <PageNav :campaign="view" :player="!systemId" :page-id="pageId" :base="base" back-to="/" back-label="Hub" :home="!page" />

      <section class="hs-main">
        <PageView v-if="page" :key="page.id" :campaign="view" :full="campaign" :page="page" :base="base" />

        <div v-else-if="pageId" class="hs-empty">
          <p>Esta página não existe nesta campanha.</p>
          <RouterLink class="btn ghost" :to="base">Voltar ao início</RouterLink>
        </div>

        <div v-else class="hs-home">
          <header class="hs-home-hero" :class="{ 'has-cover': story?.images?.length }">
            <img v-if="story?.images?.length" class="hs-home-cover" :src="story.images[0]" alt="" />
            <div class="hs-home-text">
              <span class="hub-kicker">Wiki da campanha</span>
              <h1>{{ campaign.name }}</h1>
              <p v-if="campaign.summary.trim()">{{ campaign.summary }}</p>
            </div>
          </header>

          <section v-for="s in sections" :key="s.id" class="hs-home-sect">
            <h2><BookOpen :size="18" /> {{ s.label }}</h2>
            <ul class="hs-home-grid">
              <li v-for="p in s.pages" :key="p.id">
                <RouterLink :to="`${base}/${p.id}`" class="hs-home-card">
                  <PageIcon class="hs-home-token" :page="p" />
                  <span>
                    <b>{{ p.title }}</b>
                    <small>{{ pageBadge(p) }}</small>
                    <em v-if="p.summary.trim()">{{ p.summary }}</em>
                  </span>
                </RouterLink>
              </li>
            </ul>
          </section>

          <section v-if="events.length" class="hs-home-sect">
            <h2><CalendarDays :size="18" /> Linha do tempo</h2>
            <TimelineView :events="events" :base="base" />
          </section>

          <p v-if="!sections.length" class="hs-empty">Esta campanha ainda não tem páginas.</p>
        </div>
      </section>
    </div>
  </div>
</template>

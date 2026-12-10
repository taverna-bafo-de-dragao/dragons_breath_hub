<script setup lang="ts">
// Uma página da Wiki, só leitura: caminho de lugares, título, ficha (Personagem e Inimigo), campos do
// tipo, texto, vínculos, o que ela contém e onde é mencionada.
import { computed, ref, watch } from 'vue'
import { MapPin, Route } from 'lucide-vue-next'
import { ancestorsOf, backlinksOf, childrenOf } from '../model'
import { mentionsOf, renderMarkdown } from '../markdown'
import { SHEET_STYLES, categoryOf, type Campaign, type Page, type SheetStyle } from '../types'
import { pageBadge, roleLabel, typeLabel } from '../ui'
import { imageUrl, isEmblem } from '../images'
import StatBlock from '../StatBlock.vue'
import CharacterHeader from '../CharacterHeader.vue'
import ReputationView from '../ReputationView.vue'
import PlaceView from '../PlaceView.vue'
import DeityView from '../DeityView.vue'
import RulesView from '../RulesView.vue'
import PageIcon from '../PageIcon.vue'
import EquipView from '../EquipView.vue'
import LinkCarousel from '../LinkCarousel.vue'
import { hasStats, sheetLabel } from '../sheet'

// campaign: o que o jogador navega; full: a campanha inteira, para a ficha calcular o que raça, classe,
// antecedente e talentos concedem (essas páginas não têm link: href vazio)
const props = defineProps<{ campaign: Campaign; full?: Campaign; page: Page; base: string }>()
const href = (p: Page) => (props.campaign.pages[p.id] ? `#${props.base}/${p.id}` : '')
const crumbs = computed(() => ancestorsOf(props.campaign, props.page.id).reverse())
const html = computed(() => renderMarkdown(props.page.body, props.campaign, href))
const isPlace = computed(() => categoryOf(props.page.type) === 'localizacao')
const isOrg = computed(() => categoryOf(props.page.type) === 'organizacao')
const isFaith = computed(() => categoryOf(props.page.type) === 'religiao' || props.page.type === 'classe')
const mdText = (s: string) => renderMarkdown(s, props.campaign, href)
const kids = computed(() => (isPlace.value || isOrg.value || isFaith.value ? childrenOf(props.campaign, props.page.id) : []))
const links = computed(() => props.page.links.map(l => ({ ...l, page: props.campaign.pages[l.to] })).filter(l => l.page))
/** Quem aponta para esta página (vínculos e rotas) e quem a cita no texto, sem repetir a mesma página e rótulo. */
const incoming = computed(() => {
  const out = backlinksOf(props.campaign, props.page.id).map(b => ({ page: b.page, label: b.label }))
  for (const m of mentionsOf(props.campaign, props.page.id)) if (!out.some(o => o.page.id === m.id)) out.push({ page: m, label: 'citado no texto' })
  return out
})
/** As fichas do personagem (a primeira e as outras), em abas. */
const sheets = computed(() => (props.page.sheet ? [props.page.sheet, ...(props.page.sheets ?? [])] : []))
const sheetIdx = ref(0)
watch(() => props.page.id, () => { sheetIdx.value = 0 })
const cur = computed(() => sheets.value[sheetIdx.value] ?? props.page.sheet ?? null)
const placeTitle = (id?: string | null) => (id ? props.campaign.pages[id] ?? null : null)
const role = computed(() => (props.page.type === 'personagem' ? roleLabel(props.page.role) : typeLabel(props.page.type)))
const image = computed(() => (props.page.sheet ? '' : props.page.image.trim()))
/** Imagem da página: chave de src/stories/img ou caminho/URL escrito pelo Mestre. */
const imageSrc = computed(() => imageUrl(image.value) || image.value)
/** Brasão de organização: aparece inteiro, ao lado do título. */
const emblem = computed(() => isEmblem(image.value) && !!imageUrl(image.value))

// Estilo da ficha escolhido pelo jogador (Hub ou Clássico): só muda a visão dele, fica guardado neste
// navegador por campanha; sem escolha, vale o estilo da campanha.
const styleKey = () => `campanhas/estilo/${props.campaign.id}`
function savedStyle(): SheetStyle | null {
  try { const v = localStorage.getItem(styleKey()); return v === 'hub' || v === 'classico' ? v : null } catch { return null }
}
const chosen = ref<SheetStyle | null>(savedStyle())
watch(() => props.campaign.id, () => { chosen.value = savedStyle() })
const style = computed<SheetStyle>(() => chosen.value ?? props.campaign.sheetStyle)
function setStyle(st: SheetStyle) {
  chosen.value = st
  try { localStorage.setItem(styleKey(), st) } catch { /* sem armazenamento: vale só nesta visita */ }
}
</script>

<template>
  <article class="hs-panel hs-view">
    <nav v-if="crumbs.length" class="hs-crumbs" aria-label="Onde fica">
      <template v-for="(a, i) in crumbs" :key="a.id">
        <span v-if="i" class="sep">›</span>
        <RouterLink :to="`${base}/${a.id}`">{{ a.title }}</RouterLink>
      </template>
    </nav>
    <header class="hs-view-head" :class="{ 'has-emblem': !page.sheet }">
      <span v-if="!page.sheet" class="hs-view-emblem" :class="{ emblem }"><PageIcon :page="page" /></span>
      <div class="hs-view-head-text">
      <span class="hs-view-type">{{ role }}<template v-if="page.type === 'cidade' && page.capital"> · Capital</template></span>
      <h1>{{ page.title }}</h1>
      <p v-if="page.summary.trim()" class="hs-view-sum">{{ page.summary }}</p>
      <ul v-if="page.tags.length" class="hs-view-tags"><li v-for="t in page.tags" :key="t" class="chip">{{ t }}</li></ul>
      </div>
    </header>

    <img v-if="imageSrc && !emblem" class="hs-view-img" :src="imageSrc" alt="" />

    <p v-if="page.type === 'evento' && page.when?.label" class="hs-view-field"><b>Quando</b> {{ page.when.label }}</p>
    <p v-if="page.type === 'pais' && page.nation && campaign.pages[page.nation]" class="hs-view-field">
      <b>Nação</b>
      <RouterLink class="hs-nation-link" :to="`${base}/${page.nation}`"><PageIcon class="hs-mini-token" :page="campaign.pages[page.nation]" />{{ campaign.pages[page.nation].title }}</RouterLink>
    </p>
    <p v-if="page.type === 'rota' && (page.from || page.to)" class="hs-view-field">
      <Route :size="16" aria-hidden="true" />
      <b>Liga</b>
      <RouterLink v-if="placeTitle(page.from)" :to="`${base}/${page.from}`">{{ placeTitle(page.from)!.title }}</RouterLink><span v-else>—</span>
      a
      <RouterLink v-if="placeTitle(page.to)" :to="`${base}/${page.to}`">{{ placeTitle(page.to)!.title }}</RouterLink><span v-else>—</span>
    </p>

    <div v-if="page.sheet && cur" class="hs-view-sheet">
      <div v-if="sheets.length > 1" class="hs-sheet-tabs" role="tablist" aria-label="Fichas do personagem">
        <button v-for="(sh, i) in sheets" :key="i" type="button" role="tab" :class="{ on: sheetIdx === i }" :aria-selected="sheetIdx === i" @click="sheetIdx = i">{{ sheetLabel(sh, i) }}</button>
      </div>
      <CharacterHeader :title="page.title" :sheet="cur" :role="role" />
      <ReputationView :reputations="page.sheet.reputations" :campaign="campaign" :href="id => `#${base}/${id}`" />
      <div v-if="hasStats(cur)" class="hs-view-style">
        <span class="hs-style" role="group" aria-label="Estilo da ficha">
          <button v-for="st in SHEET_STYLES" :key="st.id" type="button" :class="{ on: style === st.id }" :aria-pressed="style === st.id" :title="st.hint" @click="setStyle(st.id)">{{ st.label }}</button>
        </span>
      </div>
      <div v-if="hasStats(cur)" class="hs-sb-pair">
        <StatBlock :title="page.title" :sheet="cur" :campaign="full ?? campaign" :href="href" :variant="style" />
        <EquipView v-if="style === 'hub'" :sheet="cur" />
      </div>
    </div>

    <PlaceView :campaign="campaign" :page="page" :base="base" />
    <DeityView v-if="['divindade', 'religiao', 'panteao'].includes(page.type)" :campaign="campaign" :page="page" :base="base" />

    <RulesView :campaign="campaign" :page="page" :base="base" :md="mdText" part="head" />
    <div v-if="html" class="hs-prose" v-html="html"></div>
    <RulesView :campaign="campaign" :page="page" :base="base" :md="mdText" part="foot" />

    <section v-if="links.length" class="hs-sect">
      <h3>Vínculos</h3>
      <LinkCarousel :items="links.map(l => ({ page: l.page!, label: l.label }))" :base="base" />
    </section>

    <section v-if="kids.length" class="hs-sect">
      <h3 v-if="isOrg">Organizações vinculadas</h3>
      <h3 v-else-if="isFaith">{{ page.type === 'classe' ? 'Subclasses' : page.type === 'panteao' ? 'Religiões e divindades' : 'Divindades' }}</h3>
      <h3 v-else><MapPin :size="16" /> Contém</h3>
      <LinkCarousel :items="kids.map(k => ({ page: k, label: '' }))" :base="base" />
    </section>

    <section v-if="incoming.length" class="hs-sect">
      <h3>Mencionado em</h3>
      <LinkCarousel :items="incoming" :base="base" />
    </section>
  </article>
</template>

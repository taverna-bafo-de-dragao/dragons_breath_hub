<script setup lang="ts">
// Editor de uma página: tipo, lugar na árvore, textos, campos do tipo, vínculos e "Mencionado em".
// Os textos são salvos sozinhos meio segundo depois de parar de digitar (e ao sair da página).
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ImagePlus, Link2, Plus, Trash2, X } from 'lucide-vue-next'
import {  addLink, ancestorsOf, backlinksOf, childrenOf, deletePage, pagesOf, parentOptions, removeLink, renamePage, setParent, setType, updatePage, type PagePatch, pageOrigin, restoreFromSystem,
} from '../model'
import { mentionsOf, renderMarkdown } from '../markdown'
import { campanhas } from '../store'
import { CATEGORIES, LINK_LABELS, ROLES, SHEET_STYLES, canLink, categoryOf, hasParentField, type Campaign, type Page, type Role, type SheetStyle } from '../types'
import { TYPE_GROUPS, byTitle, pageBadge, roleLabel, typeLabel } from '../ui'
import { sheetLabel, type Sheet } from '../sheet'
import StatBlock from '../StatBlock.vue'
import CharacterHeader from '../CharacterHeader.vue'
import ReputationView from '../ReputationView.vue'
import EquipView from '../EquipView.vue'
import SheetForm from './SheetForm.vue'
import IconPicker from './IconPicker.vue'
import PageIcon from '../PageIcon.vue'
import PlaceForm from './PlaceForm.vue'
import DeityForm from './DeityForm.vue'
import RulesForm from './RulesForm.vue'
import GrantForm from './GrantForm.vue'
import { GRANT_TYPES } from '../rules'
import DeityView from '../DeityView.vue'
import PagePicker from './PagePicker.vue'
import { systemIdOf, systemOf } from '../systems'
import LinkCarousel from '../LinkCarousel.vue'
import { hasPlaceSections, type PlaceInfo } from '../place'
import { emblemSetOf, isEmblem } from '../images'
import type { PageIconChoice } from '../pageIcons'

const props = defineProps<{ campaign: Campaign; page: Page; hrefBase: string }>()
const emit = defineEmits<{ 'new-child': [parent: string] }>()
const router = useRouter()
const store = campanhas()
const issues = ref<string[]>([])
const run = (op: (c: Campaign) => string[]) => { issues.value = store.mutate(props.campaign.id, op); return !issues.value.length }

const isPlace = computed(() => categoryOf(props.page.type) === 'localizacao')
const places = computed(() => pagesOf(props.campaign).filter(p => p.id !== props.page.id && categoryOf(p.type) === 'localizacao').sort(byTitle))

// ---------- textos (rascunho com gravação adiada) ----------
const draft = reactive({
  title: props.page.title,
  summary: props.page.summary,
  body: props.page.body,
  tags: props.page.tags.join(', '),
  image: props.page.image,
  whenLabel: props.page.when?.label ?? '',
  whenSort: props.page.when?.sort ?? 0,
  /** Rascunho da ficha (Personagem e Inimigo). */
  sheet: (props.page.sheet ? JSON.parse(JSON.stringify(props.page.sheet)) : null) as Sheet | null,
  /** As outras fichas do personagem (cada uma com o seu título). */
  sheets: JSON.parse(JSON.stringify(props.page.sheets ?? [])) as Sheet[],
  /** Rascunho das seções de lugar (Região e Cidade). */
  place: (props.page.place ? JSON.parse(JSON.stringify(props.page.place)) : null) as PlaceInfo | null,
})
let timer: ReturnType<typeof setTimeout> | null = null
const dirty = ref(false)
function flush() {
  if (timer) { clearTimeout(timer); timer = null }
  if (!dirty.value) return
  dirty.value = false
  const patch: PagePatch = {
    title: draft.title, summary: draft.summary, body: draft.body, image: draft.image,
    tags: draft.tags.split(','),
  }
  if (draft.sheet && props.page.sheet) { patch.sheet = draft.sheet; patch.sheets = draft.sheets }
  if (draft.place && props.page.place) patch.place = draft.place
  if (props.page.type === 'evento') patch.when = { label: draft.whenLabel, sort: Number(draft.whenSort) || 0 }
  run(c => updatePage(c, props.page.id, patch))
}
watch(draft, () => { dirty.value = true; if (timer) clearTimeout(timer); timer = setTimeout(flush, 500) })
onBeforeUnmount(flush)

const preview = ref(false)

// ---------- fichas: várias por personagem, em abas; cada uma em Preencher e Pré-visualizar ----------
const sheetIdx = ref(0)
const sheetMode = ref<'fill' | 'view'>('fill')
const allSheets = computed(() => (draft.sheet ? [draft.sheet, ...draft.sheets] : []))
const cur = computed(() => allSheets.value[sheetIdx.value] ?? draft.sheet)
/** Nova ficha: uma cópia da aberta, para mudar só o que for diferente. */
function addSheet() {
  if (!cur.value) return
  const copy = JSON.parse(JSON.stringify(cur.value)) as Sheet
  copy.label = `Ficha ${allSheets.value.length + 1}`
  copy.reputations = []
  draft.sheets.push(copy)
  sheetIdx.value = allSheets.value.length - 1
}
function removeSheet() {
  if (sheetIdx.value < 1) return
  const s = cur.value!
  if (!confirm(`Remover a ficha "${sheetLabel(s, sheetIdx.value)}"?`)) return
  draft.sheets.splice(sheetIdx.value - 1, 1)
  sheetIdx.value = Math.max(0, sheetIdx.value - 1)
}
/** O estilo das fichas vale para a campanha inteira. */
const setStyle = (st: SheetStyle) => run(c => { c.sheetStyle = st; c.updated = Date.now(); return [] })
const sheetHref = (p: Page) => `#${props.hrefBase}/${p.id}`
const html = computed(() => renderMarkdown(draft.body, props.campaign, p => `#${props.hrefBase}/${p.id}`))

// ---------- tipo, pai e campos de escolha (gravam na hora) ----------
function changeType(e: Event) {
  const sel = e.target as HTMLSelectElement
  flush()
  if (!run(c => setType(c, props.page.id, sel.value))) { sel.value = props.page.type; return }
  // a ficha pode ter aparecido (Mito → Inimigo) ou sumido (Personagem → Item)
  draft.sheet = props.page.sheet ? JSON.parse(JSON.stringify(props.page.sheet)) : null
  draft.sheets = JSON.parse(JSON.stringify(props.page.sheets ?? []))
  sheetIdx.value = 0
  draft.place = props.page.place ? JSON.parse(JSON.stringify(props.page.place)) : null
  dirty.value = false
}
function changeParent(e: Event) {
  const sel = e.target as HTMLSelectElement
  if (!run(c => setParent(c, props.page.id, sel.value || null))) sel.value = props.page.parent ?? ''
}
const isOrg = computed(() => categoryOf(props.page.type) === 'organizacao')
const isFaith = computed(() => (categoryOf(props.page.type) === 'religiao' && props.page.type !== 'divindade') || props.page.type === 'classe')
/** Tipos com livro de origem e dados de regras (RulesForm). */
const WITH_RULES = ['raca', 'subraca', 'classe', 'subclasse', 'antecedente', 'talento', 'magia', 'divindade', 'religiao', 'panteao']
const withParent = computed(() => hasParentField(props.page.type))
const parents = computed(() => (withParent.value ? parentOptions(props.campaign, props.page.type, props.page.id) : []))
const setField = (patch: PagePatch) => run(c => updatePage(c, props.page.id, patch))
const kids = computed(() => childrenOf(props.campaign, props.page.id))

// ---------- ícone da página (MDI) ou brasão (Facção e Grupo: img/factions; Nação: img/nations) ----------
const emblemSet = computed(() => emblemSetOf(props.page.type))
const pickingIcon = ref(false)
/** O ícone mostrado já reflete o brasão do rascunho (ainda não gravado); sem ícone próprio, a organização mostra o herdado do pai. */
const iconPage = computed(() => ({ type: props.page.type, image: draft.image, icon: props.page.icon, sheet: undefined, parent: props.page.parent, nation: props.page.nation }))
/** Nação (lugar): a organização Nação ligada, escolhida numa grade. */
const pickingNation = ref(false)
const nationOrgs = computed(() => pagesOf(props.campaign).filter(p => p.type === 'nacao'))
function pickNation(id: string) {
  setField({ nation: props.page.nation === id ? null : id })
  pickingNation.value = false
}
function pickIcon(choice: PageIconChoice | null) {
  if (isEmblem(draft.image)) draft.image = ''
  flush()
  setField({ icon: choice })
}
function pickEmblem(key: string) {
  draft.image = key
  flush()
  setField({ icon: null })
}
const crumbs = computed(() => ancestorsOf(props.campaign, props.page.id).reverse())

// ---------- vínculos ----------
const linkTo = ref('')
const linkLabel = ref('')
const linkTargets = computed(() => CATEGORIES.map(cat => ({
  label: cat.label,
  pages: pagesOf(props.campaign).filter(p => categoryOf(p.type) === cat.id && p.id !== props.page.id && canLink(props.page.type, p.type)).sort(byTitle),
})).filter(g => g.pages.length))
function link() {
  if (!linkTo.value) return
  if (run(c => addLink(c, props.page.id, linkTo.value, linkLabel.value))) { linkTo.value = ''; linkLabel.value = '' }
}
const incoming = computed(() => backlinksOf(props.campaign, props.page.id))
const mentions = computed(() => mentionsOf(props.campaign, props.page.id))

// ---------- excluir ----------
/** Página do sistema (modelo): sem mudança, editada nesta campanha, ou só da campanha. */
const origin = computed(() => pageOrigin(props.campaign, props.page.id))
const systemShort = computed(() => systemOf(props.campaign.system)?.short ?? '')
/** Editando o próprio sistema (conteúdo base), não uma campanha. */
const inSystem = computed(() => !!systemIdOf(props.campaign.id))
const originLabel = computed(() => inSystem.value
  ? (origin.value === 'sistema' ? 'Gerada (SRD/índice)' : 'Editada pelo Mestre')
  : (origin.value === 'sistema' ? `Do sistema ${systemShort.value}` : 'Editada nesta campanha'))
const savedLabel = computed(() => dirty.value || store.state.systemSaving[systemIdOf(props.campaign.id) ?? ''] ? 'Salvando…'
  : store.state.error ? 'Não salvo' : inSystem.value ? 'Salvo no sistema' : 'Salvo no navegador')
function restore() {
  if (!confirm(inSystem.value ? `Voltar "${props.page.title}" ao conteúdo gerado? As suas edições nela somem.` : `Herdar "${props.page.title}" do sistema? As mudanças desta campanha nesta página somem.`)) return
  if (timer) { clearTimeout(timer); timer = null }
  dirty.value = false
  if (!run(c => restoreFromSystem(c, props.page.id))) return
  reloadDraft()
}
/** O rascunho volta a ser a página gravada (depois de herdar do sistema), sem gravar de novo. */
async function reloadDraft() {
  // a página nova (do sistema) chega pelas props no próximo ciclo
  await nextTick()
  const p = props.page
  Object.assign(draft, {
    title: p.title, summary: p.summary, body: p.body, tags: p.tags.join(', '), image: p.image,
    whenLabel: p.when?.label ?? '', whenSort: p.when?.sort ?? 0,
    sheet: p.sheet ? JSON.parse(JSON.stringify(p.sheet)) : null,
    sheets: JSON.parse(JSON.stringify(p.sheets ?? [])),
    place: p.place ? JSON.parse(JSON.stringify(p.place)) : null,
  })
  sheetIdx.value = 0
  await nextTick()
  if (timer) { clearTimeout(timer); timer = null }
  dirty.value = false
}
function remove() {
  if (origin.value !== 'campanha') {
    if (!confirm(inSystem.value ? `Ocultar "${props.page.title}" no sistema? Some de todas as campanhas; pode voltar pelo resumo do sistema.` : `Ocultar "${props.page.title}" nesta campanha? Ela continua no sistema e pode voltar pela página da campanha.`)) return
    if (timer) { clearTimeout(timer); timer = null }
    dirty.value = false
    if (run(c => deletePage(c, props.page.id))) router.push(props.hrefBase)
    return
  }
  const n = kids.value.length
  const extra = n ? `\n\nAs ${n} página(s) dentro dela sobem um nível.` : ''
  if (!confirm(`Excluir "${props.page.title}"?${extra}\n\nOs vínculos para ela também somem. Não dá para desfazer.`)) return
  if (timer) { clearTimeout(timer); timer = null }
  dirty.value = false
  const parent = props.page.parent
  if (run(c => deletePage(c, props.page.id))) router.push(parent ? `${props.hrefBase}/${parent}` : props.hrefBase)
}

// ---------- id ----------
const newId = ref(props.page.id)
watch(() => props.page.id, v => { newId.value = v })
/** Troca o id: grava o rascunho antes e abre a página no endereço novo. */
function changeId() {
  flush()
  let next: string | null = null
  const ok = run(c => { const r = renamePage(c, props.page.id, newId.value); next = r.id; return r.issues })
  if (ok && next) router.replace(`${props.hrefBase}/${next}`)
}

const title = (id?: string | null) => (id ? props.campaign.pages[id]?.title ?? id : '')
</script>

<template>
  <article class="hs-panel">
    <header class="hs-panel-head">
      <div class="hs-crumbs" v-if="page.parent">
        <template v-for="(a, i) in crumbs" :key="a.id">
          <span v-if="i" class="sep">›</span>
          <RouterLink :to="`${hrefBase}/${a.id}`">{{ a.title }}</RouterLink>
        </template>
      </div>
      <span v-if="origin !== 'campanha'" class="hs-page-origin" :class="origin">
        {{ originLabel }}
        <!-- toda página herdada tem o botão; sem mudanças ela já é igual à do sistema -->
        <button type="button" class="btn ghost sm" :disabled="origin !== 'editada'"
          :title="origin !== 'editada' ? (inSystem ? 'Já é o conteúdo gerado' : 'Já é igual à página do sistema') : inSystem ? 'Desfazer as suas edições e voltar ao gerado' : 'Desfazer as mudanças desta campanha e voltar à página do sistema'"
          @click="restore">{{ inSystem ? 'Voltar ao gerado' : 'Herdar do sistema' }}</button>
      </span>
      <span class="hs-saved" :class="{ dirty }">{{ savedLabel }}</span>
    </header>

    <div v-if="!draft.sheet" class="hs-emblem-row">
      <button type="button" class="hs-emblem-pick" :class="{ emblem: isEmblem(draft.image) }" :aria-label="emblemSet ? 'Escolher ícone ou brasão' : 'Escolher ícone'" title="Trocar ícone" @click="pickingIcon = true">
        <PageIcon :page="iconPage" />
        <small><ImagePlus :size="13" /> Trocar</small>
      </button>
      <input v-model="draft.title" class="hs-title" type="text" aria-label="Título" />
    </div>
    <input v-else v-model="draft.title" class="hs-title" type="text" aria-label="Título" />
    <IconPicker v-if="pickingIcon" :page="iconPage" @icon="pickIcon" @emblem="pickEmblem" @close="pickingIcon = false" />

    <ul v-if="issues.length" class="hs-alert err"><li v-for="(m, i) in issues" :key="i">{{ m }}</li></ul>

    <div class="hs-fields">
      <label>
        <span>Tipo</span>
        <select :value="page.type" @change="changeType">
          <optgroup v-for="g in TYPE_GROUPS" :key="g.label" :label="g.label">
            <option v-for="t in g.types" :key="t.id" :value="t.id">{{ t.label }}</option>
          </optgroup>
        </select>
      </label>
      <label v-if="withParent" class="grow">
        <span>{{ isOrg ? 'Pertence a' : 'Fica dentro de' }}</span>
        <select :value="page.parent ?? ''" @change="changeParent">
          <option value="">{{ isOrg ? 'Nenhuma (independente)' : 'Nenhum (raiz)' }}</option>
          <option v-for="p in parents" :key="p.id" :value="p.id">{{ p.title }} · {{ typeLabel(p.type) }}</option>
        </select>
      </label>

      <label v-if="page.type === 'personagem'">
        <span>Papel</span>
        <select :value="page.role" @change="setField({ role: ($event.target as HTMLSelectElement).value as Role })">
          <option v-for="r in ROLES" :key="r.id" :value="r.id">{{ r.label }}</option>
        </select>
      </label>
      <template v-if="page.type === 'evento'">
        <label class="grow"><span>Quando</span><input v-model="draft.whenLabel" type="text" placeholder="Ex.: Ano 302, inverno" /></label>
        <label title="Posição do Evento na linha do tempo (pode ser negativo)"><span>Ano</span><input v-model.number="draft.whenSort" type="number" step="1" /></label>
      </template>
      <label v-if="page.type === 'cidade'" class="hs-check">
        <input type="checkbox" :checked="page.capital" @change="setField({ capital: ($event.target as HTMLInputElement).checked })" />
        <span>Capital</span>
      </label>
      <div v-if="page.type === 'pais'" class="grow hs-nation-f">
        <span class="hs-spf-lbl">Organização Nação</span>
        <button type="button" class="hs-nation-pick" @click="pickingNation = true">
          <template v-if="page.nation && campaign.pages[page.nation]">
            <span class="hs-nation-ic"><PageIcon :page="campaign.pages[page.nation]" /></span>{{ campaign.pages[page.nation].title }}
          </template>
          <template v-else>Escolher a Nação…</template>
        </button>
        <button v-if="page.nation" type="button" class="btn ghost sm icon" aria-label="Desvincular a Nação" @click="setField({ nation: null })"><X :size="14" /></button>
        <PagePicker v-if="pickingNation" title="Organização Nação" :pages="nationOrgs" :selected="page.nation ? [page.nation] : []" @toggle="pickNation" @close="pickingNation = false" />
      </div>
      <template v-if="page.type === 'rota'">
        <label class="grow">
          <span>Origem</span>
          <select :value="page.from ?? ''" @change="setField({ from: ($event.target as HTMLSelectElement).value || null })">
            <option value="">—</option>
            <option v-for="p in places" :key="p.id" :value="p.id">{{ p.title }} · {{ typeLabel(p.type) }}</option>
          </select>
        </label>
        <label class="grow">
          <span>Destino</span>
          <select :value="page.to ?? ''" @change="setField({ to: ($event.target as HTMLSelectElement).value || null })">
            <option value="">—</option>
            <option v-for="p in places" :key="p.id" :value="p.id">{{ p.title }} · {{ typeLabel(p.type) }}</option>
          </select>
        </label>
      </template>

      <label class="full"><span>Resumo (uma linha)</span><input v-model="draft.summary" type="text" /></label>
      <label class="grow"><span>Marcadores (separados por vírgula)</span><input v-model="draft.tags" type="text" /></label>
      <label v-if="!draft.sheet && !emblemSet" class="grow"><span>Capa (caminho ou URL)</span><input v-model="draft.image" type="text" placeholder="./img/stories/..." /></label>
    </div>

    <PlaceForm v-if="hasPlaceSections(page.type)" :campaign="campaign" :page="page" :place="draft.place" :href-base="hrefBase" />
    <RulesForm v-if="WITH_RULES.includes(page.type)" :campaign="campaign" :page="page" :href-base="hrefBase" @change="setField" />
    <GrantForm v-if="GRANT_TYPES.includes(page.type)" :page="page" @change="g => setField({ grants: g })" />
    <DeityForm v-if="page.type === 'divindade'" :deity="page.deity" :campaign="campaign" :href-base="hrefBase" @change="d => setField({ deity: d })" />
    <DeityView v-else-if="page.type === 'religiao' || page.type === 'panteao'" :campaign="campaign" :page="page" :base="hrefBase" />

    <section v-if="draft.sheet" class="hs-sect hs-sheet">
      <h3 class="hs-sheet-h">
        Ficha
        <span class="hs-style" role="group" aria-label="Estilo da ficha (vale para a campanha inteira)" title="Vale para todas as fichas da campanha">
          <button v-for="st in SHEET_STYLES" :key="st.id" type="button" :class="{ on: campaign.sheetStyle === st.id }" :aria-pressed="campaign.sheetStyle === st.id" :title="st.hint" @click="setStyle(st.id)">{{ st.label }}</button>
        </span>
      </h3>
      <div class="hs-sheet-tabs" role="tablist" aria-label="Fichas do personagem">
        <button v-for="(sh, i) in allSheets" :key="i" type="button" role="tab" :class="{ on: sheetIdx === i }" :aria-selected="sheetIdx === i" @click="sheetIdx = i">{{ sheetLabel(sh, i) }}</button>
        <button type="button" class="btn ghost sm" title="Nova ficha (cópia da aberta)" @click="addSheet"><Plus :size="14" /> Ficha</button>
      </div>
      <div v-if="cur" class="hs-sheet-bar">
        <label class="grow"><span>Título desta ficha</span><input v-model="cur.label" type="text" :placeholder="sheetIdx ? `Ficha ${sheetIdx + 1}` : 'Principal'" /></label>
        <button v-if="sheetIdx > 0" type="button" class="btn ghost sm" @click="removeSheet"><Trash2 :size="14" /> Remover esta ficha</button>
      </div>
      <div class="hs-tabs hs-sheet-mode" role="tablist" aria-label="Ficha">
        <button type="button" role="tab" :class="{ on: sheetMode === 'fill' }" :aria-selected="sheetMode === 'fill'" @click="sheetMode = 'fill'">Preencher</button>
        <button type="button" role="tab" :class="{ on: sheetMode === 'view' }" :aria-selected="sheetMode === 'view'" @click="sheetMode = 'view'">Pré-visualizar</button>
      </div>
      <SheetForm v-if="cur && sheetMode === 'fill'" :key="sheetIdx" :sheet="cur" :campaign="campaign" :main="sheetIdx === 0" />
      <div v-else-if="cur" class="hs-sheet-view">
        <CharacterHeader :title="draft.title || page.title" :sheet="cur" :role="page.type === 'personagem' ? roleLabel(page.role) : 'Inimigo'" />
        <ReputationView :reputations="draft.sheet.reputations" :campaign="campaign" :href="id => `#${hrefBase}/${id}`" />
        <div class="hs-sb-pair">
          <StatBlock :title="draft.title || page.title" :sheet="cur" :campaign="campaign" :href="sheetHref" :variant="campaign.sheetStyle" />
          <EquipView v-if="campaign.sheetStyle === 'hub'" :sheet="cur" />
        </div>
      </div>
    </section>

    <div class="hs-body">
      <div class="hs-tabs">
        <button :class="{ on: !preview }" @click="preview = false">Texto</button>
        <button :class="{ on: preview }" @click="flush(); preview = true">Prévia</button>
        <span class="hs-hint">Markdown. Cite outra página com <code>[[Título]]</code> ou <code>[[id|texto]]</code>.</span>
      </div>
      <textarea v-if="!preview" v-model="draft.body" class="inp hs-text" rows="16" aria-label="Texto da página"></textarea>
      <div v-else class="hs-prose" v-html="html || '<p class=hs-meta>Sem texto.</p>'"></div>
    </div>

    <section class="hs-sect">
      <h3><Link2 :size="16" /> Vínculos</h3>
      <ul v-if="page.links.length" class="hs-links">
        <li v-for="(l, i) in page.links" :key="i">
          <span class="hs-lbl">{{ l.label }}</span>
          <RouterLink :to="`${hrefBase}/${l.to}`">{{ title(l.to) }}</RouterLink>
          <span class="hs-badge" v-if="campaign.pages[l.to]">{{ pageBadge(campaign.pages[l.to]) }}</span>
          <button class="btn ghost sm icon" aria-label="Remover vínculo" @click="run(c => removeLink(c, page.id, i))"><X :size="14" /></button>
        </li>
      </ul>
      <form class="hs-fields" @submit.prevent="link">
        <label class="grow">
          <span>Rótulo</span>
          <input v-model="linkLabel" type="text" list="hs-link-labels" placeholder="relacionado a" />
          <datalist id="hs-link-labels"><option v-for="l in LINK_LABELS" :key="l" :value="l" /></datalist>
        </label>
        <label class="grow">
          <span>Página</span>
          <select v-model="linkTo">
            <option value="">Escolha…</option>
            <optgroup v-for="g in linkTargets" :key="g.label" :label="g.label">
              <option v-for="p in g.pages" :key="p.id" :value="p.id">{{ p.title }} · {{ pageBadge(p) }}</option>
            </optgroup>
          </select>
        </label>
        <button class="btn sm" type="submit" :disabled="!linkTo"><Plus :size="15" /> Vincular</button>
      </form>
      <p v-if="!linkTargets.length" class="hs-meta">Nenhuma página pode se vincular a esta ainda. Lugares ligam-se a lugares pela árvore.</p>
    </section>

    <section v-if="isPlace || isFaith || (isOrg && (kids.length || page.type !== 'grupo'))" class="hs-sect">
      <h3>{{ isOrg ? 'Organizações vinculadas' : isFaith ? (page.type === 'classe' ? 'Subclasses' : page.type === 'panteao' ? 'Religiões e divindades' : 'Divindades') : 'Contém' }}</h3>
      <LinkCarousel v-if="kids.length" :items="kids.map(k => ({ page: k, label: '' }))" :base="hrefBase" />
      <button class="btn ghost sm" @click="flush(); emit('new-child', page.id)"><Plus :size="15" /> Nova página aqui</button>
    </section>

    <section class="hs-sect">
      <h3>Mencionado em</h3>
      <LinkCarousel v-if="incoming.length || mentions.length" :items="[...incoming, ...mentions.map(m => ({ page: m, label: 'citado no texto' }))]" :base="hrefBase" />
      <p v-else class="hs-meta">Nenhuma página aponta para esta.</p>
    </section>

    <footer class="hs-foot">
      <form class="hs-id-f" @submit.prevent="changeId">
        <label><span>Id (endereço)</span><input v-model="newId" type="text" spellcheck="false" aria-label="Id da página" /></label>
        <button class="btn ghost sm" type="submit" :disabled="!newId.trim() || newId.trim() === page.id">Alterar id</button>
      </form>
      <button class="btn ghost sm" @click="remove"><Trash2 :size="15" /> {{ origin === 'campanha' ? 'Excluir página' : inSystem ? 'Ocultar no sistema' : 'Ocultar nesta campanha' }}</button>
    </footer>
  </article>
</template>

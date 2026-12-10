<script setup lang="ts">
// Uma Campanha no gerenciador: à esquerda as páginas (por categoria; lugares em árvore), à direita
// a página aberta, o formulário de nova página ou o resumo da campanha.
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Download, Plus, X, Eye } from 'lucide-vue-next'
import { createPage, pagesOf, parentOptions, timeline, validateCampaign, setSystem, templateIn, unhidePage } from '../model'
import { downloadCampaign, campanhas } from '../store'
import { CATEGORIES, PAGE_TYPE, SHEET_STYLES, categoryOf, hasParentField, isDungeon, type SheetStyle, type Campaign, type Category } from '../types'
import { TYPE_GROUPS, byTitle, typeLabel } from '../ui'
import PageNav from '../PageNav.vue'
import TimelineView from '../TimelineView.vue'
import { SYSTEMS, editsPath, systemIdOf, systemOf, templateOf } from '../systems'
import PageEditor from './PageEditor.vue'

const props = defineProps<{ campaign: Campaign; pageId: string }>()
const router = useRouter()
const store = campanhas()
const base = computed(() => `/campanhas/mestre/${props.campaign.id}`)
/** Editando o conteúdo base de um sistema (#/campanhas/mestre/@<sistema>). */
const sysId = computed(() => systemIdOf(props.campaign.id))
const page = computed(() => (props.pageId ? props.campaign.pages[props.pageId] ?? null : null))

// ---------- nova página ----------
const creating = ref(false)
const newType = ref('personagem')
const newTitle = ref('')
const newParent = ref('')
const newIssues = ref<string[]>([])
const newIsPlace = computed(() => hasParentField(newType.value))
const newParents = computed(() => (newIsPlace.value ? parentOptions(props.campaign, newType.value) : []))

/** Abre o formulário; `parent` sugere o pai (o lugar aberto) e um tipo que caiba nele. */
function openNew(parent?: string) {
  creating.value = true
  newIssues.value = []
  newTitle.value = ''
  const p = parent ? props.campaign.pages[parent] : null
  if (p && ['localizacao', 'organizacao', 'religiao'].includes(categoryOf(p.type) ?? '')) {
    // um tipo que fica direto dentro dele, preferindo o que não é masmorra (Distrito → Ponto de Interesse)
    const direct = TYPE_GROUPS.flatMap(g => g.types).filter(t => PAGE_TYPE[t.id].parents.includes(p.type))
    const fits = direct.find(t => !isDungeon(t.id)) ?? direct[0]
    if (fits) newType.value = fits.id
    newParent.value = p.id
  } else newParent.value = ''
}
watch(newType, () => { if (newParent.value && !newParents.value.some(p => p.id === newParent.value)) newParent.value = '' })

function create() {
  let created = ''
  const res = store.mutate(props.campaign.id, c => {
    const r = createPage(c, { type: newType.value, title: newTitle.value || typeLabel(newType.value), parent: newIsPlace.value ? newParent.value || null : null })
    if (r.page) created = r.page.id
    return r.issues
  })
  newIssues.value = res
  if (!res.length && created) { creating.value = false; router.push(`${base.value}/${created}`) }
}

// ---------- resumo da campanha ----------
const name = ref(props.campaign.name)
const summary = ref(props.campaign.summary)
watch(() => props.campaign.id, () => { name.value = props.campaign.name; summary.value = props.campaign.summary })
// ---------- sistema (modelo) ----------
const changeSystem = (e: Event) => {
  const id = (e.target as HTMLSelectElement).value
  const cur = systemOf(props.campaign.system)
  if (cur && !confirm(`Trocar o sistema? As páginas de ${cur.short} que esta campanha não editou deixam de aparecer; as editadas ficam.`)) {
    (e.target as HTMLSelectElement).value = props.campaign.system
    return
  }
  store.mutate(props.campaign.id, c => setSystem(c, id, templateOf(id)))
}
const hiddenPages = computed(() => {
  const t = templateIn(props.campaign)
  return props.campaign.hidden.map(id => ({ id, title: t?.pages[id]?.title ?? id }))
})
const unhide = (id: string) => store.mutate(props.campaign.id, c => unhidePage(c, id))
const setStyle = (st: SheetStyle) => store.mutate(props.campaign.id, c => { c.sheetStyle = st === 'hub' ? 'hub' : 'classico'; c.updated = Date.now(); return [] })
const saveInfo = () => store.rename(props.campaign.id, name.value, summary.value)
const issues = computed(() => validateCampaign(props.campaign))
const events = computed(() => timeline(props.campaign))
const counts = computed(() => CATEGORIES.map(c => ({ ...c, n: pagesOf(props.campaign).filter(p => categoryOf(p.type) === c.id).length })))

watch(() => props.pageId, () => { creating.value = false })
</script>

<template>
  <div class="hs-editor">
    <PageNav :campaign="campaign" :page-id="pageId" :base="base" back-to="/campanhas/mestre" back-label="Campanhas" :home="!page && !creating">
      <template #actions>
        <button class="btn sm hs-newbtn" @click="openNew(page?.id)"><Plus :size="15" /> Nova página</button>
      </template>
    </PageNav>

    <section class="hs-main">
      <p v-if="store.state.error" class="hs-alert err">{{ store.state.error }}</p>

      <form v-if="creating" class="hs-panel" @submit.prevent="create">
        <header class="hs-panel-head">
          <h2>Nova página</h2>
          <button type="button" class="btn ghost sm icon" aria-label="Fechar" @click="creating = false"><X :size="16" /></button>
        </header>
        <div class="hs-fields">
          <label>
            <span>Tipo</span>
            <select v-model="newType">
              <optgroup v-for="g in TYPE_GROUPS" :key="g.label" :label="g.label">
                <option v-for="t in g.types" :key="t.id" :value="t.id">{{ t.label }}</option>
              </optgroup>
            </select>
          </label>
          <label class="grow">
            <span>Título</span>
            <input v-model="newTitle" type="text" :placeholder="typeLabel(newType)" autofocus />
          </label>
          <label v-if="newIsPlace" class="grow">
            <span>Fica dentro de</span>
            <select v-model="newParent">
              <option value="">Nenhum (raiz)</option>
              <option v-for="p in newParents" :key="p.id" :value="p.id">{{ p.title }} · {{ typeLabel(p.type) }}</option>
            </select>
          </label>
        </div>
        <ul v-if="newIssues.length" class="hs-alert err"><li v-for="(m, i) in newIssues" :key="i">{{ m }}</li></ul>
        <div class="hs-row"><button class="btn" type="submit"><Plus :size="16" /> Criar</button></div>
      </form>

      <PageEditor v-else-if="page" :key="page.id" :campaign="campaign" :page="page" :href-base="base" @new-child="openNew" />

      <div v-else-if="pageId" class="hs-empty">
        <p>A página <code>{{ pageId }}</code> não existe nesta campanha.</p>
        <RouterLink class="btn ghost" :to="base">Voltar ao resumo</RouterLink>
      </div>

      <div v-else class="hs-panel">
        <template v-if="sysId">
          <header class="hs-panel-head">
            <h2>Sistema: {{ campaign.name }}</h2>
            <span class="hs-saved" :class="{ dirty: store.state.systemSaving[sysId] }">{{ store.state.systemSaving[sysId] ? 'Salvando…' : store.state.error ? 'Não salvo' : 'Salvo no sistema' }}</span>
          </header>
          <p class="hs-meta">O conteúdo base que as campanhas de {{ systemOf(sysId)?.short }} herdam. Edite uma página, crie páginas novas ou oculte o que não deve aparecer: vale para todas as campanhas deste sistema, menos nas páginas que a campanha já mudou por conta própria.</p>
          <p class="hs-meta">As edições ficam em <code>{{ editsPath(sysId) }}</code>, por cima do conteúdo gerado (<code>src/stories/systems/{{ sysId }}.json</code>); regerar o sistema não as apaga. Publique junto com o site.</p>
        </template>
        <template v-else>
        <header class="hs-panel-head">
          <h2>Campanha</h2>
          <button class="btn ghost sm" @click="downloadCampaign(store, campaign.id)"><Download :size="15" /> Exportar JSON</button>
        </header>
        <div class="hs-fields">
          <label class="grow"><span>Nome</span><input v-model="name" type="text" @change="saveInfo" /></label>
          <label class="full"><span>Resumo</span><textarea v-model="summary" rows="3" class="inp" @change="saveInfo"></textarea></label>
        </div>
        <div class="hs-fields">
          <label class="grow">
            <span>Sistema</span>
            <select :value="campaign.system" @change="changeSystem">
              <option value="">Nenhum</option>
              <option v-for="s in SYSTEMS" :key="s.id" :value="s.id">{{ s.name }}</option>
            </select>
          </label>
          <label class="grow">
            <span>Estilo das fichas</span>
            <select :value="campaign.sheetStyle" @change="setStyle(($event.target as HTMLSelectElement).value as SheetStyle)">
              <option v-for="st in SHEET_STYLES" :key="st.id" :value="st.id">{{ st.label }}: {{ st.hint }}</option>
            </select>
          </label>
        </div>
        </template>
        <p v-if="!sysId && systemOf(campaign.system)" class="hs-meta">As raças, classes, antecedentes, talentos e magias de {{ systemOf(campaign.system)!.short }} aparecem nesta campanha. Edite uma página para ter a versão desta campanha, ou oculte o que não existe aqui.</p>
        <div v-if="hiddenPages.length" class="hs-hidden">
          <b>{{ sysId ? 'Ocultas no sistema' : 'Ocultas nesta campanha' }} ({{ hiddenPages.length }})</b>
          <ul class="hs-pf-chips"><li v-for="h in hiddenPages" :key="h.id" class="chip">{{ h.title }}<button type="button" title="Mostrar de novo" :aria-label="`Mostrar ${h.title}`" @click="unhide(h.id)"><Eye :size="12" /></button></li></ul>
        </div>
        <p v-if="!sysId" class="hs-meta">Id <code>{{ campaign.id }}</code>. Para publicar, salve o JSON exportado como <code>dragons_breath_lore/campaigns/{{ campaign.id }}.json</code>.</p>
        <div class="hs-counts">
          <div v-for="c in counts" :key="c.id"><b>{{ c.n }}</b><span>{{ c.label }}</span></div>
        </div>
        <div v-if="issues.length" class="hs-alert err">
          <b>Problemas nos dados:</b>
          <ul><li v-for="(m, i) in issues" :key="i">{{ m }}</li></ul>
        </div>
        <h3>Linha do tempo</h3>
        <TimelineView v-if="events.length" :events="events" :base="base" />
        <p v-else class="hs-meta">Nenhum Evento com data ainda.</p>
      </div>
    </section>
  </div>
</template>

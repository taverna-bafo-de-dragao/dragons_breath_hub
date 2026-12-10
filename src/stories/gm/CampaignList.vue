<script setup lang="ts">
// Lista de Campanhas do Mestre: criar (ligada ou não a uma Campanha do Hub), publicar (tudo ou uma a uma), exportar e excluir.
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BookOpen, Download, Library, Plus, Send, Trash2, LayoutGrid } from 'lucide-vue-next'
import stories from '../../hub/campanhas.js'
import { downloadCampaign, campanhas } from '../store'
import type { Campaign } from '../types'
import { setSystem } from '../model'
import { SYSTEMS, systemCampaignId, systemOf, templateOf } from '../systems'
import { templateIn } from '../model'

const router = useRouter()
const store = campanhas()
const list = computed(() => store.list())

const name = ref('')
const storyId = ref('')
const systemId = ref(SYSTEMS[0]?.id ?? '')
const message = ref<{ kind: 'ok' | 'err'; lines: string[] } | null>(null)

/** Campanhas do Hub ainda sem campanha neste navegador. */
const freeStories = computed(() => (stories as { id: string; name: string }[]).filter(s => !store.get(s.id)))
const storyName = (id: string) => (stories as { id: string; name: string }[]).find(s => s.id === id)?.name

function pickStory() {
  const s = freeStories.value.find(x => x.id === storyId.value)
  if (s && !name.value.trim()) name.value = s.name
}

function create() {
  const title = name.value.trim()
  if (!title) { message.value = { kind: 'err', lines: ['Dê um nome à campanha.'] }; return }
  const { campaign, issues } = store.create(title, storyId.value || undefined)
  if (!campaign) { message.value = { kind: 'err', lines: issues }; return }
  // o sistema escolhido entra como modelo (as páginas dele aparecem na campanha)
  if (systemId.value) store.mutate(campaign.id, c => setSystem(c, systemId.value, templateOf(systemId.value)))
  name.value = ''; storyId.value = ''; message.value = null
  router.push(`/campanhas/mestre/${campaign.id}`)
}

// ---------- publicar: grava os arquivos do site (sistema e campanhas do Hub) ----------
/** As campanhas deste navegador ligadas a uma campanha do Hub: são as que a Wiki dos jogadores mostra. */
const toPublish = computed(() => list.value.filter(c => (stories as { id: string }[]).some(s => s.id === c.id)))
const publishing = ref(false)
async function publish() {
  const names = toPublish.value.map(c => `• ${c.name} → dragons_breath_lore/campaigns/${c.id}.json`)
  const sys = SYSTEMS.filter(s => store.get(systemCampaignId(s.id))).map(s => `• Sistema ${s.name} → src/stories/systems/editions/${s.id}.json`)
  if (!names.length && !sys.length) { message.value = { kind: 'err', lines: ['Nada para publicar: nenhuma campanha ligada a uma campanha do Hub.'] }; return }
  if (!confirm(`Publicar?\n\n${[...sys, ...names].join('\n')}\n\nO arquivo anterior de cada campanha fica guardado em dragons_breath_lore/campaigns/_history/.`)) return
  await run(toPublish.value.map(c => c.id), 'all')
}
/** Publica uma campanha só (sem os sistemas). */
async function publishOne(c: Campaign) {
  const hub = storyName(c.id) ? '' : '\n\nEla não está ligada a uma campanha do Hub: a Wiki dos jogadores só a abre pelo endereço direto.'
  if (!confirm(`Publicar "${c.name}" em dragons_breath_lore/campaigns/${c.id}.json?\n\nO arquivo anterior fica guardado em dragons_breath_lore/campaigns/_history/.${hub}`)) return
  await run([c.id], [], c.id)
}
/** Publica um sistema só: as edições do Mestre em src/stories/systems/editions/<id>.json. */
async function publishSystem(s: { id: string; name: string }) {
  if (!confirm(`Publicar o sistema ${s.name} em src/stories/systems/editions/${s.id}.json?\n\nVale para todas as campanhas do sistema.`)) return
  await run([], [s.id], systemCampaignId(s.id))
}
/** Qual publicação está em andamento: 'all', o id de uma campanha ou o do sistema. */
const busy = ref('')
async function run(ids: string[], systemIds: string[] | 'all', key = 'all') {
  publishing.value = true
  busy.value = key
  const r = await store.publish(ids, systemIds)
  publishing.value = false
  busy.value = ''
  message.value = r.errors.length
    ? { kind: 'err', lines: [...r.errors, ...r.done.map(l => `Publicado: ${l}`)] }
    : { kind: 'ok', lines: ['Publicado. Os jogadores veem a versão nova depois de publicar o site.', ...r.done] }
}

function remove(c: Campaign) {
  if (!confirm(`Excluir a campanha "${c.name}" e as ${Object.keys(c.pages).length} páginas dela deste navegador?\n\nNão dá para desfazer aqui; se ela foi publicada, volta do arquivo em dragons_breath_lore/campaigns/ ao abrir o Mestre de novo.`)) return
  store.remove(c.id)
}

/** Os sistemas e quantas páginas o Mestre já mudou, criou ou ocultou neles. */
const systems = computed(() => SYSTEMS.map(s => {
  const c = store.get(systemCampaignId(s.id))
  const t = c ? templateIn(c) : null
  const edited = c && t ? Object.keys(c.pages).filter(id => !t.pages[id] || JSON.stringify(t.pages[id]) !== JSON.stringify(c.pages[id])).length : 0
  return { ...s, campaign: c, pages: c ? Object.keys(c.pages).length : 0, edited, hidden: c?.hidden.length ?? 0 }
}))
const when = (t: number) => new Date(t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
</script>

<template>
  <div class="hs-wide">
    <header class="hs-head">
      <div>
        <span class="hub-kicker">Mestre</span>
        <h1>Campanhas</h1>
        <p>Campanhas da Wiki. Ficam salvas neste navegador; <b>Publicar</b> grava as do Hub em <code>dragons_breath_lore/campaigns/</code> e as edições do sistema.</p>
      </div>
      <div class="hs-actions">
        <RouterLink class="btn ghost" to="/"><LayoutGrid :size="16" /> Hub</RouterLink>
        <button class="btn" :disabled="publishing" title="Grava as edições do sistema e as campanhas do Hub nos arquivos do site" @click="publish"><Send :size="16" /> {{ busy === 'all' ? 'Publicando…' : 'Publicar tudo' }}</button>
      </div>
    </header>

    <p v-if="store.state.error" class="hs-alert err">{{ store.state.error }}</p>
    <div v-if="store.state.loadIssues.length" class="hs-alert">
      <b>Ao carregar:</b>
      <ul><li v-for="(l, i) in store.state.loadIssues" :key="i">{{ l }}</li></ul>
    </div>
    <div v-if="message" class="hs-alert" :class="message.kind">
      <ul><li v-for="(l, i) in message.lines" :key="i">{{ l }}</li></ul>
    </div>

    <form class="hs-new" @submit.prevent="create">
      <h2>Nova campanha</h2>
      <label>
        <span>Campanha do Hub</span>
        <select v-model="storyId" @change="pickStory">
          <option value="">Nenhuma (campanha avulsa)</option>
          <option v-for="s in freeStories" :key="s.id" :value="s.id">{{ s.name }}</option>
        </select>
      </label>
      <label class="grow">
        <span>Nome</span>
        <input v-model="name" type="text" placeholder="Ex.: Terra Devastada" />
      </label>
      <label>
        <span>Sistema</span>
        <select v-model="systemId">
          <option value="">Nenhum</option>
          <option v-for="s in SYSTEMS" :key="s.id" :value="s.id">{{ s.name }}</option>
        </select>
      </label>
      <button class="btn" type="submit"><Plus :size="16" /> Criar</button>
    </form>

    <h2 class="hs-list-h">Sistemas</h2>
    <p class="hs-meta">O conteúdo base que as campanhas herdam. O que você editar aqui vale para todas as campanhas do sistema (menos as páginas que a campanha já mudou).</p>
    <div class="hs-cards">
      <article v-for="s in systems" :key="s.id" class="hs-card">
        <RouterLink v-if="s.campaign" class="hs-card-main" :to="`/campanhas/mestre/${systemCampaignId(s.id)}`">
          <Library :size="22" />
          <div>
            <h3>{{ s.name }}</h3>
            <p class="hs-meta">{{ s.pages }} página(s) · {{ s.edited }} editada(s) pelo Mestre<template v-if="s.hidden"> · {{ s.hidden }} oculta(s)</template></p>
          </div>
        </RouterLink>
        <p v-else class="hs-card-main hs-meta">{{ s.name }}: não carregado.</p>
        <div v-if="s.campaign" class="hs-card-tools">
          <button class="btn ghost sm" :disabled="publishing" title="Grava as edições deste sistema nos arquivos do site" @click="publishSystem(s)"><Send :size="15" /> {{ busy === systemCampaignId(s.id) ? 'Publicando…' : 'Publicar' }}</button>
        </div>
      </article>
    </div>

    <h2 class="hs-list-h">Campanhas</h2>
    <div v-if="list.length" class="hs-cards">
      <article v-for="c in list" :key="c.id" class="hs-card">
        <RouterLink class="hs-card-main" :to="`/campanhas/mestre/${c.id}`">
          <BookOpen :size="22" />
          <div>
            <h3>{{ c.name }}</h3>
            <p class="hs-meta">
              {{ Object.keys(c.pages).length }} página(s) · <code>{{ c.id }}</code>
              <template v-if="storyName(c.id)"> · Campanha do Hub</template>
              <template v-if="systemOf(c.system)"> · {{ systemOf(c.system)!.short }}</template>
            </p>
            <p v-if="c.summary" class="hs-sum">{{ c.summary }}</p>
            <p class="hs-meta">Alterada em {{ when(c.updated) }}</p>
          </div>
        </RouterLink>
        <div class="hs-card-tools">
          <button class="btn ghost sm" :disabled="publishing" title="Grava esta campanha em dragons_breath_lore/campaigns/" @click="publishOne(c)"><Send :size="15" /> {{ busy === c.id ? 'Publicando…' : 'Publicar' }}</button>
          <button class="btn ghost sm" title="Baixar o JSON" @click="downloadCampaign(store, c.id)"><Download :size="15" /> JSON</button>
          <button class="btn ghost sm icon" title="Excluir campanha" aria-label="Excluir campanha" @click="remove(c)"><Trash2 :size="15" /></button>
        </div>
      </article>
    </div>
    <p v-else class="hs-empty">Nenhuma campanha ainda. Crie uma acima; as publicadas em dragons_breath_lore/campaigns/ aparecem aqui sozinhas.</p>
  </div>
</template>

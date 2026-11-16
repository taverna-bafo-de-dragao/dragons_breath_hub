<script setup lang="ts">
// Página do Mestre · Coleções (#/jogos/card-brawl/mestre/colecoes/:id?): todas as coleções do jogo e
// as criadas aqui. Nome, ícone, descrição e o pacote da loja (preço, nível de conta, cartas).
// "Salvar" guarda em memória e já vale no jogo (filtros, loja, ícones); "Patch" leva para o .md.
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search, Save, FileDown, Undo2, AlertTriangle, CircleX, Plus, ArrowLeft, Tag, Image, ShoppingBag, Trash2, Info, Coins } from 'lucide-vue-next'
import { loadWiki } from '../data.js'
import { BASIC_COLLECTION, COLLECTION_BY_CLASS, FACTION_BY_NAME, FACTION_EXTRA, cardType, isInCollection } from '../engine/cards'
import { CARD_TYPE_LABELS, COLLECTION_BY_ELEMENT, CREATURE_CLASS_LABELS, ELEMENT_LABELS, RARITY_LABELS } from '../engine/enums'
import { CARDS } from '../play/setup'
import { GAME_ICON_NAMES, gameIcon } from '../icons'
import GameIcon from '../GameIcon.vue'
import {
  addCollection, changedCount, collectionDraft, collectionIds, collectionLabel, currentCollection, diff, applyPatchNow, isCollectionChanged,
  isNewCollection, master, newPack, originalCollection, removeNewCollection, revertCollection, saveCollection, validateCollection,
  type CollectionData,
} from './store'
import '../play/play.css'
import '../play/meta.css'
import './master.css'
import CreateMenu from './CreateMenu.vue'

const route = useRoute()
const router = useRouter()
const ready = ref(false)
onMounted(async () => {
  document.title = 'Card Brawl Tactics · Mestre · Coleções'
  await loadWiki()
  ready.value = true
})

// --- o que entra em cada coleção -----------------------------------------------------------------
const invert = (m: Record<number, number>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [v, Number(k)])) as Record<number, number>
const BY_TYPE = invert(BASIC_COLLECTION), BY_ELEMENT = invert(COLLECTION_BY_ELEMENT), BY_CLASS = invert(COLLECTION_BY_CLASS)
function ruleOf(id: number): string {
  if (BY_TYPE[id] !== undefined) return `Todas as cartas do tipo ${CARD_TYPE_LABELS[BY_TYPE[id]]}.`
  if (BY_ELEMENT[id] !== undefined) return `As cartas do elemento ${ELEMENT_LABELS[BY_ELEMENT[id]]} (criaturas, magias e equipamentos desse elemento).`
  if (BY_CLASS[id] !== undefined) return `As criaturas da classe ${CREATURE_CLASS_LABELS[BY_CLASS[id]]} e as cartas feitas para ela.`
  const words = FACTION_BY_NAME.filter(([, c]) => c === id).map(([w]) => `"${w}"`)
  const extra = Object.entries(FACTION_EXTRA).filter(([, c]) => c === id).map(([card]) => card)
  if (words.length) return `As cartas com ${words.join(' ou ')} no id${extra.length ? `, mais ${extra.join(', ')}` : ''}.`
  return 'Só as cartas que marcam esta coleção (no editor de cartas, seção Coleções).'
}
const membersOf = (id: number) => CARDS.all().filter(c => isInCollection(c, id))

// --- lista -------------------------------------------------------------------------------------
const q = ref('')
const onlyChanged = ref(false)
const packFilter = ref<'' | 'com' | 'sem'>('')
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const all = computed(() => {
  void Object.keys(master.collections).length; void Object.keys(master.newCollections).length; void CARDS.all().length
  return collectionIds().map(id => ({ c: currentCollection(id)!, cards: ready.value ? membersOf(id).length : 0 })).filter(x => x.c)
})
const list = computed(() => {
  const needle = norm(q.value.trim())
  return all.value
    .filter(({ c }) => !needle || norm(c.label).includes(needle) || norm(c.description).includes(needle))
    .filter(({ c }) => !onlyChanged.value || isCollectionChanged(c.id))
    .filter(({ c }) => !packFilter.value || (packFilter.value === 'com') === !!c.pack)
})

const created = ref('')
function create(): void {
  const id = addCollection(created.value)
  if (id === null) return
  created.value = ''
  open(id)
}

// --- edição ------------------------------------------------------------------------------------
const iconQuery = ref('')
const iconTab = ref<'jogo' | 'mdi'>('jogo')
const draft = ref<CollectionData | null>(null)
const message = ref('')
const dirty = computed(() => !!draft.value && JSON.stringify(draft.value) !== JSON.stringify(currentCollection(draft.value.id)))
function load(id: number | null): void {
  draft.value = id === null ? null : collectionDraft(id)
  message.value = ''
  iconQuery.value = ''
}
const routeId = computed(() => (route.params.id === undefined || route.params.id === '' ? null : Number(route.params.id)))
watch(routeId, id => {
  if (draft.value && draft.value.id !== id && dirty.value && !confirm('Descartar as mudanças não salvas desta coleção?')) {
    router.replace(`/jogos/card-brawl/mestre/colecoes/${draft.value.id}`)
    return
  }
  if (draft.value?.id !== id) load(id)
}, { immediate: true })
const open = (id: number) => router.push(`/jogos/card-brawl/mestre/colecoes/${id}`)
const close = () => router.push('/jogos/card-brawl/mestre/colecoes')

const issues = computed(() => (draft.value ? validateCollection(draft.value) : []))
const errors = computed(() => issues.value.filter(i => i.level === 'erro'))
function save(): void {
  if (!draft.value || errors.value.length) return
  const id = draft.value.id
  saveCollection(draft.value)
  load(id)
  message.value = isCollectionChanged(id) ? 'Salvo. O jogo já usa esta versão (loja, filtros e ícones).' : 'Igual ao original: nada a salvar.'
}
function revert(): void {
  if (!draft.value || !confirm('Voltar esta coleção à versão original?')) return
  const id = draft.value.id
  revertCollection(id)
  load(id)
  message.value = 'Coleção restaurada.'
}
function remove(): void {
  if (!draft.value || !confirm(`Remover a coleção nova ${draft.value.label}? Cartas que a marcaram continuam com o número dela.`)) return
  removeNewCollection(draft.value.id)
  draft.value = null
  close()
}

// pacote
const hasPack = computed({
  get: () => !!draft.value?.pack,
  set: (on: boolean) => { if (draft.value) draft.value.pack = on ? (originalCollection(draft.value.id)?.pack ? { ...originalCollection(draft.value.id)!.pack! } : newPack(draft.value)) : null },
})

// ícone: os do jogo (pelo nome) ou qualquer um do Material Design (carregado só quando pedido)
const gameMatches = computed(() => {
  const needle = norm(iconQuery.value.trim())
  return GAME_ICON_NAMES.filter(n => !needle || norm(n).includes(needle)).slice(0, 160)
})
const mdiIcons = ref<Record<string, string> | null>(null)
const mdiLoading = ref(false)
async function loadMdi(): Promise<void> {
  iconTab.value = 'mdi'
  if (mdiIcons.value || mdiLoading.value) return
  mdiLoading.value = true
  mdiIcons.value = { ...(await import('@mdi/js')) } as unknown as Record<string, string>
  mdiLoading.value = false
}
const mdiMatches = computed(() => {
  if (!mdiIcons.value) return []
  const needle = iconQuery.value.trim().toLowerCase().replace(/[\s_-]+/g, '')
  return Object.keys(mdiIcons.value).filter(n => n.startsWith('mdi') && (!needle || n.toLowerCase().includes(needle))).slice(0, 160)
})
const mdiLabel = (n: string) => n.slice(3).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
function pickGame(name: string): void { if (draft.value) { draft.value.icon = name; delete draft.value.iconPath } }
function pickMdi(name: string): void { if (draft.value && mdiIcons.value) { draft.value.icon = `mdi:${name}`; draft.value.iconPath = mdiIcons.value[name] } }
function pickDefault(): void { if (draft.value) { draft.value.icon = ''; delete draft.value.iconPath } }
/** O desenho do ícone do rascunho (antes de salvar, o jogo ainda não o conhece). */
const draftIcon = computed(() => {
  const d = draft.value
  if (!d) return null
  if (d.icon.startsWith('mdi:')) return d.iconPath ? { path: d.iconPath } : null
  if (d.icon) return gameIcon(d.icon)
  return gameIcon(currentCollection(d.id)?.label ?? d.label) ?? gameIcon(originalCollection(d.id)?.label)
})
const iconName = computed(() => (!draft.value ? '' : draft.value.icon.startsWith('mdi:') ? mdiLabel(draft.value.icon.slice(4)) : draft.value.icon || 'pelo nome'))

// prévia: cartas da coleção por tipo e raridade
const members = computed(() => (draft.value && ready.value ? membersOf(draft.value.id) : []))
const byType = computed(() => countBy(members.value.map(c => CARD_TYPE_LABELS[cardType(c)])))
const byRarity = computed(() => countBy(members.value.map(c => RARITY_LABELS[c.rarity])))
function countBy(xs: string[]): [string, number][] {
  const m = new Map<string, number>()
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1)
  return [...m]
}
const changes = computed(() => {
  if (!draft.value) return []
  const before = originalCollection(draft.value.id)
  return before ? diff({ ...before, iconPath: undefined }, { ...draft.value, iconPath: undefined }) : []
})

const pending = computed(() => changedCount())
async function patch(): Promise<void> {
  message.value = 'Aplicando o patch…'
  message.value = (await applyPatchNow()).message
}
const PATH_LABELS: Record<string, string> = {
  label: 'Nome', icon: 'Ícone', description: 'Descrição', pack: 'Pacote', 'pack.id': 'Id do pacote', 'pack.display_name': 'Nome do pacote',
  'pack.price': 'Preço', 'pack.card_count': 'Cartas por pacote', 'pack.required_account_level': 'Nível de conta',
}
const showVal = (v: unknown) => (v === undefined || v === null ? '—' : typeof v === 'object' ? 'pacote' : String(v) || '—')
</script>

<template>
  <div class="mst">
    <p v-if="!ready" class="cb-loading">Carregando…</p>
    <template v-else>
      <aside class="mst-list">
        <header class="mst-head">
          <button class="cb-btn ghost" title="Mestre" @click="router.push('/jogos/card-brawl/mestre')"><ArrowLeft :size="15" /></button>
          <h1>Coleções</h1>
          <CreateMenu />
          <button class="cb-btn primary" :disabled="!pending" @click="patch"><FileDown :size="15" /> Aplicar patch ({{ pending }})</button>
        </header>
        <label class="cbx-search"><Search :size="15" /><input v-model="q" type="search" placeholder="Buscar coleção…" /></label>
        <div class="mst-filters">
          <select v-model="packFilter">
            <option value="">Com e sem pacote</option>
            <option value="com">Com pacote na loja</option>
            <option value="sem">Sem pacote</option>
          </select>
          <label class="cbm-auto"><input v-model="onlyChanged" type="checkbox" /> Só as alteradas</label>
        </div>
        <div class="mst-newcol mc-new">
          <input v-model="created" type="text" placeholder="Nova coleção…" @keydown.enter="create" />
          <button class="cb-btn" :disabled="!created.trim()" @click="create"><Plus :size="14" /> Criar</button>
        </div>
        <small class="mst-count">{{ list.length }} coleção(ões)</small>
        <ul class="mst-items">
          <li v-for="{ c, cards } in list" :key="c.id">
            <button class="mc-item" :class="{ on: c.id === draft?.id, changed: isCollectionChanged(c.id) }" @click="open(c.id)">
              <GameIcon :name="collectionLabel(c.id)" :size="18" />
              <span><b>{{ c.label }}</b><small>{{ cards }} cartas{{ c.pack ? ` · pacote ${c.pack.price} moedas` : '' }}{{ isNewCollection(c.id) ? ' · nova' : '' }}</small></span>
            </button>
          </li>
        </ul>
      </aside>

      <!-- todas as coleções -->
      <main v-if="!draft" class="mst-grid-wrap">
        <ul class="mc-grid">
          <li v-for="{ c, cards } in list" :key="c.id">
            <button class="mc-tile" :class="{ changed: isCollectionChanged(c.id) }" @click="open(c.id)">
              <span class="mc-ico"><GameIcon :name="collectionLabel(c.id)" :size="34" /></span>
              <span class="mc-body">
                <b>{{ c.label }}</b>
                <small>{{ c.description || ruleOf(c.id) }}</small>
                <span class="mc-meta">
                  <span>{{ cards }} cartas</span>
                  <span v-if="c.pack"><Coins :size="13" /> {{ c.pack.price }} · {{ c.pack.card_count }} cartas · nível {{ c.pack.required_account_level }}</span>
                  <span v-else class="mc-off">sem pacote</span>
                </span>
              </span>
            </button>
          </li>
        </ul>
      </main>

      <main v-else class="mst-edit">
        <header class="mst-bar">
          <button class="cb-btn ghost" title="Voltar à lista" @click="close"><ArrowLeft :size="15" /></button>
          <div>
            <h2>{{ draft.label || '(sem nome)' }}</h2>
            <small>Coleção {{ draft.id }}{{ isNewCollection(draft.id) ? ' · nova' : '' }} · {{ members.length }} cartas</small>
          </div>
          <span v-if="message" class="ms-notice">{{ message }}</span>
          <button v-if="isNewCollection(draft.id)" class="cb-btn danger" @click="remove"><Trash2 :size="15" /> Remover</button>
          <button v-else class="cb-btn" :disabled="!isCollectionChanged(draft.id)" @click="revert"><Undo2 :size="15" /> Original</button>
          <button class="cb-btn primary" :disabled="!dirty || !!errors.length" @click="save"><Save :size="15" /> Salvar</button>
        </header>

        <div class="mst-cols">
          <div class="mst-form">
            <section class="mst-box">
              <h3><Tag :size="18" /> Coleção</h3>
              <div class="mgrid">
                <label class="mf"><span class="mf-label">Nome</span><input v-model="draft.label" type="text" /></label>
              </div>
              <label class="mf mf-textarea mc-desc"><span class="mf-label">Descrição <small>· aparece no pacote da loja</small></span><textarea v-model="draft.description" rows="2"></textarea></label>
              <p class="ms-note mc-rule"><Info :size="14" /> Quem entra: {{ ruleOf(draft.id) }}</p>
            </section>

            <section class="mst-box">
              <h3><Image :size="18" /> Ícone <small>atual: {{ iconName }}</small></h3>
              <div class="mc-icon-bar">
                <span class="mc-icon-now"><svg v-if="draftIcon" :viewBox="`0 0 ${draftIcon.w ?? 24} ${draftIcon.h ?? 24}`" width="34" height="34" :style="{ color: draftIcon.color }"><path fill="currentColor" :d="draftIcon.path" /></svg></span>
                <div class="mchips small">
                  <button :class="{ on: iconTab === 'jogo' }" @click="iconTab = 'jogo'">Ícones do jogo</button>
                  <button :class="{ on: iconTab === 'mdi' }" @click="loadMdi">Material Design</button>
                  <button :class="{ on: !draft.icon }" @click="pickDefault">Pelo nome</button>
                </div>
                <label class="cbx-search mc-icon-search"><Search :size="14" /><input v-model="iconQuery" type="search" :placeholder="iconTab === 'mdi' ? 'Buscar em inglês: crown, sword…' : 'Buscar ícone…'" /></label>
              </div>
              <div v-if="iconTab === 'jogo'" class="mc-icons">
                <button v-for="n in gameMatches" :key="n" :class="{ on: draft.icon === n }" :title="n" @click="pickGame(n)"><GameIcon :name="n" :size="22" /></button>
              </div>
              <div v-else class="mc-icons">
                <p v-if="mdiLoading" class="ms-note">Carregando ícones…</p>
                <button v-for="n in mdiMatches" :key="n" :class="{ on: draft.icon === 'mdi:' + n }" :title="mdiLabel(n)" @click="pickMdi(n)">
                  <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" :d="mdiIcons![n]" /></svg>
                </button>
              </div>
            </section>

            <section class="mst-box">
              <h3><ShoppingBag :size="18" /> Pacote na loja
                <label class="cbm-auto mc-switch"><input v-model="hasPack" type="checkbox" /> Vender pacotes desta coleção</label>
              </h3>
              <div v-if="draft.pack" class="mgrid">
                <label class="mf"><span class="mf-label">Nome do pacote</span><input v-model="draft.pack.display_name" type="text" /></label>
                <label class="mf"><span class="mf-label">Id <small>· data/shop.json</small></span><input v-model="draft.pack.id" type="text" /></label>
                <label class="mf"><span class="mf-label">Preço <small>· moedas</small></span><input v-model.number="draft.pack.price" type="number" min="0" step="5" /></label>
                <label class="mf"><span class="mf-label">Cartas por pacote</span><input v-model.number="draft.pack.card_count" type="number" min="1" max="15" /></label>
                <label class="mf"><span class="mf-label">Nível de conta <small>· para liberar</small></span><input v-model.number="draft.pack.required_account_level" type="number" min="1" /></label>
              </div>
              <p v-else class="ms-note">Sem pacote: a coleção existe para filtros, oponentes e baralhos, mas não é vendida.</p>
            </section>
          </div>

          <aside class="mst-side">
            <section class="mst-box mc-preview">
              <span class="mc-ico big"><svg v-if="draftIcon" :viewBox="`0 0 ${draftIcon.w ?? 24} ${draftIcon.h ?? 24}`" width="56" height="56" :style="{ color: draftIcon.color }"><path fill="currentColor" :d="draftIcon.path" /></svg></span>
              <b class="op-name">{{ draft.label || '(sem nome)' }}</b>
              <span class="op-blurb">{{ draft.description }}</span>
              <span v-if="draft.pack" class="mc-pack"><ShoppingBag :size="14" /> {{ draft.pack.display_name }} · <Coins :size="13" /> {{ draft.pack.price }} · {{ draft.pack.card_count }} cartas · nível {{ draft.pack.required_account_level }}</span>
            </section>

            <section v-if="issues.length" class="mst-box">
              <h3><AlertTriangle :size="18" /> Regras</h3>
              <ul class="mst-issues">
                <li v-for="i in issues" :key="i.text" :class="i.level"><component :is="i.level === 'erro' ? CircleX : AlertTriangle" :size="14" /> {{ i.text }}</li>
              </ul>
            </section>

            <section class="mst-box">
              <h3>Cartas <small>{{ members.length }}</small></h3>
              <p v-if="!members.length" class="ms-note">Nenhuma carta ainda. Marque esta coleção nas cartas, no editor de cartas.</p>
              <div v-else class="mc-counts">
                <span v-for="[k, n] in byType" :key="k"><GameIcon :name="k" :size="14" /> {{ k }} <b>{{ n }}</b></span>
              </div>
              <div v-if="members.length" class="mc-counts">
                <span v-for="[k, n] in byRarity" :key="k">{{ k }} <b>{{ n }}</b></span>
              </div>
            </section>

            <section v-if="changes.length" class="mst-box">
              <h3>Diferenças do original</h3>
              <ul class="mst-diff">
                <li v-for="c in changes" :key="c.path"><code>{{ PATH_LABELS[c.path] ?? c.path }}</code>: {{ showVal(c.before) }} → <b>{{ showVal(c.after) }}</b></li>
              </ul>
            </section>
          </aside>
        </div>
      </main>
    </template>
  </div>
</template>

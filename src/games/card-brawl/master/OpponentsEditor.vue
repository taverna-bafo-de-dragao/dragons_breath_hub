<script setup lang="ts">
// Página do Mestre · Oponentes (#/jogos/card-brawl/mestre/oponentes/:id?): os 29 invocadores que
// o jogo sorteia. Nome, arquétipo, parâmetros da IA e coleções; "Salvar" guarda em memória e troca o
// perfil no sorteio, "Patch" leva tudo para o .md junto com as cartas.
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search, Save, FileDown, Undo2, AlertTriangle, CircleX, Plus, ArrowLeft, Brain, Gauge, Layers, IdCard, Shuffle, RotateCcw, Trash2 } from 'lucide-vue-next'
import { loadWiki } from '../data.js'
import { PERSONALITIES, type OpponentProfile } from '../engine/ai/personality'
import { buildDeck } from '../engine/ai/deckBuilder'
import { Rng } from '../engine/rng'
import { CARD_TYPE_LABELS } from '../engine/enums'
import { cardType } from '../engine/cards'
import { CARDS, STARTER_DECK } from '../play/setup'
import SpriteAnim from '../SpriteAnim.vue'
import GameIcon from '../GameIcon.vue'
import { OPTIONS } from './schema'
import { ARCHETYPES, fitSprite, rosterInfo } from './roster'
import {
  PARAMS, PARAM_GROUPS, addCollection, changedCount, collectionLabel, currentOpponent, diff, applyPatchNow, isOpponentChanged, master,
  opponentDraft, opponentIds, originalOpponent, revertOpponent, saveOpponent, setArchetype, validateOpponent, isNewOpponent, removeNewOpponent,
} from './store'
import '../play/play.css'
import '../play/meta.css'
import './master.css'
import CreateMenu from './CreateMenu.vue'

const route = useRoute()
const router = useRouter()
const ready = ref(false)
onMounted(async () => {
  document.title = 'Card Brawl Tactics · Mestre · Oponentes'
  await loadWiki()
  ready.value = true
})

// --- lista -------------------------------------------------------------------------------------
const q = ref('')
const archetypeFilter = ref('')
const onlyChanged = ref(false)
const ARCH_OPTIONS = Object.values(PERSONALITIES).map(p => ({ value: p.id, label: p.display_name })).sort((a, b) => a.label.localeCompare(b.label))
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const list = computed(() => {
  void Object.keys(master.opponents).length
  const needle = norm(q.value.trim())
  return opponentIds().map(id => currentOpponent(id)!)
    .filter(p => !needle || norm(p.display_name).includes(needle) || p.id.includes(needle))
    .filter(p => !archetypeFilter.value || p.personality.id === archetypeFilter.value)
    .filter(p => !onlyChanged.value || isOpponentChanged(p.id))
    .sort((a, b) => a.personality.display_name.localeCompare(b.personality.display_name) || a.display_name.localeCompare(b.display_name))
})
const cards = computed(() => (ready.value ? list.value.map(p => ({ p, info: rosterInfo(p) })) : []))

// --- edição ------------------------------------------------------------------------------------
const draft = ref<OpponentProfile | null>(null)
const message = ref('')
const dirty = computed(() => !!draft.value && JSON.stringify(draft.value) !== JSON.stringify(currentOpponent(draft.value.id)))

function load(id: string): void {
  draft.value = id ? opponentDraft(id) : null
  message.value = ''
}
watch(() => String(route.params.id ?? ''), id => {
  if (draft.value && draft.value.id !== id && dirty.value && !confirm('Descartar as mudanças não salvas deste oponente?')) {
    router.replace(`/jogos/card-brawl/mestre/oponentes/${draft.value.id}`)
    return
  }
  if (draft.value?.id !== id) load(id)
}, { immediate: true })
const open = (id: string) => router.push(`/jogos/card-brawl/mestre/oponentes/${id}`)
const close = () => router.push('/jogos/card-brawl/mestre/oponentes')

const issues = computed(() => (draft.value ? validateOpponent(draft.value) : []))
const errors = computed(() => issues.value.filter(i => i.level === 'erro'))
function save(): void {
  if (!draft.value) return
  if (errors.value.length) { message.value = 'Corrija os erros antes de salvar.'; return }
  draft.value = saveOpponent(draft.value)
  draft.value = opponentDraft(draft.value.id)
  message.value = isOpponentChanged(draft.value!.id) ? 'Salvo. O sorteio do jogo já usa esta versão.' : 'Igual ao original: nada a salvar.'
}
function remove(): void {
  if (!draft.value || !confirm(`Remover o oponente novo ${draft.value.display_name}? Ele sai do sorteio e do patch.`)) return
  removeNewOpponent(draft.value.id)
  draft.value = null
  close()
}
function revert(): void {
  if (!draft.value || !confirm('Voltar este oponente à versão original?')) return
  revertOpponent(draft.value.id)
  load(draft.value.id)
  message.value = 'Oponente restaurado.'
}

// arquétipo e parâmetros
const archetype = computed({
  get: () => draft.value?.personality.id ?? '',
  set: (v: string) => {
    if (!draft.value || v === draft.value.personality.id) return
    setArchetype(draft.value, v)
  },
})
const base = computed(() => (draft.value ? PERSONALITIES[draft.value.personality.id] : null))
const setParam = (key: string, raw: string) => {
  if (!draft.value) return
  ;(draft.value.personality as any)[key] = raw === '' ? 0 : Number(raw)
}
const TYPE_OF: Record<string, number> = { priority_creature: 0, priority_spell: 1, priority_ability: 2, priority_equipment: 3, priority_scenario: 4, priority_quest: 5 }
const typeIcon = (key: string) => CARD_TYPE_LABELS[TYPE_OF[key]] ?? ''
const resetParams = () => { if (draft.value) setArchetype(draft.value, draft.value.personality.id) }
const differs = (key: string) => !!base.value && !!draft.value && (base.value as any)[key] !== (draft.value.personality as any)[key]

// coleções
const collectionOptions = computed(() => [
  ...OPTIONS.collection,
  ...Object.entries(master.newCollections).map(([v, label]) => ({ value: Number(v), label: `${label} (nova)` })),
])
const toggle = (arr: number[], v: number) => { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v) }
const newCollection = ref('')
function createCollection(): void {
  const id = addCollection(newCollection.value)
  if (id === null || !draft.value) return
  if (!draft.value.collections.includes(id)) draft.value.collections.push(id)
  newCollection.value = ''
}

// prévia: o conjunto de cartas e um baralho de exemplo, como o jogo monta
const info = computed(() => (draft.value ? rosterInfo(draft.value) : null))
const sampleSeed = ref(1)
const sample = computed(() => {
  if (!draft.value) return []
  const ids = buildDeck(draft.value, CARDS, new Rng(sampleSeed.value), STARTER_DECK)
  const counts = new Map<string, number>()
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1)
  return [...counts].map(([id, n]) => ({ id, n, card: CARDS.get(id)! })).filter(x => x.card)
    .sort((a, b) => cardType(a.card) - cardType(b.card) || a.card.lvl - b.card.lvl || a.card.display_name.localeCompare(b.card.display_name))
})
const changes = computed(() => {
  if (!draft.value) return []
  const o = originalOpponent(draft.value.id)
  return o ? diff({ ...o, personality: o.personality }, draft.value).filter(c => c.path !== 'personality.display_name').map(c => (c.path === 'personality.id' ? { ...c, before: PERSONALITIES[c.before as string]?.display_name, after: PERSONALITIES[c.after as string]?.display_name } : c)) : []
})

const pending = computed(() => { void Object.keys(master.saved).length; void Object.keys(master.newCollections).length; void Object.keys(master.opponents).length; return changedCount() })
async function patch(): Promise<void> {
  message.value = 'Aplicando o patch…'
  message.value = (await applyPatchNow()).message
}
const PATH_LABELS: Record<string, string> = { display_name: 'Nome', collections: 'Coleções', 'personality.id': 'Arquétipo', ...Object.fromEntries(PARAMS.map(s => ['personality.' + s.key, s.label])) }
const showPath = (path: string) => PATH_LABELS[path] ?? path
const showVal = (v: unknown) => (v === undefined ? '—' : Array.isArray(v) ? v.map(x => (typeof x === 'number' ? collectionLabel(x) : String(x))).join(', ') || '—' : String(v))
</script>

<template>
  <div class="mst">
    <p v-if="!ready" class="cb-loading">Carregando…</p>
    <template v-else>
      <aside class="mst-list">
        <header class="mst-head">
          <button class="cb-btn ghost" title="Mestre" @click="router.push('/jogos/card-brawl/mestre')"><ArrowLeft :size="15" /></button>
          <h1>Oponentes</h1>
          <CreateMenu />
          <button class="cb-btn primary" :disabled="!pending" @click="patch"><FileDown :size="15" /> Aplicar patch ({{ pending }})</button>
        </header>
        <label class="cbx-search"><Search :size="15" /><input v-model="q" type="search" placeholder="Buscar oponente…" /></label>
        <div class="mst-filters">
          <select v-model="archetypeFilter">
            <option value="">Todos os arquétipos</option>
            <option v-for="a in ARCH_OPTIONS" :key="a.value" :value="a.value">{{ a.label }}</option>
          </select>
          <label class="cbm-auto"><input v-model="onlyChanged" type="checkbox" /> Só os alterados</label>
        </div>
        <small class="mst-count">{{ list.length }} oponente(s)</small>
        <ul class="mst-items">
          <li v-for="p in list" :key="p.id">
            <button :class="{ on: p.id === draft?.id, changed: isOpponentChanged(p.id) }" @click="open(p.id)">
              <span><b>{{ p.display_name }}</b><small>{{ p.personality.display_name }} · {{ p.collections.map(collectionLabel).join(', ') || 'todas as cartas' }}</small></span>
            </button>
          </li>
        </ul>
      </aside>

      <!-- todos os oponentes, como o jogador via antes -->
      <main v-if="!draft" class="mst-grid-wrap">
        <ul class="op-grid">
          <li v-for="{ p, info: r } in cards" :key="p.id">
            <button class="op-card" :class="{ 'mo-changed': isOpponentChanged(p.id) }" @click="open(p.id)">
              <div class="op-face"><SpriteAnim v-if="r.sprite" :sprite="r.sprite" :scale="fitSprite(r.sprite)" /></div>
              <div class="op-body">
                <span class="op-arch">{{ p.personality.display_name }}</span>
                <b class="op-name">{{ p.display_name }}</b>
                <span class="op-blurb">{{ ARCHETYPES[p.personality.id] ?? '' }}</span>
                <span class="op-cols">
                  <span v-for="c in p.collections" :key="c" class="sp-chip"><GameIcon :name="collectionLabel(c)" :size="14" />{{ collectionLabel(c) }}</span>
                </span>
                <span class="op-pool">{{ r.creatures }} criaturas · {{ r.others }} outras cartas</span>
              </div>
            </button>
          </li>
        </ul>
      </main>

      <main v-else class="mst-edit">
        <header class="mst-bar">
          <button class="cb-btn ghost" title="Voltar à lista" @click="close"><ArrowLeft :size="15" /></button>
          <div>
            <h2>{{ draft.display_name || '(sem nome)' }}</h2>
            <small><code>{{ draft.id }}</code> · {{ draft.personality.display_name }}</small>
          </div>
          <span v-if="message" class="ms-notice">{{ message }}</span>
          <button v-if="isNewOpponent(draft.id)" class="cb-btn" title="Remover este oponente novo" @click="remove"><Trash2 :size="15" /> Remover</button>
          <button v-else class="cb-btn" :disabled="!isOpponentChanged(draft.id)" @click="revert"><Undo2 :size="15" /> Original</button>
          <button class="cb-btn primary" :disabled="!dirty || !!errors.length" @click="save"><Save :size="15" /> Salvar</button>
        </header>

        <div class="mst-cols">
          <div class="mst-form">
            <section class="mst-box">
              <h3><IdCard :size="18" /> Oponente</h3>
              <div class="mgrid">
                <label class="mf"><span class="mf-label">Nome</span><input v-model="draft.display_name" type="text" /></label>
                <label class="mf"><span class="mf-label">Arquétipo <small>· troca os parâmetros pelos dele</small></span>
                  <select v-model="archetype"><option v-for="a in ARCH_OPTIONS" :key="a.value" :value="a.value">{{ a.label }}</option></select>
                </label>
              </div>
              <p class="ms-note mo-blurb">{{ ARCHETYPES[draft.personality.id] ?? '' }}</p>
            </section>

            <section class="mst-box">
              <h3><Layers :size="18" /> Coleções <small>o baralho dele sai destas cartas</small></h3>
              <div class="mchips small">
                <button v-for="c in collectionOptions" :key="c.value" :class="{ on: draft.collections.includes(c.value) }" @click="toggle(draft.collections, c.value)">
                  <GameIcon :name="collectionLabel(c.value)" :size="13" /> {{ c.label }}
                </button>
              </div>
              <div class="mst-newcol">
                <input v-model="newCollection" type="text" placeholder="Nova coleção…" @keydown.enter="createCollection" />
                <button class="cb-btn" :disabled="!newCollection.trim()" @click="createCollection"><Plus :size="14" /> Criar e marcar</button>
              </div>
            </section>

            <section v-for="g in PARAM_GROUPS" :key="g.id" class="mst-box">
              <h3>
                <component :is="g.id === 'priorities' ? Layers : g.id === 'thresholds' ? Gauge : Brain" :size="18" /> {{ g.title }}
                <small>{{ g.note }}</small>
                <button v-if="g.id === 'weights'" class="cb-btn ghost mo-reset" title="Voltar todos os parâmetros aos do arquétipo" @click="resetParams"><RotateCcw :size="14" /> Arquétipo</button>
              </h3>
              <div class="mo-params">
                <label v-for="s in g.params" :key="s.key" class="mo-param" :class="{ diff: differs(s.key) }">
                  <span class="mo-name"><GameIcon v-if="g.id === 'priorities'" :name="typeIcon(s.key)" :size="14" />{{ s.label }}<small v-if="s.hint">{{ s.hint }}</small></span>
                  <input type="range" :min="s.min" :max="s.max" :step="s.step" :value="draft.personality[s.key]" @input="setParam(s.key, ($event.target as HTMLInputElement).value)" />
                  <input type="number" :min="s.min" :max="s.max" :step="s.step" :value="draft.personality[s.key]" @input="setParam(s.key, ($event.target as HTMLInputElement).value)" />
                  <small class="mo-base" :title="'Valor do arquétipo ' + (base?.display_name ?? '')">{{ base ? (base as any)[s.key] : '' }}</small>
                </label>
              </div>
            </section>
          </div>

          <aside class="mst-side">
            <section class="mst-box mo-preview">
              <div class="op-face mo-face"><SpriteAnim v-if="info?.sprite" :sprite="info.sprite" :scale="fitSprite(info.sprite, 96)" /></div>
              <span class="op-arch">{{ draft.personality.display_name }}</span>
              <b class="op-name">{{ draft.display_name || '(sem nome)' }}</b>
              <span class="op-cols">
                <span v-for="c in draft.collections" :key="c" class="sp-chip"><GameIcon :name="collectionLabel(c)" :size="14" />{{ collectionLabel(c) }}</span>
              </span>
              <span class="op-pool">{{ info?.total }} cartas no conjunto · {{ info?.creatures }} criaturas · {{ info?.spells }} magias</span>
            </section>

            <section v-if="issues.length" class="mst-box">
              <h3><AlertTriangle :size="18" /> Regras</h3>
              <ul class="mst-issues">
                <li v-for="i in issues" :key="i.text" :class="i.level"><component :is="i.level === 'erro' ? CircleX : AlertTriangle" :size="14" /> {{ i.text }}</li>
              </ul>
            </section>

            <section class="mst-box">
              <h3><Shuffle :size="18" /> Baralho de exemplo
                <button class="cb-btn ghost mo-reset" title="Montar outro" @click="sampleSeed++"><Shuffle :size="14" /></button>
              </h3>
              <ul class="mo-deck">
                <li v-for="x in sample" :key="x.id">
                  <GameIcon :name="CARD_TYPE_LABELS[cardType(x.card)]" :size="13" />
                  <span>{{ x.card.display_name }}</span>
                  <small>Nv {{ x.card.lvl }}<template v-if="x.n > 1"> · ×{{ x.n }}</template></small>
                </li>
              </ul>
            </section>

            <section v-if="changes.length" class="mst-box">
              <h3>Diferenças do original</h3>
              <ul class="mst-diff">
                <li v-for="c in changes" :key="c.path"><code>{{ showPath(c.path) }}</code>: {{ showVal(c.before) }} → <b>{{ showVal(c.after) }}</b></li>
              </ul>
            </section>
          </aside>
        </div>
      </main>
    </template>
  </div>
</template>

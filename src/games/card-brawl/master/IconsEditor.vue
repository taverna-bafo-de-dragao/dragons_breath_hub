<script setup lang="ts">
// Página do Mestre · Ícones (#/jogos/card-brawl/mestre/icones): o ícone de cada termo do jogo, por
// grupo. Escolha um ícone de outro termo do jogo ou qualquer um do Material Design; "Salvar" vale na
// hora (carta, inspetor, tabuleiro, Wiki) e o patch grava em data/term_icons.json.
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Save, Undo2, FileDown, Search, RotateCcw } from 'lucide-vue-next'
import { loadWiki } from '../data.js'
import GameIcon from '../GameIcon.vue'
import { GAME_ICON_NAMES, baseGameIcon, gameIcon, type GameIconDef, type IconChoice } from '../icons'
import { TERM_GROUPS } from './iconTerms'
import { changedCount, applyPatchNow, isIconChanged, master, revertTermIcon, saveTermIcon, termIconChoice } from './store'
import '../play/play.css'
import '../play/meta.css'
import './master.css'
import CreateMenu from './CreateMenu.vue'

const router = useRouter()
const ready = ref(false)
onMounted(async () => {
  document.title = 'Card Brawl Tactics · Mestre · Ícones'
  await loadWiki()
  ready.value = true
})

const groupId = ref(TERM_GROUPS[0].id)
const group = computed(() => TERM_GROUPS.find(g => g.id === groupId.value)!)
const term = ref<string | null>(null)
watch(groupId, () => { term.value = null })
const changedIn = (terms: string[]) => { void Object.keys(master.icons).length; return terms.filter(isIconChanged).length }

// a escolha em edição do termo aberto (undefined = sem mudança; null = o original do jogo)
const draft = ref<IconChoice | null | undefined>(undefined)
watch(term, () => { draft.value = undefined; query.value = '' })
const dirty = computed(() => draft.value !== undefined)
const message = ref('')

/** O desenho de uma escolha, com a cor do termo quando ele tem uma (elementos, condições de elemento). */
function drawingOf(name: string, choice: IconChoice | null): GameIconDef | null {
  const color = baseGameIcon(name)?.color
  if (!choice) return baseGameIcon(name)
  const picked = choice.path ? { path: choice.path } : baseGameIcon(choice.icon)
  return picked ? (color ? { ...picked, color } : picked) : null
}
const preview = computed(() => (term.value ? (dirty.value ? drawingOf(term.value, draft.value ?? null) : gameIcon(term.value)) : null))
const choiceLabel = (c: IconChoice | null | undefined) => (!c ? 'original do jogo' : c.icon.startsWith('mdi:') ? mdiLabel(c.icon.slice(4)) : `o de "${c.icon}"`)

// escolher: os ícones do jogo (pelo nome) ou qualquer um do Material Design (carregado quando pedido)
const tab = ref<'jogo' | 'mdi'>('jogo')
const query = ref('')
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const gameMatches = computed(() => {
  const n = norm(query.value.trim())
  return GAME_ICON_NAMES.filter(x => !n || norm(x).includes(n)).slice(0, 200)
})
const mdiIcons = ref<Record<string, string> | null>(null)
const mdiLoading = ref(false)
async function loadMdi(): Promise<void> {
  tab.value = 'mdi'
  if (mdiIcons.value || mdiLoading.value) return
  mdiLoading.value = true
  mdiIcons.value = { ...(await import('@mdi/js')) } as unknown as Record<string, string>
  mdiLoading.value = false
}
const mdiMatches = computed(() => {
  if (!mdiIcons.value) return []
  const n = query.value.trim().toLowerCase().replace(/[\s_-]+/g, '')
  return Object.keys(mdiIcons.value).filter(k => k.startsWith('mdi') && (!n || k.toLowerCase().includes(n))).slice(0, 200)
})
const mdiLabel = (n: string) => n.slice(3).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
const pickGame = (name: string) => { draft.value = { icon: name } }
const pickMdi = (name: string) => { if (mdiIcons.value) draft.value = { icon: `mdi:${name}`, path: mdiIcons.value[name] } }

function save(): void {
  if (!term.value || draft.value === undefined) return
  saveTermIcon(term.value, draft.value)
  draft.value = undefined
  message.value = `Ícone de ${term.value} salvo.`
}
function revert(): void {
  if (!term.value) return
  revertTermIcon(term.value)
  draft.value = undefined
  message.value = `${term.value}: ícone original.`
}
const pending = computed(() => changedCount())
async function patch(): Promise<void> {
  message.value = 'Aplicando o patch…'
  message.value = (await applyPatchNow()).message
}
</script>

<template>
  <div class="mst">
    <p v-if="!ready" class="cb-loading">Carregando…</p>
    <template v-else>
      <aside class="mst-list">
        <header class="mst-head">
          <button class="cb-btn ghost" title="Mestre" @click="router.push('/jogos/card-brawl/mestre')"><ArrowLeft :size="15" /></button>
          <h1>Ícones</h1>
          <CreateMenu />
          <button class="cb-btn primary" :disabled="!pending" @click="patch"><FileDown :size="15" /> Aplicar patch ({{ pending }})</button>
        </header>
        <p v-if="message" class="ms-notice">{{ message }}</p>
        <ul class="mst-items">
          <li v-for="g in TERM_GROUPS" :key="g.id">
            <button class="mc-item" :class="{ on: g.id === groupId, changed: changedIn(g.terms) }" @click="groupId = g.id">
              <GameIcon :name="g.icon" :size="18" />
              <span><b>{{ g.title }}</b><small>{{ g.terms.length }} termos{{ changedIn(g.terms) ? ` · ${changedIn(g.terms)} trocado(s)` : '' }}</small></span>
            </button>
          </li>
        </ul>
      </aside>

      <main class="mst-edit">
        <header class="mst-bar">
          <GameIcon :name="group.icon" :size="28" />
          <div>
            <h2>{{ group.title }}</h2>
            <small>{{ group.note }}</small>
          </div>
        </header>
        <div class="mi-cols">
          <ul class="mi-terms">
            <li v-for="t in group.terms" :key="t">
              <button :class="{ on: t === term, changed: isIconChanged(t) || termIconChoice(t) }" @click="term = t">
                <span class="mi-ico"><GameIcon :name="t" :size="26" /></span>
                <span>{{ t }}</span>
              </button>
            </li>
          </ul>

          <section v-if="term" class="mst-box mi-pick">
            <div class="mi-now">
              <span class="mi-big"><svg v-if="preview" :viewBox="`0 0 ${preview.w ?? 24} ${preview.h ?? 24}`" width="48" height="48" :style="{ color: preview.color }"><path fill="currentColor" :d="preview.path" /></svg></span>
              <div>
                <b>{{ term }}</b>
                <small>Agora: {{ choiceLabel(dirty ? draft : termIconChoice(term)) }}</small>
              </div>
              <span class="mi-tools">
                <button class="cb-btn" title="Usar o ícone original deste termo" @click="draft = null"><RotateCcw :size="14" /> Original do jogo</button>
                <button class="cb-btn" :disabled="!isIconChanged(term)" title="Desfazer o que foi salvo nesta sessão" @click="revert"><Undo2 :size="14" /> Desfazer</button>
                <button class="cb-btn primary" :disabled="!dirty" @click="save"><Save :size="14" /> Salvar</button>
              </span>
            </div>
            <div class="mc-icon-bar">
              <div class="mchips small">
                <button :class="{ on: tab === 'jogo' }" @click="tab = 'jogo'">Ícones do jogo</button>
                <button :class="{ on: tab === 'mdi' }" @click="loadMdi">Material Design</button>
              </div>
              <label class="cbx-search mc-icon-search"><Search :size="14" /><input v-model="query" type="search" :placeholder="tab === 'mdi' ? 'Buscar em inglês: crown, sword…' : 'Buscar ícone…'" /></label>
            </div>
            <div v-if="tab === 'jogo'" class="mc-icons mi-grid">
              <button v-for="n in gameMatches" :key="n" :class="{ on: draft?.icon === n }" :title="n" @click="pickGame(n)">
                <svg v-if="drawingOf(term, { icon: n })" :viewBox="`0 0 ${drawingOf(term, { icon: n })!.w ?? 24} ${drawingOf(term, { icon: n })!.h ?? 24}`" width="22" height="22" :style="{ color: drawingOf(term, { icon: n })!.color }"><path fill="currentColor" :d="drawingOf(term, { icon: n })!.path" /></svg>
              </button>
            </div>
            <div v-else class="mc-icons mi-grid">
              <p v-if="mdiLoading" class="ms-note">Carregando ícones…</p>
              <button v-for="n in mdiMatches" :key="n" :class="{ on: draft?.icon === 'mdi:' + n }" :title="mdiLabel(n)" @click="pickMdi(n)">
                <svg viewBox="0 0 24 24" width="22" height="22" :style="{ color: baseGameIcon(term)?.color }"><path fill="currentColor" :d="mdiIcons![n]" /></svg>
              </button>
            </div>
          </section>
          <p v-else class="ms-note mi-empty">Escolha um termo para trocar o ícone.</p>
        </div>
      </main>
    </template>
  </div>
</template>

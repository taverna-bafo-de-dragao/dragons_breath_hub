<script setup lang="ts">
// Página do Mestre · Configurações (#/jogos/card-brawl/mestre/configuracoes): todas as variáveis do
// motor (regras da partida, IA, economia, animações e intervalos). "Salvar" aplica na hora: a próxima
// partida (e o Worker da IA dela) já usa os valores novos. "Patch" leva os valores para o .md.
import { computed, onMounted, ref } from 'vue'
import { Save, FileDown, ArrowLeft, RotateCcw, Search, Swords, Brain, Coins, Film, Timer, Layers, Gauge, AlertTriangle, GalleryHorizontalEnd } from 'lucide-vue-next'
import { CONFIG, CONFIG_DEFAULTS, CONFIG_GROUPS, type ConfigKey, type EngineConfig } from '../engine/config'
import { useRouter } from 'vue-router'
import { changedCount, clone, applyPatchNow, isConfigChanged, master, resetConfig, saveConfig, saveScreen, validateConfig } from './store'
import { BASE_SCREENS, SCREENS, TRANSITIONS, screenWipe } from '../play/screens'
import '../play/play.css'
import '../play/meta.css'
import './master.css'
import CreateMenu from './CreateMenu.vue'

const router = useRouter()
onMounted(() => { document.title = 'Card Brawl Tactics · Mestre · Configurações' })

const ICONS: Record<string, unknown> = { match: Swords, 'ai-deck': Layers, 'ai-eval': Brain, 'ai-turn': Gauge, economy: Coins, anim: Film, present: GalleryHorizontalEnd, versus: Swords, ui: Timer }
const draft = ref<EngineConfig>(clone(CONFIG))
const message = ref('')
const q = ref('')
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const groups = computed(() => {
  const needle = norm(q.value.trim())
  return CONFIG_GROUPS.map(g => ({ ...g, specs: g.specs.filter(s => !needle || norm(`${s.label} ${s.hint} ${s.key}`).includes(needle)) })).filter(g => g.specs.length)
})

const dirtyKeys = computed(() => (Object.keys(draft.value) as ConfigKey[]).filter(k => draft.value[k] !== CONFIG[k]))
const errors = computed(() => validateConfig(draft.value))
const set = (key: ConfigKey, raw: string) => { draft.value[key] = raw === '' ? 0 : Number(raw) }
const differs = (key: ConfigKey) => draft.value[key] !== CONFIG_DEFAULTS[key]

function save(): void {
  if (errors.value.length) return
  saveConfig(draft.value)
  draft.value = clone(CONFIG)
  message.value = 'Salvo. A próxima partida já usa estes valores.'
}
function discard(): void { draft.value = clone(CONFIG); message.value = '' }
/** Volta um grupo ao padrão no rascunho (salvar confirma). */
function defaults(keys: ConfigKey[]): void { for (const k of keys) draft.value[k] = CONFIG_DEFAULTS[k] }
function resetAll(): void {
  if (!confirm('Voltar todas as configurações ao padrão?')) return
  resetConfig()
  draft.value = clone(CONFIG)
  message.value = 'Configurações no padrão.'
}
// transição de tela (antes e depois da tela de versus): vale na hora
const transition = computed({
  get: () => { void master.screens.transition; return SCREENS.transition ?? '' },
  set: (v: string) => { saveScreen('transition', v || null); message.value = 'Transição salva. A próxima partida já usa esta.' },
})
const previewTransition = () => { void screenWipe(() => {}, SCREENS.transition) }

const changed = computed(() => Object.keys(master.config).length)
const pending = computed(() => changedCount())
async function patch(): Promise<void> {
  message.value = 'Aplicando o patch…'
  message.value = (await applyPatchNow()).message
}
</script>

<template>
  <div class="mcfg">
    <header class="mst-bar mcfg-bar">
      <button class="cb-btn ghost" title="Mestre" @click="router.push('/jogos/card-brawl/mestre')"><ArrowLeft :size="15" /></button>
      <div>
        <h2>Configurações</h2>
        <small>{{ changed }} valor(es) fora do padrão · {{ dirtyKeys.length }} mudança(s) não salva(s)</small>
      </div>
      <label class="cbx-search mcfg-search"><Search :size="15" /><input v-model="q" type="search" placeholder="Buscar configuração…" /></label>
      <span v-if="message" class="ms-notice">{{ message }}</span>
      <button class="cb-btn" :disabled="!changed" @click="resetAll"><RotateCcw :size="15" /> Tudo no padrão</button>
      <button class="cb-btn" :disabled="!dirtyKeys.length" @click="discard">Descartar</button>
      <button class="cb-btn primary" :disabled="!dirtyKeys.length || !!errors.length" @click="save"><Save :size="15" /> Salvar</button>
      <CreateMenu />
      <button class="cb-btn primary" :disabled="!pending" @click="patch"><FileDown :size="15" /> Aplicar patch ({{ pending }})</button>
    </header>
    <ul v-if="errors.length" class="mst-issues mcfg-errors"><li v-for="e in errors" :key="e" class="erro"><AlertTriangle :size="14" /> {{ e }}</li></ul>

    <div class="mcfg-groups">
      <section class="mst-box">
        <h3><Film :size="18" /> Transição de tela <small>Efeito da pasta transitions do pixelfx, ao entrar na tela de versus e ao sair dela para o tabuleiro.</small></h3>
        <div class="mcfg-transition">
          <select v-model="transition">
            <option value="">— nenhuma —</option>
            <option v-for="t in TRANSITIONS" :key="t.id" :value="t.id">{{ t.label }}{{ t.id === BASE_SCREENS.transition ? ' (padrão)' : '' }}</option>
          </select>
          <button class="cb-btn" :disabled="!transition" @click="previewTransition">Ver</button>
        </div>
      </section>
      <section v-for="g in groups" :key="g.id" class="mst-box">
        <h3>
          <component :is="ICONS[g.id]" :size="18" /> {{ g.title }} <small>{{ g.note }}</small>
          <button class="cb-btn ghost mo-reset" title="Voltar este grupo ao padrão" @click="defaults(g.specs.map(s => s.key))"><RotateCcw :size="14" /> Padrão</button>
        </h3>
        <div class="mo-params">
          <label v-for="s in g.specs" :key="s.key" class="mo-param" :class="{ diff: differs(s.key), dirty: draft[s.key] !== CONFIG[s.key] }" :title="s.key">
            <span class="mo-name">{{ s.label }}<template v-if="s.unit"> ({{ s.unit }})</template><small v-if="s.hint">{{ s.hint }}</small></span>
            <input type="range" :min="s.min" :max="s.max" :step="s.step" :value="draft[s.key]" @input="set(s.key, ($event.target as HTMLInputElement).value)" />
            <input type="number" :min="s.min" :max="s.max" :step="s.step" :value="draft[s.key]" @input="set(s.key, ($event.target as HTMLInputElement).value)" />
            <small class="mo-base" :title="isConfigChanged(s.key) ? 'Salvo fora do padrão' : 'Padrão'">{{ CONFIG_DEFAULTS[s.key] }}</small>
          </label>
        </div>
      </section>
    </div>
  </div>
</template>

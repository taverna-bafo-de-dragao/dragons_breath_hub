<script setup lang="ts">
// Página do Mestre · Animações (#/jogos/card-brawl/mestre/animacoes): as animações padrão do jogo.
// - Elementos: invocação, efeito, ataque e morte de cada elemento (quando a carta não tem a sua).
// - Efeitos de classe: o que toca no token quando o efeito age (os passivos, ao entrar em campo).
// - Condições: o que toca no token quando a condição é aplicada, antes do selo.
// Cada passo tem folha ou efeito pixelfx, linha de cor, cor livre e FPS, com prévia. "Salvar" vale
// na hora no jogo; o patch grava os arquivos.
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Save, Undo2, FileDown, Search, Plus, Trash2 } from 'lucide-vue-next'
import { CLASS_EFFECT_LABELS, ELEMENT_LABELS, StatusId } from '../engine/enums'
import { statusLabel } from '../engine/statuses'
import { ANIM_DEFAULTS, BASE_DEFAULTS, BASE_EFFECT_ANIMS, DAMAGE_ANIM_ID, DEFAULT_KINDS, EFFECT_ANIMS, type DefaultKind, type EffectGroup, type ElementDefaults } from '../play/animDefaults'
import { newStep } from '../play/animChain'
import type { AnimStep } from '../play/animChain'
import GameIcon from '../GameIcon.vue'
import AnimStepForm from './AnimStepForm.vue'
import { loadSheets } from './media'
import {
  changedCount, clone, applyPatchNow, isAnimationsChanged, isEffectAnimChanged, master, revertAnimations, revertEffectAnim, saveAnimations, saveEffectAnim,
} from './store'
import '../play/play.css'
import '../play/meta.css'
import './master.css'
import CreateMenu from './CreateMenu.vue'

const router = useRouter()
const ready = ref(false)
onMounted(async () => {
  document.title = 'Card Brawl Tactics · Mestre · Animações'
  await loadSheets()
  ready.value = true
})

type Tab = 'elements' | EffectGroup
const TABS: { id: Tab; label: string; note: string }[] = [
  { id: 'elements', label: 'Elementos', note: 'As animações que cada elemento usa quando a carta não tem a sua.' },
  { id: 'classEffects', label: 'Efeitos de classe', note: 'Toca no token quando o efeito age (Proteção absorve, Restaurar cura…). Os passivos — Ameaçador, Defensor, Investida, Fúria, Alcance, Disparada, Iniciativa, Furtividade, Ataque Rápido, Imunidade — tocam quando a criatura entra em campo.' },
  { id: 'statuses', label: 'Condições', note: 'Toca no token quando a condição é aplicada, antes do selo dela.' },
]
const tab = ref<Tab>('elements')
const tabNote = computed(() => TABS.find(t => t.id === tab.value)!.note)

const KINDS: Record<DefaultKind, { title: string; icon: string; note: string }> = {
  summon: { title: 'Invocação', icon: 'Invocar', note: 'Quando a criatura entra em jogo, depois da Splash Art.' },
  effect: { title: 'Efeito', icon: 'Magia', note: 'Nas casas atingidas quando um efeito especial do elemento resolve.' },
  attack: { title: 'Ataque', icon: 'Atacar', note: 'No alvo de cada golpe (e no avatar, no ataque direto).' },
  death: { title: 'Morte', icon: 'Cemitério', note: 'Antes de o token sumir.' },
  activation: { title: 'Ativação', icon: 'Manual', note: 'Quando o gatilho do efeito especial dispara: na criatura que ativou, ou no avatar do invocador numa magia. O efeito só toca depois dela.' },
  summoner_damage: { title: 'Dano (Invocador)', icon: 'Dano', note: 'Logo depois que uma criatura morre: parte de onde ela estava até o avatar do invocador. A vida só cai depois dela.' },
}

/** Os itens da aba: elementos, efeitos de classe ou condições (id e nome, que também é o ícone). */
const ITEMS: Record<Tab, { id: number; label: string }[]> = {
  elements: Object.entries(ELEMENT_LABELS).map(([v, label]) => ({ id: Number(v), label })),
  classEffects: Object.entries(CLASS_EFFECT_LABELS).map(([v, label]) => ({ id: Number(v), label })),
  // Dano (o golpe que toda criatura sofre) vem antes das condições
  statuses: [{ id: DAMAGE_ANIM_ID, label: 'Dano' }, ...(Object.values(StatusId) as number[]).filter(id => id !== StatusId.NONE).map(id => ({ id, label: statusLabel(id) }))],
}
const q = ref('')
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const items = computed(() => ITEMS[tab.value].filter(i => !q.value.trim() || norm(i.label).includes(norm(q.value.trim()))))

const selected = ref<Record<Tab, number>>({ elements: 1, classEffects: 16, statuses: 15 })
const current = computed(() => ITEMS[tab.value].find(i => i.id === selected.value[tab.value]) ?? ITEMS[tab.value][0])

const emptyStep = (): AnimStep => ({ animation: null, color: null, fps: 15 })
const live = (): ElementDefaults | AnimStep => (tab.value === 'elements'
  ? ANIM_DEFAULTS[String(current.value.id)]
  : EFFECT_ANIMS[tab.value][String(current.value.id)] ?? emptyStep())
const base = (): ElementDefaults | AnimStep | undefined => (tab.value === 'elements'
  ? BASE_DEFAULTS[String(current.value.id)]
  : BASE_EFFECT_ANIMS[tab.value][String(current.value.id)] ?? emptyStep())

const draft = ref<ElementDefaults | AnimStep>(clone(live()))
const message = ref('')
watch([tab, current], () => { draft.value = clone(live()); message.value = '' })
const dirty = computed(() => JSON.stringify(draft.value) !== JSON.stringify(live()))
const elementDraft = computed(() => draft.value as ElementDefaults)
const stepDraft = computed(() => draft.value as AnimStep)

const isChanged = (t: Tab, id: number): boolean => (t === 'elements' ? isAnimationsChanged(id) : isEffectAnimChanged(t, id))
const changedIn = (t: Tab): number => (t === 'elements' ? Object.keys(master.animations).length : Object.keys(master.effectAnimations[t]).length)

function save(): void {
  const id = current.value.id
  if (tab.value === 'elements') saveAnimations(id, draft.value as ElementDefaults)
  else saveEffectAnim(tab.value, id, draft.value as AnimStep)
  draft.value = clone(live())
  message.value = isChanged(tab.value, id) ? 'Salvo. O jogo já usa estas animações.' : 'Igual ao original.'
}
function revert(): void {
  const id = current.value.id
  if (tab.value === 'elements') revertAnimations(id)
  else revertEffectAnim(tab.value, id)
  draft.value = clone(live())
  message.value = 'Animação original.'
}
/** Mais uma animação na sequência padrão do tipo (toca depois das anteriores). */
function addExtra(kind: DefaultKind): void {
  const d = elementDraft.value[kind]
  d.extra = [...(d.extra ?? []), newStep()]
}
function removeExtra(kind: DefaultKind, j: number): void {
  const d = elementDraft.value[kind]
  const list = [...(d.extra ?? [])]
  list.splice(j, 1)
  if (list.length) d.extra = list; else delete d.extra
}
const changedFromBase = (kind: DefaultKind) => JSON.stringify(elementDraft.value[kind]) !== JSON.stringify((base() as ElementDefaults | undefined)?.[kind])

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
          <h1>Animações</h1>
          <CreateMenu />
          <button class="cb-btn primary" :disabled="!pending" @click="patch"><FileDown :size="15" /> Aplicar patch ({{ pending }})</button>
        </header>
        <div class="mchips small ma-tabs">
          <button v-for="t in TABS" :key="t.id" :class="{ on: t.id === tab }" @click="tab = t.id; q = ''">{{ t.label }}<template v-if="changedIn(t.id)"> · {{ changedIn(t.id) }}</template></button>
        </div>
        <p class="ms-note">{{ tabNote }}</p>
        <label v-if="tab !== 'elements'" class="cbx-search"><Search :size="15" /><input v-model="q" type="search" placeholder="Buscar…" /></label>
        <ul class="mst-items">
          <li v-for="i in items" :key="tab + i.id">
            <button class="mc-item" :class="{ on: i.id === current.id, changed: isChanged(tab, i.id) }" @click="selected[tab] = i.id">
              <GameIcon :name="i.label" :size="18" /><span><b>{{ i.label }}</b></span>
            </button>
          </li>
        </ul>
      </aside>

      <main class="mst-edit">
        <header class="mst-bar">
          <GameIcon :name="current.label" :size="30" />
          <div>
            <h2>{{ current.label }}</h2>
            <small>{{ tab === 'elements' ? 'Animações padrão do elemento' : tab === 'classEffects' ? 'Animação do efeito de classe' : current.id === DAMAGE_ANIM_ID ? 'Dano sofrido por qualquer criatura, depois da animação do ataque ou do efeito; a DEF só cai depois dela' : 'Animação da condição' }}</small>
          </div>
          <span v-if="message" class="ms-notice">{{ message }}</span>
          <button class="cb-btn" :disabled="!isChanged(tab, current.id)" @click="revert"><Undo2 :size="15" /> Original</button>
          <button class="cb-btn primary" :disabled="!dirty" @click="save"><Save :size="15" /> Salvar</button>
        </header>
        <div v-if="tab === 'elements'" class="mst-form ma-grid">
          <section v-for="kind in DEFAULT_KINDS" :key="kind" class="mst-box" :class="{ 'ma-changed': changedFromBase(kind) }">
            <h3><GameIcon :name="KINDS[kind].icon" :size="20" /> {{ KINDS[kind].title }} <small>{{ KINDS[kind].note }}</small></h3>
            <AnimStepForm :step="elementDraft[kind]" :empty="kind === 'effect' ? 'Sem animação: só as casas acendem.' : 'Sem animação.'" />
            <div v-for="(x, j) in elementDraft[kind].extra ?? []" :key="kind + j" class="ma-extra">
              <header><b>{{ j + 2 }}ª animação</b><small>toca depois da anterior</small>
                <button class="cb-btn ghost" title="Remover esta animação" @click="removeExtra(kind, j)"><Trash2 :size="14" /></button>
              </header>
              <AnimStepForm :step="x" />
            </div>
            <button class="cb-btn ma-add" @click="addExtra(kind)"><Plus :size="14" /> Mais uma animação</button>
          </section>
        </div>
        <div v-else class="mst-form ma-grid">
          <section class="mst-box" :class="{ 'ma-changed': JSON.stringify(stepDraft) !== JSON.stringify(base()) }">
            <h3><GameIcon :name="current.label" :size="20" /> {{ current.label }} <small>{{ tabNote }}</small></h3>
            <AnimStepForm :step="stepDraft" :size="140" />
          </section>
        </div>
      </main>
    </template>
  </div>
</template>

<style scoped>
.ma-tabs { margin: 6px 0; flex-wrap: wrap; }
.ma-extra { margin-top: 10px; padding-top: 10px; border-top: 1px dashed rgba(255, 255, 255, 0.14); }
.ma-extra header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.ma-extra header small { opacity: 0.6; flex: 1; }
.ma-add { margin-top: 10px; }
</style>

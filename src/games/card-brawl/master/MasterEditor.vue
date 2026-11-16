<script setup lang="ts">
// Página do Mestre (#/jogos/card-brawl/mestre): editor completo das cartas. Não há link para ela
// no jogo nem na Wiki. "Salvar" guarda em memória (e a partida passa a usar a versão salva);
// "Patch" baixa um .md com todas as alterações, que é como a base do jogo é atualizada.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Search, Save, FileDown, Undo2, AlertTriangle, CircleX, Mic, Music, Image, Film, Plus, ArrowLeft, ArrowUp, ArrowDown, X, Trash2 } from 'lucide-vue-next'
import { newStep, type AnimKind, type AnimStep } from '../play/animChain'
import { defaultAnim } from '../play/animDefaults'
import { useRoute, useRouter } from 'vue-router'
import { loadWiki } from '../data.js'
import { breakdown } from '../engine/cost'
import { CARD_TYPE_LABELS, CLASS_EFFECT_LABELS, CREATURE_CLASS_LABELS, ELEMENT_LABELS } from '../engine/enums'
import { cardType, isCreature, isScenario, creatureClasses, creatureElements, energyGrants, defaultEnergy } from '../engine/cards'
import { effectsOfClass } from '../engine/classEffects'
import { FILTER_AXES, queryCards, type FilterAxis } from '../engine/economy/query'
import type { CardData } from '../engine/types'
import SpriteAnim from '../SpriteAnim.vue'
import GameIcon from '../GameIcon.vue'
import GameCard from '../play/GameCard.vue'
import CardTipLayer from '../play/CardTipLayer.vue'
import Field from './Field.vue'
import EffectEditor from './EffectEditor.vue'
import ScenarioEditor from './ScenarioEditor.vue'
import AnimPreview from './AnimPreview.vue'
import PixelFxPreview from './PixelFxPreview.vue'
import TintField from './TintField.vue'
import SoundField from './SoundField.vue'
import { ANIM_AIMS, ANIM_MODES, animModeLabel } from '../play/animChain'
import { autoModeNow } from '../play/pixelfx'
import { PIXELFX_GROUPS, isPixelFx, pixelFxId } from '../play/pixelfx'
import { EFFECT_ALLOWANCE, OPTIONS, derivedCollections, fieldsFor, newDefinition, validate } from './schema'
import {
  DEFAULT_SHEETS, THEME_OPTIONS, VOICE_OPTIONS, audioFor, loadSheets, lookFor, sheetFor, sheets, splashFor, splashOptions, spriteFor, spriteOptions,
} from './media'
import { addCollection, allIds, changedCount, clone, collectionLabel, currentOf, diff, applyPatchNow, draftOf, isChanged, isNewCard, master, originalOf, removeNewCard, revertCard, saveCard } from './store'
import '../play/play.css'
import '../play/meta.css'
import './master.css'
import CreateMenu from './CreateMenu.vue'

const route = useRoute()
const router = useRouter()
const ready = ref(false)
onMounted(async () => {
  document.title = 'Card Brawl Tactics · Mestre'
  await loadWiki()
  await loadSheets()
  ready.value = true
})

// --- lista e grade ------------------------------------------------------------------------------
const q = ref('')
const filters = ref<Partial<Record<FilterAxis, number>>>({})
const onlyChanged = ref(false)
const list = computed(() => {
  void Object.keys(master.saved).length
  const cards = allIds().map(id => currentOf(id)!).filter(Boolean)
  return queryCards(cards, { name: q.value, filters: filters.value })
    .filter(c => !onlyChanged.value || isChanged(c.id))
    .sort((a, b) => cardType(a) - cardType(b) || a.lvl - b.lvl || a.display_name.localeCompare(b.display_name))
})
const setFilter = (key: FilterAxis, raw: string) => {
  const v = Number(raw)
  const next = { ...filters.value }
  if (v < 0) delete next[key]; else next[key] = v
  filters.value = next
}
// a grade mostra as cartas aos poucos (são mais de mil)
const PAGE = 60
const shown = ref(PAGE)
const sentinel = ref<HTMLElement | null>(null)
let io: IntersectionObserver | null = null
watch(() => [q.value, JSON.stringify(filters.value), onlyChanged.value], () => { shown.value = PAGE })
watch(sentinel, el => {
  io?.disconnect()
  if (!el) return
  io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && shown.value < list.value.length) shown.value += PAGE }, { rootMargin: '600px' })
  io.observe(el)
})
onBeforeUnmount(() => io?.disconnect())

// --- edição -------------------------------------------------------------------------------------
const selectedId = ref('')
const draft = ref<CardData | null>(null)
const message = ref('')
function select(id: string): void {
  if (dirty.value && !confirm('Descartar as mudanças não salvas desta carta?')) return
  selectedId.value = id
  draft.value = draftOf(id)
  message.value = ''
}
function closeEditor(): void {
  if (dirty.value && !confirm('Descartar as mudanças não salvas desta carta?')) return
  selectedId.value = ''
  draft.value = null
  if (route.query.id) router.replace('/jogos/card-brawl/mestre/cartas')
}
const dirty = computed(() => !!draft.value && JSON.stringify(draft.value) !== JSON.stringify(currentOf(draft.value.id)))
// ?id=… abre a carta (o botão Novo cria e vem para cá)
watch(() => String(route.query.id ?? ''), id => { if (id && currentOf(id) && id !== selectedId.value) select(id) }, { immediate: true })
const issues = computed(() => (draft.value ? validate(draft.value) : []))
const cost = computed(() => (draft.value ? breakdown(draft.value) : null))
const changesVsOriginal = computed(() => (draft.value ? diff(originalOf(draft.value.id), draft.value) : []))
const typeOf = (c: CardData) => CARD_TYPE_LABELS[cardType(c)]
const look = computed(() => (draft.value ? lookFor(draft.value) : null))

const creature = computed(() => (draft.value && isCreature(draft.value) ? draft.value : null))
const classEffectChoices = computed(() => (creature.value ? [...new Set(creatureClasses(creature.value).flatMap(effectsOfClass))] : []))

// classes e elementos adicionais, e a energia que concede (RULE_CHANGES #18)
const CLASS_OPTIONS = Object.entries(CREATURE_CLASS_LABELS).map(([v, label]) => ({ value: Number(v), label }))
const ELEMENT_OPTIONS = Object.entries(ELEMENT_LABELS).map(([v, label]) => ({ value: Number(v), label }))
function toggleExtra(key: 'extra_classes' | 'extra_elements', v: number): void {
  const c = creature.value
  if (!c) return
  const main = key === 'extra_classes' ? c.creature_class : c.element
  if (v === main) return
  const list = [...(c[key] ?? [])]
  const i = list.indexOf(v)
  if (i >= 0) list.splice(i, 1); else list.push(v)
  if (list.length) c[key] = list; else delete c[key]
  // energia de um elemento que saiu deixa de valer
  if (key === 'extra_elements' && c.elemental_energy && i >= 0) {
    delete c.elemental_energy[String(v)]
    if (!Object.keys(c.elemental_energy).length) delete c.elemental_energy
  }
}
const energyRows = computed(() => {
  const c = creature.value
  if (!c) return []
  const grants = energyGrants(c)
  return creatureElements(c).map(e => ({ e, label: ELEMENT_LABELS[e], value: grants.get(e) ?? 0, custom: c.elemental_energy?.[String(e)] !== undefined }))
})
function setEnergy(e: number, raw: string): void {
  const c = creature.value
  if (!c) return
  const map = { ...(c.elemental_energy ?? {}) }
  const n = Number(raw)
  if (raw === '' || !Number.isFinite(n) || n === defaultEnergy(c)) delete map[String(e)]
  else map[String(e)] = Math.max(0, Math.round(n))
  if (Object.keys(map).length) c.elemental_energy = map; else delete c.elemental_energy
}
function toggle(list: number[], v: number): void {
  const i = list.indexOf(v)
  if (i >= 0) list.splice(i, 1); else list.push(v)
}
const addSpecial = () => { if (draft.value) draft.value.special_effect = newDefinition() }
const removeSpecial = () => { if (draft.value && confirm('Remover o efeito especial desta carta?')) draft.value.special_effect = null }

// coleções (as do jogo e as novas criadas aqui)
const collectionOptions = computed(() => [
  ...OPTIONS.collection,
  ...Object.entries(master.newCollections).map(([v, label]) => ({ value: Number(v), label: `${label} (nova)` })),
])
const newCollection = ref('')
function createCollection(): void {
  const id = addCollection(newCollection.value)
  if (id === null || !draft.value) return
  if (!draft.value.collections.includes(id)) draft.value.collections.push(id)
  newCollection.value = ''
}

// --- mídia ---------------------------------------------------------------------------------------
const sprites = computed(() => (ready.value ? spriteOptions() : []))
const splashes = computed(() => (ready.value ? splashOptions() : []))
const sprite = computed(() => spriteFor(draft.value?.art))
const splash = computed(() => splashFor(draft.value?.splash_art))
const voice = computed(() => audioFor((draft.value as any)?.voice, VOICE_OPTIONS))
const theme = computed(() => audioFor((draft.value as any)?.theme, THEME_OPTIONS))
const setMedia = (key: string, v: string) => { if (draft.value) (draft.value as any)[key] = v || null }

// --- animações -----------------------------------------------------------------------------------
/** Linha da folha para cada elemento (a mesma tabela do tabuleiro). */
const ELEMENT_ROW: Record<number, number> = { 0: 5, 1: 0, 2: 2, 3: 3, 4: 5, 5: 2, 6: 2, 7: 4, 8: 8, 9: 7, 10: 1, 11: 6, 12: 3 }
const ANIMS: { prefix: AnimKind; title: string; icon: string; note: string; creatureOnly?: boolean }[] = [
  { prefix: 'summon', title: 'Animação de invocação', icon: 'Invocar', note: 'Toca quando a carta entra em jogo, depois da Splash Art. Sem folha própria, criaturas usam a invocação padrão na cor do elemento.' },
  { prefix: 'activation', title: 'Animação de ativação', icon: 'Manual', note: 'Toca quando o gatilho do efeito especial dispara, na criatura que ativou (no avatar do invocador, numa magia); a animação de efeito só toca depois dela. Sem folha própria, usa a ativação padrão do elemento.' },
  { prefix: 'effect', title: 'Animação de efeito', icon: 'Magia', note: 'Toca nas casas atingidas quando o efeito especial resolve. Sem folha, o jogo só realça as casas.' },
  { prefix: 'attack', title: 'Animação de ataque', icon: 'Atacar', note: 'Toca no alvo de cada golpe. Sem cor escolhida, usa a cor do elemento da criatura (vermelho sem elemento).', creatureOnly: true },
]
/** Cada passo da sequência com a folha que toca de fato e a linha de cor (como o tabuleiro decide). */
function stepsOf(prefix: AnimKind) {
  const d = draft.value as any
  if (!d) return []
  const element = d.element ?? 0
  const elementRow = element ? ELEMENT_ROW[element] ?? 7 : 7
  // o padrão do elemento (Mestre > Animações) vale para o 1º passo sem folha e para a cor do ataque
  const base = defaultAnim(prefix, prefix === 'attack' ? element : element)
  void elementRow
  return animChainAll(d, prefix).map((step, i) => {
    const usesDefault = !step.animation && i === 0 && !!base.animation
    const path = step.animation || (usesDefault ? base.animation! : '')
    const fallback = usesDefault || prefix === 'attack' ? base.color ?? 0 : 0
    const pixel = isPixelFx(path) ? pixelFxId(path) : null
    // pixelfx sem cor própria: a cor do padrão (se é ele) ou a paleta do efeito
    const pixelColor = step.color ?? (usesDefault ? base.color ?? null : null)
    const tint = step.tint ?? (usesDefault ? base.tint ?? null : null)
    const mode = step.mode ?? (usesDefault ? base.mode ?? null : null) ?? autoModeNow(path) ?? 'target'
    return { step, i, path, sheet: pixel ? null : sheetFor(path), pixel, pixelColor, tint, mode, row: step.color ?? fallback, fps: step.fps ?? (usesDefault ? base.fps ?? 15 : 15), usesDefault }
  })
}
/** Todos os passos, inclusive extras ainda sem folha (para editar). */
function animChainAll(d: any, prefix: AnimKind): AnimStep[] {
  const first: AnimStep = { animation: d[prefix + '_animation'] ?? null, color: d[prefix + '_animation_color'] ?? null, fps: d[prefix + '_animation_fps'] ?? null, tint: d[prefix + '_animation_tint'] ?? null, mode: d[prefix + '_animation_mode'] ?? null, sound: d[prefix + '_animation_sound'] ?? null, aim: d[prefix + '_animation_aim'] ?? null }
  return [first, ...((d[prefix + '_animation_extra'] ?? []) as AnimStep[])]
}
const extrasOf = (prefix: AnimKind): AnimStep[] => {
  const d = draft.value as any
  if (!Array.isArray(d[prefix + '_animation_extra'])) d[prefix + '_animation_extra'] = []
  return d[prefix + '_animation_extra']
}
/** Grava um campo do passo: o 1º nos campos de sempre, os outros na lista extra. */
function setStep(prefix: AnimKind, i: number, field: keyof AnimStep, value: string | number | null): void {
  const d = draft.value as any
  if (!d) return
  const key = field === 'animation' ? prefix + '_animation' : prefix + '_animation_' + field
  // cor livre vazia não fica gravada na carta
  if ((field === 'tint' || field === 'mode' || field === 'sound' || field === 'aim') && !value) { if (i === 0) delete d[key]; else delete (extrasOf(prefix)[i - 1] as any)[field]; return }
  if (i === 0) d[key] = value
  else (extrasOf(prefix)[i - 1] as any)[field] = value
}
function addStep(prefix: AnimKind): void { extrasOf(prefix).push(newStep()) }
function removeStep(prefix: AnimKind, i: number): void {
  const list = extrasOf(prefix)
  list.splice(i - 1, 1)
  if (!list.length) delete (draft.value as any)[prefix + '_animation_extra']
}
/** Troca o passo i com o seguinte (o 1º troca com o 1º extra: os dois mudam de lugar). */
function swapSteps(prefix: AnimKind, i: number): void {
  const all = animChainAll(draft.value as any, prefix)
  if (i < 0 || i + 1 >= all.length) return
  const a = { ...all[i] }, b = { ...all[i + 1] }
  for (const f of ['animation', 'color', 'fps', 'tint', 'mode', 'sound', 'aim'] as const) { setStep(prefix, i, f, b[f] ?? null); setStep(prefix, i + 1, f, a[f] ?? null) }
}
const colorNull = (prefix: AnimKind, i: number) => (prefix === 'attack' || (prefix === 'summon' && i === 0) ? 'Cor do elemento' : 'Padrão (1ª linha)')
const animVisible = (a: { creatureOnly?: boolean; prefix: string }) => !a.creatureOnly || !!creature.value
const sheetLabel = (s: { name: string; frames: number }) => `${s.name} · ${s.frames} quadros`

// --- salvar e patch ------------------------------------------------------------------------------
function save(): void {
  if (!draft.value) return
  if (issues.value.some(i => i.level === 'erro') && !confirm('A carta tem erros pelas regras do motor. Salvar mesmo assim?')) return
  const saved = saveCard(draft.value)
  draft.value = clone(saved)
  message.value = isChanged(saved.id) ? `Salva em memória (Nível ${saved.lvl}).` : 'Igual à original: nada a salvar.'
}
function remove(): void {
  if (!draft.value || !confirm(`Remover a carta nova ${draft.value.display_name}? Ela sai do jogo e do patch.`)) return
  removeNewCard(draft.value.id)
  selectedId.value = ''
  draft.value = null
  if (route.query.id) router.replace('/jogos/card-brawl/mestre/cartas')
}
function revert(): void {
  if (!draft.value || !confirm('Voltar esta carta à versão original?')) return
  revertCard(draft.value.id)
  draft.value = draftOf(draft.value.id)
  message.value = 'Carta restaurada.'
}
const pending = computed(() => { void Object.keys(master.saved).length; void Object.keys(master.newCollections).length; void Object.keys(master.opponents).length; return changedCount() })
async function patch(): Promise<void> {
  message.value = 'Aplicando o patch…'
  message.value = (await applyPatchNow()).message
}

// CardCost em uma faixa
const COST_LABELS: Record<string, string> = {
  body: 'Corpo', size: 'Tamanho', class_effects: 'Classe', special_effect: 'Especial', targets: 'Alvos', side: 'Lado',
  filter: 'Filtro', summoner: 'Invocador', effects: 'Efeitos', creature_discount: 'Desconto',
  classes: 'Classes extras', elements: 'Elementos extras', energy: 'Energia extra',
}
const costTerms = computed(() => (cost.value ? Object.entries(COST_LABELS).map(([k, label]) => ({ label, v: (cost.value as any)[k] as number })).filter(t => t.v !== 0) : []))
</script>

<template>
  <div class="mst">
    <p v-if="!ready" class="cb-loading">Carregando…</p>
    <template v-else>
      <aside class="mst-list">
        <header class="mst-head">
          <button class="cb-btn ghost" title="Mestre" @click="router.push('/jogos/card-brawl/mestre')"><ArrowLeft :size="15" /></button>
          <h1>Cartas</h1>
          <CreateMenu />
          <button class="cb-btn primary" :disabled="!pending" @click="patch"><FileDown :size="15" /> Aplicar patch ({{ pending }})</button>
        </header>
        <label class="cbx-search"><Search :size="15" /><input v-model="q" type="search" placeholder="Buscar carta…" /></label>
        <div class="mst-filters">
          <select v-for="axis in FILTER_AXES" :key="axis.key" :value="filters[axis.key] ?? -1" @change="setFilter(axis.key, ($event.target as HTMLSelectElement).value)">
            <option :value="-1">{{ axis.any }}</option>
            <option v-for="(label, value) in axis.labels" :key="value" :value="value">{{ label }}</option>
          </select>
          <label class="cbm-auto"><input v-model="onlyChanged" type="checkbox" /> Só as alteradas</label>
        </div>
        <small class="mst-count">{{ list.length }} carta(s)</small>
        <ul class="mst-items">
          <li v-for="c in list" :key="c.id">
            <button :class="{ on: c.id === selectedId, changed: isChanged(c.id) }" @click="select(c.id)">
              <GameIcon :name="isCreature(c) ? CREATURE_CLASS_LABELS[c.creature_class] : typeOf(c)" :size="16" />
              <span><b>{{ c.display_name }}</b><small>{{ typeOf(c) }} · Nv {{ c.lvl }}</small></span>
            </button>
          </li>
        </ul>
      </aside>

      <!-- todas as cartas, como na Wiki -->
      <main v-if="!draft" class="mst-grid-wrap">
        <ul class="mst-grid">
          <li v-for="c in list.slice(0, shown)" :key="c.id" :class="{ changed: isChanged(c.id) }">
            <button @click="select(c.id)"><GameCard :id="c.id" :card-data="c" :look-data="isChanged(c.id) ? lookFor(c) : null" /></button>
          </li>
        </ul>
        <div ref="sentinel" class="mst-sentinel"></div>
      </main>

      <main v-else class="mst-edit">
        <header class="mst-bar">
          <button class="cb-btn ghost" title="Voltar à grade" @click="closeEditor"><ArrowLeft :size="15" /></button>
          <div>
            <h2>{{ draft.display_name || '(sem nome)' }}</h2>
            <small><code>{{ draft.id }}</code> · {{ typeOf(draft) }} · Nível {{ cost?.level }}{{ isNewCard(draft.id) ? ' · nova' : '' }}</small>
          </div>
          <span v-if="message" class="ms-notice">{{ message }}</span>
          <button v-if="isNewCard(draft.id)" class="cb-btn" title="Remover esta carta nova" @click="remove"><Trash2 :size="15" /> Remover</button>
          <button v-else class="cb-btn" :disabled="!isChanged(draft.id)" @click="revert"><Undo2 :size="15" /> Original</button>
          <button class="cb-btn primary" :disabled="!dirty" @click="save"><Save :size="15" /> Salvar</button>
        </header>

        <div class="mst-cols">
          <div class="mst-form">
            <section class="mst-box">
              <h3><GameIcon :name="creature ? CREATURE_CLASS_LABELS[creature.creature_class] : typeOf(draft)" :size="20" /> Carta</h3>
              <div class="mgrid">
                <Field v-for="s in fieldsFor(draft)" :key="s.key" :obj="(draft as any)" :spec="s" />
              </div>
            </section>

            <ScenarioEditor v-if="isScenario(draft)" :card="draft" />

            <section v-if="creature" class="mst-box">
              <h3><GameIcon name="Conjurador" :size="20" /> Classes e elementos <small>cada classe ou elemento além do principal soma 1 ao CardCost</small></h3>
              <h4>Classes adicionais</h4>
              <div class="mchips small">
                <button v-for="o in CLASS_OPTIONS" :key="o.value" :class="{ on: o.value === creature.creature_class || (creature.extra_classes ?? []).includes(o.value) }"
                  :disabled="o.value === creature.creature_class" :title="o.value === creature.creature_class ? 'Classe principal' : ''" @click="toggleExtra('extra_classes', o.value)">
                  <GameIcon :name="o.label" :size="14" /> {{ o.label }}
                </button>
              </div>
              <h4>Elementos adicionais</h4>
              <div class="mchips small">
                <button v-for="o in ELEMENT_OPTIONS" :key="o.value" :class="{ on: o.value === creature.element || (creature.extra_elements ?? []).includes(o.value) }"
                  :disabled="o.value === creature.element" :title="o.value === creature.element ? 'Elemento principal' : ''" @click="toggleExtra('extra_elements', o.value)">
                  <GameIcon :name="o.label" :size="14" /> {{ o.label }}
                </button>
              </div>
              <h4>Energia Elemental concedida <small>padrão = tamanho ({{ defaultEnergy(creature) }}); cada ponto acima soma 1 ao CardCost</small></h4>
              <div class="mst-energy">
                <label v-for="r in energyRows" :key="r.e" class="mf" :class="{ custom: r.custom }">
                  <span class="mf-label"><GameIcon :name="r.label" :size="13" /> {{ r.label }}</span>
                  <input type="number" min="0" max="12" :value="r.value" @change="setEnergy(r.e, ($event.target as HTMLInputElement).value)" />
                </label>
              </div>
            </section>

            <section v-if="creature" class="mst-box">
              <h3><GameIcon :name="CREATURE_CLASS_LABELS[creature.creature_class]" :size="20" /> Efeitos de classe <small>{{ EFFECT_ALLOWANCE[draft.rarity]?.note }}</small></h3>
              <div class="mchips">
                <button v-for="e in classEffectChoices" :key="e" :class="{ on: creature.class_effects.includes(e) }" @click="toggle(creature.class_effects, e)"><GameIcon :name="CLASS_EFFECT_LABELS[e]" :size="16" /> {{ CLASS_EFFECT_LABELS[e] }}</button>
              </div>
              <h4><GameIcon name="Imunidade" :size="13" /> Imune a</h4>
              <div class="mchips small">
                <button v-for="s in OPTIONS.status.slice(1)" :key="s.value" :class="{ on: (creature as any).immune_to.includes(s.value) }" @click="toggle((creature as any).immune_to, s.value)"><GameIcon :name="s.label" :size="13" /> {{ s.label }}</button>
              </div>
            </section>

            <section class="mst-box">
              <h3><GameIcon :name="draft.special_effect ? 'Buff' : 'Magia'" :size="20" /> Efeito especial
                <button v-if="!draft.special_effect" class="cb-btn" @click="addSpecial"><Plus :size="14" /> Adicionar</button>
                <button v-else class="cb-btn ghost" @click="removeSpecial">Remover</button>
              </h3>
              <EffectEditor v-if="draft.special_effect" :def="draft.special_effect" />
              <p v-else class="ms-note">Sem efeito especial.</p>
            </section>

            <section class="mst-box">
              <h3><GameIcon name="Baralho" :size="20" /> Coleções</h3>
              <p class="ms-note">Pela regra, a carta já entra em: {{ derivedCollections(draft).join(', ') }}. Abaixo, as coleções gravadas na carta.</p>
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

            <!-- mídia: como aparece e soa no jogo -->
            <div class="mst-media">
              <section class="mst-box">
                <h3><Image :size="18" /> Sprite</h3>
                <select class="mst-pick" :value="draft.art ?? ''" @change="setMedia('art', ($event.target as HTMLSelectElement).value)">
                  <option value="">— nenhum —</option>
                  <option v-for="o in sprites" :key="o.res" :value="o.res">{{ o.label }}</option>
                </select>
                <div class="mst-stage">
                  <template v-if="sprite?.sprite">
                    <figure><SpriteAnim :sprite="sprite.sprite" :scale="4" /><figcaption>Mão (4×)</figcaption></figure>
                    <figure class="mst-cell"><SpriteAnim :sprite="sprite.sprite" :scale="4" /><figcaption>Token (casa 64)</figcaption></figure>
                    <figure><SpriteAnim :sprite="sprite.sprite" :scale="7" /><figcaption>Inspetor (7×)</figcaption></figure>
                  </template>
                  <p v-else class="ms-note">{{ draft.art ? 'Arte sem animação exportada para a Web.' : 'Sem sprite.' }}</p>
                </div>
              </section>
              <section class="mst-box">
                <h3><Image :size="18" /> Splash Art</h3>
                <select class="mst-pick" :value="draft.splash_art ?? ''" @change="setMedia('splash_art', ($event.target as HTMLSelectElement).value)">
                  <option value="">— nenhuma —</option>
                  <option v-for="o in splashes" :key="o.res" :value="o.res">{{ o.label }}</option>
                </select>
                <div v-if="splash" class="mst-splash">
                  <img :src="splash.src" alt="" />
                  <b>{{ draft.display_name }}</b>
                </div>
                <p v-else class="ms-note">Sem Splash Art: a carta entra em jogo sem a apresentação em tela cheia.</p>
              </section>
              <section class="mst-box">
                <h3><Mic :size="18" /> Voz</h3>
                <select class="mst-pick" :value="(draft as any).voice ?? ''" @change="setMedia('voice', ($event.target as HTMLSelectElement).value)">
                  <option value="">— nenhuma —</option>
                  <option v-for="o in VOICE_OPTIONS" :key="o.res" :value="o.res">{{ o.label }}</option>
                </select>
                <audio v-if="voice" :key="voice.src" :src="voice.src" controls preload="none"></audio>
                <p class="ms-note">Toca junto com a Splash Art, quando a carta entra em jogo.</p>
              </section>
              <section class="mst-box">
                <h3><Music :size="18" /> Tema</h3>
                <select class="mst-pick" :value="(draft as any).theme ?? ''" @change="setMedia('theme', ($event.target as HTMLSelectElement).value)">
                  <option value="">— nenhum —</option>
                  <option v-for="o in THEME_OPTIONS" :key="o.res" :value="o.res">{{ o.label }}</option>
                </select>
                <audio v-if="theme" :key="theme.src" :src="theme.src" controls preload="none"></audio>
                <p class="ms-note">Toca uma vez por cima da música da partida, quando a carta entra em jogo.</p>
              </section>
            </div>

            <!-- uma seção para cada animação -->
            <template v-for="a in ANIMS" :key="a.prefix">
              <section v-if="animVisible(a)" class="mst-box mst-anim">
                <h3><GameIcon :name="a.icon" :size="20" /> {{ a.title }}</h3>
                <div class="mst-anim-opts">
                  <Field :obj="(draft as any)" :spec="{ key: a.prefix + '_animation_enabled', label: 'Ativa', kind: 'bool' }" />
                  <Field :obj="(draft as any)" :spec="{ key: a.prefix + '_screen_animation', label: 'Em tela cheia', kind: 'bool' }" />
                </div>
                <p class="ms-note">{{ a.note }} As animações da sequência tocam uma depois da outra.</p>
                <ol class="mst-steps" :class="{ off: (draft as any)[a.prefix + '_animation_enabled'] === false }">
                  <li v-for="st in stepsOf(a.prefix)" :key="st.i" class="mst-step">
                    <b class="mst-step-n">{{ st.i + 1 }}</b>
                    <div class="mst-step-form">
                      <label class="mf">
                        <span class="mf-label"><Film :size="13" /> Animação</span>
                        <select :value="st.step.animation ?? ''" @change="setStep(a.prefix, st.i, 'animation', ($event.target as HTMLSelectElement).value || null)">
                          <option value="">{{ st.i === 0 ? (defaultAnim(a.prefix, (draft as any).element).animation ? 'Padrão do elemento' : '— nenhuma —') : '— escolha —' }}</option>
                          <optgroup label="Folhas do jogo">
                            <option v-for="o in sheets.list" :key="o.path" :value="o.path">{{ sheetLabel(o) }}</option>
                          </optgroup>
                          <optgroup v-for="g in PIXELFX_GROUPS" :key="g.label" :label="g.label">
                            <option v-for="o in g.items" :key="o.path" :value="o.path">{{ o.label }}</option>
                          </optgroup>
                        </select>
                      </label>
                      <label class="mf">
                        <span class="mf-label">Tipo</span>
                        <select :value="st.step.mode ?? ''" @change="setStep(a.prefix, st.i, 'mode', ($event.target as HTMLSelectElement).value || null)">
                          <option value="">{{ autoModeNow(st.path) ? `Automático (${animModeLabel(autoModeNow(st.path)!)})` : 'Automático' }}</option>
                          <option v-for="m in ANIM_MODES" :key="m.value" :value="m.value">{{ m.label }}</option>
                        </select>
                      </label>
                      <label class="mf">
                        <span class="mf-label">Local</span>
                        <select :value="st.step.aim ?? ''" title="Onde a animação atinge o alvo (Padrão: como sempre, sem mirar um ponto)" @change="setStep(a.prefix, st.i, 'aim', ($event.target as HTMLSelectElement).value || null)">
                          <option value="">Padrão</option>
                          <option v-for="o in ANIM_AIMS" :key="o.value" :value="o.value">{{ o.label }}</option>
                        </select>
                      </label>
                      <label class="mf">
                        <span class="mf-label">Cor (linha da folha)</span>
                        <select :value="st.step.color ?? ''" @change="setStep(a.prefix, st.i, 'color', ($event.target as HTMLSelectElement).value === '' ? null : Number(($event.target as HTMLSelectElement).value))">
                          <option value="">{{ st.pixel && !st.usesDefault ? 'Paleta do efeito' : colorNull(a.prefix, st.i) }}</option>
                          <option v-for="o in OPTIONS.effectColor" :key="o.value" :value="o.value">{{ o.label }}</option>
                        </select>
                      </label>
                      <TintField :value="st.step.tint" @update="v => setStep(a.prefix, st.i, 'tint', v)" />
                      <SoundField :value="st.step.sound" @update="v => setStep(a.prefix, st.i, 'sound', v)" />
                      <label v-if="!st.pixel" class="mf">
                        <span class="mf-label">Quadros por segundo</span>
                        <input type="number" min="1" max="60" :value="st.step.fps ?? 15" @input="setStep(a.prefix, st.i, 'fps', Number(($event.target as HTMLInputElement).value) || 15)" />
                      </label>
                      <small v-if="st.usesDefault" class="ms-note">Usando a padrão de {{ ELEMENT_LABELS[(draft as any).element ?? 0] }} (Mestre › Animações).</small>
                    </div>
                    <PixelFxPreview v-if="st.pixel" :id="st.pixel" :color="st.pixelColor" :tint="st.tint" :mode="st.mode" :size="112" />
                    <AnimPreview v-else-if="st.sheet" :key="st.sheet.src + st.row + (st.tint ?? '')" :src="st.sheet.src" :frames="st.sheet.frames" :row="st.row" :fps="st.fps" :tint="st.tint" :size="112" />
                    <p v-else class="ms-note mst-anim-none">Sem animação.</p>
                    <div class="me-tools mst-step-tools">
                      <button title="Subir" :disabled="st.i === 0" @click="swapSteps(a.prefix, st.i - 1)"><ArrowUp :size="14" /></button>
                      <button title="Descer" :disabled="st.i + 1 >= stepsOf(a.prefix).length" @click="swapSteps(a.prefix, st.i)"><ArrowDown :size="14" /></button>
                      <button v-if="st.i > 0" title="Remover" @click="removeStep(a.prefix, st.i)"><X :size="14" /></button>
                    </div>
                  </li>
                </ol>
                <div class="me-add"><button @click="addStep(a.prefix)"><Plus :size="13" /> Adicionar animação à sequência</button></div>
              </section>
            </template>
          </div>

          <aside class="mst-side">
            <section class="mst-box mst-preview">
              <h3>Como fica no jogo</h3>
              <div class="mst-preview-row">
                <figure><GameCard :id="draft.id" :card-data="draft" :look-data="look" /><figcaption>Na mão</figcaption></figure>
                <figure v-if="sprite?.sprite" class="mst-cell big">
                  <SpriteAnim :sprite="sprite.sprite" :scale="4" /><figcaption>Token</figcaption>
                </figure>
              </div>
              <GameCard :id="draft.id" size="big" :card-data="draft" :look-data="look" />
            </section>
            <section v-if="cost" class="mst-box">
              <h3>CardCost <b class="mst-level">Nível {{ cost.level }}</b></h3>
              <div class="mst-costs">
                <span v-for="t in costTerms" :key="t.label" :class="{ neg: t.v < 0 }">{{ t.label }} <b>{{ t.v > 0 ? '+' + t.v : t.v }}</b></span>
                <span class="tot">= {{ cost.raw }}</span>
              </div>
            </section>
            <section class="mst-box">
              <h3>Regras</h3>
              <ul v-if="issues.length" class="mst-issues">
                <li v-for="(i, n) in issues" :key="n" :class="i.level"><CircleX v-if="i.level === 'erro'" :size="14" /><AlertTriangle v-else :size="14" /> {{ i.text }}</li>
              </ul>
              <p v-else class="ms-note">Dentro das regras do motor.</p>
            </section>
            <section class="mst-box">
              <h3>Alterações ({{ changesVsOriginal.length }})</h3>
              <ul class="mst-diff">
                <li v-for="ch in changesVsOriginal" :key="ch.path"><code>{{ ch.path }}</code> {{ JSON.stringify(ch.before) }} → {{ JSON.stringify(ch.after) }}</li>
              </ul>
            </section>
          </aside>
        </div>
      </main>
    </template>
    <CardTipLayer />
  </div>
</template>

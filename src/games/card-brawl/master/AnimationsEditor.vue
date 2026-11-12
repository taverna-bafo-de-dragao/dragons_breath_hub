<script setup lang="ts">
// Página do Mestre · Animações (#/jogos/card-brawl/mestre/animacoes): as animações padrão de cada
// elemento — invocação, efeito, ataque e morte —, usadas quando a carta não tem a sua. Cada uma com a
// folha, a linha de cor e o FPS, com a prévia quadro a quadro. "Salvar" vale na hora no jogo.
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Save, Undo2, FileDown, Film } from 'lucide-vue-next'
import { ELEMENT_LABELS } from '../engine/enums'
import { ANIM_DEFAULTS, BASE_DEFAULTS, DEFAULT_KINDS, type DefaultKind, type ElementDefaults } from '../play/animDefaults'
import GameIcon from '../GameIcon.vue'
import AnimPreview from './AnimPreview.vue'
import PixelFxPreview from './PixelFxPreview.vue'
import { PIXELFX_GROUPS, isPixelFx, pixelFxId } from '../play/pixelfx'
import { OPTIONS } from './schema'
import { loadSheets, sheetFor, sheets } from './media'
import { changedCount, clone, applyPatchNow, isAnimationsChanged, master, revertAnimations, saveAnimations } from './store'
import '../play/play.css'
import '../play/meta.css'
import './master.css'

const router = useRouter()
const ready = ref(false)
onMounted(async () => {
  document.title = 'Card Brawl Tactics · Mestre · Animações'
  await loadSheets()
  ready.value = true
})

const KINDS: Record<DefaultKind, { title: string; icon: string; note: string }> = {
  summon: { title: 'Invocação', icon: 'Invocar', note: 'Quando a criatura entra em jogo, depois da Splash Art.' },
  effect: { title: 'Efeito', icon: 'Magia', note: 'Nas casas atingidas quando um efeito especial do elemento resolve.' },
  attack: { title: 'Ataque', icon: 'Atacar', note: 'No alvo de cada golpe (e no avatar, no ataque direto).' },
  death: { title: 'Morte', icon: 'Cemitério', note: 'Antes de o token sumir.' },
}
const ELEMENTS = Object.entries(ELEMENT_LABELS).map(([v, label]) => ({ value: Number(v), label }))

const element = ref(1)
const draft = ref<ElementDefaults>(clone(ANIM_DEFAULTS[String(element.value)]))
const message = ref('')
watch(element, e => { draft.value = clone(ANIM_DEFAULTS[String(e)]); message.value = '' })
const dirty = computed(() => JSON.stringify(draft.value) !== JSON.stringify(ANIM_DEFAULTS[String(element.value)]))

function save(): void {
  saveAnimations(element.value, draft.value)
  draft.value = clone(ANIM_DEFAULTS[String(element.value)])
  message.value = isAnimationsChanged(element.value) ? 'Salvo. O jogo já usa estas animações.' : 'Igual ao original.'
}
function revert(): void {
  revertAnimations(element.value)
  draft.value = clone(ANIM_DEFAULTS[String(element.value)])
  message.value = 'Animações originais.'
}
const setSheet = (kind: DefaultKind, v: string) => { draft.value[kind].animation = v || null }
const setColor = (kind: DefaultKind, v: string) => { draft.value[kind].color = v === '' ? null : Number(v) }
const setFps = (kind: DefaultKind, v: string) => { draft.value[kind].fps = Math.max(1, Math.min(60, Number(v) || 15)) }
const sheetLabel = (s: { name: string; frames: number }) => `${s.name} · ${s.frames} quadros`
const changedFromBase = (kind: DefaultKind) => JSON.stringify(draft.value[kind]) !== JSON.stringify(BASE_DEFAULTS[String(element.value)]?.[kind])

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
          <button class="cb-btn primary" :disabled="!pending" @click="patch"><FileDown :size="15" /> Aplicar patch ({{ pending }})</button>
        </header>
        <p class="ms-note">As animações que cada elemento usa quando a carta não tem a sua.</p>
        <ul class="mst-items">
          <li v-for="e in ELEMENTS" :key="e.value">
            <button class="mc-item" :class="{ on: e.value === element, changed: isAnimationsChanged(e.value) || master.animations[String(e.value)] }" @click="element = e.value">
              <GameIcon :name="e.label" :size="18" /><span><b>{{ e.label }}</b></span>
            </button>
          </li>
        </ul>
      </aside>

      <main class="mst-edit">
        <header class="mst-bar">
          <GameIcon :name="ELEMENT_LABELS[element]" :size="30" />
          <div>
            <h2>{{ ELEMENT_LABELS[element] }}</h2>
            <small>Animações padrão do elemento</small>
          </div>
          <span v-if="message" class="ms-notice">{{ message }}</span>
          <button class="cb-btn" :disabled="!isAnimationsChanged(element)" @click="revert"><Undo2 :size="15" /> Original</button>
          <button class="cb-btn primary" :disabled="!dirty" @click="save"><Save :size="15" /> Salvar</button>
        </header>
        <div class="mst-form ma-grid">
          <section v-for="kind in DEFAULT_KINDS" :key="kind" class="mst-box" :class="{ 'ma-changed': changedFromBase(kind) }">
            <h3><GameIcon :name="KINDS[kind].icon" :size="20" /> {{ KINDS[kind].title }} <small>{{ KINDS[kind].note }}</small></h3>
            <div class="ma-row">
              <div class="mst-step-form">
                <label class="mf">
                  <span class="mf-label"><Film :size="13" /> Folha</span>
                  <select :value="draft[kind].animation ?? ''" @change="setSheet(kind, ($event.target as HTMLSelectElement).value)">
                    <option value="">— nenhuma —</option>
                    <optgroup label="Folhas do jogo">
                      <option v-for="o in sheets.list" :key="o.path" :value="o.path">{{ sheetLabel(o) }}</option>
                    </optgroup>
                    <optgroup v-for="g in PIXELFX_GROUPS" :key="g.label" :label="g.label">
                      <option v-for="o in g.items" :key="o.path" :value="o.path">{{ o.label }}</option>
                    </optgroup>
                  </select>
                </label>
                <label class="mf">
                  <span class="mf-label">{{ isPixelFx(draft[kind].animation) ? 'Cor (paleta)' : 'Cor (linha da folha)' }}</span>
                  <select :value="draft[kind].color ?? ''" @change="setColor(kind, ($event.target as HTMLSelectElement).value)">
                    <option v-if="isPixelFx(draft[kind].animation)" value="">Paleta do efeito</option>
                    <option v-for="o in OPTIONS.effectColor" :key="o.value" :value="o.value">{{ o.label }}</option>
                  </select>
                </label>
                <label v-if="!isPixelFx(draft[kind].animation)" class="mf">
                  <span class="mf-label">Quadros por segundo</span>
                  <input type="number" min="1" max="60" :value="draft[kind].fps ?? 15" @input="setFps(kind, ($event.target as HTMLInputElement).value)" />
                </label>
              </div>
              <PixelFxPreview v-if="isPixelFx(draft[kind].animation)" :id="pixelFxId(draft[kind].animation!)" :color="draft[kind].color" :size="120" />
              <AnimPreview v-else-if="sheetFor(draft[kind].animation)" :key="(draft[kind].animation ?? '') + draft[kind].color" :src="sheetFor(draft[kind].animation)!.src" :frames="sheetFor(draft[kind].animation)!.frames" :row="draft[kind].color ?? 0" :fps="draft[kind].fps ?? 15" :size="120" />
              <p v-else class="ms-note mst-anim-none">{{ kind === 'effect' ? 'Sem animação: só as casas acendem.' : 'Sem animação.' }}</p>
            </div>
          </section>
        </div>
      </main>
    </template>
  </div>
</template>

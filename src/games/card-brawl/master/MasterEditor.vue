<script setup lang="ts">
// Página do Mestre (#/jogos/card-brawl/mestre): editor completo das cartas. Não há link para ela
// no jogo nem na Wiki. "Salvar" guarda em memória (e a partida passa a usar a versão salva);
// "Patch" baixa um .md com todas as alterações, que é como a base do jogo é atualizada.
import { computed, onMounted, ref } from 'vue'
import { Search, Save, FileDown, Undo2, AlertTriangle, CircleX } from 'lucide-vue-next'
import { loadWiki, wiki } from '../data.js'
import { breakdown } from '../engine/cost'
import { CARD_TYPE_LABELS, CLASS_EFFECT_LABELS } from '../engine/enums'
import { cardType, isCreature } from '../engine/cards'
import { effectsOfClass } from '../engine/classEffects'
import { FILTER_AXES, queryCards, type FilterAxis } from '../engine/economy/query'
import type { CardData } from '../engine/types'
import GameCard from '../play/GameCard.vue'
import CardTipLayer from '../play/CardTipLayer.vue'
import Field from './Field.vue'
import EffectEditor from './EffectEditor.vue'
import {
  ANIMATION_GROUPS, EFFECT_ALLOWANCE, HOUSE_SHEETS, MEDIA_FIELDS, OPTIONS, derivedCollections, fieldsFor, newDefinition, validate,
} from './schema'
import { allIds, clone, currentOf, diff, draftOf, isChanged, master, originalOf, patchMarkdown, revertCard, saveCard } from './store'
import '../play/play.css'
import '../play/meta.css'
import './master.css'

const ready = ref(false)
onMounted(async () => {
  document.title = 'Card Brawl Tactics · Mestre'
  await loadWiki()
  ready.value = true
})

// --- lista -----------------------------------------------------------------------------------
const q = ref('')
const filters = ref<Partial<Record<FilterAxis, number>>>({})
const onlyChanged = ref(false)
const list = computed(() => {
  void Object.keys(master.saved).length
  const cards = allIds().map(id => currentOf(id)!).filter(Boolean)
  return queryCards(cards, { name: q.value, filters: filters.value })
    .filter(c => !onlyChanged.value || isChanged(c.id))
    .sort((a, b) => cardType(a) - cardType(b) || a.display_name.localeCompare(b.display_name))
})
const setFilter = (key: FilterAxis, raw: string) => {
  const v = Number(raw)
  const next = { ...filters.value }
  if (v < 0) delete next[key]; else next[key] = v
  filters.value = next
}

// --- edição ----------------------------------------------------------------------------------
const selectedId = ref('')
const draft = ref<CardData | null>(null)
const message = ref('')
function select(id: string): void {
  if (dirty.value && !confirm('Descartar as mudanças não salvas desta carta?')) return
  selectedId.value = id
  draft.value = draftOf(id)
  message.value = ''
}
const dirty = computed(() => !!draft.value && JSON.stringify(draft.value) !== JSON.stringify(currentOf(draft.value.id)))
const issues = computed(() => (draft.value ? validate(draft.value) : []))
const cost = computed(() => (draft.value ? breakdown(draft.value) : null))
const changesVsOriginal = computed(() => (draft.value ? diff(originalOf(draft.value.id), draft.value) : []))

const creature = computed(() => (draft.value && isCreature(draft.value) ? draft.value : null))
const classEffectChoices = computed(() => (creature.value ? effectsOfClass(creature.value.creature_class) : []))
function toggleClassEffect(e: number): void {
  const c = creature.value
  if (!c) return
  const i = c.class_effects.indexOf(e)
  if (i >= 0) c.class_effects.splice(i, 1)
  else c.class_effects.push(e)
}
function toggleImmune(id: number): void {
  const c = creature.value
  if (!c) return
  const list = (c as any).immune_to as number[]
  const i = list.indexOf(id)
  if (i >= 0) list.splice(i, 1); else list.push(id)
}
function toggleCollection(v: number): void {
  const d = draft.value
  if (!d) return
  const i = d.collections.indexOf(v)
  if (i >= 0) d.collections.splice(i, 1); else d.collections.push(v)
}
const addSpecial = () => { if (draft.value) draft.value.special_effect = newDefinition() }
const removeSpecial = () => { if (draft.value && confirm('Remover o efeito especial desta carta?')) draft.value.special_effect = null }

// prévia: a carta do jogo com a versão em edição. A aparência (sprite) é a da Wiki; as linhas do
// efeito especial saem do motor (as da Wiki são da versão original).
const previewLook = computed(() => {
  const d = draft.value
  if (!d) return null
  const base = (wiki.byId as Record<string, any>)[d.id] ?? {}
  const classNames = new Set(isCreature(d) ? d.class_effects.map(e => CLASS_EFFECT_LABELS[e]) : [])
  return { ...base, entries: (base.entries ?? []).filter((e: any) => classNames.has(e.name)) }
})

function save(): void {
  if (!draft.value) return
  if (issues.value.some(i => i.level === 'erro') && !confirm('A carta tem erros pelas regras do motor. Salvar mesmo assim?')) return
  const saved = saveCard(draft.value)
  draft.value = clone(saved)
  message.value = isChanged(saved.id) ? `Salva em memória (Nível ${saved.lvl}).` : 'Igual à original: nada a salvar.'
}
function revert(): void {
  if (!draft.value || !confirm('Voltar esta carta à versão original?')) return
  revertCard(draft.value.id)
  draft.value = draftOf(draft.value.id)
  message.value = 'Carta restaurada.'
}
const changedCount = computed(() => Object.keys(master.saved).length)
function downloadPatch(): void {
  if (!changedCount.value) { message.value = 'Nenhuma carta salva para o patch.'; return }
  const md = patchMarkdown()
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `patch-cartas-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.md`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  message.value = `Patch com ${changedCount.value} carta(s) gerado.`
}
const typeOf = (c: CardData) => CARD_TYPE_LABELS[cardType(c)]
</script>

<template>
  <div class="mst">
    <p v-if="!ready" class="cb-loading">Carregando…</p>
    <template v-else>
      <aside class="mst-list">
        <header class="mst-head">
          <h1>Mestre · Cartas</h1>
          <button class="cb-btn primary" :disabled="!changedCount" @click="downloadPatch"><FileDown :size="15" /> Patch ({{ changedCount }})</button>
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
              <b>{{ c.display_name }}</b><small>{{ typeOf(c) }} · Nv {{ c.lvl }}</small>
            </button>
          </li>
        </ul>
      </aside>

      <main v-if="draft" class="mst-edit">
        <header class="mst-bar">
          <div>
            <h2>{{ draft.display_name || '(sem nome)' }}</h2>
            <small><code>{{ draft.id }}</code> · {{ typeOf(draft) }} · {{ draft.$class }}</small>
          </div>
          <span v-if="message" class="ms-notice">{{ message }}</span>
          <button class="cb-btn" :disabled="!isChanged(draft.id)" @click="revert"><Undo2 :size="15" /> Original</button>
          <button class="cb-btn primary" :disabled="!dirty" @click="save"><Save :size="15" /> Salvar</button>
        </header>

        <div class="mst-cols">
          <div class="mst-form">
            <section class="mst-box">
              <h3>Carta</h3>
              <div class="mgrid">
                <Field v-for="s in fieldsFor(draft)" :key="s.key" :obj="(draft as any)" :spec="s" />
              </div>
            </section>

            <section v-if="creature" class="mst-box">
              <h3>Efeitos de classe <small>{{ EFFECT_ALLOWANCE[draft.rarity]?.note }}</small></h3>
              <div class="mchips">
                <button v-for="e in classEffectChoices" :key="e" :class="{ on: creature.class_effects.includes(e) }" @click="toggleClassEffect(e)">{{ CLASS_EFFECT_LABELS[e] }}</button>
              </div>
              <h4>Imune a</h4>
              <div class="mchips small">
                <button v-for="s in OPTIONS.status.slice(1)" :key="s.value" :class="{ on: (creature as any).immune_to.includes(s.value) }" @click="toggleImmune(s.value)">{{ s.label }}</button>
              </div>
            </section>

            <section class="mst-box">
              <h3>Efeito especial
                <button v-if="!draft.special_effect" class="cb-btn" @click="addSpecial">Adicionar</button>
                <button v-else class="cb-btn ghost" @click="removeSpecial">Remover</button>
              </h3>
              <EffectEditor v-if="draft.special_effect" :def="draft.special_effect" />
              <p v-else class="ms-note">Sem efeito especial.</p>
            </section>

            <section class="mst-box">
              <h3>Coleções</h3>
              <p class="ms-note">Pela regra, a carta já entra em: {{ derivedCollections(draft).join(', ') }}. Marque abaixo as coleções gravadas na carta.</p>
              <div class="mchips small">
                <button v-for="c in OPTIONS.collection" :key="c.value" :class="{ on: draft.collections.includes(c.value) }" @click="toggleCollection(c.value)">{{ c.label }}</button>
              </div>
            </section>

            <section class="mst-box">
              <h3>Arte, som e animações</h3>
              <div class="mgrid">
                <Field v-for="s in MEDIA_FIELDS" :key="s.key" :obj="(draft as any)" :spec="s" />
              </div>
              <template v-for="g in ANIMATION_GROUPS" :key="g.prefix">
                <div v-if="!g.creatureOnly || creature" class="mst-anim">
                  <h4>{{ g.title }}</h4>
                  <div class="mgrid">
                    <Field :obj="(draft as any)" :spec="{ key: g.prefix + '_animation_enabled', label: 'Ativa', kind: 'bool' }" />
                    <Field :obj="(draft as any)" :spec="{ key: g.prefix + '_animation', label: 'Folha (vazio = padrão)', kind: 'path' }" />
                    <Field v-if="g.prefix !== 'attack'" :obj="(draft as any)" :spec="{ key: g.prefix + '_animation_color', label: 'Cor (linha da folha)', kind: 'select', options: OPTIONS.effectColor }" />
                    <Field :obj="(draft as any)" :spec="{ key: g.prefix + '_animation_fps', label: 'Quadros por segundo', kind: 'number', min: 1, max: 60 }" />
                    <Field :obj="(draft as any)" :spec="{ key: g.prefix + '_screen_animation', label: 'Em tela cheia', kind: 'bool' }" />
                  </div>
                  <div class="mchips small">
                    <span>Folhas da casa:</span>
                    <button v-for="h in HOUSE_SHEETS" :key="h.path" :class="{ on: (draft as any)[g.prefix + '_animation'] === h.path }" @click="(draft as any)[g.prefix + '_animation'] = h.path">{{ h.label }}</button>
                  </div>
                </div>
              </template>
            </section>
          </div>

          <aside class="mst-side">
            <GameCard :id="draft.id" size="big" :card-data="draft" :look-data="previewLook" :version="JSON.stringify(draft).length" />
            <section class="mst-box">
              <h3>Regras</h3>
              <ul v-if="issues.length" class="mst-issues">
                <li v-for="(i, n) in issues" :key="n" :class="i.level"><CircleX v-if="i.level === 'erro'" :size="14" /><AlertTriangle v-else :size="14" /> {{ i.text }}</li>
              </ul>
              <p v-else class="ms-note">Dentro das regras do motor.</p>
            </section>
            <section v-if="cost" class="mst-box">
              <h3>Nível pelo CardCost: {{ cost.level }}</h3>
              <table class="mst-cost"><tbody>
                <tr v-for="(v, k) in cost" :key="k"><th>{{ k }}</th><td>{{ v }}</td></tr>
              </tbody></table>
            </section>
            <section class="mst-box">
              <h3>Alterações em relação à original ({{ changesVsOriginal.length }})</h3>
              <ul class="mst-diff">
                <li v-for="ch in changesVsOriginal" :key="ch.path"><code>{{ ch.path }}</code> {{ JSON.stringify(ch.before) }} → {{ JSON.stringify(ch.after) }}</li>
              </ul>
            </section>
          </aside>
        </div>
      </main>
      <main v-else class="mst-edit mst-empty"><p class="ms-note">Escolha uma carta na lista.</p></main>
    </template>
    <CardTipLayer />
  </div>
</template>

<script setup lang="ts">
// Construtor de baralho (deck_builder.gd): à esquerda as cartas que sobram na coleção, à direita
// o baralho. Só salva um baralho legal (20 cartas) e nunca pede mais cópias do que se tem.
import { CONFIG } from '../engine/config'
import { computed, ref } from 'vue'
import { Save, FilePlus2, Trash2, Minus } from 'lucide-vue-next'
import { CARD_TYPE_LABELS } from '../engine/enums'
import { cardType, headerCost } from '../engine/cards'
import { STARTER_DECK_NAME } from '../engine/economy/progress'
import { CARDS } from './setup'
import { settings, useProgress } from './store'
import CardBrowser from './CardBrowser.vue'
import ScreenHead from './ScreenHead.vue'

const emit = defineEmits<{ (e: 'back'): void }>()
const progress = useProgress()

const start = settings.lastDeck && progress.decks[settings.lastDeck] ? settings.lastDeck : STARTER_DECK_NAME
const deckName = ref(start)
const deck = ref<string[]>(progress.getDeck(start))
const message = ref('')
const errors = ref<string[]>([])
const dirty = ref(false)

const inDeck = (id: string) => deck.value.filter(x => x === id).length
const spare = (id: string) => progress.countOf(id) - inDeck(id)

const rows = computed(() => {
  const counts = new Map<string, number>()
  for (const id of deck.value) counts.set(id, (counts.get(id) ?? 0) + 1)
  return [...counts].map(([id, n]) => ({ id, n, card: CARDS.get(id)! }))
    .filter(r => r.card)
    .sort((a, b) => cardType(a.card) - cardType(b.card) || headerCost(a.card) - headerCost(b.card) || a.card.display_name.localeCompare(b.card.display_name))
})
const byType = computed(() => {
  const m = new Map<number, number>()
  for (const id of deck.value) { const c = CARDS.get(id); if (c) m.set(cardType(c), (m.get(cardType(c)) ?? 0) + 1) }
  return [...m].sort((a, b) => a[0] - b[0]).map(([t, n]) => `${n} ${CARD_TYPE_LABELS[t]}`)
})
const names = computed(() => { void progress.revision; return progress.deckNames() })

function add(id: string): void {
  message.value = ''
  if (deck.value.length >= CONFIG.deck_size) { message.value = `O baralho já tem ${CONFIG.deck_size} cartas.`; return }
  if (spare(id) <= 0) {
    message.value = progress.owns(id) ? `Você só tem ${progress.countOf(id)} cópia(s) de ${CARDS.get(id)?.display_name}.` : 'Você ainda não tem essa carta.'
    return
  }
  deck.value.push(id)
  dirty.value = true
}
function remove(id: string): void {
  const i = deck.value.indexOf(id)
  if (i >= 0) { deck.value.splice(i, 1); dirty.value = true }
}
function load(name: string): void {
  if (dirty.value && !confirm('Descartar as mudanças do baralho atual?')) return
  deckName.value = name
  deck.value = progress.getDeck(name)
  settings.lastDeck = name
  dirty.value = false
  message.value = ''
  errors.value = []
}
function fresh(): void {
  if (dirty.value && !confirm('Descartar as mudanças do baralho atual?')) return
  deckName.value = 'Novo baralho'
  deck.value = []
  dirty.value = false
  errors.value = []
}
function save(): void {
  errors.value = progress.validateOwned(deck.value)
  if (errors.value.length) return
  errors.value = progress.saveDeck(deckName.value, deck.value)
  if (errors.value.length) return
  settings.lastDeck = deckName.value.trim()
  dirty.value = false
  message.value = `Baralho "${deckName.value.trim()}" salvo.`
}
function drop(): void {
  if (!progress.decks[deckName.value]) return
  if (!confirm(`Apagar o baralho "${deckName.value}"?`)) return
  progress.deleteDeck(deckName.value)
  dirty.value = false
  load(progress.deckNames()[0] ?? STARTER_DECK_NAME)
}
</script>

<template>
  <div class="ms">
    <ScreenHead title="Baralhos" @back="emit('back')" />
    <div class="ms-split deck">
      <CardBrowser :count="spare" owned-only :show-missing="false" @pick="add" />
      <aside class="ms-side db">
        <div class="db-top">
          <select :value="names.includes(deckName) ? deckName : ''" @change="load(($event.target as HTMLSelectElement).value)">
            <option v-if="!names.includes(deckName)" value="">— não salvo —</option>
            <option v-for="n in names" :key="n" :value="n">{{ n }}</option>
          </select>
          <button class="cb-btn ghost" title="Novo baralho" @click="fresh"><FilePlus2 :size="15" /></button>
          <button class="cb-btn ghost" title="Apagar baralho" :disabled="!names.includes(deckName)" @click="drop"><Trash2 :size="15" /></button>
        </div>
        <input v-model="deckName" class="db-name" maxlength="40" placeholder="Nome do baralho" @input="dirty = true" />
        <div class="db-count" :class="{ full: deck.length === CONFIG.deck_size }"><b>{{ deck.length }}</b>/{{ CONFIG.deck_size }} <small>{{ byType.join(' · ') }}</small></div>
        <ul class="db-list">
          <li v-for="r in rows" :key="r.id">
            <button class="db-row" title="Tirar uma cópia" @click="remove(r.id)">
              <span class="db-lvl">{{ headerCost(r.card) }}</span>
              <span class="db-n">{{ r.card.display_name }}</span>
              <span class="db-x">×{{ r.n }}</span>
              <Minus :size="14" />
            </button>
          </li>
        </ul>
        <p v-if="!deck.length" class="ms-note">Clique nas cartas à esquerda para pôr no baralho.</p>
        <ul v-if="errors.length" class="db-errors"><li v-for="e in errors" :key="e">{{ e }}</li></ul>
        <p v-if="message" class="ms-notice">{{ message }}</p>
        <button class="cb-btn primary" :disabled="deck.length !== CONFIG.deck_size" @click="save"><Save :size="15" /> Salvar</button>
      </aside>
    </div>
  </div>
</template>

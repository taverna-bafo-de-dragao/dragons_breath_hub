<script setup lang="ts">
// Antes da partida: o jogador escolhe só o baralho. O oponente é sempre sorteado entre os perfis.
import { computed } from 'vue'
import { Swords, ArrowLeft, Star, Shuffle, Check } from 'lucide-vue-next'
import { STARTER_DECK_NAME } from '../engine/economy/progress'
import { skillById } from '../engine/economy/levels'
import { settings, useProgress } from './store'
import { isCreature } from '../engine/cards'
import { PROFILES } from '../engine/ai/personality'
import { CARDS } from './setup'
import { wiki } from '../data.js'
import SpriteAnim from '../SpriteAnim.vue'

const emit = defineEmits<{ (e: 'start'): void; (e: 'exit'): void; (e: 'decks'): void }>()

const progress = useProgress()
const deckNames = computed(() => { void progress.revision; return progress.deckNames() })
const deckName = computed({
  get: () => (settings.lastDeck && deckNames.value.includes(settings.lastDeck) ? settings.lastDeck : deckNames.value.includes(STARTER_DECK_NAME) ? STARTER_DECK_NAME : deckNames.value[0] ?? ''),
  set: v => { settings.lastDeck = v },
})

const decks = computed(() => {
  void progress.revision
  return deckNames.value.map(name => {
    const ids = progress.getDeck(name)
    const cards = ids.map(id => CARDS.get(id)).filter(Boolean) as NonNullable<ReturnType<typeof CARDS.get>>[]
    const creatures = cards.filter(isCreature)
    // Retrato: a criatura de Nível mais alto do baralho que tenha sprite na Wiki.
    const face = [...creatures].sort((a, b) => b.lvl - a.lvl || a.id.localeCompare(b.id))
      .map(c => (wiki.byId as Record<string, any>)[c.id]).find(w => w?.sprite)
    return { name, size: ids.length, creatures: creatures.length, others: cards.length - creatures.length, errors: progress.validateOwned(ids), sprite: face?.sprite ?? null }
  })
})
const current = computed(() => decks.value.find(d => d.name === deckName.value) ?? null)
const blocked = computed(() => !current.value || current.value.errors.length > 0)
const skill = computed(() => { void progress.revision; const l = progress.loadout(); return l ? `${skillById(l.id)?.skill_name} +${l.modifier}` : '' })
const start = () => { if (!blocked.value) emit('start') }
const fit = (s: { w: number; h: number }) => Math.max(1, Math.floor(64 / Math.max(s.w, s.h)))
</script>

<template>
  <div class="op">
    <header class="op-head">
      <button class="cb-btn ghost" @click="emit('exit')"><ArrowLeft :size="16" /> Menu</button>
      <div>
        <span class="op-kicker">Card Brawl Tactics</span>
        <h1>Escolha o baralho</h1>
      </div>
      <span v-if="skill" class="sp-chip"><Star :size="13" /> {{ skill }}</span>
      <button class="cb-btn ghost" @click="emit('decks')">Editar baralhos</button>
      <button class="cb-btn primary" :disabled="blocked" @click="start"><Swords :size="16" /> Jogar</button>
    </header>
    <p class="op-sub"><Shuffle :size="15" class="op-sub-icon" /> O oponente é sorteado entre {{ PROFILES.length }} invocadores, cada um com o próprio baralho. Vencer rende uma carta do baralho dele.</p>
    <p v-if="!decks.length" class="db-errors">Monte um baralho primeiro.</p>
    <ul class="op-grid">
      <li v-for="d in decks" :key="d.name">
        <button class="op-card dk-card" :class="{ on: d.name === deckName, bad: d.errors.length }" @click="deckName = d.name" @dblclick="start">
          <div class="op-face">
            <SpriteAnim v-if="d.sprite" :sprite="d.sprite" :scale="fit(d.sprite)" />
          </div>
          <div class="op-body">
            <span class="op-arch">{{ d.name === STARTER_DECK_NAME ? 'Baralho inicial' : 'Baralho' }}</span>
            <b class="op-name">{{ d.name }}</b>
            <span class="op-pool">{{ d.size }} cartas · {{ d.creatures }} criaturas · {{ d.others }} outras</span>
            <ul v-if="d.errors.length" class="dk-errors"><li v-for="e in d.errors" :key="e">{{ e }}</li></ul>
          </div>
          <Check v-if="d.name === deckName" class="op-go" :size="18" />
        </button>
      </li>
    </ul>
  </div>
</template>

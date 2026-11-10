<script setup lang="ts">
// Escolha do oponente: os 29 perfis, cada um com o arquétipo e as coleções de onde sai o baralho.
// No Godot o oponente era sorteado; o sorteio continua como opção.
import { computed } from 'vue'
import { Shuffle, Swords, ArrowLeft, Layers, Star } from 'lucide-vue-next'
import { STARTER_DECK_NAME } from '../engine/economy/progress'
import { skillById } from '../engine/economy/levels'
import { settings, useProgress } from './store'
import { COLLECTION_LABELS, CardType } from '../engine/enums'
import { cardType, isCreature } from '../engine/cards'
import { PROFILES, cardPool } from '../engine/ai/personality'
import { CARDS } from './setup'
import { wiki, img } from '../data.js'
import SpriteAnim from '../SpriteAnim.vue'

const emit = defineEmits<{ (e: 'pick', id: string | null): void; (e: 'exit'): void; (e: 'decks'): void }>()

/** O que cada arquétipo faz, em uma linha (os pesos estão em data/ai.json). */
const ARCHETYPES: Record<string, string> = {
  aggro: 'Corre para o seu invocador e troca vida por dano.',
  attrition: 'Desgasta o seu lado com condições e aguenta a longo prazo.',
  bulwark: 'Fecha o caminho com defensores e protege a própria vida.',
  control: 'Prende, enfraquece e só avança quando o campo é dele.',
  elementalist: 'Junta Energia Elemental e despeja magias.',
  midrange: 'Monta peças fortes e equipa as melhores.',
  swarm: 'Enche o tabuleiro de criaturas e se espalha.',
}

const elementIcon = (label: string): string => {
  const g = (wiki.glossary as any)?.elements?.find((x: any) => x.name === label)
  return g?.icon ? img(g.icon) : ''
}

const roster = computed(() => PROFILES.map(p => {
  const pool = cardPool(p, CARDS)
  const creatures = pool.filter(isCreature)
  // Retrato: a criatura de Nível mais alto do perfil que tenha sprite na Wiki.
  const face = [...creatures].sort((a, b) => b.lvl - a.lvl || a.id.localeCompare(b.id))
    .map(c => (wiki.byId as Record<string, any>)[c.id]).find(w => w?.sprite)
  return {
    id: p.id,
    name: p.display_name,
    archetype: p.personality.display_name,
    blurb: ARCHETYPES[p.personality.id] ?? '',
    collections: p.collections.map(c => ({ label: COLLECTION_LABELS[c] ?? '?', icon: elementIcon(COLLECTION_LABELS[c] ?? '') })),
    creatures: creatures.length,
    spells: pool.filter(c => cardType(c) === CardType.SPELL).length,
    others: pool.length - creatures.length,
    sprite: face?.sprite ?? null,
  }
}).sort((a, b) => a.archetype.localeCompare(b.archetype) || a.name.localeCompare(b.name)))

const progress = useProgress()
const deckNames = computed(() => { void progress.revision; return progress.deckNames() })
const deckName = computed({
  get: () => (settings.lastDeck && deckNames.value.includes(settings.lastDeck) ? settings.lastDeck : deckNames.value.includes(STARTER_DECK_NAME) ? STARTER_DECK_NAME : deckNames.value[0] ?? ''),
  set: v => { settings.lastDeck = v },
})
const deckErrors = computed(() => { void progress.revision; return deckName.value ? progress.validateOwned(progress.getDeck(deckName.value)) : ['Monte um baralho primeiro.'] })
const skill = computed(() => { void progress.revision; const l = progress.loadout(); return l ? `${skillById(l.id)?.skill_name} +${l.modifier}` : '' })
const choose = (id: string | null) => { if (!deckErrors.value.length) emit('pick', id) }

const fit = (s: { w: number; h: number }) => Math.max(1, Math.floor(64 / Math.max(s.w, s.h)))
</script>

<template>
  <div class="op">
    <header class="op-head">
      <button class="cb-btn ghost" @click="emit('exit')"><ArrowLeft :size="16" /> Menu</button>
      <div>
        <span class="op-kicker">Card Brawl Tactics</span>
        <h1>Escolha o oponente</h1>
      </div>
      <button class="cb-btn primary" :disabled="!!deckErrors.length" @click="choose(null)"><Shuffle :size="16" /> Aleatório</button>
    </header>
    <div class="op-deck">
      <label><Layers :size="16" /> Seu baralho
        <select v-model="deckName"><option v-for="n in deckNames" :key="n" :value="n">{{ n }}</option></select>
      </label>
      <button class="cb-btn ghost" @click="emit('decks')">Editar baralhos</button>
      <span v-if="skill" class="sp-chip"><Star :size="13" /> {{ skill }}</span>
    </div>
    <ul v-if="deckErrors.length" class="db-errors"><li v-for="e in deckErrors" :key="e">{{ e }}</li></ul>
    <p class="op-sub">O oponente monta um baralho de 20 cartas com as coleções dele, do jeito do arquétipo. Vencer rende uma carta do baralho dele.</p>
    <ul class="op-grid">
      <li v-for="p in roster" :key="p.id">
        <button class="op-card" :disabled="!!deckErrors.length" @click="choose(p.id)">
          <div class="op-face">
            <SpriteAnim v-if="p.sprite" :sprite="p.sprite" :scale="fit(p.sprite)" />
          </div>
          <div class="op-body">
            <span class="op-arch">{{ p.archetype }}</span>
            <b class="op-name">{{ p.name }}</b>
            <span class="op-blurb">{{ p.blurb }}</span>
            <span class="op-cols">
              <span v-for="c in p.collections" :key="c.label" class="sp-chip"><img v-if="c.icon" :src="c.icon" alt="" />{{ c.label }}</span>
            </span>
            <span class="op-pool">{{ p.creatures }} criaturas · {{ p.others }} outras cartas</span>
          </div>
          <Swords class="op-go" :size="18" />
        </button>
      </li>
    </ul>
  </div>
</template>

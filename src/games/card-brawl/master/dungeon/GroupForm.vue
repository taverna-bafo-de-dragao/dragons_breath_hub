<script setup lang="ts">
// Formulário de um Grupo de Inimigos: baralho (fixo ou das coleções), IA, PV, nível, EXP e retrato.
import { computed, ref } from 'vue'
import { Skull, Layers, Plus, X } from 'lucide-vue-next'
import { PERSONALITIES } from '../../engine/ai/personality'
import { CARD_TYPE_LABELS } from '../../engine/enums'
import { cardType } from '../../engine/cards'
import { CARDS } from '../../play/setup'
import { LIMITS, type EnemyGroupDef } from '../../dungeon/data'
import { OPTIONS } from '../schema'
import { collectionLabel } from '../store'
import GameIcon from '../../GameIcon.vue'
import CardPick from './CardPick.vue'

const props = defineProps<{ rec: EnemyGroupDef }>()
const g = props.rec
const archetypes = Object.values(PERSONALITIES).map(p => ({ value: p.id, label: p.display_name })).sort((a, b) => a.label.localeCompare(b.label))
const toggle = (v: number) => { const i = g.collections.indexOf(v); if (i >= 0) g.collections.splice(i, 1); else g.collections.push(v) }
const adding = ref<string | null>(null)
function addCard(id: string | null): void {
  if (id && g.cards.length < LIMITS.groupDeck) g.cards.push(id)
  adding.value = null
}
const deck = computed(() => g.cards.map((id, i) => ({ i, id, card: CARDS.get(id) })))
</script>

<template>
  <section class="mst-box">
    <h3><Skull :size="18" /> Grupo de Inimigos</h3>
    <div class="mgrid">
      <label class="mf"><span class="mf-label">Nome</span><input v-model="g.name" type="text" /></label>
      <label class="mf"><span class="mf-label">Arquétipo de IA</span>
        <select v-model="g.personality"><option v-for="a in archetypes" :key="a.value" :value="a.value">{{ a.label }}</option></select>
      </label>
      <label class="mf"><span class="mf-label">PV</span><input v-model.number="g.hp" type="number" :min="LIMITS.hp.min" :max="LIMITS.hp.max" /></label>
      <label class="mf"><span class="mf-label">Nível <small>· EXP e tela de versus</small></span><input v-model.number="g.level" type="number" :min="LIMITS.level.min" :max="LIMITS.level.max" /></label>
      <label class="mf"><span class="mf-label">EXP <small>· × o padrão da vitória</small></span><input v-model.number="g.exp_multiplier" type="number" min="0" max="10" step="0.1" /></label>
      <label class="mf"><span class="mf-label">Retrato <small>· sprite desta carta</small></span><CardPick v-model="g.avatar" placeholder="Nenhum" /></label>
      <label class="mf mf-bool"><span class="mf-label">Dá uma carta ao vencer</span><input v-model="g.gives_card" type="checkbox" /></label>
    </div>
  </section>

  <section class="mst-box">
    <h3><Layers :size="18" /> Baralho <small>até {{ LIMITS.groupDeck }} cartas fixas; sem cartas fixas, sorteia {{ LIMITS.groupDeck }} das coleções</small></h3>
    <h4>Cartas fixas ({{ g.cards.length }}/{{ LIMITS.groupDeck }})</h4>
    <ul v-if="deck.length" class="dg-deck">
      <li v-for="x in deck" :key="x.i">
        <GameIcon v-if="x.card" :name="CARD_TYPE_LABELS[cardType(x.card)]" :size="13" />
        <span>{{ x.card?.display_name ?? x.id + ' (desconhecida)' }}</span>
        <small v-if="x.card">Nv {{ x.card.lvl }}</small>
        <button type="button" title="Tirar" @click="g.cards.splice(x.i, 1)"><X :size="12" /></button>
      </li>
    </ul>
    <div v-if="g.cards.length < LIMITS.groupDeck" class="dg-add"><Plus :size="14" /><CardPick :model-value="adding" placeholder="Adicionar carta…" @update:model-value="addCard" /></div>
    <h4>Coleções</h4>
    <div class="mchips small">
      <button v-for="c in OPTIONS.collection" :key="c.value" type="button" :class="{ on: g.collections.includes(c.value) }" @click="toggle(c.value)">
        <GameIcon :name="collectionLabel(c.value)" :size="13" /> {{ c.label }}
      </button>
    </div>
  </section>
</template>

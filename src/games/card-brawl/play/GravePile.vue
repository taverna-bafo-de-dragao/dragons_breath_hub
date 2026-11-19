<script setup lang="ts">
// O cemitério de um invocador, ao lado da HUD dele: a carta do topo (pequena, apagada) e quantas
// cartas há. O do oponente fica de cabeça para baixo, como a mão dele. Clicar abre a lista (a mais
// recente primeiro); cada nome abre a carta no inspetor.
import { computed, ref } from 'vue'
import GameCard from './GameCard.vue'
import GameIcon from '../GameIcon.vue'
import type { MatchController } from './controller'

const props = defineProps<{ ctl: MatchController; seat: number }>()
const cards = computed(() => { void props.ctl.version.value; return [...props.ctl.state.getPlayer(props.seat).graveyard].reverse() })
const mine = computed(() => props.seat === props.ctl.human)
const open = ref(false)
</script>

<template>
  <div class="grave-wrap" :class="{ foe: !mine }">
    <button class="grave-pile" :title="cards.length ? 'Ver o cemitério' : 'Cemitério vazio'" :disabled="!cards.length" @click="open = !open">
      <span v-if="cards.length" class="grave-top"><GameCard :id="cards[0]" /></span>
      <span v-else class="grave-empty"><GameIcon name="Cemitério" :size="44" /></span>
      <b>{{ cards.length }}</b>
    </button>
    <ul v-if="open && cards.length" class="grave-list">
      <li class="grave-list-head">{{ mine ? 'Seu cemitério' : 'Cemitério do oponente' }}</li>
      <li v-for="(id, i) in cards" :key="i"><button @click="ctl.ui.inspect = { kind: 'card', id }">{{ ctl.card(id)?.display_name ?? id }}</button></li>
    </ul>
  </div>
</template>

<style scoped>
/* a pilha: do tamanho de uma carta da mão (--card-w × --card-h da HUD) */
.grave-wrap { position: relative; flex: none; }
.grave-pile { position: relative; display: block; width: var(--card-w, 136px); height: var(--card-h, 216px); padding: 0; border: 2px solid #000; border-radius: 5px; background: linear-gradient(160deg, #1b1414, #0b0d11); box-shadow: 3px 3px 0 #000; overflow: hidden; cursor: pointer; }
.grave-pile:disabled { cursor: default; }
.grave-pile:not(:disabled):hover { border-color: var(--ink-3); }
.grave-top { position: absolute; inset: -2px; width: var(--card-w, 136px); height: var(--card-h, 216px); opacity: .5; filter: grayscale(.6); pointer-events: none; }
.grave-top :deep(.gc) { width: var(--card-w, 136px); height: var(--card-h, 216px); }
.grave-empty { position: absolute; inset: 0; display: grid; place-items: center; color: #6b7280; }
.grave-pile > b { position: absolute; left: 0; right: 0; bottom: 6px; font: 40px/1 var(--font-display); color: var(--ink); text-shadow: 2px 2px 0 #000; text-align: center; }
/* o do oponente: de cabeça para baixo (a lista não vira) */
.grave-wrap.foe .grave-pile { transform: rotate(180deg); box-shadow: -3px -3px 0 #000; }

.grave-list { position: absolute; left: 0; bottom: calc(100% + 4px); z-index: 6; width: 220px; max-height: 280px; overflow-y: auto; margin: 0; padding: 6px; list-style: none; background: var(--panel); border: 1px solid var(--line-2); border-radius: 4px; box-shadow: 4px 4px 0 #000; }
.grave-wrap.foe .grave-list { left: auto; right: 0; bottom: auto; top: calc(100% + 4px); }
.grave-list-head { padding: 2px 6px 6px; font: 700 10px var(--font-ui); letter-spacing: 1px; text-transform: uppercase; color: var(--ink-3); }
.grave-list button { width: 100%; text-align: left; padding: 4px 6px; background: none; border: 0; color: var(--ink-2); font: 500 13px var(--font-ui); cursor: pointer; border-radius: 3px; }
.grave-list button:hover { background: #0b0d11; color: var(--ink); }
</style>

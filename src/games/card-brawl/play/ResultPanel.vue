<script setup lang="ts">
// Resultado da partida: placar detalhado (porte de match_score.gd) e o que entrou no progresso:
// moedas, EXP de conta, níveis, maestria da habilidade e o espólio da vitória.
import { CONFIG } from '../engine/config'
import { computed } from 'vue'
import { Coins, Sparkles, Gift, TrendingUp, Star } from 'lucide-vue-next'

import { skillById } from '../engine/economy/levels'
import GameCard from './GameCard.vue'
import CountUp from './CountUp.vue'
import type { MatchController } from './controller'
import { LORE, hostLine } from './lore'

const props = defineProps<{ ctl: MatchController }>()
const emit = defineEmits<{ (e: 'again'): void; (e: 'choose'): void; (e: 'exit'): void }>()
const s = computed(() => props.ctl.score()!)
const r = computed(() => props.ctl.rewards)
const foe = computed(() => props.ctl.setup.names[1 - props.ctl.human])
const title = computed(() => (s.value.flawless ? 'Vitória limpa' : s.value.won ? 'Vitória' : 'Derrota'))
/** O Contador de Histórias comenta o resultado (uma frase sorteada por partida). */
const host = hostLine(props.ctl.score()?.won ?? false)
const rows = computed(() => [
  { label: 'Base', detail: 'por jogar a partida', pts: CONFIG.score_base },
  { label: 'Rapidez', detail: `${s.value.turns} turnos (40 − turnos)`, pts: s.value.speed },
  { label: 'Economia', detail: `${s.value.cards} cartas jogadas (20 − cartas)`, pts: s.value.economy },
  { label: 'Sobrevivência', detail: `${s.value.hp} de vida × 100`, pts: s.value.survival },
])
/** Os números param um depois do outro. */
const STAGGER = 220
const level = computed(() => (r.value?.levels.length ? r.value.levels[r.value.levels.length - 1] : 0))
const mastery = computed(() => {
  const m = r.value?.mastery
  if (!m) return ''
  const name = skillById(m.skill)?.skill_name ?? m.skill
  return m.tiers > 0 ? `${name} subiu para o grau ${m.tier + 1}!` : `${name}: +${m.gained} de maestria`
})
</script>

<template>
  <div class="cbm-end">
    <div class="cbm-end-box res" :class="s.won ? 'won' : 'lost'">
      <span class="cbm-end-kicker">Contra {{ foe }}</span>
      <h2>{{ title }}</h2>
      <p class="res-host" :title="LORE.host.name">“{{ host }}”</p>
      <table class="res-table"><tbody>
        <tr v-for="(row, i) in rows" :key="row.label"><th>{{ row.label }}</th><td>{{ row.detail }}</td><td class="res-pts"><CountUp :value="row.pts" :delay="i * STAGGER" /></td></tr>
        <tr v-if="!s.won" class="res-cut"><th>Derrota</th><td>fica com {{ CONFIG.score_defeat_share * 100 }}% do total</td><td class="res-pts">×{{ CONFIG.score_defeat_share }}</td></tr>
        <tr class="res-total"><th>Total</th><td></td><td class="res-pts"><CountUp :value="s.total" :delay="(rows.length + 1) * STAGGER" /></td></tr>
      </tbody></table>
      <div class="res-gain">
        <span><Coins :size="18" /> <b><CountUp :value="s.coins" prefix="+" :delay="(rows.length + 2) * STAGGER" /></b> moedas</span>
        <span><Sparkles :size="18" /> <b><CountUp :value="s.accountExp" prefix="+" :delay="(rows.length + 3) * STAGGER" /></b> EXP de conta</span>
      </div>
      <div v-if="level || mastery" class="res-news">
        <span v-if="level"><TrendingUp :size="16" /> Nível de conta {{ level }}!</span>
        <span v-if="mastery"><Star :size="16" /> {{ mastery }}</span>
      </div>
      <div v-if="r?.spoils" class="res-spoils">
        <span class="res-spoils-label"><Gift :size="16" /> Espólio: uma carta do baralho de {{ foe }}</span>
        <div class="res-spoils-card"><GameCard :id="r.spoils" :playable="true" /></div>
      </div>
      <div class="cbm-end-actions">
        <button class="cb-btn primary" @click="emit('again')">Revanche</button>
        <button class="cb-btn" @click="emit('choose')">Nova partida</button>
        <button class="cb-btn ghost" @click="emit('exit')">Menu</button>
      </div>
    </div>
  </div>
</template>

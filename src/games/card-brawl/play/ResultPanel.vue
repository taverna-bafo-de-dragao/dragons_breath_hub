<script setup lang="ts">
// Resultado da partida: placar detalhado (porte de match_score.gd), moedas e EXP de conta.
import { computed } from 'vue'
import { Coins, Sparkles } from 'lucide-vue-next'
import { BASE, DEFEAT_SHARE } from '../engine/economy/score'
import type { MatchController } from './controller'

const props = defineProps<{ ctl: MatchController }>()
const emit = defineEmits<{ (e: 'again'): void; (e: 'choose'): void; (e: 'exit'): void }>()
const s = computed(() => props.ctl.score()!)
const foe = computed(() => props.ctl.setup.names[1 - props.ctl.human])
const title = computed(() => (s.value.flawless ? 'Vitória limpa' : s.value.won ? 'Vitória' : 'Derrota'))
const rows = computed(() => [
  { label: 'Base', detail: 'por jogar a partida', pts: BASE },
  { label: 'Rapidez', detail: `${s.value.turns} turnos (40 − turnos)`, pts: s.value.speed },
  { label: 'Economia', detail: `${s.value.cards} cartas jogadas (20 − cartas)`, pts: s.value.economy },
  { label: 'Sobrevivência', detail: `${s.value.hp} de vida × 100`, pts: s.value.survival },
])
</script>

<template>
  <div class="cbm-end">
    <div class="cbm-end-box res" :class="s.won ? 'won' : 'lost'">
      <span class="cbm-end-kicker">Contra {{ foe }}</span>
      <h2>{{ title }}</h2>
      <table class="res-table">
        <tr v-for="r in rows" :key="r.label"><th>{{ r.label }}</th><td>{{ r.detail }}</td><td class="res-pts">{{ r.pts }}</td></tr>
        <tr v-if="!s.won" class="res-cut"><th>Derrota</th><td>fica com {{ DEFEAT_SHARE * 100 }}% do total</td><td class="res-pts">×{{ DEFEAT_SHARE }}</td></tr>
        <tr class="res-total"><th>Total</th><td></td><td class="res-pts">{{ s.total }}</td></tr>
      </table>
      <div class="res-gain">
        <span><Coins :size="18" /> <b>{{ s.coins }}</b> moedas</span>
        <span><Sparkles :size="18" /> <b>{{ s.accountExp }}</b> EXP de conta</span>
      </div>
      <p class="res-note">A coleção, as moedas e o nível de conta passam a ser guardados na próxima etapa do jogo.</p>
      <div class="cbm-end-actions">
        <button class="cb-btn primary" @click="emit('again')">Revanche</button>
        <button class="cb-btn" @click="emit('choose')">Outro oponente</button>
        <button class="cb-btn ghost" @click="emit('exit')">Wiki</button>
      </div>
    </div>
  </div>
</template>

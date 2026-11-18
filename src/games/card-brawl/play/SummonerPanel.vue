<script setup lang="ts">
// Painel de um invocador: vida, EXP, Energia Elemental, mão/baralho/cemitério, cenários e missões.
import { computed } from 'vue'
import { Heart, Sparkles, Layers, Hand, Skull } from 'lucide-vue-next'
import { CREATURE_CLASS_LABELS, ClassEffect, ELEMENT_LABELS, Element } from '../engine/enums'
import { img, wiki } from '../data.js'
import GameIcon from '../GameIcon.vue'
import SummonerAvatar from './SummonerAvatar.vue'
import type { MatchController } from './controller'

const props = defineProps<{ ctl: MatchController; seat: number }>()

const view = computed(() => {
  void props.ctl.version.value
  const st = props.ctl.state
  const p = st.getPlayer(props.seat)
  const energy = Object.keys(ELEMENT_LABELS).map(Number).filter(e => e !== Element.NONE)
    .map(e => ({ e, n: st.getElementalEnergy(props.seat, e) })).filter(x => x.n > 0)
  // criaturas em campo por classe; o bônus de EXP: cada criatura com Inspiração soma 1 à compra do turno
  const mineOnBoard = st.getCreatures(props.seat).filter(c => !c.isObject)
  const classes = Object.entries(CREATURE_CLASS_LABELS).map(([k, label]) => ({ label, n: mineOnBoard.filter(c => c.card.creature_class === Number(k)).length })).filter(x => x.n > 0)
  const expBonus = mineOnBoard.filter(c => c.hasClassEffect(ClassEffect.INSPIRATION)).length
  return {
    classes, expBonus,
    name: p.displayName, hp: Math.max(0, props.ctl.ui.hpShown[props.seat] ?? p.hp), maxHp: p.maxHp, exp: p.expCurrent, expMax: p.expMax,
    hand: p.hand.length, deck: p.deck.length, grave: p.graveyard.length, energy,
    scenarios: p.scenarios.map(s => ({ id: s.card_id, left: s.turns_left })),
    quests: p.quests.map(q => ({ id: q.card_id, progress: q.progress })),
    active: st.activePlayer === props.seat && !st.isOver(),
  }
})
const mine = computed(() => props.seat === props.ctl.human)
/** Alvo Único que pode atingir este invocador: o avatar destaca e aceita o clique. */
const targetable = computed(() => props.ctl.summonerTargetable(props.seat))
const picks = computed(() => props.ctl.summonerPicks(props.seat))
const avatarId = computed(() => props.ctl.setup.avatars?.[props.seat] ?? null)
const cardName = (id: string) => props.ctl.card(id)?.display_name ?? id
const required = (id: string) => (props.ctl.card(id) as any)?.required_count ?? 0
</script>

<template>
  <section class="sp" :class="{ mine, active: view.active }">
    <header class="sp-head">
      <SummonerAvatar :card-id="avatarId" :fx="ctl.ui.summonerFx[seat]" :data-seat="seat" :size="70"
        :class="{ targetable: targetable, picked: picks > 0 }" :data-picks="picks > 1 ? '×' + picks : null" :title="targetable ? 'Escolher este invocador como alvo' : undefined"
        @click="ctl.clickSummoner(seat)" />
      <span class="sp-id">
        <span class="sp-name">{{ view.name }}</span>
        <span class="sp-classes" title="Criaturas em campo por classe">
          <span v-for="x in view.classes" :key="x.label" :title="x.label"><GameIcon :name="x.label" :size="15" />{{ x.n }}</span>
        </span>
      </span>
      <span v-if="view.active" class="sp-turn">{{ mine ? 'Sua vez' : 'Jogando…' }}</span>
    </header>
    <div class="sp-hp">
      <Heart :size="18" />
      <b>{{ view.hp }}</b><small>/{{ view.maxHp }}</small>
      <div class="sp-bar"><i :style="{ width: Math.max(0, Math.min(100, view.hp / view.maxHp * 100)) + '%' }"></i></div>
    </div>
    <div class="sp-row">
      <span class="sp-exp" title="EXP disponível (bônus de EXP por efeitos e criaturas) / máxima"><Sparkles :size="15" /> <b>{{ view.exp }}</b> <em v-if="view.expBonus > 0" class="sp-bonus">(+{{ view.expBonus }})</em> / {{ view.expMax }}</span>
      <span title="Cartas na mão"><Hand :size="15" /> {{ view.hand }}</span>
      <span title="Baralho"><Layers :size="15" /> {{ view.deck }}</span>
      <span title="Cemitério"><Skull :size="15" /> {{ view.grave }}</span>
    </div>
    <div v-if="view.energy.length" class="sp-energy" title="Energia Elemental (criaturas em campo por elemento)">
      <span v-for="x in view.energy" :key="x.e" class="sp-chip" :title="ELEMENT_LABELS[x.e]"><GameIcon :name="ELEMENT_LABELS[x.e]" :size="14" />{{ x.n }}</span>
    </div>
    <div v-if="view.scenarios.length || view.quests.length" class="sp-energy">
      <span v-for="s in view.scenarios" :key="'s' + s.id" class="sp-chip sp-scen" title="Cenário">{{ cardName(s.id) }}<small v-if="s.left >= 0"> · {{ s.left }}t</small></span>
      <span v-for="q in view.quests" :key="'q' + q.id" class="sp-chip sp-quest" title="Missão">{{ cardName(q.id) }} <small>{{ q.progress }}/{{ required(q.id) }}</small></span>
    </div>
  </section>
</template>

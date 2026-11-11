<script setup lang="ts">
// Inspetor: a mesma carta da mão, em tamanho grande e com o texto da descrição. Para uma criatura
// em campo, os valores são os atuais (bônus em verde, penalidades em vermelho) e entram as
// condições, os equipamentos e as habilidades dela.
import { computed } from 'vue'
import { TriggerType } from '../engine/enums'
import GameCard from './GameCard.vue'
import GameIcon from '../GameIcon.vue'
import type { MatchController } from './controller'

const props = defineProps<{ ctl: MatchController }>()

const creature = computed(() => {
  void props.ctl.version.value
  const i = props.ctl.ui.inspect
  if (!i || i.kind !== 'creature') return null
  return props.ctl.state.getCreature(i.id)
})
const cardId = computed(() => {
  const i = props.ctl.ui.inspect
  if (i?.kind === 'card') return i.id
  return creature.value?.card.id ?? ''
})
const who = computed(() => (creature.value ? (creature.value.ownerIndex === props.ctl.human ? 'Sua criatura' : 'Criatura inimiga') : ''))
const selectedMine = computed(() => {
  void props.ctl.version.value
  const c = props.ctl.selectedCreature()
  return c && c.ownerIndex === props.ctl.human ? c : null
})
const hasManual = computed(() => {
  const c = selectedMine.value
  if (!c) return false
  return c.card.special_effect?.trigger === TriggerType.MANUAL || c.abilities.some(a => a.special_effect?.trigger === TriggerType.MANUAL)
})
</script>

<template>
  <aside class="ins">
    <template v-if="cardId">
      <div v-if="who" class="ins-who" :class="creature?.ownerIndex === ctl.human ? 'mine' : 'theirs'">{{ who }}</div>
      <GameCard :id="cardId" size="big" :creature="creature" :version="ctl.version.value" />
      <div v-if="selectedMine" class="ins-actions">
        <button v-if="ctl.canReachSummoner()" class="cb-btn danger" @click="ctl.attackSummoner()"><GameIcon name="Atacar" :size="16" /> Atacar o invocador</button>
        <button v-if="hasManual" class="cb-btn" @click="ctl.activateSelected()">Ativar efeito</button>
      </div>
    </template>
    <p v-else class="ins-empty">Clique numa carta ou criatura para ver os detalhes.</p>
  </aside>
</template>

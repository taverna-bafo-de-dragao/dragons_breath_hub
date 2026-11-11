<script setup lang="ts">
// Inspetor: a carta escolhida, ou o estado ao vivo de uma criatura em campo (atributos atuais,
// efeitos de classe, condições, equipamentos e habilidades).
import { computed } from 'vue'
import { classEffectDescription, classEffectLabel } from '../engine/classEffects'
import { statusDescription, statusLabel } from '../engine/statuses'
import { TriggerType } from '../engine/enums'
import GameCard from './GameCard.vue'
import GameIcon from '../GameIcon.vue'
import type { MatchController } from './controller'

const props = defineProps<{ ctl: MatchController }>()

const creature = computed(() => {
  void props.ctl.version.value
  const i = props.ctl.ui.inspect
  if (!i || i.kind !== 'creature') return null
  const c = props.ctl.state.getCreature(i.id)
  if (!c) return null
  return {
    c,
    mine: c.ownerIndex === props.ctl.human,
    stats: [
      ['ATK', c.getAtk(), c.card.atk], ['DEF', `${Math.max(0, c.currentDef)}/${c.getMaxDef()}`, c.card.def],
      ['VEL', c.getMoveBudget(), c.card.vel], ['Alcance', c.getAttackRange(), 1], ['Nível', c.getLvl(), c.card.lvl],
    ] as [string, number | string, number][],
    effects: c.getClassEffects().map(e => ({ name: classEffectLabel(e), desc: classEffectDescription(e) })),
    statuses: c.statuses.map(s => ({ name: statusLabel(s.id), desc: statusDescription(s.id), left: s.duration, stacks: s.stacks })),
    gear: [...c.equipment, ...c.abilities].map(x => x.display_name),
    flags: [
      c.summonedThisTurn && 'Recém-invocada',
      c.protectionCharges > 0 && `Proteção ×${c.protectionCharges}`,
      c.isConcealed() && 'Escondida',
      c.remainingMoves() <= 0 && 'Já se moveu',
      c.remainingActs() <= 0 && 'Já agiu',
    ].filter(Boolean) as string[],
  }
})
const cardId = computed(() => {
  const i = props.ctl.ui.inspect
  if (i?.kind === 'card') return i.id
  return creature.value?.c.card.id ?? ''
})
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
      <GameCard :id="cardId" size="big" />
      <div v-if="creature" class="ins-live">
        <div class="ins-who" :class="creature.mine ? 'mine' : 'theirs'">{{ creature.mine ? 'Sua criatura' : 'Criatura inimiga' }}</div>
        <dl class="ins-stats">
          <template v-for="[k, v, base] in creature.stats" :key="k">
            <dt>{{ k }}</dt><dd :class="{ up: typeof v === 'number' && v > base, down: typeof v === 'number' && v < base }">{{ v }}</dd>
          </template>
        </dl>
        <div v-if="creature.flags.length" class="ins-flags"><span v-for="f in creature.flags" :key="f">{{ f }}</span></div>
        <div v-if="creature.effects.length" class="ins-list">
          <div v-for="e in creature.effects" :key="e.name"><b>{{ e.name }}</b> {{ e.desc }}</div>
        </div>
        <div v-if="creature.statuses.length" class="ins-list ins-status">
          <div v-for="s in creature.statuses" :key="s.name"><b>{{ s.name }}</b><small v-if="s.left >= 0"> {{ s.left }}t</small><small v-if="s.stacks > 1"> ×{{ s.stacks }}</small> {{ s.desc }}</div>
        </div>
        <div v-if="creature.gear.length" class="ins-list"><div v-for="g in creature.gear" :key="g">⚔ {{ g }}</div></div>
      </div>
      <div v-if="selectedMine" class="ins-actions">
        <button v-if="ctl.canReachSummoner()" class="cb-btn danger" @click="ctl.attackSummoner()"><GameIcon name="Atacar" :size="16" /> Atacar o invocador</button>
        <button v-if="hasManual" class="cb-btn" @click="ctl.activateSelected()">Ativar efeito</button>
      </div>
    </template>
    <p v-else class="ins-empty">Clique numa carta ou criatura para ver os detalhes.</p>
  </aside>
</template>

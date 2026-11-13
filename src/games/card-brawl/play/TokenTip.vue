<script setup lang="ts">
// Atributos da criatura sob o cursor, em volta do token: Nível em cima (com o nome acima dele),
// ATK à esquerda, DEF à direita e VEL embaixo, cada um com o seu ícone. Sem fundo; o nome em branco
// brilha na cor do invocador. Valores acima do impresso em verde, abaixo em vermelho.
import { computed } from 'vue'
import { CREATURE_CLASS_LABELS } from '../engine/enums'
import GameIcon from '../GameIcon.vue'
import type { MatchController } from './controller'

const props = defineProps<{ ctl: MatchController }>()
const mood = (now: number, base: number) => (now > base ? 'up' : now < base ? 'down' : '')

const info = computed(() => {
  void props.ctl.version.value
  const tip = props.ctl.ui.hoverTip
  const c = tip ? props.ctl.state.getCreature(tip.id) : null
  if (!tip || !c) return null
  const card = c.card
  const range = c.getAttackRange()
  const lvl = c.getLvl(), atk = c.getAtk(), vel = c.getMoveBudget(), def = Math.max(0, props.ctl.ui.defShown[c.instanceId] ?? c.currentDef), maxDef = c.getMaxDef()
  const { x, y, size } = tip
  const cx = x + size / 2, cy = y + size / 2
  const gap = 4
  return {
    name: card.display_name,
    mine: c.ownerIndex === props.ctl.human,
    lvl: { value: lvl, icon: CREATURE_CLASS_LABELS[card.creature_class], mood: mood(lvl, card.lvl), style: { left: `${cx}px`, top: `${y - gap}px` } },
    atk: { value: atk, icon: range > 1 ? 'ATK à distância' : 'ATK corpo a corpo', mood: mood(atk, card.atk), style: { left: `${x - gap}px`, top: `${cy}px` } },
    def: { value: def, max: maxDef, hurt: def < maxDef, icon: 'DEF', mood: mood(maxDef, card.def), style: { left: `${x + size + gap}px`, top: `${cy}px` } },
    // VEL fica abaixo da barra de condições (15 unidades do tabuleiro, na escala atual)
    vel: { value: vel, icon: 'VEL', mood: mood(vel, card.vel), style: { left: `${cx}px`, top: `${y + size + gap + (c.statuses.length ? Math.round(15 * size / (64 * c.getExtent())) : 0)}px` } },
  }
})
</script>

<template>
  <div v-if="info" class="tt" :class="info.mine ? 'mine' : 'theirs'">
    <div class="tt-top" :style="info.lvl.style">
      <b class="tt-name">{{ info.name }}</b>
      <span class="tt-stat" :class="info.lvl.mood" title="Nível"><GameIcon :name="info.lvl.icon" :size="18" /><b>{{ info.lvl.value }}</b></span>
    </div>
    <span class="tt-stat tt-left" :class="info.atk.mood" :style="info.atk.style" title="Ataque"><b>{{ info.atk.value }}</b><GameIcon :name="info.atk.icon" :size="18" /></span>
    <!-- só o valor atual (sem o total) -->
    <span class="tt-stat tt-right" :class="[info.def.mood, { hurt: info.def.hurt }]" :style="info.def.style" title="Defesa (vida)"><GameIcon :name="info.def.icon" :size="18" /><b>{{ info.def.value }}</b></span>
    <span class="tt-stat tt-bottom" :class="info.vel.mood" :style="info.vel.style" title="Velocidade (casas por turno)"><GameIcon :name="info.vel.icon" :size="18" /><b>{{ info.vel.value }}</b></span>
  </div>
</template>

<script setup lang="ts">
// Ficha da criatura sob o cursor: Nível, ATK/DEF e VEL. O token no tabuleiro mostra só o sprite.
import { computed } from 'vue'
import type { MatchController } from './controller'

const props = defineProps<{ ctl: MatchController }>()
const info = computed(() => {
  void props.ctl.version.value
  const tip = props.ctl.ui.hoverTip
  const c = tip ? props.ctl.state.getCreature(tip.id) : null
  if (!tip || !c) return null
  const mine = c.ownerIndex === props.ctl.human
  // em cima do token; embaixo, se não couber
  const above = tip.y > 70
  return {
    name: c.card.display_name, mine, lvl: c.getLvl(), atk: c.getAtk(), def: Math.max(0, c.currentDef), maxDef: c.getMaxDef(), vel: c.getMoveBudget(),
    hurt: c.currentDef < c.getMaxDef(),
    style: { left: `${tip.x + tip.size / 2}px`, top: above ? `${tip.y - 6}px` : `${tip.y + tip.size + 6}px`, transform: above ? 'translate(-50%, -100%)' : 'translate(-50%, 0)' },
  }
})
</script>

<template>
  <div v-if="info" class="tip" :class="info.mine ? 'mine' : 'theirs'" :style="info.style">
    <b class="tip-name">{{ info.name }}</b>
    <span class="tip-stats">
      <span title="Nível"><small>NV</small>{{ info.lvl }}</span>
      <span class="atk" title="Ataque"><small>ATK</small>{{ info.atk }}</span>
      <span class="def" :class="{ hurt: info.hurt }" title="Defesa (vida)"><small>DEF</small>{{ info.def }}<i v-if="info.hurt">/{{ info.maxDef }}</i></span>
      <span class="vel" title="Velocidade (casas por turno)"><small>VEL</small>{{ info.vel }}</span>
    </span>
  </div>
</template>

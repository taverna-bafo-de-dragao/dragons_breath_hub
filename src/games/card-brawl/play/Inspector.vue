<script setup lang="ts">
// Inspetor: a mesma carta da mão, em tamanho grande e com o texto da descrição — sempre como foi
// impressa. Para uma criatura em campo, o que mudou nela (condições, bônus, penalidades, efeitos de
// classe, elemento, auras, equipamentos, habilidades) aparece abaixo da carta, um bloco por mudança,
// com o ícone, a descrição e a origem: o sprite da criatura ou o ícone da carta que causou.
import { computed } from 'vue'
import { UserRound } from 'lucide-vue-next'
import { CARD_TYPE_LABELS, TriggerType } from '../engine/enums'
import { cardType } from '../engine/cards'
import GameCard from './GameCard.vue'
import GameIcon from '../GameIcon.vue'
import SpriteAnim from '../SpriteAnim.vue'
import { CARDS } from './setup'
import { avatarSprite, fitAvatar } from './avatar'
import { creatureChanges, type BlockSource } from './creatureChanges'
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

const blocks = computed(() => {
  void props.ctl.version.value
  const c = creature.value
  return c ? creatureChanges(c, props.ctl.state, props.ctl.human, id => CARDS.get(id)) : []
})
const sprite = (s: BlockSource) => (s.kind === 'creature' || s.kind === 'self' ? avatarSprite(s.cardId) : null)
const typeIcon = (s: BlockSource) => { const card = CARDS.get(s.cardId); return card ? CARD_TYPE_LABELS[cardType(card)] : 'Buff' }
</script>

<template>
  <aside class="ins">
    <template v-if="cardId">
      <div v-if="who" class="ins-who" :class="creature?.ownerIndex === ctl.human ? 'mine' : 'theirs'">{{ who }}</div>
      <GameCard :id="cardId" size="big" />
      <ul v-if="blocks.length" class="ins-mods">
        <li v-for="b in blocks" :key="b.key" class="ins-mod" :class="b.tone">
          <GameIcon :name="b.icon" :size="20" class="ins-mod-icon" />
          <div class="ins-mod-body">
            <small class="ins-mod-tag">{{ b.tag }}</small>
            <b>{{ b.title }}</b>
            <span>{{ b.text }}</span>
          </div>
          <div v-if="b.source" class="ins-mod-src" :class="{ mine: b.source.mine === true, theirs: b.source.mine === false }" :title="'Origem: ' + b.source.name">
            <SpriteAnim v-if="sprite(b.source)" :sprite="sprite(b.source)!" :scale="fitAvatar(sprite(b.source)!, 64)" />
            <UserRound v-else-if="b.source.kind === 'player'" :size="20" />
            <GameIcon v-else :name="typeIcon(b.source)" :size="20" />
            <small>{{ b.source.name }}</small>
          </div>
        </li>
      </ul>
      <div v-if="selectedMine" class="ins-actions">
        <button v-if="hasManual" class="cb-btn" @click="ctl.activateSelected()">Ativar efeito</button>
      </div>
    </template>
    <p v-else class="ins-empty">Clique numa carta ou criatura para ver os detalhes.</p>
  </aside>
</template>

<style scoped>
.ins-mods { list-style: none; margin: 10px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.ins-mod { display: grid; grid-template-columns: 24px minmax(0, 1fr) auto; align-items: start; gap: 8px; padding: 7px 8px; background: #0f1218; border: 1px solid var(--line); border-left: 3px solid var(--line-2); border-radius: 3px; }
.ins-mod.up { border-left-color: var(--cb, #8be04e); }
.ins-mod.down { border-left-color: #ff6b5e; }
.ins-mod-icon { margin-top: 2px; }
.ins-mod-body { display: flex; flex-direction: column; gap: 1px; min-width: 0; font: 500 12px/1.35 var(--font-ui); color: var(--ink-2); }
.ins-mod-body b { font: 600 13px var(--font-ui); color: var(--ink); }
.ins-mod.up .ins-mod-body b { color: var(--cb, #8be04e); }
.ins-mod.down .ins-mod-body b { color: #ff6b5e; }
.ins-mod-tag { font: 700 9px var(--font-ui); letter-spacing: 1.5px; text-transform: uppercase; color: var(--ink-3); }
.ins-mod-src { display: flex; flex-direction: column; align-items: center; gap: 2px; max-width: 80px; text-align: center; color: var(--ink-2); }
.ins-mod-src small { font: 600 9px/1.2 var(--font-ui); color: var(--ink-3); overflow-wrap: anywhere; }
.ins-mod-src.mine small { color: var(--cb, #8be04e); }
.ins-mod-src.theirs small { color: var(--foe, #ff5a4f); }
</style>

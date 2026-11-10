<script setup lang="ts">
// Carta do jogo, no visual da Wiki: custo no canto, arte em pixel art sobre o brilho do
// elemento, linha de tipo, efeitos e atributos; a borda de cima tem a cor da raridade.
import { computed } from 'vue'
import { CARD_TYPE_LABELS, CREATURE_CLASS_LABELS, CREATURE_TYPE_LABELS, ELEMENT_LABELS, RARITY_LABELS } from '../engine/enums'
import { cardElement, elementAffinity, headerCost, isCreature, isEquipment, isSpell, cardType, printedClassEffects } from '../engine/cards'
import { classEffectLabel } from '../engine/classEffects'
import { describeDefinition, describeEffect } from '../engine/effects'
import { RARITY_COLORS, ELEMENT_COLORS, img, wiki } from '../data.js'
import SpriteAnim from '../SpriteAnim.vue'
import GameIcon from '../GameIcon.vue'
import { CARDS } from './setup'
import { settings } from './store'

const props = withDefaults(defineProps<{ id: string; playable?: boolean; selected?: boolean; size?: 'hand' | 'big' }>(), {
  playable: false, selected: false, size: 'hand',
})

const card = computed(() => CARDS.get(props.id))
const look = computed(() => (wiki.byId as Record<string, any>)[props.id] ?? null)
/** Splash Art de fundo, se a opção pede e a carta tem uma. */
const splash = computed(() => settings.cardArt !== 'sprite' && !!look.value?.splash)
const rarity = computed(() => (card.value ? RARITY_LABELS[card.value.rarity] : ''))
// elemento da carta (criatura, magia, cenário ou equipamento elemental); sem elemento = Neutro
const element = computed(() => (card.value ? ELEMENT_LABELS[elementAffinity(card.value) ?? cardElement(card.value)] : ''))
const isSpellCard = computed(() => isSpell(card.value))
const typeLine = computed(() => {
  const c = card.value
  if (!c) return ''
  if (isCreature(c)) return `${CREATURE_CLASS_LABELS[c.creature_class]} · ${CREATURE_TYPE_LABELS[c.creature_type]}`
  return CARD_TYPE_LABELS[cardType(c)]
})
/** Ícone da linha de tipo: a classe, para criaturas; o tipo, para as outras cartas. */
const kindName = computed(() => { const c = card.value; return !c ? '' : isCreature(c) ? CREATURE_CLASS_LABELS[c.creature_class] : CARD_TYPE_LABELS[cardType(c)] })
const lookup = (id: string) => CARDS.get(id)
const text = computed(() => {
  const c = card.value
  if (!c) return ''
  const parts: string[] = []
  if (isCreature(c)) for (const e of printedClassEffects(c)) parts.push(classEffectLabel(e))
  if (c.special_effect) {
    const name = describeDefinition(c.special_effect, lookup)
    const detail = c.special_effect.effects.filter(Boolean).map(e => describeEffect(e!, lookup)).join(', ')
    parts.push(name && name !== detail ? `${name}: ${detail}` : detail)
  }
  if (isEquipment(c)) {
    const b = [['ATK', c.atk_bonus], ['DEF', c.def_bonus], ['VEL', c.vel_bonus], ['Alc.', c.range_bonus]].filter(([, v]) => v) as [string, number][]
    if (b.length) parts.unshift(b.map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`).join(' '))
  }
  return parts.join(' · ')
})
</script>

<template>
  <div v-if="card" class="gc" :class="['gc-' + size, { playable, selected }]"
    :style="{ '--rar': (RARITY_COLORS as any)[rarity], '--el': (ELEMENT_COLORS as any)[element] || '#888' }">
    <header class="gc-head">
      <span class="gc-cost" :class="{ energy: isSpellCard }" :title="isSpellCard ? 'Energia Elemental' : 'Nível (EXP)'">{{ headerCost(card) }}</span>
      <b class="gc-name">{{ card.display_name }}</b>
      <GameIcon class="gc-el" :name="element" :size="16" :title="element" />
    </header>
    <div class="gc-art" :class="{ 'has-splash': splash }" :style="splash ? { backgroundImage: `url(&quot;${img(look.splash)}&quot;)` } : undefined">
      <template v-if="settings.cardArt !== 'splash' || !splash">
        <SpriteAnim v-if="look?.sprite" :sprite="look.sprite" :scale="size === 'big' ? 7 : 4" />
        <img v-else-if="look?.art" :src="img(look.art)" alt="" />
      </template>
    </div>
    <div class="gc-type">
      <GameIcon :name="kindName" :size="12" />{{ typeLine }}
    </div>
    <p class="gc-text">{{ text }}</p>
    <footer class="gc-foot">
      <template v-if="card.$class === 'CreatureCard'">
        <span title="Ataque">ATK <b>{{ (card as any).atk }}</b></span>
        <span title="Defesa">DEF <b>{{ (card as any).def }}</b></span>
        <span title="Velocidade">VEL <b>{{ (card as any).vel }}</b></span>
      </template>
      <span class="gc-rar">{{ rarity }}</span>
    </footer>
  </div>
</template>

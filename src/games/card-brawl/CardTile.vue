<script setup>
// Miniatura de carta na lista da Wiki.
import { img, RARITY_COLORS, ELEMENT_COLORS } from './data.js'
import SpriteAnim from './SpriteAnim.vue'
import GameIcon from './GameIcon.vue'
// escala inteira para o sprite caber em ~88px, sem borrar o pixel art
const fit = s => Math.max(1, Math.floor(88 / Math.max(s.w, s.h)))
defineProps({ card: Object, to: [String, Object] })
</script>

<template>
  <RouterLink :to="to" class="cbw-tile" :style="{ '--rar': RARITY_COLORS[card.rarity], '--el': ELEMENT_COLORS[card.element] || '#888' }">
    <div class="cbw-tile-art">
      <SpriteAnim v-if="card.sprite" :sprite="card.sprite" :scale="fit(card.sprite)" />
      <GameIcon v-else :name="card.typeLabel" :size="56" :color="ELEMENT_COLORS[card.element] || '#d9d9e0'" class="gc-type-art" />
      <span class="cbw-lvl" :title="card.energyCost !== undefined ? 'Energia Elemental' : 'Nível'" :class="{ energy: card.energyCost !== undefined }">{{ card.headerCost }}</span>
      <GameIcon class="cbw-el" :name="card.element" :size="22" :title="card.element" />
    </div>
    <div class="cbw-tile-body">
      <b class="cbw-tile-name">{{ card.name }}</b>
      <span class="cbw-tile-type">
        <GameIcon :name="card.creatureClass || card.typeLabel" :size="14" />
        {{ card.creatureClass ? card.creatureClass + ' · ' + card.creatureType : card.typeLabel }}
      </span>
      <span v-if="card.atk !== undefined" class="cbw-stats">
        <span title="Ataque">ATK <b>{{ card.atk }}</b></span>
        <span title="Defesa">DEF <b>{{ card.def }}</b></span>
        <span title="Velocidade">VEL <b>{{ card.vel }}</b></span>
      </span>
      <span v-else class="cbw-tile-text">{{ card.effect?.parts?.join(' · ') || card.description }}</span>
      <span class="cbw-rar">{{ card.rarity }}</span>
    </div>
  </RouterLink>
</template>

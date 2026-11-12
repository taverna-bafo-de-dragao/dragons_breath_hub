<script setup lang="ts">
// Créditos (credits.gd): os autores dos pacotes de arte, animação, ícones, fontes e sons.
import { computed } from 'vue'
import { wiki } from '../data.js'
import SpriteAnim from '../SpriteAnim.vue'
import ScreenHead from './ScreenHead.vue'
import { VERSION_LABEL } from '../version'

const emit = defineEmits<{ (e: 'back'): void }>()
const ROSTER: [string, string[]][] = [
  ['Sprites', ['DeepDiveGameStudio']],
  ['Animations', ['BDragon1727', 'pixelfx · Patch, Hugo Duprez (MIT License)']],
  ['Textures', ['cafeDraw', 'tmt97', 'SciGho', 'Androx']],
  ['Icons', ['ClockWork Raven', 'Nikoichu', 'Corwin']],
  ['Fonts', ['Daniel Lissen']],
  ['Sounds', ['Place Holder Assets', 'Chequered Ink']],
]
const mascots = computed(() => ['halfling_bard', 'goblin_occultist', 'lizardfolk_gladiator']
  .map(id => (wiki.byId as Record<string, any>)[id]?.sprite).filter(Boolean))
</script>

<template>
  <div class="ms cr">
    <ScreenHead title="Créditos" @back="emit('back')" />
    <div class="mm-mascots"><SpriteAnim v-for="(s, i) in mascots" :key="i" :sprite="s" :scale="5" :fps="5" /></div>
    <dl class="cr-list">
      <div v-for="[section, names] in ROSTER" :key="section">
        <dt>{{ section }}</dt>
        <dd v-for="n in names" :key="n">{{ n }}</dd>
      </div>
    </dl>
    <p class="mm-version cr-version">Card Brawl Tactics {{ VERSION_LABEL }}</p>
  </div>
</template>

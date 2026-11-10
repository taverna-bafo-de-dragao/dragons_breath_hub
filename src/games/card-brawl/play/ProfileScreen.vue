<script setup lang="ts">
// Perfil (player_profile_screen.gd): nome, nível de conta e a habilidade de invocador que vai
// para a próxima partida. Vencer com ela equipada rende maestria, que sobe o grau.
import { computed, ref } from 'vue'
import { Lock, Check } from 'lucide-vue-next'
import { ELEMENT_LABELS, Element } from '../engine/enums'
import { MASTERY_PER_WIN, SKILLS, maxTier } from '../engine/economy/levels'
import { MAX_NAME_LENGTH } from '../engine/economy/progress'
import { img, wiki } from '../data.js'
import { useProgress } from './store'
import ScreenHead from './ScreenHead.vue'

const emit = defineEmits<{ (e: 'back'): void }>()
const progress = useProgress()
const name = ref(progress.displayName)

const level = computed(() => { void progress.revision; return progress.accountProgress() })
const skills = computed(() => {
  void progress.revision
  return SKILLS.map(s => {
    const p = progress.skillProgress(s.id)
    return {
      s, p, unlocked: progress.skillIsUnlocked(s.id), equipped: progress.equippedSkill === s.id,
      tiers: s.modifiers.map((m, i) => ({ m, reached: i <= p.tier })), max: maxTier(s) + 1,
    }
  })
})
const needsElement = computed(() => skills.value.some(x => x.equipped && x.s.needs_element))
const elements = Object.entries(ELEMENT_LABELS).map(([v, label]) => ({ v: Number(v), label })).filter(e => e.v !== Element.NONE)
const elementIcon = (label: string): string => {
  const g = (wiki.glossary as any)?.elements?.find((x: any) => x.name === label)
  return g?.icon ? img(g.icon) : ''
}
const saveName = () => { progress.rename(name.value); name.value = progress.displayName }
const toggle = (id: string) => progress.equipSkill(progress.equippedSkill === id ? '' : id)
</script>

<template>
  <div class="ms pf">
    <ScreenHead title="Perfil" @back="emit('back')" />
    <section class="pf-card">
      <label class="pf-name">Nome
        <input v-model="name" :maxlength="MAX_NAME_LENGTH" @change="saveName" @keydown.enter="($event.target as HTMLInputElement).blur()" />
      </label>
      <div class="pf-level">
        <span class="pf-lv">Nível <b>{{ level.level }}</b></span>
        <div class="sp-bar"><i :style="{ width: (level.maxed ? 100 : Math.round(level.intoLevel / Math.max(1, level.needed) * 100)) + '%' }"></i></div>
        <small v-if="!level.maxed">{{ level.intoLevel }} / {{ level.needed }} EXP para o nível {{ level.level + 1 }}</small>
        <small v-else>Nível máximo</small>
      </div>
      <p class="ms-note">Cada partida rende EXP de conta igual ao placar. O nível libera pacotes na loja e habilidades de invocador.</p>
    </section>

    <h2 class="pf-h">Habilidade de invocador</h2>
    <p class="ms-note">Uma por partida. Vencer com ela equipada rende {{ MASTERY_PER_WIN }} de maestria; a maestria sobe o grau e o bônus.</p>
    <ul class="pf-skills">
      <li v-for="x in skills" :key="x.s.id">
        <button class="pf-skill" :class="{ on: x.equipped, locked: !x.unlocked }" :disabled="!x.unlocked" @click="toggle(x.s.id)">
          <span class="pf-check"><Check v-if="x.equipped" :size="16" /><Lock v-else-if="!x.unlocked" :size="14" /></span>
          <span class="pf-body">
            <b>{{ x.s.skill_name }}</b>
            <small>{{ x.s.description }}</small>
            <span class="pf-tiers">
              <i v-for="(t, i) in x.tiers" :key="i" :class="{ reached: t.reached && x.unlocked }">Grau {{ i + 1 }}: +{{ t.m }}</i>
            </span>
            <small v-if="!x.unlocked">Libera no nível {{ x.s.required_account_level }}</small>
            <small v-else-if="!x.p.maxed">Maestria {{ x.p.intoTier }} / {{ x.p.needed }} para o grau {{ x.p.tier + 2 }}</small>
            <small v-else>Grau máximo</small>
          </span>
        </button>
      </li>
    </ul>
    <div v-if="needsElement" class="pf-elements">
      <span>Elemento do foco:</span>
      <button v-for="e in elements" :key="e.v" class="sp-chip" :class="{ on: progress.focusElement === e.v }" @click="progress.setFocusElement(e.v)">
        <img v-if="elementIcon(e.label)" :src="elementIcon(e.label)" alt="" />{{ e.label }}
      </button>
    </div>
  </div>
</template>

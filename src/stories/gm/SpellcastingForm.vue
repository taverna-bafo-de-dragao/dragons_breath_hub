<script setup lang="ts">
// Conjuração no formulário da ficha: se é conjurador, habilidade de conjuração, CD e bônus de ataque
// (vazios = calculados), truques, espaços por nível e as magias, cada uma com a sua ficha completa.
// Altera a ficha recebida.
import { computed } from 'vue'
import SpellList from './SpellList.vue'
import { abilityIcon, imageUrl, uiIcon } from '../images'
import {
  ABILITIES, signed, spellAttack, spellDc, type Sheet,
} from '../sheet'

const props = defineProps<{ sheet: Sheet }>()
const c = computed(() => props.sheet.spellcasting)
const dc = computed(() => spellDc({ ...props.sheet, spellcasting: { ...c.value, dc: null } }))
const atk = computed(() => spellAttack({ ...props.sheet, spellcasting: { ...c.value, attack: null } }))

const intOrNull = (v: string): number | null => { const n = Math.trunc(Number(v)); return v.trim() === '' || !Number.isFinite(n) ? null : n }
const setSlot = (i: number, v: string) => { c.value.slots[i] = Math.max(0, intOrNull(v) ?? 0) }

</script>

<template>
  <div class="hs-scf">
    <label class="hs-check hs-scf-toggle">
      <input v-model="c.enabled" type="checkbox" />
      <span><img :src="uiIcon('Spellbook_Icon')" alt="" />Conjurador</span>
    </label>

    <template v-if="c.enabled">
      <div class="hs-fields">
        <label class="grow">
          <span>Habilidade de conjuração</span>
          <span class="hs-inline">
            <img v-if="c.ability && abilityIcon(c.ability)" class="hs-eqf-typeic" :src="abilityIcon(c.ability)" alt="" />
            <select v-model="c.ability"><option value="">—</option><option v-for="a in ABILITIES" :key="a.id" :value="a.id">{{ a.label }}</option></select>
          </span>
        </label>
        <label class="hs-isf-num">
          <span class="hs-inline-h"><img :src="uiIcon('Spell_Save_DC_HUD_Icon')" alt="" />CD</span>
          <input :value="c.dc ?? ''" type="number" :placeholder="dc !== null ? String(dc) : '—'" @input="c.dc = intOrNull(($event.target as HTMLInputElement).value)" />
        </label>
        <label class="hs-isf-num">
          <span class="hs-inline-h"><img :src="imageUrl('dnd/dice/D20.png')" alt="" />Ataque</span>
          <input :value="c.attack ?? ''" type="number" :placeholder="atk !== null ? signed(atk) : '—'" @input="c.attack = intOrNull(($event.target as HTMLInputElement).value)" />
        </label>
      </div>
      <p class="hs-meta">CD e ataque em branco são calculados: 8 + bônus de proficiência + modificador, e bônus de proficiência + modificador.</p>

      <p class="hs-sf-h">Truques e espaços de magia</p>
      <div class="hs-scf-slots">
        <label>
          <img :src="uiIcon('Ico_classCantrip')" alt="" /><span>Truques</span>
          <input :value="c.cantrips ?? ''" type="number" min="0" placeholder="0" @input="c.cantrips = intOrNull(($event.target as HTMLInputElement).value)" />
        </label>
        <label v-for="(n, i) in c.slots" :key="i">
          <img :src="uiIcon(`Ico_knownSpells_lvl_0${i + 1}`)" alt="" /><span>{{ i + 1 }}º</span>
          <input :value="n || ''" type="number" min="0" placeholder="0" @input="setSlot(i, ($event.target as HTMLInputElement).value)" />
        </label>
      </div>
    </template>

    <SpellList :list="sheet.spells" :classes="sheet.classes.map(c => c.page ?? '').filter(Boolean)" />
  </div>
</template>

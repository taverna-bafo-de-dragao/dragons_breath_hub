<script setup lang="ts">
// A ficha de um equipamento no gerenciador: campos de arma (armas), de CA (armaduras e escudo) e, para
// todos, bônus, defesas, proficiências, características, ações, magias e recursos. Os números finais
// (ataque, dano, CA) aparecem calculados ao lado. Altera o item recebido.
import { computed } from 'vue'
import { Plus, X } from 'lucide-vue-next'
import IconFeatureList from './IconFeatureList.vue'
import EffectsForm from './EffectsForm.vue'
import {
  ABILITIES, ARMOR_WEIGHTS, DAMAGE_TYPES, WEARABLE_TYPES, isArmorType, isWeaponType, signed,
  type Item, type Sheet,
} from '../sheet'
import { WEAPON_PROPS, type WeaponProp } from '../weapons'
import { armorAc, armorFormula, effectiveSheet, weaponStats } from '../items'
import { damageTypeIcon, imageUrl, proficiencyIcon, uiIcon } from '../images'
import { useCampaign } from '../campaignContext'

const props = defineProps<{ item: Item; owner: Sheet }>()
const it = computed(() => props.item)
const campaign = useCampaign()
// a ficha com os outros itens e os traços aplicados (atributos, bônus de ataque…), para os números ao lado
const eff = computed(() => effectiveSheet(props.owner, campaign?.value).sheet)
const isWeapon = computed(() => isWeaponType(it.value.type))
const isArmor = computed(() => isArmorType(it.value.type))
const weapon = computed(() => (isWeapon.value && it.value.die.trim() ? weaponStats(eff.value, it.value) : null))
const ac = computed(() => (isArmor.value ? armorAc(eff.value, it.value) : null))

const int = (v: string): number => { const n = Math.trunc(Number(v)); return Number.isFinite(n) ? n : 0 }
const intOrNull = (v: string): number | null => (v.trim() === '' ? null : int(v))
function toggle<T>(list: T[], v: T) {
  const i = list.indexOf(v)
  if (i >= 0) list.splice(i, 1)
  else list.push(v)
}
const toggleProp = (p: WeaponProp) => toggle(it.value.props, p)

</script>

<template>
  <div class="hs-isf">
    <!-- ===== arma ===== -->
    <section v-if="isWeapon" class="hs-isf-sect">
      <p class="hs-sf-h hs-ifl-h"><img :src="uiIcon('Attack_Roll_Icon')" alt="" />Arma
        <span v-if="weapon" class="hs-isf-calc">Ataque <b>{{ signed(weapon.toHit) }}</b> · Dano <b>{{ weapon.damage }}</b><template v-for="x in weapon.extras" :key="x.die + x.type">{{ ' + ' + x.die }}</template></span>
      </p>
      <div class="hs-fields">
        <label class="hs-isf-num"><span>Encantamento</span><input :value="it.enchant" type="number" @input="it.enchant = int(($event.target as HTMLInputElement).value)" /></label>
        <label class="hs-isf-die"><span>Dano</span><input v-model="it.die" type="text" placeholder="1d8" /></label>
        <label class="grow">
          <span>Tipo de dano</span>
          <span class="hs-inline">
            <img v-if="damageTypeIcon(it.damageType)" class="hs-eqf-typeic" :src="damageTypeIcon(it.damageType)" alt="" />
            <select v-model="it.damageType"><option value="">—</option><option v-for="d in DAMAGE_TYPES" :key="d.id" :value="d.id">{{ d.label }}</option></select>
          </span>
        </label>
        <label class="hs-isf-die"><span>Versátil</span><input v-model="it.versatile" type="text" placeholder="1d10" /></label>
      </div>
      <p class="hs-sf-h">Dano adicional</p>
      <div v-for="(x, xi) in it.extras" :key="xi" class="hs-fields hs-isf-extra">
        <label class="hs-isf-die"><span>Dano</span><input v-model="x.die" type="text" placeholder="1d6" /></label>
        <label class="grow">
          <span>Tipo</span>
          <span class="hs-inline">
            <img v-if="damageTypeIcon(x.type)" class="hs-eqf-typeic" :src="damageTypeIcon(x.type)" alt="" />
            <select v-model="x.type"><option value="">—</option><option v-for="d in DAMAGE_TYPES" :key="d.id" :value="d.id">{{ d.label }}</option></select>
          </span>
        </label>
        <button type="button" class="btn ghost sm icon" :aria-label="`Remover dano adicional ${xi + 1}`" @click="it.extras.splice(xi, 1)"><X :size="14" /></button>
      </div>
      <button type="button" class="btn ghost sm" @click="it.extras.push({ die: '', type: '' })"><Plus :size="14" /> Dano adicional</button>
      <div class="hs-fields">
        <label class="grow">
          <span>Atributo</span>
          <select v-model="it.ability"><option value="">Automático<template v-if="weapon"> ({{ ABILITIES.find(a => a.id === weapon!.ability)?.label }})</template></option><option v-for="a in ABILITIES" :key="a.id" :value="a.id">{{ a.label }}</option></select>
        </label>
        <label class="grow"><span>Alcance</span><input v-model="it.range" type="text" placeholder="1,5 m" /></label>
      </div>
      <p class="hs-sf-h">Propriedades</p>
      <div class="hs-chips">
        <button v-for="p in WEAPON_PROPS" :key="p.id" type="button" class="chip" :class="{ on: it.props.includes(p.id) }" :aria-pressed="it.props.includes(p.id)" @click="toggleProp(p.id)">
          <img v-if="imageUrl(p.icon)" class="hs-chip-ic" :src="imageUrl(p.icon)" alt="" />{{ p.label }}
        </button>
      </div>
      <p v-if="weapon && !weapon.proficient" class="hs-meta">Sem proficiência com esta arma: o bônus de proficiência não entra no ataque.</p>
    </section>

    <!-- ===== armadura e escudo ===== -->
    <section v-if="isArmor" class="hs-isf-sect">
      <p class="hs-sf-h hs-ifl-h"><img :src="uiIcon('Armour_class_icon_frame')" alt="" />{{ it.type === 'Shields' ? 'Escudo' : 'Armadura' }}
        <span v-if="ac !== null" class="hs-isf-calc">CA <b>{{ it.type === 'Shields' ? signed(ac) : ac }}</b> <small>{{ armorFormula(it) }}</small></span>
      </p>
      <div class="hs-fields">
        <label class="hs-isf-num"><span>{{ it.type === 'Shields' ? 'Bônus de CA' : 'CA base' }}</span><input :value="it.acBase ?? ''" type="number" @input="it.acBase = intOrNull(($event.target as HTMLInputElement).value)" /></label>
        <label class="grow">
          <span>Atributo</span>
          <select v-model="it.acAbility"><option value="">Nenhum</option><option v-for="a in ABILITIES" :key="a.id" :value="a.id">{{ a.label }}</option></select>
        </label>
        <label class="hs-isf-num"><span>Máx. do atributo</span><input :value="it.acMax ?? ''" type="number" placeholder="sem limite" @input="it.acMax = intOrNull(($event.target as HTMLInputElement).value)" /></label>
        <label class="hs-isf-num"><span>Encantamento</span><input :value="it.enchant" type="number" @input="it.enchant = int(($event.target as HTMLInputElement).value)" /></label>
      </div>
    </section>

    <!-- ===== cabeça, luvas e botas: tipo de armadura ===== -->
    <section v-if="WEARABLE_TYPES.includes(it.type)" class="hs-isf-sect">
      <p class="hs-sf-h hs-ifl-h"><img :src="uiIcon('Armour_class_icon_frame')" alt="" />Tipo de armadura</p>
      <div class="hs-chips" role="radiogroup" aria-label="Tipo de armadura">
        <button v-for="w in ARMOR_WEIGHTS" :key="w.id" type="button" class="chip" role="radio" :class="{ on: it.armorWeight === w.id }" :aria-checked="it.armorWeight === w.id" @click="it.armorWeight = w.id">
          <img v-if="proficiencyIcon(w.id)" class="hs-chip-ic" :src="proficiencyIcon(w.id)" alt="" />{{ w.label }}
        </button>
      </div>
    </section>

    <!-- ===== bônus, deslocamento, ataque, vantagem, defesas, proficiências, ações, magias, recursos ===== -->
    <EffectsForm :fx="it" :existing="owner.resources">
      <template #feats><IconFeatureList :list="it.feats" set="feat" label="Características" one="Característica" :icon="uiIcon('Info_Icon')" /></template>
    </EffectsForm>
  </div>
</template>

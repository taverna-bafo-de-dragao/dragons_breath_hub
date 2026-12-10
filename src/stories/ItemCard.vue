<script setup lang="ts">
// A ficha de um equipamento, no estilo da dica de item do BG3: cabeçalho, números calculados (ataque,
// dano, CA) com os ícones da interface, bônus, defesas, proficiências e o que o item concede. Os
// cálculos usam a ficha efetiva do dono (atributos com os bônus de todos os itens).
import { computed } from 'vue'
import {
  ABILITIES, ACTION_TYPES, ARMOR_WEIGHTS, CONDITIONS, DAMAGE_TYPES, EQUIP_TYPE, PROFICIENCIES, SKILLS, armorWeightOf, isArmorType, isWeaponType, rarityOf, rechargeText, signed, spellTypeLabel,
  type Item, type Sheet, type Spell,
} from './sheet'
import { WEAPON_PROPS } from './weapons'
import { armorAc, armorFormula, armorProficient, damageLabel, effectiveSheet, resourceText, weaponStats } from './items'
import { abilityIcon, conditionIcon, damageIcon, imageUrl, proficiencyIcon, skillIcon, uiIcon } from './images'
import { damageInfoHtml, renderTemplatesOnly } from './damageinfo'
import { useCampaign } from './campaignContext'

const props = defineProps<{ item: Item; owner: Sheet; slotLabel?: string }>()
const it = computed(() => props.item)
const campaign = useCampaign()
const eff = computed(() => effectiveSheet(props.owner, campaign?.value).sheet)
const type = computed(() => EQUIP_TYPE[it.value.type] ?? null)
const rarity = computed(() => rarityOf(it.value.rarity))
const weapon = computed(() => (isWeaponType(it.value.type) && it.value.die.trim() ? weaponStats(eff.value, it.value) : null))
const ac = computed(() => (isArmorType(it.value.type) ? armorAc(eff.value, it.value) : null))
const abilityName = (id: string) => ABILITIES.find(a => a.id === id)?.label ?? ''
/** "1d8+4" com o bônus já somado, para a marcação {{damage info}}. */
const withBonus = (die: string, bonus: number) => `${die.trim()}${bonus ? (bonus > 0 ? '+' : '') + bonus : ''}`
const dmgBlobs = computed(() => {
  const w = weapon.value
  if (!w) return []
  const out = [{ label: 'Dano', html: damageInfoHtml(withBonus(it.value.die, w.damageBonus), it.value.damageType || 'physical') }]
  if (it.value.versatile.trim()) out.push({ label: 'Com as duas mãos', html: damageInfoHtml(withBonus(it.value.versatile, w.damageBonus), it.value.damageType || 'physical') })
  for (const x of w.extras) out.push({ label: 'Dano adicional', html: damageInfoHtml(x.die, x.type || 'physical') })
  return out
})
/** Cabeça, luvas e botas mostram o tipo de armadura; armaduras já o trazem no próprio tipo. */
const weight = computed(() => (isArmorType(it.value.type) ? null : ARMOR_WEIGHTS.find(w => w.id === armorWeightOf(it.value)) ?? null))
const armorOk = computed(() => armorProficient(eff.value, it.value))
const props_ = computed(() => WEAPON_PROPS.filter(p => it.value.props.includes(p.id)))

const bonuses = computed(() => {
  const out: { icon: string; label: string; value: string }[] = []
  for (const a of ABILITIES) { const n = it.value.abilityBonus[a.id]; if (n) out.push({ icon: abilityIcon(a.id), label: a.label, value: signed(n) }) }
  if (it.value.acBonus) out.push({ icon: uiIcon('Armour_Class_Icon'), label: 'Classe de Armadura', value: signed(it.value.acBonus) })
  for (const a of ABILITIES) { const n = it.value.saveBonus[a.id]; if (n) out.push({ icon: uiIcon('Saving_Throw_Icon'), label: `Teste de ${a.label}`, value: signed(n) }) }
  for (const k of SKILLS) { const n = it.value.skillBonus[k.id]; if (n) out.push({ icon: skillIcon(k.id), label: k.label, value: signed(n) }) }
  return out
})
const defenses = computed(() => [
  { id: 'resistant', label: 'Resistência', types: DAMAGE_TYPES.filter(d => it.value.resist.includes(d.id)) },
  { id: 'immune', label: 'Imunidade', types: DAMAGE_TYPES.filter(d => it.value.immune.includes(d.id)) },
].filter(d => d.types.length))
const conds = computed(() => CONDITIONS.filter(c => it.value.conditions.includes(c.id)))
const profs = computed(() => PROFICIENCIES.filter(p => it.value.proficiencies.includes(p.id)))
const grants = computed(() => [
  { id: 'feats', label: 'Características', list: it.value.feats },
  { id: 'actions', label: 'Ações', list: it.value.actions },
].map(g => ({ ...g, list: g.list.filter(f => f.name.trim() || f.text.trim()) })).filter(g => g.list.length))
const resources = computed(() => it.value.resources.filter(r => r.name.trim() || r.image))
const spells = computed(() => it.value.spells.filter(sp => sp.name.trim() || sp.description.trim()))
/** "1 ação · 9 m · 8 horas" */
const spellLine = (sp: Spell) => [ACTION_TYPES.find(t => t.id === sp.actionType)?.label ?? '', sp.range, sp.duration].map(x => x.trim()).filter(Boolean).join(' · ')
</script>

<template>
  <div class="hs-ic" :style="rarity.color ? { '--rar': rarity.color } : undefined">
    <header class="hs-ic-head">
      <span class="hs-ic-img"><img v-if="imageUrl(it.image) || (type && imageUrl(type.icon))" :src="imageUrl(it.image) || imageUrl(type!.icon)" alt="" /></span>
      <div>
        <small v-if="slotLabel">{{ slotLabel }}</small>
        <b>{{ it.name.trim() || type?.label }}<template v-if="it.enchant">&nbsp;<img class="hs-ic-ench" :src="uiIcon('Rarity_Icon')" alt="" title="Encantamento" />{{ signed(it.enchant) }}</template></b>
        <span class="hs-ic-type"><img v-if="type" :src="imageUrl(type.icon)" alt="" />{{ type?.label }} · <span class="hs-ic-rar">{{ rarity.label }}</span></span>
      </div>
    </header>

    <ul v-if="weapon" class="hs-ic-rows">
      <li><img :src="uiIcon('Attack_Roll_Icon')" alt="" /><span>Jogada de Ataque</span><b>{{ signed(weapon.toHit) }}</b></li>
      <li v-for="(d, di) in dmgBlobs" :key="di" class="hs-ic-dmg"><small>{{ d.label }}</small><span v-html="d.html"></span></li>
      <li><img v-if="abilityIcon(weapon.ability)" :src="abilityIcon(weapon.ability)" alt="" /><span>Atributo</span><b>{{ abilityName(weapon.ability) }}</b></li>
      <li v-if="it.range.trim()"><img :src="uiIcon(weapon.ranged ? 'Range_Icon' : 'Melee_Range_Icon')" alt="" /><span>Alcance</span><b>{{ it.range }}</b></li>
      <li v-if="!weapon.proficient" class="hs-ic-warn"><img :src="uiIcon('Proficiency_Icon')" alt="" /><span>Sem proficiência</span></li>
    </ul>
    <ul v-if="props_.length" class="hs-ic-chips">
      <li v-for="p in props_" :key="p.id" class="chip"><img v-if="imageUrl(p.icon)" :src="imageUrl(p.icon)" alt="" />{{ p.label }}</li>
    </ul>

    <ul v-if="weight || !armorOk" class="hs-ic-rows">
      <li v-if="weight"><img v-if="proficiencyIcon(weight.id)" :src="proficiencyIcon(weight.id)" alt="" /><span>Tipo de armadura</span><b>{{ weight.label }}</b></li>
      <li v-if="!armorOk" class="hs-ic-warn"><img :src="uiIcon('Proficiency_Icon')" alt="" /><span>Sem proficiência</span></li>
    </ul>
    <ul v-if="ac !== null" class="hs-ic-rows">
      <li>
        <span class="hs-ac-badge sm" :style="{ backgroundImage: `url(${uiIcon('Armour_class_icon_frame')})` }">{{ it.type === 'Shields' ? signed(ac) : ac }}</span>
        <span>Classe de Armadura <small>{{ armorFormula(it) }}</small></span>
        <b></b>
      </li>
    </ul>

    <ul v-if="bonuses.length" class="hs-ic-rows">
      <li v-for="b in bonuses" :key="b.label"><img v-if="b.icon" :src="b.icon" alt="" /><span>{{ b.label }}</span><b>{{ b.value }}</b></li>
    </ul>

    <div v-for="d in defenses" :key="d.id" class="hs-ic-sect">
      <small>{{ d.label }} a dano</small>
      <ul class="hs-ic-chips"><li v-for="t in d.types" :key="t.id" class="chip"><img v-if="damageIcon(d.id, t.id)" :src="damageIcon(d.id, t.id)" alt="" />{{ t.label }}</li></ul>
    </div>
    <div v-if="conds.length" class="hs-ic-sect">
      <small>Imunidade a condição</small>
      <ul class="hs-ic-chips"><li v-for="c in conds" :key="c.id" class="chip"><img v-if="conditionIcon(c.en)" :src="conditionIcon(c.en)" alt="" />{{ c.label }}</li></ul>
    </div>
    <div v-if="profs.length" class="hs-ic-sect">
      <small><img :src="uiIcon('Proficiency_Icon')" alt="" />Proficiência</small>
      <ul class="hs-ic-chips"><li v-for="p in profs" :key="p.id" class="chip"><img v-if="proficiencyIcon(p.id)" :src="proficiencyIcon(p.id)" alt="" />{{ p.label }}</li></ul>
    </div>

    <div v-for="g in grants" :key="g.id" class="hs-ic-sect">
      <small>{{ g.label }}</small>
      <ul class="hs-ic-grants">
        <li v-for="(f, i) in g.list" :key="i"><img v-if="imageUrl(f.image)" :src="imageUrl(f.image)" alt="" /><div><b>{{ f.name }}<img v-if="f.actionType && imageUrl(ACTION_TYPES.find(t => t.id === f.actionType)?.icon)" class="hs-fd-act" :src="imageUrl(ACTION_TYPES.find(t => t.id === f.actionType)?.icon)" :alt="ACTION_TYPES.find(t => t.id === f.actionType)?.label" :title="ACTION_TYPES.find(t => t.id === f.actionType)?.label" /></b><p v-if="rechargeText(f)" class="hs-ic-rec"><img :src="uiIcon('Recharge_Icons')" alt="" />{{ rechargeText(f) }}</p><p v-if="f.text.trim()" v-html="renderTemplatesOnly(f.text)"></p></div></li>
      </ul>
    </div>
    <div v-if="spells.length" class="hs-ic-sect">
      <small><img :src="uiIcon('Spellbook_Icon')" alt="" />Magias</small>
      <ul class="hs-ic-grants">
        <li v-for="(sp, i) in spells" :key="i">
          <img v-if="imageUrl(sp.image)" :src="imageUrl(sp.image)" alt="" />
          <div><b>{{ sp.name }}</b><p>{{ [spellTypeLabel(sp), spellLine(sp)].filter(Boolean).join(' · ') }}</p><p v-if="rechargeText(sp)" class="hs-ic-rec"><img :src="uiIcon('Recharge_Icons')" alt="" />{{ rechargeText(sp) }}</p><p v-if="sp.description.trim()" v-html="renderTemplatesOnly(sp.description)"></p></div>
        </li>
      </ul>
    </div>
    <div v-if="resources.length" class="hs-ic-sect">
      <small><img :src="uiIcon('Recharge_Icons')" alt="" />Recursos</small>
      <ul class="hs-ic-grants">
        <li v-for="(r, i) in resources" :key="i"><img v-if="imageUrl(r.image)" :src="imageUrl(r.image)" alt="" /><div><b>{{ r.name }}</b><p v-if="resourceText(r)">{{ resourceText(r) }}</p><p v-if="r.text?.trim()" v-html="renderTemplatesOnly(r.text ?? '')"></p></div></li>
      </ul>
    </div>
  </div>
</template>

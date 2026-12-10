<script setup lang="ts">
// A ficha de uma magia no bloco, recolhida: só o ícone (Hub) e o nome. Ao abrir, uma ficha de magia
// simples, no formato do livro: o tipo em itálico, Ação (ação, ação bônus, reação ou movimento), Alcance,
// Componentes e Duração (um por linha; no Hub, lista com ícone, rótulo e valor, a área tirada do alcance
// e a marca de concentração), a descrição e "Em níveis superiores".
// O item que a concede e a recarga (só no Hub) vão junto do tipo.
import { imageUrl, uiIcon } from './images'
import { actionTypeOf, rechargeText, spellTypeLabel, type Spell } from './sheet'

const props = defineProps<{ spell: Spell; md: (s: string) => string; icons?: boolean; /** Item que concede a magia. */ source?: string }>()
const action = () => actionTypeOf(props.spell.actionType)
const rows = () => [
  { label: 'Alcance', value: props.spell.range },
  { label: 'Componentes', value: props.spell.components },
  { label: 'Duração', value: props.spell.duration },
].filter(r => r.value.trim())
// Área dentro do alcance, entre parênteses: "Pessoal (cone de 4,5 m)" → alcance "Pessoal", área "cone de 4,5 m".
const AREA_RE = /^(.*?)\s*\(([^()]*(?:cone|cubo|esfera|raio|linha|cilindro|quadrado|emana\w*|c[ií]rculo|hemisf\w*|cube|sphere|radius|line|cylinder)[^()]*)\)\s*$/i
const rangeParts = () => {
  const r = props.spell.range.trim(), m = AREA_RE.exec(r)
  return m ? { range: m[1].trim(), area: m[2].trim() } : { range: r, area: '' }
}
const concentration = () => /concentra/i.test(props.spell.duration)
/** Propriedades da magia no Hub, com ícone, rótulo e valor (como no cartão de item). */
const hubRows = () => {
  const { range, area } = rangeParts()
  return [
    { key: 'acao', icon: 'Recharge_Icons', label: 'Ação', value: action()?.label ?? '' },
    { key: 'alcance', icon: 'Range_Icon', label: 'Alcance', value: range },
    { key: 'area', icon: 'Aoe_Icon', label: 'Área', value: area },
    { key: 'comp', icon: 'Elixir_Icon', label: 'Componentes', value: props.spell.components.trim() },
    { key: 'dur', icon: 'Turn_Party_UI_Icon', label: 'Duração', value: props.spell.duration.trim() },
  ].filter(r => r.value)
}
</script>

<template>
  <details class="hs-spd" :data-label="spell.name.trim() || null">
    <summary>
      <img v-if="icons && imageUrl(spell.image)" class="hs-spd-ic" :src="imageUrl(spell.image)" alt="" />
      <b>{{ spell.name.trim() || 'Magia sem nome' }}</b>
      <img v-if="icons && action() && imageUrl(action()!.icon)" class="hs-fd-act" :src="imageUrl(action()!.icon)" :alt="action()!.label" :title="action()!.label" />
    </summary>
    <div class="hs-spc">
      <p class="hs-spc-type">
        <i>{{ [spellTypeLabel(spell), source].filter(Boolean).join(' · ') }}</i>
        <span v-if="icons && rechargeText(spell)" class="hs-sb-rech"><img :src="uiIcon('Recharge_Icons')" alt="" />{{ rechargeText(spell) }}</span>
      </p>
      <ul v-if="icons" class="hs-spc-props">
        <li v-for="r in hubRows()" :key="r.key" :class="{ 'hs-spc-conc': r.key === 'dur' && concentration() }">
          <img :src="uiIcon(r.icon)" alt="" /><span>{{ r.label }}</span>
          <b><img v-if="r.key === 'acao' && imageUrl(action()?.icon ?? '')" class="hs-fd-act hs-spc-act" :src="imageUrl(action()!.icon)" alt="" /><img v-if="r.key === 'dur' && concentration()" class="hs-spc-conc-ic" :src="uiIcon('Concentration_Icon')" alt="" title="Concentração" />{{ r.value }}</b>
        </li>
      </ul>
      <template v-else>
      <p v-if="action()" class="hs-spc-row"><b>Ação:</b> {{ action()!.label }}</p>
      <p v-for="r in rows()" :key="r.label" class="hs-spc-row"><b>{{ r.label }}:</b> {{ r.value }}</p>
      </template>
      <p v-if="spell.description.trim()" class="hs-spc-text" v-html="md(spell.description)"></p>
      <p v-if="spell.higherLevels.trim()" class="hs-spc-text"><b><i>Em níveis superiores.</i></b> <span v-html="md(spell.higherLevels)"></span></p>
    </div>
  </details>
</template>

<script setup lang="ts">
// Dados de regras na Wiki: o cabeçalho de Magia (tipo, tempo, alcance, componentes, duração, classes),
// de Classe (Dado de Vida, atributo, salvaguardas e as magias da lista, por nível) e de Talento
// (pré-requisito). `part="foot"` mostra o que vem depois do texto (Em níveis superiores) e a origem.
import { computed } from 'vue'
import PageIcon from './PageIcon.vue'
import FeatureDetails from './FeatureDetails.vue'
import { renderInline } from './markdown'
import { ABILITIES, spellLevelLabel, type Feature } from './sheet'
import { spellKind, type Grant } from './rules'
import type { Campaign, Page } from './types'

const props = defineProps<{ campaign: Campaign; page: Page; base: string; md: (s: string) => string; part: 'head' | 'foot' }>()
const p = computed(() => props.page)
const spellRows = computed(() => {
  const s = p.value.spell
  if (!s) return []
  const dur = s.concentration && !/concentra/i.test(s.duration) ? `Concentração, ${s.duration.charAt(0).toLowerCase()}${s.duration.slice(1)}` : s.duration
  return [['Tempo de Conjuração', s.castingTime], ['Alcance', s.range], ['Componentes', s.components], ['Duração', dur]].filter(([, v]) => v.trim())
})
// ---------- traços no formato da ficha (o que a ficha herda da página) ----------
const LIST_ACTION = { traits: undefined, actions: 'acao', bonusActions: 'bonus', reactions: 'reacao' } as const
const asFeature = (g: Grant): Feature => ({ name: g.name, text: g.text, image: g.image || p.value.image, recharge: g.recharge, charges: g.charges, actionType: LIST_ACTION[g.list] })
const inline = (s: string) => renderInline(s, props.campaign, x => `#${props.base}/${x.id}`)
const grantsHeading = computed(() => ({ raca: 'Traços Raciais', subraca: 'Traços da Sub-raça', antecedente: 'Característica', talento: 'Benefícios' } as Record<string, string>)[p.value.type] ?? 'Características')
/** As concessões por nível (classe e subclasse), cada uma com as suas opções logo abaixo. */
const grantGroups = computed(() => {
  const all = p.value.grants ?? []
  const main = all.filter(g => !g.option)
  const levels = [...new Set(main.map(g => g.level))].sort((a, b) => (a ?? 0) - (b ?? 0))
  return levels.map(lv => ({ level: lv, items: main.filter(g => g.level === lv).map(g => ({ g, options: all.filter(o => o.option && o.option === g.name) })) }))
})
const pagesOf = (ids: string[]) => ids.map(id => props.campaign.pages[id]).filter((x): x is Page => !!x)
const saves = computed(() => (p.value.cls?.saves ?? []).map(id => ABILITIES.find(a => a.id === id)?.label ?? id).join(', '))
/** Magias da classe, por nível. */
const classSpells = computed(() => {
  if (p.value.type !== 'classe') return []
  const all = Object.values(props.campaign.pages).filter(x => x.type === 'magia' && x.spell?.classes.includes(p.value.id))
  const levels = [...new Set(all.map(x => x.spell!.level))].sort((a, b) => a - b)
  return levels.map(lv => ({ lv, spells: all.filter(x => x.spell!.level === lv).sort((a, b) => a.title.localeCompare(b.title)) }))
})
</script>

<template>
  <template v-if="part === 'head'">
    <div v-if="p.spell" class="hs-rv hs-spc">
      <p class="hs-spc-type"><i>{{ spellKind(p.spell) }}</i></p>
      <p v-for="[l, v] in spellRows" :key="l" class="hs-spc-row"><b>{{ l }}:</b> {{ v }}</p>
      <p v-if="p.spell.classes.length" class="hs-spc-row"><b>Classes:</b>{{ ' ' }}
        <template v-for="(c, i) in pagesOf(p.spell.classes)" :key="c.id"><span v-if="i">, </span><RouterLink :to="`${base}/${c.id}`">{{ c.title }}</RouterLink></template>
      </p>
    </div>
    <div v-else-if="p.cls && (p.cls.hitDie || p.cls.primary || p.cls.saves.length)" class="hs-rv hs-spc">
      <p v-if="p.cls.hitDie" class="hs-spc-row"><b>Dado de Vida:</b> d{{ p.cls.hitDie }}</p>
      <p v-if="p.cls.primary" class="hs-spc-row"><b>Atributo principal:</b> {{ p.cls.primary }}</p>
      <p v-if="saves" class="hs-spc-row"><b>Salvaguardas:</b> {{ saves }}</p>
    </div>
    <div v-else-if="p.feat && (p.feat.prerequisite || p.feat.racial)" class="hs-rv hs-spc">
      <p v-if="p.feat.prerequisite" class="hs-spc-row"><b>Pré-requisito:</b> {{ p.feat.prerequisite }}</p>
      <p v-if="p.feat.racial" class="hs-spc-row"><i>Talento racial</i></p>
    </div>
  </template>
  <template v-else>
    <section v-if="grantGroups.length" class="hs-sect hs-rv-grants">
      <h3>{{ grantsHeading }}</h3>
      <template v-for="grp in grantGroups" :key="String(grp.level)">
        <h4 v-if="grp.level !== null && ['classe', 'subclasse'].includes(p.type)" class="hs-rv-lv">{{ grp.level }}º nível</h4>
        <div v-for="(it, i) in grp.items" :key="i" class="hs-rv-grant">
          <FeatureDetails :feature="asFeature(it.g)" :md="inline" :block="md" hub open />
          <div v-if="it.options.length" class="hs-rv-opts">
            <p class="hs-rv-opts-h">Opções ({{ it.options.length }}) — o personagem escolhe a sua</p>
            <FeatureDetails v-for="(o, j) in it.options" :key="j" :feature="{ ...asFeature(o), level: o.level !== it.g.level ? o.level : null }" :md="inline" :block="md" hub />
          </div>
        </div>
      </template>
    </section>
    <p v-if="p.spell?.higherLevels.trim()" class="hs-rv-higher"><b><i>Em níveis superiores.</i></b> <span v-html="md(p.spell.higherLevels)"></span></p>
    <section v-if="classSpells.length" class="hs-sect hs-rv-spells">
      <h3>Magias</h3>
      <dl>
        <div v-for="g in classSpells" :key="g.lv">
          <dt>{{ spellLevelLabel(g.lv) }}</dt>
          <dd><template v-for="(s, i) in g.spells" :key="s.id"><span v-if="i">, </span><RouterLink :to="`${base}/${s.id}`"><PageIcon class="hs-rv-ic" :page="s" />{{ s.title }}</RouterLink></template></dd>
        </div>
      </dl>
    </section>
    <p v-if="p.source" class="hs-rv-source">Fonte: {{ p.source }}</p>
  </template>
</template>

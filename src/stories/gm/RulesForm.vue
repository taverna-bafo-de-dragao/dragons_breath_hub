<script setup lang="ts">
// Campos de regras no gerenciador: livro de origem (raças, classes, antecedentes, talentos, magias,
// divindades) e os dados de Classe, Talento e Magia (rules.ts). Grava direto (setField no PageEditor).
import { computed, ref } from 'vue'
import { Plus, X } from 'lucide-vue-next'
import PagePicker from './PagePicker.vue'
import PageIcon from '../PageIcon.vue'
import { pagesOf } from '../model'
import { byTitle } from '../ui'
import { ABILITIES, SPELL_LEVELS, SPELL_SCHOOLS, spellLevelLabel } from '../sheet'
import { blankClass, blankFeat, blankSpellInfo, type ClassInfo, type FeatInfo, type SpellInfo } from '../rules'
import type { Campaign, Page } from '../types'
import type { PagePatch } from '../model'

const props = defineProps<{ campaign: Campaign; page: Page; hrefBase: string }>()
const emit = defineEmits<{ change: [patch: PagePatch] }>()

const cls = computed<ClassInfo>(() => props.page.cls ?? blankClass())
const feat = computed<FeatInfo>(() => props.page.feat ?? blankFeat())
const spell = computed<SpellInfo>(() => props.page.spell ?? blankSpellInfo())
const setCls = (p: Partial<ClassInfo>) => emit('change', { cls: { ...cls.value, ...p } })
const setFeat = (p: Partial<FeatInfo>) => emit('change', { feat: { ...feat.value, ...p } })
const setSpell = (p: Partial<SpellInfo>) => emit('change', { spell: { ...spell.value, ...p } })
const toggleSave = (id: string) => setCls({ saves: cls.value.saves.includes(id) ? cls.value.saves.filter(x => x !== id) : ABILITIES.map(a => a.id).filter(a => a === id || cls.value.saves.includes(a)) })

// classes que têm a magia
const pickingClass = ref(false)
const classPages = () => pagesOf(props.campaign).filter(p => p.type === 'classe').sort(byTitle)
const toggleClass = (id: string) => setSpell({ classes: spell.value.classes.includes(id) ? spell.value.classes.filter(x => x !== id) : [...spell.value.classes, id] })
const val = (e: Event) => (e.target as HTMLInputElement).value
</script>

<template>
  <fieldset class="hs-sf hs-rf">
    <legend>Regras</legend>
    <div class="hs-fields">
      <label class="grow"><span>Livro de origem</span><input :value="page.source ?? ''" type="text" placeholder="Ex.: SRD 5.1, Xanathar's Guide to Everything" @change="emit('change', { source: val($event) })" /></label>
    </div>

    <div v-if="page.type === 'classe'" class="hs-fields">
      <label>
        <span>Dado de Vida</span>
        <select :value="cls.hitDie ?? ''" @change="setCls({ hitDie: Number(val($event)) || null })">
          <option value="">—</option>
          <option v-for="d in [6, 8, 10, 12]" :key="d" :value="d">d{{ d }}</option>
        </select>
      </label>
      <label class="grow"><span>Atributo principal</span><input :value="cls.primary" type="text" placeholder="Ex.: Força ou Destreza" @change="setCls({ primary: val($event) })" /></label>
      <div class="hs-pf-row full">
        <span class="hs-pf-lbl">Salvaguardas</span>
        <div class="hs-chips" role="group" aria-label="Salvaguardas">
          <button v-for="a in ABILITIES" :key="a.id" type="button" class="chip" :class="{ on: cls.saves.includes(a.id) }" :aria-pressed="cls.saves.includes(a.id)" @click="toggleSave(a.id)">{{ a.label }}</button>
        </div>
      </div>
    </div>

    <div v-if="page.type === 'talento'" class="hs-fields">
      <label class="grow"><span>Pré-requisito</span><input :value="feat.prerequisite" type="text" placeholder="Ex.: Força 13 ou mais" @change="setFeat({ prerequisite: val($event) })" /></label>
      <label class="hs-check"><input type="checkbox" :checked="feat.racial" @change="setFeat({ racial: ($event.target as HTMLInputElement).checked })" /><span>Talento racial</span></label>
    </div>

    <template v-if="page.type === 'magia'">
      <div class="hs-fields">
        <label>
          <span>Nível</span>
          <select :value="spell.level" @change="setSpell({ level: Number(val($event)) })">
            <option v-for="n in SPELL_LEVELS" :key="n" :value="n">{{ spellLevelLabel(n) }}</option>
          </select>
        </label>
        <label>
          <span>Escola</span>
          <select :value="spell.school" @change="setSpell({ school: val($event) })">
            <option value="">—</option>
            <option v-for="s in SPELL_SCHOOLS" :key="s.id" :value="s.id">{{ s.label }}</option>
          </select>
        </label>
        <label class="hs-check"><input type="checkbox" :checked="spell.ritual" @change="setSpell({ ritual: ($event.target as HTMLInputElement).checked })" /><span>Ritual</span></label>
        <label class="hs-check"><input type="checkbox" :checked="spell.concentration" @change="setSpell({ concentration: ($event.target as HTMLInputElement).checked })" /><span>Concentração</span></label>
      </div>
      <div class="hs-fields">
        <label class="grow"><span>Tempo de conjuração</span><input :value="spell.castingTime" type="text" placeholder="1 ação" @change="setSpell({ castingTime: val($event) })" /></label>
        <label class="grow"><span>Alcance</span><input :value="spell.range" type="text" placeholder="18 metros" @change="setSpell({ range: val($event) })" /></label>
        <label class="grow"><span>Componentes</span><input :value="spell.components" type="text" placeholder="V, S, M (…)" @change="setSpell({ components: val($event) })" /></label>
        <label class="grow"><span>Duração</span><input :value="spell.duration" type="text" placeholder="Instantânea" @change="setSpell({ duration: val($event) })" /></label>
      </div>
      <div class="hs-pf-row full">
        <span class="hs-pf-lbl">Classes</span>
        <ul class="hs-pf-chips">
          <li v-for="id in spell.classes" :key="id" class="chip">
            <PageIcon v-if="campaign.pages[id]" class="hs-chip-ic" :page="campaign.pages[id]" /><RouterLink :to="`${hrefBase}/${id}`">{{ campaign.pages[id]?.title ?? id }}</RouterLink>
            <button type="button" :aria-label="`Remover ${campaign.pages[id]?.title ?? id}`" @click="toggleClass(id)"><X :size="12" /></button>
          </li>
          <li v-if="!classPages().length" class="hs-meta">Nenhuma página de Classe ainda.</li>
          <li v-else><button type="button" class="btn ghost sm" @click="pickingClass = true"><Plus :size="14" /> Classe</button></li>
        </ul>
      </div>
      <label class="full"><span>Em níveis superiores</span><textarea :value="spell.higherLevels" rows="2" class="inp" @change="setSpell({ higherLevels: val($event) })"></textarea></label>
      <PagePicker v-if="pickingClass" title="Classes" :pages="classPages()" :selected="spell.classes" @toggle="toggleClass" @close="pickingClass = false" />
    </template>
  </fieldset>
</template>

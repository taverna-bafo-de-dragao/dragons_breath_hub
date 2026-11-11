<script setup lang="ts">
// Efeito especial de uma carta: nome, ativador, contínuo, forma de alvo e a lista de efeitos
// (cada um com os parâmetros do seu tipo), com os mesmos ícones da carta no jogo.
import { computed } from 'vue'
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-vue-next'
import { TARGET_SHAPE_LABELS, TRIGGER_TYPE_LABELS } from '../engine/enums'
import type { CardEffectData, EffectDefinitionData } from '../engine/types'
import { describeDefinition, describeEffect } from '../engine/effects'
import { CARDS } from '../play/setup'
import GameIcon from '../GameIcon.vue'
import Field from './Field.vue'
import { CREATURE_OPTIONS, EFFECT_FIELD_ICONS, EFFECT_FIELD_OPTIONS, EFFECT_ICON, EFFECT_LABELS, EFFECT_TEMPLATES, OPTIONS, filterValueIcon, filterValueOptions, type FieldSpec, FILTER_LABELS } from './schema'

const props = defineProps<{ def: EffectDefinitionData }>()
const lookup = (id: string) => CARDS.get(id)

const DEF_FIELDS: FieldSpec[] = [
  { key: 'display_name', label: 'Nome do efeito', kind: 'text' },
  { key: 'trigger', label: 'Ativador', kind: 'select', options: OPTIONS.trigger, icon: (v: number) => TRIGGER_TYPE_LABELS[v] },
  { key: 'continuous', label: 'Contínuo (aura)', kind: 'bool' },
]
const PATTERN_FIELDS: FieldSpec[] = [
  { key: 'shape', label: 'Forma', kind: 'select', options: OPTIONS.shape, icon: (v: number) => TARGET_SHAPE_LABELS[v] },
  { key: 'side', label: 'Lado', kind: 'select', options: OPTIONS.side },
  { key: 'radius', label: 'Raio / alcance', kind: 'number', min: 0 },
  { key: 'max_targets', label: 'Alvos (-1 = todos)', kind: 'number', min: -1 },
  { key: 'can_target_summoner', label: 'Pode atingir o invocador', kind: 'bool' },
  { key: 'filter', label: 'Filtro', kind: 'select', options: OPTIONS.filter, icon: (v: number) => `Filtro: ${FILTER_LABELS[v]}` },
]
const filterValueSpec = computed<FieldSpec>(() => {
  const f = props.def.pattern?.filter ?? 0
  const opts = filterValueOptions(f)
  return opts ? { key: 'filter_value', label: 'Valor do filtro', kind: 'select', options: opts, icon: filterValueIcon(f) } : { key: 'filter_value', label: 'Valor do filtro', kind: 'number' }
})

/** Campos de um efeito, pelos próprios dados (menos $class e a referência de criatura). */
function effectFields(e: CardEffectData): FieldSpec[] {
  return Object.entries(e).filter(([k]) => k !== '$class' && k !== 'creature').map(([key, v]) => {
    if (EFFECT_FIELD_OPTIONS[key]) return { key, label: key, kind: 'select', options: EFFECT_FIELD_OPTIONS[key], icon: EFFECT_FIELD_ICONS[key] } as FieldSpec
    if (typeof v === 'boolean') return { key, label: key, kind: 'bool' } as FieldSpec
    return { key, label: key, kind: 'number' } as FieldSpec
  })
}
const creatureRef = (e: CardEffectData) => ((e as any).creature?.$ref ?? '') as string
const setCreature = (e: CardEffectData, id: string) => { (e as any).creature = id ? { $ref: id } : null }
const effectIcon = (e: CardEffectData) => EFFECT_ICON[e.$class]?.(e) ?? 'Buff'
const templateIcon = (cls: string) => (EFFECT_TEMPLATES[cls] ? effectIcon(EFFECT_TEMPLATES[cls]) : 'Buff')

const add = (cls: string) => { props.def.effects.push(JSON.parse(JSON.stringify(EFFECT_TEMPLATES[cls]))) }
const remove = (i: number) => { props.def.effects.splice(i, 1) }
const move = (i: number, d: number) => {
  const j = i + d
  if (j < 0 || j >= props.def.effects.length) return
  const list = props.def.effects
  ;[list[i], list[j]] = [list[j], list[i]]
}
const summary = computed(() => {
  try { return describeDefinition(props.def, lookup) } catch { return '' }
})
const line = (e: CardEffectData) => { try { return describeEffect(e, lookup) } catch { return '' } }
</script>

<template>
  <div class="me">
    <p v-if="summary" class="me-summary"><GameIcon :name="TRIGGER_TYPE_LABELS[def.trigger]" :size="16" /> {{ summary }}</p>
    <div class="mgrid">
      <Field v-for="s in DEF_FIELDS" :key="s.key" :obj="(def as any)" :spec="s" />
    </div>
    <h4>Forma de alvo</h4>
    <div v-if="def.pattern" class="mgrid">
      <Field v-for="s in PATTERN_FIELDS" :key="s.key" :obj="(def.pattern as any)" :spec="s" />
      <Field :obj="(def.pattern as any)" :spec="filterValueSpec" />
    </div>
    <h4>Efeitos</h4>
    <div v-for="(e, i) in def.effects" :key="i" class="me-fx">
      <template v-if="e">
        <header>
          <GameIcon :name="effectIcon(e)" :size="20" />
          <b>{{ EFFECT_LABELS[e.$class] ?? e.$class }}</b>
          <small>{{ line(e) }}</small>
          <span class="me-tools">
            <button title="Subir" @click="move(i, -1)"><ArrowUp :size="14" /></button>
            <button title="Descer" @click="move(i, 1)"><ArrowDown :size="14" /></button>
            <button title="Remover" @click="remove(i)"><Trash2 :size="14" /></button>
          </span>
        </header>
        <div class="mgrid">
          <Field v-for="s in effectFields(e)" :key="s.key" :obj="(e as any)" :spec="s" />
          <label v-if="e.$class === 'SummonEffect'" class="mf">
            <span class="mf-label"><GameIcon name="Invocar" :size="13" />Criatura invocada</span>
            <select :value="creatureRef(e)" @change="setCreature(e, ($event.target as HTMLSelectElement).value)">
              <option value="">—</option>
              <option v-for="o in CREATURE_OPTIONS" :key="o.id" :value="o.id">{{ o.label }}</option>
            </select>
          </label>
        </div>
      </template>
    </div>
    <div class="me-add">
      <Plus :size="14" /> Adicionar efeito:
      <button v-for="(label, cls) in EFFECT_LABELS" :key="cls" :disabled="!EFFECT_TEMPLATES[cls]" @click="add(cls as string)"><GameIcon :name="templateIcon(cls as string)" :size="13" /> {{ label }}</button>
    </div>
  </div>
</template>

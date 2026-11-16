<script setup lang="ts">
// Efeito especial de uma carta: nome, ativador, contínuo, forma de alvo e a lista de efeitos
// (cada um com os parâmetros do seu tipo), com os mesmos ícones da carta no jogo.
import { computed } from 'vue'
import { TARGET_SHAPE_LABELS, TRIGGER_TYPE_LABELS } from '../engine/enums'
import type { EffectDefinitionData } from '../engine/types'
import { describeDefinition } from '../engine/effects'
import { CARDS } from '../play/setup'
import GameIcon from '../GameIcon.vue'
import Field from './Field.vue'
import EffectList from './EffectList.vue'
import { OPTIONS, filterValueIcon, filterValueOptions, type FieldSpec, FILTER_LABELS } from './schema'

const props = defineProps<{ def: EffectDefinitionData }>()
const lookup = (id: string) => CARDS.get(id)

const DEF_FIELDS: FieldSpec[] = [
  { key: 'display_name', label: 'Nome do efeito', kind: 'text' },
  { key: 'trigger', label: 'Ativador', kind: 'select', options: OPTIONS.trigger, icon: (v: number) => TRIGGER_TYPE_LABELS[v] },
  { key: 'continuous', label: 'Contínuo (aura)', kind: 'bool' },
  { key: 'cumulative', label: 'Cumulativo', kind: 'bool', hint: 'Alvo Único com mais de um alvo: o mesmo alvo pode ser escolhido várias vezes, e cada vez aplica os efeitos de novo' },
]
const PATTERN_FIELDS: FieldSpec[] = [
  { key: 'shape', label: 'Forma', kind: 'select', options: OPTIONS.shape, icon: (v: number) => TARGET_SHAPE_LABELS[v] },
  { key: 'side', label: 'Lado', kind: 'select', options: OPTIONS.side },
  { key: 'radius', label: 'Raio', kind: 'number', min: 0, hint: 'tamanho da área' },
  { key: 'range', label: 'Alcance', kind: 'number', min: -1, hint: 'até quantas casas pode ser mirado (-1 = sem limite; 0 = magia: qualquer casa; criatura: o raio)' },
  { key: 'max_targets', label: 'Alvos (-1 = todos)', kind: 'number', min: -1 },
  { key: 'can_target_summoner', label: 'Pode atingir o invocador', kind: 'bool' },
  { key: 'filter', label: 'Filtro', kind: 'select', options: OPTIONS.filter, icon: (v: number) => `Filtro: ${FILTER_LABELS[v]}` },
]
const filterValueSpec = computed<FieldSpec>(() => {
  const f = props.def.pattern?.filter ?? 0
  const opts = filterValueOptions(f)
  return opts ? { key: 'filter_value', label: 'Valor do filtro', kind: 'select', options: opts, icon: filterValueIcon(f) } : { key: 'filter_value', label: 'Valor do filtro', kind: 'number' }
})

const summary = computed(() => {
  try { return describeDefinition(props.def, lookup) } catch { return '' }
})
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
    <EffectList :effects="def.effects" />
  </div>
</template>

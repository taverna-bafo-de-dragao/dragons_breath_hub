<script setup lang="ts">
// Uma lista de efeitos para editar (cada um com os parâmetros do seu tipo): a do efeito especial de
// uma carta e a de cada região do Ambiente de um cenário. A lista é editada no lugar.
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-vue-next'
import type { CardEffectData } from '../engine/types'
import { describeEffect } from '../engine/effects'
import { CARDS } from '../play/setup'
import GameIcon from '../GameIcon.vue'
import Field from './Field.vue'
import { CREATURE_OPTIONS, EFFECT_FIELD_ICONS, EFFECT_FIELD_OPTIONS, EFFECT_ICON, EFFECT_LABELS, EFFECT_TEMPLATES, type FieldSpec } from './schema'

const props = defineProps<{ effects: (CardEffectData | null)[] }>()
const lookup = (id: string) => CARDS.get(id)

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

const add = (cls: string) => { props.effects.push(JSON.parse(JSON.stringify(EFFECT_TEMPLATES[cls]))) }
const remove = (i: number) => { props.effects.splice(i, 1) }
const move = (i: number, d: number) => {
  const j = i + d
  if (j < 0 || j >= props.effects.length) return
  const list = props.effects
  ;[list[i], list[j]] = [list[j], list[i]]
}
const line = (e: CardEffectData) => { try { return describeEffect(e, lookup) } catch { return '' } }
</script>

<template>
  <div>
    <div v-for="(e, i) in effects" :key="i" class="me-fx">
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

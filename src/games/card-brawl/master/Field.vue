<script setup lang="ts">
// Um campo do editor do Mestre, ligado a obj[spec.key].
import type { FieldSpec } from './schema'
import GameIcon from '../GameIcon.vue'

const props = defineProps<{ obj: Record<string, any>; spec: FieldSpec }>()
const num = (v: string) => (v === '' ? 0 : Number(v))
const setPath = (v: string) => { props.obj[props.spec.key] = v.trim() === '' ? null : v.trim() }
</script>

<template>
  <label class="mf" :class="'mf-' + spec.kind">
    <span class="mf-label"><GameIcon v-if="spec.labelIcon" :name="spec.labelIcon" :size="13" />{{ spec.label }}<small v-if="spec.hint"> · {{ spec.hint }}</small></span>
    <input v-if="spec.kind === 'text'" v-model="obj[spec.key]" type="text" />
    <textarea v-else-if="spec.kind === 'textarea'" v-model="obj[spec.key]" rows="3"></textarea>
    <input v-else-if="spec.kind === 'number'" type="number" :min="spec.min" :max="spec.max" :value="obj[spec.key]" @input="obj[spec.key] = num(($event.target as HTMLInputElement).value)" />
    <input v-else-if="spec.kind === 'bool'" v-model="obj[spec.key]" type="checkbox" />
    <span v-else-if="spec.kind === 'select'" class="mf-pick">
      <GameIcon v-if="spec.icon" :name="spec.icon(obj[spec.key])" :size="18" />
      <select :value="obj[spec.key]" @change="obj[spec.key] = Number(($event.target as HTMLSelectElement).value)">
        <option v-for="o in spec.options" :key="o.value" :value="o.value">{{ o.label }}</option>
      </select>
    </span>
    <input v-else-if="spec.kind === 'path'" type="text" :value="obj[spec.key] ?? ''" placeholder="res://… (vazio = nenhum)" @change="setPath(($event.target as HTMLInputElement).value)" />
  </label>
</template>

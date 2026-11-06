<script setup>
// Atributos em barras laterais: uma linha por atributo, cada uma um input range de 1 a 12 com linha
// fina e as marcações 4, 6, 8, 10 e 12 destacadas com o ícone do dado de dano daquela faixa,
// em cima da linha. O valor fica ao lado do nome, não no range.
// Só edita quando `editable` (criação por pontos); fora disso o range é só leitura.
// Usado na construção da ficha e na aba Atributos. Slots: #side (à direita) e #below (embaixo da
// barra; vai para a mesma linha quando o painel é largo, por container query).
import { nextTick } from 'vue'
import MdiIcon from '../../../components/MdiIcon.vue'
import DieIcon from './DieIcon.vue'
import { ATTRS } from '../lib/sheets.js'

const props = defineProps({
  values: { type: Object, required: true },   // valor atual de cada atributo
  perm: { type: Object, default: null },      // valor permanente (mostra o que o Abalo tirou ou o Impulso somou)
  creation: { type: Boolean, default: false }, // na criação o teto é 8
  editable: { type: Boolean, default: false }
})
const emit = defineEmits(['set'])
const MIN = 1, MAX = 12
const MARKS = [4, 6, 8, 10, 12]
// posição no range (o centro do polegar vai de MIN a MAX)
const pos = v => (Math.max(MIN, Math.min(MAX, Number(v) || 0)) - MIN) / (MAX - MIN)
const at = v => ({ left: `calc(var(--th) / 2 + (100% - var(--th)) * ${pos(v)})` })
const lost = a => props.perm ? Math.max(0, props.perm[a] - props.values[a]) : 0
const gain = a => props.perm ? Math.max(0, props.values[a] - props.perm[a]) : 0
// o pai decide se aceita; depois o range volta a mostrar o valor de verdade (teto de 8 na criação etc.)
const set = (a, e) => {
  const v = Number(e.target.value)
  if (!(props.creation && v > 8)) emit('set', a, v)
  nextTick(() => { e.target.value = Math.max(MIN, props.values[a]) })
}
</script>

<template>
  <div class="hp-bars-wrap"><div class="hp-bars" :class="{ creation, editable, 'has-below': !!$slots.below }">
    <div v-if="$slots['side-head']" class="hp-bars-axis" aria-hidden="true">
      <span></span><span class="hp-bars-scale-h">1 a 12</span><span class="hp-bars-side-h"><slot name="side-head" /></span>
    </div>
    <div v-for="a in ATTRS" :key="a.id" class="hp-bar-row" :class="{ zero: !values[a.id] }" :style="{ '--c': a.color }">
      <span class="hp-bars-lbl"><MdiIcon :name="a.icon" :size="18" /><b>{{ a.name }}</b><span class="hp-bars-val">{{ values[a.id] }}</span></span>
      <div class="hp-range" :style="{ '--p': pos(values[a.id] - gain(a.id)), '--pv': pos(values[a.id]), '--pp': perm ? pos(perm[a.id]) : pos(values[a.id]) }">
        <span class="hp-range-line" aria-hidden="true">
          <i class="hp-range-fill"></i>
          <i v-if="gain(a.id)" class="hp-range-gain"></i>
          <i v-if="lost(a.id)" class="hp-range-lost"></i>
        </span>
        <span v-for="k in MARKS" :key="k" class="hp-mark" :class="{ on: values[a.id] >= k, cap: creation && k === 8 }" :style="at(k)" :title="'Até ' + k + ': d' + k">
          <DieIcon :n="k" :size="16" />
        </span>
        <input type="range" :min="MIN" :max="MAX" step="1" :value="Math.max(MIN, values[a.id])" :disabled="!editable" :aria-label="a.name" @input="e => set(a.id, e)" />
      </div>
      <span class="hp-bars-side"><slot name="side" :a="a" /></span>
      <div v-if="$slots.below" class="hp-bars-below"><slot name="below" :a="a" /></div>
    </div>
  </div></div>
</template>

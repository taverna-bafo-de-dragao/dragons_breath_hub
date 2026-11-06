<script setup>
// Desenho do Bostil sobre o mapa real dos estados, comum ao Mapa do Bostil (livro) e ao Mapa de Apuração.
// O contorno de destaque (passar o mouse, foco, seleção em branco) e as Fronteiras Fechadas são desenhados
// numa camada por cima de todos os estados, para o vizinho não cobrir a borda. Fora do mapa ficam três
// botões: Internet (esquerda), Distrito Federal (canto superior direito, o mesmo Território do estado) e
// Exterior (direita).
//   fillOf(code) → cor ou null (null: cor da região, ou neutro com `neutral`); code inclui 'NET'
//   ghostOf(code) → cor ou null: Território que a Internet vai converter (mesma cor, apagada)
//   closed / voided: { UF: true } — Fronteiras Fechadas (borda tracejada) / Urnas Anuladas (Urnas riscadas)
//   dist: { UF: n } — distância em Viagens a partir do selecionado
import { ref, computed, onMounted, nextTick } from 'vue'
import { territories } from '../lib/book.js'
import { STATES, VIEWBOX } from '../lib/brasil-map.js'

const props = defineProps({
  fillOf: { type: Function, default: () => null },
  ghostOf: { type: Function, default: () => null },
  neutral: Boolean,
  selected: { type: String, default: null },
  closed: { type: Object, default: () => ({}) },
  voided: { type: Object, default: () => ({}) },
  dist: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['pick', 'clear'])

const REG_CLS = { Norte: 'norte', Nordeste: 'nordeste', 'Centro-Oeste': 'centro', Sudeste: 'sudeste', Sul: 'sul', 'Distrito Federal': 'df', Exterior: 'ext' }
const states = territories.filter(t => STATES[t.code])
const hasEx = territories.some(t => t.code === 'EX')
// área de desenho um pouco maior que o mapa: siglas do litoral à direita e os botões fora do mapa
const VB = (([x, y, w, h]) => `${x - 10} ${y - 10} ${w + 80} ${h + 20}`)(VIEWBOX.split(' ').map(Number))
const MARKS = [
  { code: 'NET', x: 40, y: 575, ic: '@', name: 'Internet', reg: 'net', title: 'Internet · sem Território nem Urna' },
  { code: 'DF', x: 610, y: 32, ic: 'DF', name: 'Brasília', reg: 'df', title: 'Distrito Federal · 1 Urna · só se conquista com Articular' },
  ...(hasEx ? [{ code: 'EX', x: 610, y: 575, ic: '✈', name: 'Exterior', reg: 'ext', title: 'Exterior · 1 Urna · só se chega por Articular ou Fugir pro Exterior' }] : [])
]
// estados pequenos: a sigla vai para fora, ligada por uma linha
const OUTSIDE = { DF: [-46, -10], SE: [38, 10], AL: [42, 0], PB: [44, -4], RN: [40, -14], PE: [52, 6], ES: [38, 8], RJ: [36, 22] }

// centro de cada estado (getBBox depois de montar)
const svgEl = ref(null)
const centers = ref({})
onMounted(async () => {
  await nextTick()
  const c = {}
  for (const p of svgEl.value?.querySelectorAll('path[data-code]') || []) {
    const b = p.getBBox()
    c[p.dataset.code] = { x: b.x + b.width / 2, y: b.y + b.height / 2 }
  }
  // ajustes finos onde o centro do retângulo cai fora do estado
  const NUDGE = { MA: [-8, 6], BA: [8, 4], MG: [0, 6], PA: [0, 10], GO: [-6, 4], SC: [6, 0], RS: [6, -6] }
  for (const [k, [dx, dy]] of Object.entries(NUDGE)) if (c[k]) { c[k].x += dx; c[k].y += dy }
  centers.value = c
})
const labelPos = code => {
  const c = centers.value[code]
  if (!c) return null
  const o = OUTSIDE[code]
  return o ? { x: c.x + o[0], y: c.y + o[1], from: c } : { x: c.x, y: c.y }
}

// destaque: passar o mouse ou foco do teclado, e a seleção (branca)
const hover = ref(null)
const outline = computed(() => [...new Set([props.selected, hover.value].filter(c => c && STATES[c]))])
// cor: dono (cheia) › projeção da Internet (apagada) › neutro ou região
const paint = code => {
  const f = props.fillOf(code)
  if (f) return { cls: 'owned', style: { fill: f } }
  const g = props.ghostOf(code)
  // projeção: a cor do Hipotético clareada (misturada com branco) e quase transparente
  if (g) return { cls: 'ghost', style: { fill: `color-mix(in srgb, ${g} 30%, #ffffff)` } }
  return { cls: props.neutral ? 'neutral' : null, style: null }
}
const stateClass = t => { const p = paint(t.code); return [p.cls || 'r-' + REG_CLS[t.regiao], { on: props.selected === t.code }] }
const pick = code => emit('pick', code)
// clique no fundo do mapa (fora de um Território ou dos botões): tira a seleção
const onBackground = e => { if (!e.target.closest('[data-code], .hp-mapmark')) emit('clear') }
</script>

<template>
  <svg ref="svgEl" class="hp-map-svg" :class="{ neutral }" :viewBox="VB" role="group" aria-label="Mapa do Bostil" @click="onBackground">
    <g class="hp-map-states">
      <path v-for="t in states" :key="t.code" :d="STATES[t.code]" :data-code="t.code" class="hp-st" :class="stateClass(t)" :style="paint(t.code).style"
        tabindex="0" role="button" :aria-pressed="selected === t.code" :aria-label="`${t.nome}, ${t.regiao}, ${t.urnas} Urna${t.urnas > 1 ? 's' : ''}`"
        @click="pick(t.code)" @keydown.enter.prevent="pick(t.code)" @keydown.space.prevent="pick(t.code)"
        @mouseenter="hover = t.code" @mouseleave="hover = null" @focus="hover = t.code" @blur="hover = null">
        <title>{{ t.nome }} · {{ t.regiao }} · {{ t.urnas }} Urna{{ t.urnas > 1 ? 's' : '' }}</title>
      </path>
    </g>
    <!-- por cima de todos: Fronteiras Fechadas e o contorno de destaque -->
    <g class="hp-map-over" aria-hidden="true">
      <path v-for="(v, c) in closed" v-show="v && STATES[c]" :key="'f' + c" :d="STATES[c]" class="hp-st-closed" />
      <path v-for="c in outline" :key="'o' + c" :d="STATES[c]" class="hp-st-outline" :class="{ sel: c === selected }" />
    </g>
    <!-- siglas, Urnas e distância -->
    <g class="hp-map-labels" aria-hidden="true">
      <template v-for="t in states" :key="'l' + t.code">
        <g v-if="labelPos(t.code)" class="hp-lbl" :class="{ on: selected === t.code, out: !!labelPos(t.code).from }">
          <line v-if="labelPos(t.code).from" :x1="labelPos(t.code).from.x" :y1="labelPos(t.code).from.y" :x2="labelPos(t.code).x" :y2="labelPos(t.code).y" class="hp-lbl-line" />
          <text :x="labelPos(t.code).x" :y="labelPos(t.code).y" class="hp-lbl-code">{{ t.code }}</text>
          <g class="hp-lbl-urnas" :class="{ void: voided[t.code] }"><circle v-for="n in t.urnas" :key="n" :cx="labelPos(t.code).x - (t.urnas - 1) * 3.5 + (n - 1) * 7" :cy="labelPos(t.code).y + 10" r="2.3" />
            <line v-if="voided[t.code]" :x1="labelPos(t.code).x - t.urnas * 3.5 - 3" :y1="labelPos(t.code).y + 10" :x2="labelPos(t.code).x + t.urnas * 3.5 + 3" :y2="labelPos(t.code).y + 10" class="hp-void-line" /></g>
          <g v-if="dist[t.code] > 0" class="hp-lbl-dist">
            <circle :cx="labelPos(t.code).x + 15" :cy="labelPos(t.code).y - 12" r="8" />
            <text :x="labelPos(t.code).x + 15" :y="labelPos(t.code).y - 12">{{ dist[t.code] }}</text>
          </g>
        </g>
      </template>
    </g>
    <!-- botões fora do mapa: Internet, Distrito Federal e Exterior -->
    <g v-for="m in MARKS" :key="m.code" class="hp-mapmark" :class="['hp-mk-' + m.reg, { on: selected === m.code }]" tabindex="0" role="button"
      :aria-pressed="selected === m.code" :aria-label="m.title" @click="pick(m.code)" @keydown.enter.prevent="pick(m.code)" @keydown.space.prevent="pick(m.code)">
      <title>{{ m.title }}</title>
      <circle :cx="m.x" :cy="m.y" r="26" :class="[paint(m.code).cls || 'r-' + m.reg, { closed: closed[m.code] }]" :style="paint(m.code).style" />
      <text :x="m.x" :y="m.y - 2" class="hp-mapmark-ic">{{ m.ic }}</text>
      <text :x="m.x" :y="m.y + 13" class="hp-mapmark-name">{{ m.name }}</text>
    </g>
  </svg>
</template>

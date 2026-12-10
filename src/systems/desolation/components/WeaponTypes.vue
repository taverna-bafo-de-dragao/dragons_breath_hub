<script setup>
// :::tiposdearma — os 8 Tipos de arma de fogo (Cap. 10) em fichas, com os mesmos ícones
// da tela Construir. Os valores vêm de lib/firearms.js, a mesma fonte usada nos cálculos.
import MdiIcon from '../../../components/MdiIcon.vue'
import { TYPES } from '../lib/firearms.js'
import { PROP_ICON } from '../lib/terms.js'

defineProps({ node: { type: Object, default: null } })
const sg = n => n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0'
const rows = t => [
  ['Alcance', `${t.range[0]}–${t.range[1]} m`, PROP_ICON.Alcance],
  ['Dados', t.dice, 'dice-multiple'],
  ['Ameaça', t.threat, 'clover'],
  ['Crítico', '×' + t.crit, PROP_ICON.Recuo],
  ['Precisão', sg(t.prec), PROP_ICON.Precisão],
  ['Perfuração', sg(t.vel), PROP_ICON.Perfuração],
  ['Ruído', t.noise, PROP_ICON.Estrondo],
  ['Peso', t.weight, PROP_ICON.Peso],
  ['Tamanho', t.size, PROP_ICON.Tamanho],
  ['Confiabilidade', sg(t.conf), PROP_ICON.Confiabilidade]
]
</script>

<template>
  <div class="wt-grid">
    <article v-for="t in TYPES" :key="t.id" class="wt-card">
      <header>
        <h4>{{ t.id }}</h4>
        <span class="wt-hands">{{ t.size <= 2 ? 'Uma mão' : 'Duas mãos' }}</span>
      </header>
      <p class="wt-desc">{{ t.desc }}</p>
      <dl class="wt-stats">
        <div v-for="[l, v, ic] in rows(t)" :key="l" :class="{ wide: l === 'Alcance' || l === 'Confiabilidade' }">
          <dt><MdiIcon :name="ic" :size="14" />{{ l }}</dt><dd>{{ v }}</dd>
        </div>
      </dl>
    </article>
  </div>
</template>

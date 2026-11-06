<script setup>
// :::tiposbrancos — os Tipos de arma branca (Cap. 10) em fichas, com os ícones das propriedades.
// Os valores vêm de lib/melee.js, a mesma fonte usada na tela Construir.
import MdiIcon from '../../../components/MdiIcon.vue'
import { MTYPES } from '../lib/melee.js'
import { PROP_ICON } from '../lib/terms.js'

defineProps({ node: { type: Object, default: null } })
const sg = n => n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0'
const rows = t => [
  ['Dano', `1d${t.die} ${t.dmg}`, 'sword'],
  ['Ameaça', 20 - t.prec, 'clover'],
  ['Crítico', '×' + t.crit, PROP_ICON.Recuo],
  ['Precisão', sg(t.prec), PROP_ICON.Precisão],
  ['Peso', t.weight, PROP_ICON.Peso],
  ['Tamanho', t.size, PROP_ICON.Tamanho],
  ['Confiabilidade', sg(t.conf), PROP_ICON.Confiabilidade],
  ['Arremesso', t.thrown ? `${t.thrown[0]}/${t.thrown[1]} m` : '—', PROP_ICON.Alcance]
]
</script>

<template>
  <div class="wt-grid">
    <article v-for="t in MTYPES" :key="t.id" class="wt-card">
      <header>
        <h4>{{ t.id }}</h4>
        <span class="wt-hands">{{ t.size <= 2 ? 'Uma mão' : 'Duas mãos' }}</span>
      </header>
      <p class="wt-desc">{{ t.desc }}</p>
      <dl class="wt-stats">
        <div v-for="[l, v, ic] in rows(t)" :key="l" :class="{ wide: l === 'Dano' }">
          <dt><MdiIcon :name="ic" :size="14" />{{ l }}</dt><dd>{{ v }}</dd>
        </div>
      </dl>
    </article>
  </div>
</template>

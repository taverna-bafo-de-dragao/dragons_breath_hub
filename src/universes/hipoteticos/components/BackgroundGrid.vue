<script setup>
// Bloco :::backgrounds — os 12 Backgrounds de uma Facção como cartões com retrato,
// d12, bônus, Talento e roast; filtráveis pelo atributo do bônus.
import { ref, computed } from 'vue'
import { splitByH3 } from '../../../core/render.js'
import { asset } from '../../../core/universe.js'
import MdiIcon from '../../../components/MdiIcon.vue'
import { ATTR, ATTRS } from '../lib/terms.js'

const props = defineProps({ node: { type: Object, required: true } })
const cards = computed(() => splitByH3(props.node.children).filter(g => g.head).map(g => {
  const ps = g.blocks.filter(b => b.t === 'p')
  const attr = ps[0]?.md.replace(/^\+1\s+/, '').trim()
  return { head: g.head, img: g.head.attrs.img, d: g.head.attrs.d, attr, talent: ps[1]?.html, roast: ps[2]?.html }
}))
const filter = ref(null)
const shown = c => !filter.value || c.attr === filter.value
</script>

<template>
  <div class="hp-bgs">
    <div class="hp-bg-filter" role="group" aria-label="Filtrar pelo atributo do bônus">
      <button type="button" :class="{ on: !filter }" @click="filter = null">Todos</button>
      <button v-for="a in ATTRS" :key="a" type="button" :class="{ on: filter === a }" :style="{ '--c': ATTR[a][1] }" @click="filter = filter === a ? null : a">
        <MdiIcon :name="ATTR[a][0]" :size="16" />{{ a }}
      </button>
    </div>
    <div class="hp-bg-grid">
      <article v-for="c in cards" v-show="shown(c)" :key="c.head.id" class="hp-bg" :id="c.head.id">
        <div class="hp-bg-art">
          <img v-if="c.img" :src="asset(c.img)" :alt="c.head.text" loading="lazy" />
          <span class="hp-bg-d" title="Resultado no d12">{{ c.d }}</span>
          <span class="hp-bg-bonus" :style="{ '--c': ATTR[c.attr]?.[1] }"><MdiIcon v-if="ATTR[c.attr]" :name="ATTR[c.attr][0]" :size="15" />+1 {{ c.attr }}</span>
        </div>
        <div class="hp-bg-body">
          <h3 v-html="c.head.html"></h3>
          <p class="hp-bg-talent"><span class="hp-bg-k">Talento</span><span v-html="c.talent"></span></p>
          <p class="hp-bg-roast" v-html="c.roast"></p>
        </div>
      </article>
    </div>
  </div>
</template>

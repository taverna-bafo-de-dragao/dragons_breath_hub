<script setup>
import { ref, computed } from 'vue'
import { Search } from 'lucide-vue-next'
import Blocks from './Blocks.vue'
import { splitByH3, stripTags } from '../core/render.js'
import { U } from '../core/universe.js'

const props = defineProps({ node: { type: Object, required: true } })
const cards = computed(() => splitByH3(props.node.children).filter(g => g.head))
const q = ref('')
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const texts = computed(() => cards.value.map(c => norm(c.head.text + ' ' + c.blocks.map(b => stripTags(b.html || (b.items || []).map(i => i.html).join(' ') || (b.rowsHtml || []).flat().join(' '))).join(' '))))
const visible = computed(() => cards.value.map((_, i) => !q.value || texts.value[i].includes(norm(q.value))))
const count = computed(() => visible.value.filter(Boolean).length)
</script>

<template>
  <div>
    <div v-if="cards.length > 6" class="cards-tools">
      <Search :size="16" />
      <input type="search" v-model="q" :placeholder="U()?.search?.cards || 'Buscar por nome ou traço…'" aria-label="Filtrar" />
      <span class="pw-count">{{ count }} de {{ cards.length }}</span>
    </div>
    <div class="cards">
      <article v-for="(c, i) in cards" v-show="visible[i]" :key="c.head.id" class="card">
        <h3 :id="c.head.id"><span v-if="c.head.iconHtml" class="h-icw" v-html="c.head.iconHtml"></span><span v-html="c.head.html"></span></h3>
        <Blocks :nodes="c.blocks" />
      </article>
    </div>
  </div>
</template>

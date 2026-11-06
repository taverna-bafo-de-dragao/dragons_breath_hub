<script setup>
import { inject, computed } from 'vue'
import { Info, Lightbulb } from 'lucide-vue-next'
import BlockTable from './BlockTable.vue'
import TabsBox from './TabsBox.vue'
import CardsBox from './CardsBox.vue'
import StepsBox from './StepsBox.vue'
import WidgetHost from './widgets/WidgetHost.vue'
import { U } from '../core/universe.js'
import { stripTags } from '../core/render.js'

defineProps({ nodes: { type: Array, required: true } })
const heroLevel = inject('heroLevel', null)
const sectionHref = inject('sectionHref', id => '')
const lv = computed(() => heroLevel?.value ?? null)
const locked = n => lv.value != null && n.lvlEff != null && n.lvlEff > lv.value
const newly = n => lv.value != null && n.t === 'h' && n.lvlEff === lv.value

const fichaItems = n => {
  const out = []
  for (const c of n.children) if (c.t === 'ul') for (const it of c.items) {
    const m = it.html.match(/^<strong>([^<:]+):<\/strong>\s*(.*)$/)
    if (!m) continue
    // campos que o universo pede como lista: texto puro, um item por linha, sem ícones
    const list = U().archetype?.fichaLists?.includes(m[1]) && stripTags(it.md.replace(/^\*\*[^*]+\*\*\s*/, '').replace(/\*\*/g, '')).split(/,\s*|\s+e\s+/).filter(Boolean)
    out.push([m[1], m[2], list])
  }
  return out
}
const condItems = n => {
  const out = []
  for (const c of n.children) if (c.t === 'ul') for (const it of c.items) {
    const m = it.html.match(/^<strong>([^<]+?)\.<\/strong>\s*(.*)$/)
    if (m) out.push({ name: m[1], html: m[2], id: 'cond-' + stripTags(m[1]).toLowerCase() })
  }
  return out
}
</script>

<template>
  <template v-for="(n, i) in nodes" :key="i">
    <component v-if="n.t === 'h'" :is="'h' + n.level" :id="n.id" :class="{ locked: locked(n), 'just-unlocked': newly(n) }">
      <span v-if="n.iconHtml" class="h-icw" v-html="n.iconHtml"></span><span v-html="n.html"></span>
      <span v-if="n.chHtml" v-html="n.chHtml"></span>
      <a class="anchor" :href="'#' + sectionHref(n.id)" aria-label="Link para esta seção">#</a>
    </component>

    <p v-else-if="n.t === 'p'" v-html="n.html" :class="{ locked: locked(n) }"></p>

    <ul v-else-if="n.t === 'ul'" :class="{ locked: locked(n) }">
      <li v-for="(it, j) in n.items" :key="j" :class="{ locked: it.lvl && lv != null && it.lvl > lv }">
        <span v-html="it.html"></span>
        <ul v-if="it.sub"><li v-for="(s, k) in it.sub" :key="k" v-html="s.html"></li></ul>
      </li>
    </ul>
    <ol v-else-if="n.t === 'ol'" :class="{ locked: locked(n) }">
      <li v-for="(it, j) in n.items" :key="j" v-html="it.html"></li>
    </ol>

    <BlockTable v-else-if="n.t === 'table'" :node="n" :class="{ locked: locked(n) }" />

    <WidgetHost v-else-if="n.t === 'widget'" :name="n.name" />

    <template v-else-if="n.t === 'box'">
      <div v-if="n.name === 'nota' || n.name === 'dica' || n.name === 'bloco'" :class="['box-' + n.name, { locked: locked(n) }]">
        <div class="box-title"><Lightbulb v-if="n.name === 'dica'" :size="16" /><Info v-else-if="n.name === 'nota'" :size="16" />{{ n.arg || (n.name === 'dica' ? 'Dica' : 'Nota') }}</div>
        <Blocks :nodes="n.children" />
      </div>
      <div v-else-if="n.name === 'ficha'" class="ficha">
        <div v-for="[k, v, list] in fichaItems(n)" :key="k"><span>{{ k }}</span><ul v-if="list" class="ficha-list"><li v-for="x in list" :key="x">{{ x }}</li></ul><b v-else v-html="v"></b></div>
      </div>
      <ul v-else-if="n.name === 'grid'" class="grid-list">
        <template v-for="c in n.children" :key="c">
          <li v-for="(it, j) in (c.items || [])" :key="j" v-html="it.html"></li>
        </template>
      </ul>
      <div v-else-if="n.name === 'condicoes'" class="cond-list">
        <div v-for="c in condItems(n)" :key="c.id" class="cond-card" :id="c.id"><h4>{{ c.name }}</h4><p v-html="c.html"></p></div>
      </div>
      <StepsBox v-else-if="n.name === 'passos'" :node="n" />
      <TabsBox v-else-if="n.name === 'tabs'" :node="n" />
      <CardsBox v-else-if="n.name === 'cards'" :node="n" />
      <component v-else-if="U()?.blocks?.[n.name]" :is="U().blocks[n.name]" :node="n" />
      <Blocks v-else :nodes="n.children" />
    </template>
  </template>
</template>

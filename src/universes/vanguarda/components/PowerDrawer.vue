<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { X, Star, Link, Dices } from 'lucide-vue-next'
import { store, toggleFavorite, doRoll } from '../../../core/store.js'
import { renderInline } from '../../../core/inline.js'
import { powerBySlug } from '../lib/terms.js'
import { parseBlocks } from '../../../core/markdown.js'
import { GLYPHS, levelLabel, powerFields, TAGS, cdSobrecarga } from '../lib/powerfmt.js'
import MdiIcon from '../../../components/MdiIcon.vue'
import { categoryIcon, levelIcon, fieldIcon } from '../lib/iconmap.js'
const FIELD_ALIAS = { 'Área (Θ)': 'Área', 'Dano (Σ)': 'Dano', 'Cura': null }

const route = useRoute()
const router = useRouter()
const p = computed(() => store.power ? powerBySlug[store.power] : null)

const effectHtml = computed(() => {
  if (!p.value) return ''
  return parseBlocks(p.value.e).map(b => {
    if (b.t === 'p') return `<p>${renderInline(b.md, { selfPower: p.value.n })}</p>`
    if (b.t === 'ul' || b.t === 'ol') return `<${b.t}>${b.items.map(it => `<li>${renderInline(it.md, { selfPower: p.value.n })}</li>`).join('')}</${b.t}>`
    return ''
  }).join('')
})
const damage = computed(() => {
  const s = p.value?.dano || p.value?.sigma || ''
  const m = s.match(/\d+d\d+(?:\s*[+]\s*\d+)?/)
  return m ? m[0].replace(/\s+/g, '') : null
})

function close() {
  store.power = null
  if (route.query.p) { const q = { ...route.query }; delete q.p; router.replace({ query: q }) }
}
function copyLink() {
  const url = location.href.split('#')[0] + '#/vanguarda/poderes/lista?p=' + store.power
  navigator.clipboard?.writeText(url)
}
watch(p, v => { if (v) store.tip = null })
</script>

<template>
  <div v-if="p" class="backdrop anim-fade" @click="close"></div>
  
    <aside v-if="p" class="drawer anim-drawer" role="dialog" :aria-label="'Poder: ' + p.n">
      <button class="btn icon ghost drawer-close" @click="close" aria-label="Fechar"><X :size="18" /></button>
      <div class="drawer-head">
        <span class="big-g">{{ GLYPHS[p.lv] }}</span>
        <div class="k">{{ levelLabel(p.lv) }} · {{ p.cat }}</div>
        <h2><MdiIcon :name="categoryIcon(p.cat)" :size="38" /> {{ p.n }} <span class="dr-lv"><MdiIcon :name="levelIcon(p.lv)" :size="56" /></span></h2>
        <div class="tag-legend" v-if="p.t.length">
          <span v-for="t in p.t" :key="t">{{ t }} {{ TAGS[t]?.name }}</span>
        </div>
      </div>
      <div class="drawer-body">
        <dl class="statblock">
          <template v-for="[k, v] in powerFields(p)" :key="k">
            <dt><MdiIcon :name="FIELD_ALIAS[k] === undefined ? fieldIcon(k) : (FIELD_ALIAS[k] ? fieldIcon(FIELD_ALIAS[k]) : 'plus-outline')" :size="15" /> {{ k }}</dt><dd><span v-html="renderInline(v, { noPowers: true })"></span><MdiIcon v-if="k === 'Duração' && p.t.includes('Κ')" name="eye-settings-outline" :size="16" title="Concentração" /></dd>
          </template>
        </dl>
        <div v-html="effectHtml"></div>
        <div v-if="p.up" class="upcast"><b>Em Níveis de Poder maiores{{ p.upN ? ' (Ν)' : '' }}</b><span v-html="renderInline(p.up, { plain: true })"></span></div>
        <p v-if="p.lv > 0" class="w-note" style="margin-top:14px">Teste de Sobrecarga na primeira ativação deste Nível de Poder na cena: Integridade (Resistência), CD {{ cdSobrecarga(p.lv) }}.</p>
        <div class="drawer-actions">
          <button class="btn" :class="{ ghost: !store.favorites.includes(store.power) }" @click="toggleFavorite(store.power)">
            <Star :size="16" />{{ store.favorites.includes(store.power) ? 'Favorito' : 'Favoritar' }}
          </button>
          <button v-if="damage" class="btn ghost" @click="doRoll(damage, { label: p.n })"><Dices :size="16" /> Rolar {{ damage }}</button>
          <button class="btn ghost" @click="copyLink"><Link :size="16" /> Copiar link</button>
        </div>
      </div>
    </aside>
  
</template>

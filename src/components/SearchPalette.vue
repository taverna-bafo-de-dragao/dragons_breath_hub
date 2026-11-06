<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import Fuse from 'fuse.js'
import { Search } from 'lucide-vue-next'
import { store } from '../core/store.js'
import { U } from '../core/universe.js'

const router = useRouter()
const q = ref('')
const sel = ref(0)
const input = ref(null)
const list = ref(null)

const searchIndex = computed(() => U()?.book.searchIndex || [])
const fuse = computed(() => new Fuse(searchIndex.value, {
  keys: [{ name: 'title', weight: 3 }, { name: 'text', weight: 1 }, { name: 'context', weight: .5 }],
  includeMatches: true, ignoreLocation: true, threshold: 0.32, minMatchCharLength: 2,
  ignoreDiacritics: true
}))

const results = computed(() => {
  const s = q.value.trim()
  if (!s) return (U()?.search?.suggest || []).map(t => searchIndex.value.find(e => e.title === t)).filter(Boolean).map(item => ({ item, snippet: '' }))
  return fuse.value.search(s, { limit: 40 }).map(r => {
    const m = r.matches?.find(x => x.key === 'text')
    let snippet = ''
    if (m && m.indices.length) {
      const [a, b] = m.indices.reduce((best, cur) => (cur[1] - cur[0] > best[1] - best[0] ? cur : best))
      const t = r.item.text
      const start = Math.max(0, a - 50)
      snippet = (start ? '…' : '') + esc(t.slice(start, a)) + '<mark>' + esc(t.slice(a, b + 1)) + '</mark>' + esc(t.slice(b + 1, b + 90)) + '…'
    } else snippet = esc((r.item.text || '').slice(0, 120))
    return { item: r.item, snippet }
  })
})
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

watch(() => store.search.open, async v => { if (v) { q.value = ''; sel.value = 0; await nextTick(); input.value?.focus() } })
watch(q, () => { sel.value = 0 })

function go(r) {
  if (!r) return
  store.search.open = false
  router.push(r.item.href)
}
function key(e) {
  if (e.key === 'ArrowDown') { e.preventDefault(); sel.value = Math.min(sel.value + 1, results.value.length - 1); scroll() }
  else if (e.key === 'ArrowUp') { e.preventDefault(); sel.value = Math.max(sel.value - 1, 0); scroll() }
  else if (e.key === 'Enter') { e.preventDefault(); go(results.value[sel.value]) }
}
function scroll() { nextTick(() => list.value?.querySelector('.on')?.scrollIntoView({ block: 'nearest' })) }
</script>

<template>
  
    <div v-if="store.search.open" class="palette-wrap anim-fade" @click.self="store.search.open = false">
      <div class="palette" role="dialog" aria-label="Buscar no livro">
        <div class="palette-input">
          <Search :size="20" />
          <input ref="input" v-model="q" @keydown="key" :placeholder="U()?.search?.placeholder || 'Buscar no livro…'" aria-label="Buscar" />
        </div>
        <div class="palette-list" ref="list">
          <div v-if="!q && results.length" class="palette-foot" style="border:0;padding:6px 12px 2px">SUGESTÕES</div>
          <a v-for="(r, i) in results" :key="r.item.href + i" class="palette-item" :class="{ on: i === sel }"
            @mouseenter="sel = i" @click.prevent="go(r)" :href="'#' + r.item.href">
            <span class="kind">{{ r.item.kind }}</span>
            <span><b>{{ r.item.title }}</b><small v-if="r.item.context">{{ r.item.context }}</small><small v-if="r.snippet" v-html="r.snippet"></small></span>
          </a>
          <div v-if="q && !results.length" class="palette-empty">Nada encontrado para “{{ q }}”.</div>
        </div>
        <div class="palette-foot"><span>↑↓ navegar</span><span>Enter abrir</span><span>Esc fechar</span><span style="margin-left:auto">{{ searchIndex.length }} entradas</span></div>
      </div>
    </div>
  
</template>

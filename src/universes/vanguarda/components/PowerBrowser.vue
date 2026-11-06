<script setup>
import { computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search, Star, X, Check, Plus } from 'lucide-vue-next'
import { powers, powerLevels } from '../lib/book.js'
import { slugify } from '../../../core/markdown.js'
import { store, toggleFavorite } from '../../../core/store.js'
import { GLYPHS, CATEGORIES, TAGS, costFlags, damageTypes, DAMAGE_TYPES } from '../lib/powerfmt.js'
import { plainText } from '../../../core/inline.js'
import MdiIcon from '../../../components/MdiIcon.vue'
import { categoryIcon, levelIcon, fieldIcon } from '../lib/iconmap.js'

// Modo seleção (ficha): `picked` é a lista de nomes escolhidos, `maxLv` limita os Níveis de Poder
// e `granted` marca os poderes concedidos. Nesse modo os filtros não vão para a URL.
const props = defineProps({ node: Object, maxLv: { type: Number, default: null }, picked: { type: Array, default: null }, granted: { type: Array, default: () => [] } })
const emit = defineEmits(['toggle'])
const pickMode = computed(() => Array.isArray(props.picked))
const levels = computed(() => props.maxLv == null ? powerLevels : powerLevels.filter(L => L.lv <= props.maxLv))

const route = useRoute()
const router = useRouter()

const list = powers.map(p => ({
  ...p, slug: slugify(p.n), cost: costFlags(p), dmg: damageTypes(p),
  hay: (p.n + ' ' + plainText(p.e) + ' ' + (p.dano || '') + ' ' + (p.sigma || '')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}))

const f = reactive({ q: '', lv: [], cat: [], tag: [], cost: [], dmg: [], teste: '', fav: false, sel: false })
const arr = v => v == null ? [] : String(v).split(',').filter(Boolean)
function fromQuery() {
  if (Array.isArray(props.picked)) return
  const q = route.query
  f.q = q.q || ''; f.lv = arr(q.nv).map(Number); f.cat = arr(q.cat); f.tag = arr(q.tag); f.cost = arr(q.tempo); f.dmg = arr(q.dano)
  f.teste = q.teste || ''; f.fav = q.fav === '1'
}
fromQuery()
watch(() => route.query, fromQuery)
watch(f, () => {
  if (pickMode.value) return
  const q = { ...route.query }
  const set = (k, v) => { if (v && v.length) q[k] = Array.isArray(v) ? v.join(',') : v; else delete q[k] }
  set('q', f.q); set('nv', f.lv); set('cat', f.cat); set('tag', f.tag); set('tempo', f.cost); set('dano', f.dmg); set('teste', f.teste); set('fav', f.fav ? '1' : '')
  router.replace({ query: q })
}, { deep: true })

const toggle = (a, v) => { const i = a.indexOf(v); i >= 0 ? a.splice(i, 1) : a.push(v) }
const anyFilter = computed(() => f.sel || f.q || f.lv.length || f.cat.length || f.tag.length || f.cost.length || f.dmg.length || f.teste || f.fav)
function clear() { Object.assign(f, { q: '', lv: [], cat: [], tag: [], cost: [], dmg: [], teste: '', fav: false, sel: false }) }

const filtered = computed(() => {
  const s = f.q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  return list.filter(p =>
    (props.maxLv == null || p.lv <= props.maxLv) &&
    (!f.sel || props.picked?.includes(p.n) || props.granted.includes(p.n)) &&
    (!s || p.hay.includes(s)) &&
    (!f.lv.length || f.lv.includes(p.lv)) &&
    (!f.cat.length || f.cat.includes(p.cat)) &&
    (!f.tag.length || f.tag.every(t => p.t.includes(t))) &&
    (!f.cost.length || f.cost.includes(p.cost)) &&
    (!f.dmg.length || f.dmg.some(d => p.dmg.includes(d))) &&
    (!f.teste || (p.teste || '').includes(f.teste) || (f.teste === 'ataque' && p.atq)) &&
    (!f.fav || store.favorites.includes(p.slug)))
})
const total = computed(() => props.maxLv == null ? list.length : list.filter(p => p.lv <= props.maxLv).length)
const groups = computed(() => levels.value.map(L => ({ ...L, items: filtered.value.filter(p => p.lv === L.lv).sort((a, b) => a.n.localeCompare(b.n, 'pt')) })).filter(g => g.items.length))

const COSTS = [['acao', 'Ação'], ['rapida', 'Ação Rápida'], ['reacao', 'Reação'], ['longo', '1 min ou mais']]
const TESTES = ['Potência', 'Reflexos', 'Resistência', 'Lógica', 'Espírito', 'Magnetismo']
const CAT_COLOR = { 'Proteção': '#3b8bff', 'Percepção': '#2bd0e6', 'Criação': '#ffc72c', 'Mente': '#e05cff', 'Energia': '#ff7a2f', 'Ilusão': '#9b6bff', 'Entropia': '#8bd34a', 'Transformação': '#ef3b4a' }
function line(p) {
  const out = []
  if (p.tempo) out.push(['Tempo', p.tempo])
  if (p.alc) out.push(['Alcance', p.alc])
  if (p.dur) out.push(['Duração', p.dur])
  return out
}
const summary = p => plainText(p.e).slice(0, 180)
</script>

<template>
  <div class="pw-browser">
    <div class="pw-filters">
      <div class="pw-row">
        <Search :size="18" />
        <input type="search" v-model="f.q" placeholder="Buscar por nome ou efeito (ex.: teleporta, cura, cego)…" aria-label="Buscar poderes" />
        <button v-if="pickMode" class="chip" :class="{ on: f.sel }" @click="f.sel = !f.sel"><Check :size="15" /> Escolhidos ({{ picked.length }})</button>
        <button class="chip" :class="{ on: f.fav }" @click="f.fav = !f.fav"><Star :size="15" /> Favoritos ({{ store.favorites.length }})</button>
        <span class="pw-count">{{ filtered.length }} de {{ total }}</span>
        <button v-if="anyFilter" class="btn sm ghost" @click="clear"><X :size="14" /> Limpar</button>
      </div>
      <div class="pw-row">
        <span class="lbl">Nível</span>
        <button v-for="L in levels" :key="L.lv" class="chip" :class="{ on: f.lv.includes(L.lv) }" @click="toggle(f.lv, L.lv)" :title="L.nome + ' · ' + L.letra">
          <MdiIcon :name="levelIcon(L.lv)" :size="24" /><span class="g">{{ L.g }}</span>{{ L.lv === 0 ? 'Téc.' : '' }}
        </button>
      </div>
      <div class="pw-row">
        <span class="lbl">Categoria</span>
        <button v-for="c in CATEGORIES" :key="c" class="chip" :class="{ on: f.cat.includes(c) }" @click="toggle(f.cat, c)"><MdiIcon :name="categoryIcon(c)" :size="16" :color="CAT_COLOR[c]" />{{ c }}</button>
      </div>
      <details class="pw-row" style="display:block">
        <summary class="lbl" style="cursor:pointer;margin-bottom:8px">Mais filtros</summary>
        <div class="pw-row">
          <span class="lbl">Marcador</span>
          <button v-for="(t, g) in TAGS" :key="g" class="chip" :class="{ on: f.tag.includes(g) }" @click="toggle(f.tag, g)"><span class="g">{{ g }}</span>{{ t.short }}</button>
        </div>
        <div class="pw-row">
          <span class="lbl">Tempo</span>
          <button v-for="[k, l] in COSTS" :key="k" class="chip" :class="{ on: f.cost.includes(k) }" @click="toggle(f.cost, k)">{{ l }}</button>
        </div>
        <div class="pw-row">
          <span class="lbl">Teste</span>
          <select v-model="f.teste" aria-label="Teste de Integridade"><option value="">Qualquer</option><option v-for="t in TESTES" :key="t" :value="t">{{ t }}</option><option value="ataque">Jogada de Ataque</option></select>
          <span class="lbl" style="min-width:auto;margin-left:10px">Dano</span>
          <button v-for="d in DAMAGE_TYPES" :key="d" class="chip" :class="{ on: f.dmg.includes(d) }" @click="toggle(f.dmg, d)">{{ d }}</button>
        </div>
      </details>
    </div>

    <section v-for="g in groups" :key="g.lv">
      <div class="pw-level" :id="'np-' + g.lv">
        <MdiIcon :name="levelIcon(g.lv)" :size="56" class="lv-big" /><span class="g">{{ g.g }}</span>
        <h2>{{ g.nome }}</h2>
        <span>{{ g.letra }} · {{ g.items.length }} {{ g.items.length === 1 ? 'poder' : 'poderes' }}<template v-if="g.cd"> · CD de Sobrecarga {{ g.cd }}</template></span>
      </div>
      <p class="pw-note">{{ g.nota }}</p>
      <div class="pw-grid">
        <div v-for="p in g.items" :key="p.slug" class="pw-card" :class="{ picked: pickMode && picked.includes(p.n), granted: pickMode && granted.includes(p.n) }" tabindex="0" role="button" @click="store.power = p.slug" @keydown.enter="store.power = p.slug" :aria-label="'Abrir ' + p.n">
          <div class="top">
            <span class="pw-glyph" :style="{ background: CAT_COLOR[p.cat] }" :title="p.cat"><MdiIcon :name="categoryIcon(p.cat)" :size="22" /></span>
            <div style="min-width:0;flex:1">
              <h4>{{ p.n }}</h4>
              <div class="meta">{{ p.cat }} · {{ GLYPHS[p.lv] }} {{ p.lv === 0 ? 'Técnica' : 'NP ' + p.lv }}</div>
            </div>
            <span class="pw-tags"><span v-for="t in p.t" :key="t" class="pw-tag" :title="TAGS[t]?.name">{{ t }}</span><span class="pw-lv" :title="'Nível de Poder ' + p.lv"><MdiIcon :name="levelIcon(p.lv)" :size="36" /></span></span>
          </div>
          <div class="line"><span v-for="[k, v] in line(p)" :key="k" :title="k"><MdiIcon :name="fieldIcon(k)" :size="14" /> {{ v }}<MdiIcon v-if="k === 'Duração' && p.t.includes('Κ')" name="eye-settings-outline" :size="14" /></span></div>
          <div class="desc">{{ summary(p) }}</div>
          <div v-if="pickMode" class="pw-pickbar">
            <span v-if="granted.includes(p.n)" class="pw-granted"><MdiIcon name="gift" :size="15" /> Concedido</span>
            <button v-else class="btn sm" :class="{ ghost: !picked.includes(p.n) }" @click.stop="emit('toggle', p)">
              <template v-if="picked.includes(p.n)"><Check :size="14" /> Escolhido</template><template v-else><Plus :size="14" /> Escolher</template>
            </button>
          </div>
          <button class="fav btn icon sm ghost" style="border:0;background:transparent" :class="{ on: store.favorites.includes(p.slug) }"
            @click.stop="toggleFavorite(p.slug)" :aria-label="store.favorites.includes(p.slug) ? 'Remover dos favoritos' : 'Favoritar'">
            <Star :size="16" :fill="store.favorites.includes(p.slug) ? 'currentColor' : 'none'" />
          </button>
        </div>
      </div>
    </section>
    <div v-if="!groups.length" class="palette-empty">Nenhum poder com esses filtros.<template v-if="f.fav && !store.favorites.length"> Marque poderes com a estrela para montar a sua lista.</template></div>
  </div>
</template>

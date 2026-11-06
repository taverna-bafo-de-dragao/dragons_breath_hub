<script setup>
import { ref, computed, inject } from 'vue'
import { Search, Dices, Plus, ArrowUpDown } from 'lucide-vue-next'
import { store } from '../core/store.js'
import { rollDie } from '../core/dice.js'
import { stripTags } from '../core/render.js'
import { slugify } from '../core/markdown.js'

const props = defineProps({ node: { type: Object, required: true } })
const kind = computed(() => props.node.kind)
const heroLevel = inject('heroLevel', null)

const q = ref('')
const sortCol = ref(-1)
const sortDir = ref(1)
const picked = ref(-1)
const cumulative = ref(0)

const plain = computed(() => props.node.rowsHtml.map(r => r.map(stripTags)))
// colunas curtas (números, dados, nomes) não quebram linha; as de texto longo continuam quebrando
const NOWRAP_MAX = 22
const noWrap = computed(() => props.node.head.map((_, c) => plain.value.every(r => (r[c] || '').trim().length <= NOWRAP_MAX)))
const priceCol = computed(() => props.node.head.findIndex(h => /preço/i.test(h)))
const levelCol = computed(() => props.node.head.findIndex(h => /^nível$/i.test(stripTags(h))))

function num(s) {
  const m = s.replace(/\./g, '').replace(',', '.').match(/[+−-]?\d+(\.\d+)?/)
  return m ? Number(m[0].replace('−', '-')) : NaN
}

const rows = computed(() => {
  let idx = props.node.rowsHtml.map((_, i) => i)
  const s = q.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  if (s) idx = idx.filter(i => plain.value[i].join(' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(s))
  if (sortCol.value >= 0) {
    const c = sortCol.value
    idx = [...idx].sort((a, b) => {
      const va = plain.value[a][c], vb = plain.value[b][c]
      const na = num(va), nb = num(vb)
      const r = !isNaN(na) && !isNaN(nb) ? na - nb : va.localeCompare(vb, 'pt')
      return r * sortDir.value
    })
  }
  return idx
})

const sortable = computed(() => kind.value === 'loja' || kind.value === 'filtro')
const filterable = computed(() => (kind.value === 'filtro' || kind.value === 'loja') && props.node.rows.length > 6)

function sortBy(c) {
  if (!sortable.value) return
  if (sortCol.value === c) sortDir.value = -sortDir.value
  else { sortCol.value = c; sortDir.value = 1 }
}

// tabela rolável: o primeiro campo é o resultado do dado (1, 2, "1–2"...)
const rollFaces = computed(() => {
  if (kind.value !== 'rolavel') return 0
  let max = 0
  for (const r of plain.value) for (const n of r[0].match(/\d+/g) || []) max = Math.max(max, Number(n))
  return max
})
function rollTable() {
  const v = rollDie(rollFaces.value)
  const i = plain.value.findIndex(r => {
    const ns = (r[0].match(/\d+/g) || []).map(Number)
    return ns.length === 2 ? v >= ns[0] && v <= ns[1] : ns[0] === v
  })
  picked.value = i
  lastRoll.value = v
}
const lastRoll = ref(null)

function rowClass(i) {
  const c = {}
  if (kind.value === 'rolavel' && i === picked.value) c['hl-strong'] = true
  if (kind.value === 'acumulativa') { c.clickable = true; if (i < cumulative.value) c.hl = true; if (i === cumulative.value - 1) c['hl-strong'] = true }
  if (kind.value === 'linhagens') c.clickable = true
  if (kind.value === 'progressao' && heroLevel?.value && levelCol.value >= 0) {
    const lv = num(plain.value[i][levelCol.value])
    if (lv === heroLevel.value) c['hl-strong'] = true
    else if (lv > heroLevel.value) c.dim = true
  }
  return c
}
function onRow(i) {
  if (kind.value === 'acumulativa') cumulative.value = cumulative.value === i + 1 ? 0 : i + 1
  if (kind.value === 'linhagens') {
    const id = slugify(plain.value[i][0])
    const el = document.getElementById(id)
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); const card = el.closest('.card'); card?.classList.remove('flash'); void card?.offsetWidth; card?.classList.add('flash') }
  }
}

function addToCart(i) {
  const name = plain.value[i][0]
  const price = num(plain.value[i][priceCol.value])
  if (isNaN(price)) return
  store.cart.push({ name, price })
}
</script>

<template>
  <div class="tbl-wrap">
    <div v-if="filterable || kind === 'rolavel' || kind === 'acumulativa'" class="tbl-tools">
      <template v-if="filterable">
        <Search :size="16" />
        <input type="search" v-model="q" placeholder="Filtrar tabela…" aria-label="Filtrar tabela" />
        <span class="pw-count">{{ rows.length }} / {{ node.rows.length }}</span>
      </template>
      <template v-if="kind === 'rolavel'">
        <button class="btn sm" @click="rollTable"><Dices :size="15" /> Rolar 1d{{ rollFaces }}</button>
        <span v-if="lastRoll != null" class="pw-count">Resultado: <b style="color:var(--ink)">{{ lastRoll }}</b></span>
      </template>
      <span v-if="kind === 'acumulativa'" class="pw-count">Clique num nível para ver os efeitos acumulados.</span>
    </div>
    <div class="tbl-scroll">
      <table>
        <thead><tr>
          <th v-for="(h, c) in node.headHtml" :key="c" v-html="h" :class="{ sortable }" @click="sortBy(c)" :aria-sort="sortCol === c ? (sortDir > 0 ? 'ascending' : 'descending') : undefined"></th>
          <th v-if="kind === 'loja' && priceCol >= 0" aria-label="Adicionar"></th>
        </tr></thead>
        <tbody>
          <tr v-for="i in rows" :key="i" :class="rowClass(i)" @click="onRow(i)">
            <td v-for="(c, k) in node.rowsHtml[i]" :key="k" v-html="c" :class="{ nw: noWrap[k] }"></td>
            <td v-if="kind === 'loja' && priceCol >= 0" style="width:40px"><button class="add-btn" @click.stop="addToCart(i)" :title="'Adicionar ao carrinho: ' + plain[i][0]">+</button></td>
          </tr>
        </tbody>
      </table>
      <div v-if="!rows.length" class="tbl-empty">Nenhuma linha corresponde ao filtro.</div>
    </div>
  </div>
</template>

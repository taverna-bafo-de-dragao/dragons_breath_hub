<script setup>
// Construir: criação de itens pelas regras do Cap. 10 (Oficina). Começa pelas armas de fogo;
// novos tipos de criação entram em KINDS.
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus, Trash2, Copy, Printer } from 'lucide-vue-next'
import MdiIcon from '../../../components/MdiIcon.vue'
import { renderInline, stackProps } from '../../../core/inline.js'
import { builds, createBuild, deleteBuild, duplicateBuild } from '../lib/builds.js'
import {
  TYPES, CATEGORIES, ARSENAL, options, normalize, compute, operations, fromArsenal, fmtProps, blankBuild, applyDefaults
} from '../lib/firearms.js'
import { PROP_ICON } from '../lib/terms.js'
import { MARSENAL, MTYPES, blankMelee, fromMeleeArsenal, mcompute } from '../lib/melee.js'
import MeleeBuilder from './MeleeBuilder.vue'

const KINDS = [
  { id: 'arma-de-fogo', label: 'Arma de Fogo', icon: 'pistol', desc: 'Monte do zero ou modifique uma arma do Arsenal.' },
  { id: 'arma-branca', label: 'Arma Branca', icon: 'knife', desc: 'Lâminas, bastões, ferramentas e armas improvisadas.' },
  { id: 'item', label: 'Item Fabricado', icon: 'hammer-wrench', desc: 'Fabricação com materiais (Cap. 10).', soon: true }
]

const route = useRoute()
const router = useRouter()
const current = computed(() => builds.find(b => b.id === route.params.id) || null)
// tipo de criação: o da criação aberta ou o escolhido nos cartões
const kindSel = ref('arma-de-fogo')
const kind = computed(() => current.value?.kind || kindSel.value)
const isMelee = computed(() => current.value?.kind === 'arma-branca')
const fire = computed(() => current.value && !isMelee.value ? current.value : null)
function pickKind(k) { if (KINDS.find(x => x.id === k)?.soon) return; kindSel.value = k; picking.value = null; if (route.params.id) router.push('/desolacao/construir') }
const KIND_ICON = { 'arma-de-fogo': 'pistol', 'arma-branca': 'knife' }
const chipSub = b => b.kind === 'arma-branca' ? `${b.type} · ${b.material}` : `${b.type} · ${b.caliber}`
const open = b => router.push('/desolacao/construir/' + b.id)

// Nova arma: primeiro escolhe a origem (improvisada ou do Arsenal), depois a arma
const picking = ref(null) // null | 'origem' | 'arsenal'
function nova() { picking.value = 'origem'; if (route.params.id) router.push('/desolacao/construir') }
function improvisada() { picking.value = null; open(createBuild(kind.value === 'arma-branca' ? blankMelee() : blankBuild('Pistola', 'Improvisada'))) }
function doArsenal(w) { picking.value = null; open(createBuild(kind.value === 'arma-branca' ? fromMeleeArsenal(w) : fromArsenal(w))) }
const MELEE_CATS = MTYPES.map(t => ({ id: t.id, items: MARSENAL.filter(w => w.type === t.id) })).filter(c => c.items.length)
const meleeStat = w => { const r = mcompute(fromMeleeArsenal(w)); return { dmg: r.stats.dmg + ' ' + r.stats.dmgType, crit: `${r.stats.threat} / ×${r.stats.crit}`, price: r.value.price, impro: fromMeleeArsenal(w).material === 'Improvisada' } }
watch(() => route.params.id, id => { if (id) picking.value = null })
const ARSENAL_CATS = ['Civil', 'Policial', 'Militar', 'Experimental'].map(c => ({ id: c, items: ARSENAL.filter(w => String(w.category).replace(/\*/g, '').trim() === c) }))
const fmtPrice = p => '◘' + String(p).replace(/\*/g, '')
function excluir() {
  if (!current.value || !confirm(`Excluir "${current.value.name || 'arma sem nome'}"?`)) return
  deleteBuild(current.value.id); router.push('/desolacao/construir')
}
function duplicar() { open(duplicateBuild(current.value)) }

// arma do Arsenal: Tipo e nível ficam travados; combinações fora das tabelas só na Improvisada
const locked = computed(() => !!fire.value?.base)
const canOffTable = computed(() => fire.value?.category === 'Improvisada')
function setType(t) {
  if (locked.value || current.value.type === t) return
  current.value.type = t
  applyDefaults(current.value)
}
// mantém a configuração válida ao trocar Mecanismo, Categoria ou a opção fora das tabelas
watch(() => fire.value && [fire.value.type, fire.value.mechanism, fire.value.feed, fire.value.category, fire.value.offTable], () => {
  if (!fire.value) return
  for (const [k, v] of [['ammo', 'Comum'], ['mag', 'Padrão'], ['finish', 'Padrão']]) if (!current.value[k]) current.value[k] = v
  if (!canOffTable.value && current.value.offTable) current.value.offTable = false
  normalize(current.value)
})

const opts = computed(() => fire.value ? options(fire.value) : null)
const res = computed(() => fire.value ? compute(fire.value) : null)
const ops = computed(() => fire.value ? operations(fire.value, fire.value.origin, res.value) : [])

const fmt = n => n.toLocaleString('pt-BR')
const signed = n => n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0'
const optLabel = x => x.id + (x.propsTxt ? ` (${x.propsTxt})` : x.props && fmtProps(x.props) ? ` (${fmtProps(x.props)})` : '') + (x.why ? ' — ' + x.why : '')
// o limite das propriedades vale até nas combinações fora das tabelas
const disabled = x => !!x.why && (!current.value.offTable || /passa do limite/.test(x.why))
const md = s => renderInline(s, { noTerms: false })

// cada componente: [campo, rótulo, ícone, peça pode ser improvisada]
const PARTS = [
  ['caliber', 'Calibre', 'ammunition', false],
  ['mechanism', 'Mecanismo', 'cog-outline', true],
  ['feed', 'Alimentação', 'tray-arrow-down', true],
  ['barrel', 'Cano', 'pipe', true],
  ['stock', 'Coronha', 'arm-flex-outline', true]
]
const MODS = [
  ['sight', 'Mira', 'crosshairs'],
  ['muzzle', 'Boca', 'volume-off'],
  ['under', 'Acoplamento inferior', 'hand-back-right-outline'],
  ['side', 'Acoplamento lateral', 'flashlight'],
  ['ammo', 'Munição', 'ammunition'],
  ['mag', 'Carregador', 'tray-full'],
  ['finish', 'Acabamento', 'shimmer']
]
const sel = k => opts.value[k].find(x => x.id === current.value[k])
const IMPROV_KEY = { Mecanismo: 'mechanism', Alimentação: 'feed', Cano: 'barrel', Coronha: 'stock', Mira: 'sight', Boca: 'muzzle', 'Acoplamento inferior': 'under', 'Acoplamento lateral': 'side', Munição: 'ammo', Carregador: 'mag', Acabamento: 'finish' }
const propsMd = p => fmtProps(p) ? stackProps(md(fmtProps(p))) : '—'

// Atributos da arma, nesta ordem, com os mesmos ícones das propriedades (terms.js).
// bar: posição de 0 a 1 no gráfico; log marca as escalas logarítmicas.
const LN = (v, lo, hi) => Math.min(1, Math.max(0.02, (Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))))
function statRows(s) {
  if (!s) return []
  return [
    { l: 'Dano', v: s.dmg, ic: 'sword', dice: true, bar: s.avg / 24.5, tip: `média ${String(Math.round(s.avg * 10) / 10).replace('.', ',')} (escala até 3d12+5, média 24,5)` },
    { l: 'Crítico', v: `${s.threat} / ×${s.crit}`, ic: PROP_ICON.Recuo, bar: (21 - s.threat) * s.crit / 18, tip: `${(21 - s.threat) * 5}% de chance, dados ×${s.crit} (escala até Ameaça 15 com ×3)` },
    { l: 'Alcance', v: `${s.range[0]}–${s.range[1]} m`, ic: PROP_ICON.Alcance, bar: LN(s.range[1], 3, 1080), log: true, tip: `alcance máximo ${s.range[1]} m (escala logarítmica, 3–1.080 m)` },
    { l: 'Precisão', v: s.prec ? '+' + s.prec : '0', ic: PROP_ICON.Precisão, bar: (s.prec + 5) / 10, tip: 'soma na Jogada de Ataque; 0 é a precisão padrão (escala de −5 a +5)' },
    { l: 'Capacidade', v: s.cap, ic: PROP_ICON.Capacidade, bar: LN(s.cap, 1, 125), log: true, tip: 'munições carregadas (escala logarítmica, 1–125)' },
    { l: 'Ruído', v: s.noise, ic: PROP_ICON.Estrondo, bar: s.noise / 5, tip: 'escala do Cap. 1, de 0 a 5' },
    { l: 'Peso', v: s.weight, ic: PROP_ICON.Peso, bar: s.weight / 8, tip: 'escala até 8' },
    { l: 'Tamanho', v: s.size, ic: PROP_ICON.Tamanho, bar: s.size / 8, tip: '2 ou menos: uma mão (escala até 8)' }
  ].map(r => ({ ...r, bar: Math.min(1, Math.max(0, r.bar)) }))
}
const STATS = computed(() => statRows(res.value?.stats))
// a arma de partida, para comparar no gráfico
const baseStats = computed(() => {
  const o = current.value?.origin
  if (!o) return []
  const r = compute(o)
  return r ? statRows(r.stats) : []
})

// visualização dos atributos: ficha (grade) ou gráfico de barras; lembrada neste navegador
const VIEW_KEY = 'deso.construir.vista'
const view = ref((() => { try { return localStorage.getItem(VIEW_KEY) || 'grade' } catch { return 'grade' } })())
watch(view, v => { try { localStorage.setItem(VIEW_KEY, v) } catch { /* indisponível */ } })
const printIt = () => window.print()
</script>

<template>
  <div class="page-wrap wide sheet-page builder-page">
    <article class="article">
      <header class="chap-head sheet-head">
        <div><span class="kicker"><MdiIcon name="hammer-wrench" :size="15" /> Ferramenta · Capítulo 10</span></div>
        <h1 class="chap-title"><span class="title-ic"><MdiIcon name="hammer-wrench" :size="56" /></span>Construir</h1>
        <p class="chap-sub">Monte ou modifique equipamentos seguindo as regras da <RouterLink to="/desolacao/oficina">Oficina (Cap. 10)</RouterLink>. A tela só oferece combinações válidas, calcula a ficha completa e o custo final. As criações ficam salvas neste navegador.</p>
      </header>

      <div class="wb-kinds no-print">
        <button v-for="k in KINDS" :key="k.id" class="pick-card" :class="{ on: kind === k.id, soon: k.soon }" :disabled="k.soon" @click="pickKind(k.id)">
          <span class="pc-ic"><MdiIcon :name="k.icon" :size="22" /></span>
          <span class="pc-txt"><b>{{ k.label }}</b><small v-if="k.soon" class="wb-soon">Em breve</small><small>{{ k.desc }}</small></span>
        </button>
      </div>

      <div class="sheet-list no-print">
        <div class="sheet-list-actions">
          <button class="btn" @click="nova"><Plus :size="16" /> Nova arma</button>
        </div>
        <RouterLink v-for="b in builds" :key="b.id" :to="'/desolacao/construir/' + b.id" class="sheet-chip" :class="{ on: current?.id === b.id }">
          <MdiIcon :name="KIND_ICON[b.kind] || 'pistol'" :size="20" />
          <span><b>{{ b.name || 'Arma sem nome' }}</b><small>{{ chipSub(b) }}</small></span>
        </RouterLink>
      </div>

      <!-- nova arma: origem -->
      <section v-if="!current && picking === 'origem'" class="wb-pick">
        <h3 class="ds-h"><MdiIcon name="pistol" :size="18" /> Nova arma</h3>
        <div class="wb-origin">
          <button class="pick-card" @click="improvisada">
            <span class="pc-ic"><MdiIcon name="hammer-wrench" :size="26" /></span>
            <span class="pc-txt"><b>Arma Improvisada</b><small>Monte uma arma peça por peça, a partir de qualquer Tipo. {{ kind === 'arma-branca' ? 'Material Improvisado (vale como Comum).' : 'Nível Improvisada (vale como Civil).' }}</small></span>
          </button>
          <button class="pick-card" @click="picking = 'arsenal'">
            <span class="pc-ic"><MdiIcon name="pistol" :size="26" /></span>
            <span class="pc-txt"><b>Arma do Arsenal</b><small>Parta de uma das {{ kind === 'arma-branca' ? MARSENAL.length : ARSENAL.length }} armas prontas do Cap. 6 e modifique seus componentes.</small></span>
          </button>
        </div>
        <button class="btn sm ghost" @click="picking = null">Cancelar</button>
      </section>

      <!-- nova arma branca: Arsenal, por Tipo -->
      <section v-else-if="!current && picking === 'arsenal' && kind === 'arma-branca'" class="wb-pick">
        <h3 class="ds-h"><MdiIcon name="knife" :size="18" /> Arma branca do Arsenal</h3>
        <div v-for="c in MELEE_CATS" :key="c.id" class="wb-cat">
          <h4 class="wb-sub">{{ c.id }} <small>{{ c.items.length }} {{ c.items.length > 1 ? 'armas' : 'arma' }}</small></h4>
          <div class="wb-arsenal">
            <button v-for="w in c.items" :key="w.name" class="pick-card wb-weapon" @click="doArsenal(w)">
              <span class="pc-txt"><b>{{ w.name }}</b><em>{{ meleeStat(w).dmg }} · {{ meleeStat(w).crit }}</em></span>
              <span class="wb-wprice">{{ meleeStat(w).impro ? '—' : '◘' + meleeStat(w).price }}</span>
            </button>
          </div>
        </div>
        <button class="btn sm ghost" @click="picking = 'origem'">Voltar</button>
      </section>

      <!-- nova arma: Arsenal, por nível -->
      <section v-else-if="!current && picking === 'arsenal'" class="wb-pick">
        <h3 class="ds-h"><MdiIcon name="pistol" :size="18" /> Arma do Arsenal</h3>
        <div v-for="c in ARSENAL_CATS" :key="c.id" class="wb-cat">
          <h4 class="wb-sub">{{ c.id }} <small>{{ c.items.length }} armas</small></h4>
          <div class="wb-arsenal">
            <button v-for="w in c.items" :key="w.name" class="pick-card wb-weapon" @click="doArsenal(w)">
              <span class="pc-txt">
                <b>{{ w.name }}</b>
                <small>{{ w.type }} · {{ w.caliber }}</small>
                <em>{{ w.dmg }} · {{ w.crit }} · {{ w.range }} · Cap. {{ w.cap }}</em>
              </span>
              <span class="wb-wprice">{{ fmtPrice(w.price) }}</span>
            </button>
          </div>
        </div>
        <button class="btn sm ghost" @click="picking = 'origem'">Voltar</button>
      </section>

      <div v-else-if="!current" class="sheet-empty">
        <MdiIcon name="pistol" :size="72" />
        <p>Monte uma {{ kind === 'arma-branca' ? 'arma branca' : 'arma' }} improvisada ou parta de uma arma do Arsenal (Cap. 6) para modificá-la.</p>
        <button class="btn" @click="nova"><Plus :size="16" /> Nova arma</button>
      </div>

      <template v-else>
        <div class="sheet-actions no-print">
          <button class="btn sm ghost" @click="duplicar"><Copy :size="14" /> Duplicar</button>
          <button class="btn sm ghost" @click="printIt"><Printer :size="14" /> Imprimir</button>
          <button class="btn sm ghost danger" @click="excluir"><Trash2 :size="14" /> Excluir</button>
        </div>

        <MeleeBuilder v-if="isMelee" :b="current" />
        <div v-else class="wb-grid">
          <!-- configuração -->
          <section class="wb-config no-print">
            <h3 class="ds-h"><MdiIcon name="tag-outline" :size="18" /> Identificação</h3>
            <div class="wb-row">
              <label class="fld">Nome<input type="text" v-model="current.name" placeholder="Nome da arma" /></label>
              <label class="fld">Base<input type="text" :value="current.base || 'Montada do zero'" disabled /></label>
            </div>
            <div class="wb-pills" role="radiogroup" aria-label="Categoria">
              <button v-for="c in CATEGORIES" :key="c.id" class="chip" :class="{ on: current.category === c.id }" :title="locked ? 'O nível de uma arma do Arsenal não muda' : c.desc" :disabled="locked && current.category !== c.id" @click="!locked && (current.category = c.id)">
                {{ c.id }} <small>×{{ String(c.mult).replace('.', ',') }}</small>
              </button>
            </div>

            <h3 class="ds-h"><MdiIcon name="pistol" :size="18" /> Tipo <small v-if="locked" class="wb-lock"><MdiIcon name="lock-outline" :size="13" /> travado: arma do Arsenal</small></h3>
            <div class="pick-grid tiny">
              <button v-for="t in TYPES" :key="t.id" class="pick-card" :class="{ on: current.type === t.id }" :disabled="locked && current.type !== t.id" @click="setType(t.id)">
                <span class="pc-txt"><b>{{ t.id }}</b><small>{{ t.dice }} dados · {{ t.threat }}/×{{ t.crit }} · {{ t.range[0] }}–{{ t.range[1] }} m · Precisão {{ t.prec ? '+' + t.prec : 0 }} · Perfuração {{ t.vel ? '+' + t.vel : 0 }}</small><em>{{ t.desc }}</em></span>
              </button>
            </div>

            <h3 class="ds-h"><MdiIcon name="cog-outline" :size="18" /> Componentes</h3>
            <div v-for="[k, label, ic, canImprov] in PARTS" :key="k" class="wb-part">
              <label class="fld"><span><MdiIcon :name="ic" :size="15" /> {{ label }}</span>
                <select v-model="current[k]">
                  <option v-for="x in opts[k]" :key="x.id" :value="x.id" :disabled="disabled(x)">{{ optLabel(x) }}</option>
                </select>
              </label>
              <small class="wb-desc" v-if="sel(k)?.desc || sel(k)?.use || sel(k)?.reload">
                <template v-if="k === 'caliber'">Munição {{ sel(k).ammo }} · dado 1d{{ sel(k).die }} · ◘{{ sel(k).price }} por unidade · {{ sel(k).use }}</template>
                <template v-else-if="k === 'feed'">Capacidade {{ sel(k).cap }} · recarga: {{ sel(k).reload }}</template>
                <template v-else>{{ sel(k).desc }}</template>
              </small>
              <label v-if="canImprov" class="wb-check"><input type="checkbox" v-model="current.improvised[k]" /> Peça improvisada (CD −3, Confiabilidade−)</label>
            </div>

            <h3 class="ds-h"><MdiIcon name="tune-variant" :size="18" /> Modificadores</h3>
            <div v-for="[k, label, ic] in MODS" :key="k" class="wb-part">
              <label class="fld"><span><MdiIcon :name="ic" :size="15" /> {{ label }}</span>
                <select v-model="current[k]">
                  <option v-for="x in opts[k]" :key="x.id" :value="x.id" :disabled="disabled(x)">{{ optLabel(x) }}</option>
                </select>
              </label>
              <small v-if="sel(k)?.note" class="wb-desc" v-html="md(current.improvised?.[k] && sel(k).improvNote ? sel(k).improvNote : sel(k).note)"></small>
              <label v-if="!['Nenhum', 'Padrão', 'Comum'].includes(current[k])" class="wb-check"><input type="checkbox" v-model="current.improvised[k]" /> Peça improvisada (CD −3, Confiabilidade−)</label>
            </div>

            <label class="wb-check wb-off" :class="{ dim: !canOffTable }" :title="canOffTable ? '' : 'Só para armas de nível Improvisada'"><input type="checkbox" v-model="current.offTable" :disabled="!canOffTable" /> Permitir combinações fora das tabelas (CD +5 e contam como Peças Improvisadas)<small v-if="!canOffTable"> · só em armas Improvisadas</small></label>
          </section>

          <!-- ficha da arma -->
          <section class="wb-result">
            <div class="wb-card">
              <header class="wb-head">
                <MdiIcon name="pistol" :size="30" />
                <div>
                  <h2>{{ current.name || 'Arma sem nome' }}</h2>
                  <small>{{ current.type }} · {{ res.ammo.name }} · {{ current.category }}<template v-if="current.base"> · base: {{ current.base }}</template></small>
                </div>
                <div class="wb-price"><span>Custo</span><b>◘{{ fmt(res.value.price) }}</b></div>
              </header>

              <div class="wb-view no-print" role="tablist" aria-label="Visualização dos atributos">
                <button role="tab" :aria-selected="view === 'grade'" :class="{ on: view === 'grade' }" @click="view = 'grade'"><MdiIcon name="view-grid-outline" :size="16" /> Ficha</button>
                <button role="tab" :aria-selected="view === 'barras'" :class="{ on: view === 'barras' }" @click="view = 'barras'"><MdiIcon name="chart-bar" :size="16" /> Gráfico</button>
              </div>

              <div v-if="view === 'grade'" class="ds-stats wb-stats">
                <div v-for="r in STATS" :key="r.l">
                  <MdiIcon :name="r.ic" :size="18" /><span>{{ r.l }}</span>
                  <b v-if="r.dice" v-html="md('**' + r.v + '**')"></b><b v-else>{{ r.v }}</b>
                </div>
              </div>

              <figure v-else class="wb-bars" role="img" :aria-label="'Atributos: ' + STATS.map(r => r.l + ' ' + r.v).join(', ')">
                <div v-for="(r, i) in STATS" :key="r.l" class="wb-bar" :title="r.l + ': ' + r.v + ' — ' + r.tip + (baseStats[i] ? ' · base: ' + baseStats[i].v : '')">
                  <span class="wb-bl"><MdiIcon :name="r.ic" :size="16" />{{ r.l }}</span>
                  <span class="wb-track">
                    <span class="wb-fill" :style="{ width: (r.bar * 100) + '%' }"></span>
                    <span v-if="baseStats[i]" class="wb-base-mark" :style="{ left: (baseStats[i].bar * 100) + '%' }"></span>
                  </span>
                  <b class="wb-bv">{{ r.v }}<small v-if="r.log">log</small></b>
                </div>
                <figcaption>
                  <span v-if="baseStats.length" class="wb-legend"><i class="wb-legend-fill"></i>Esta arma <i class="wb-legend-mark"></i>{{ current.base }} (base)</span>
                  Cada atributo tem a própria escala; Alcance (pelo alcance máximo) e Capacidade usam escala logarítmica. Passe o mouse para ver os valores.
                </figcaption>
              </figure>

              <dl class="wb-dl">
                <div><dt>Mecanismo</dt><dd><b>{{ res.mech.id }}</b> · <span v-html="md(res.stats.effect)"></span></dd></div>
                <div><dt>Recarga</dt><dd v-html="md(res.stats.reload.replace(/(Ação Bônus|Ação)/g, '**$1**'))"></dd></div>
                <div><dt>Empunhadura</dt><dd>{{ res.stats.hands }} (Tamanho {{ res.stats.size }})</dd></div>
                <div><dt>Confiabilidade</dt><dd>{{ signed(res.stats.conf) }} · emperra <span v-html="md(res.stats.jam)"></span></dd></div>
                <div><dt>Munição</dt><dd>{{ res.ammo.name }}<template v-if="res.ammo.load !== 'Comum'"> {{ res.ammo.load }}</template> · {{ res.ammo.type }} ({{ res.ammo.scarcity }}) · ◘{{ res.ammo.price }} por unidade<template v-if="res.ammo.load !== 'Comum'"> (comum ◘{{ res.ammo.basePrice }})</template><template v-if="res.ammo.also.length"> · também dispara {{ res.ammo.also.join(', ') }}</template></dd></div>
                <div v-if="res.melee.length"><dt>Corpo a corpo</dt><dd v-html="md(res.melee.join(' · '))"></dd></div>
              </dl>

              <div class="wb-traits"><span v-for="t in res.traits" :key="t" class="chip">{{ t }}</span></div>
              <ul v-if="res.notes.length" class="wb-notes"><li v-for="(n, i) in res.notes" :key="i" v-html="md(n)"></li></ul>

              <ul v-if="res.warnings.length || res.infos.length" class="wb-warn">
                <li v-for="w in res.warnings" :key="w"><MdiIcon name="alert-outline" :size="15" /> {{ w }}</li>
                <li v-for="w in res.infos" :key="w" class="info"><MdiIcon name="information-outline" :size="15" /> {{ w }}</li>
              </ul>

              <h4 class="wb-sub"><MdiIcon name="cog-outline" :size="16" /> Componentes</h4>
              <table class="ptable wb-table">
                <tr><th>Parte</th><th>Escolha</th><th>Propriedades</th></tr>
                <tr v-for="[part, id, p] in res.parts" :key="part"><td>{{ part }}</td><td>{{ id }}<small v-if="current.improvised?.[IMPROV_KEY[part]] && id !== 'Nenhum'"> (improvisada)</small></td><td v-html="propsMd(p)"></td></tr>
                <tr class="tot"><td>Total</td><td></td><td v-html="propsMd(res.sum)"></td></tr>
              </table>

              <h4 class="wb-sub"><MdiIcon name="screwdriver" :size="16" /> Montagem</h4>
              <p v-if="!ops.length" class="wb-muted">Sem alterações em relação à arma base.</p>
              <table v-else class="ptable wb-table">
                <tr><th>Operação</th><th>Tempo</th><th>CD</th></tr>
                <tr v-for="o in ops" :key="o.op"><td>{{ o.op }}<small v-if="o.parts"> · peças no valor de ◘{{ fmt(o.parts) }}</small></td><td>{{ o.time }}</td><td>{{ o.cd || 'Sem teste' }}</td></tr>
              </table>
              <p class="wb-muted">Teste de Destreza (Armas de Fogo) com Ferramentas de Armeiro. Sem proficiência, só operações de CD 10; sem lugar seguro e iluminado, Desvantagem.</p>

              <h4 class="wb-sub"><MdiIcon name="cash-multiple" :size="16" /> Valor</h4>
              <table class="ptable wb-table">
                <tr><th>Fator</th><th>Conta</th><th>Pontos</th></tr>
                <tr v-for="[f, c, p] in res.value.perf" :key="f"><td>{{ f }}</td><td>{{ c }}</td><td>{{ fmt(Math.round(p * 10) / 10) }}</td></tr>
                <tr class="tot"><td>Total</td><td></td><td>{{ fmt(Math.round(res.value.points * 10) / 10) }}</td></tr>
              </table>
              <p class="wb-formula">{{ fmt(Math.round(res.value.points * 10) / 10) }} × {{ String(res.value.mech).replace('.', ',') }} ({{ res.mech.id }}) × {{ String(res.value.cat).replace('.', ',') }} ({{ res.value.catName }}) = ◘{{ fmt(Math.round(res.value.exact)) }}, arredondado para <b>◘{{ fmt(res.value.price) }}</b></p>
            </div>
          </section>
        </div>
      </template>
    </article>
  </div>
</template>

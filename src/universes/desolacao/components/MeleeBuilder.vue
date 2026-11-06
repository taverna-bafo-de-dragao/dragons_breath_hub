<script setup>
// Construir → Arma Branca: Tipo + componentes de sucata (Cap. 10), com ficha e custo.
import { computed, watch, ref } from 'vue'
import MdiIcon from '../../../components/MdiIcon.vue'
import { renderInline, stackProps } from '../../../core/inline.js'
import { MTYPES, MATERIALS, moptions, mnormalize, mcompute, moperations, fmtProps } from '../lib/melee.js'
import { PROP_ICON } from '../lib/terms.js'

const props = defineProps({ b: { type: Object, required: true } })
const b = computed(() => props.b)
const locked = computed(() => !!b.value.base)
const md = s => renderInline(s)
const propsMd = p => fmtProps(p) ? stackProps(md(fmtProps(p))) : '—'
const fmt = n => n.toLocaleString('pt-BR')
const signed = n => n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0'

watch(() => [b.value.type, b.value.head, b.value.edge], () => mnormalize(b.value))
function setType(t) { if (!locked.value && b.value.type !== t) { b.value.type = t; mnormalize(b.value) } }

const opts = computed(() => moptions(b.value))
const res = computed(() => mcompute(b.value))
const ops = computed(() => moperations(b.value, b.value.origin))
const optLabel = x => x.id + (fmtProps(x.props) ? ` (${fmtProps(x.props)})` : '') + (x.why ? ' — ' + x.why : '')

// encaixes: [campo, rótulo, ícone]
const SLOTS = [['head', 'Cabeça', 'axe'], ['grip', 'Cabo', 'ruler'], ['wrap', 'Empunhadura', 'hand-back-right-outline'], ['edge', 'Acabamento', 'shimmer'], ['addon', 'Acoplamento', 'link-variant']]
const DEFAULTS = ['Padrão', 'Nenhuma', 'Nenhum']
const sel = k => opts.value[k].find(x => x.id === b.value[k])
const IMPROV_KEY = { Cabeça: 'head', Cabo: 'grip', Empunhadura: 'wrap', Acabamento: 'edge', Acoplamento: 'addon' }

// atributos, com os ícones das propriedades; o gráfico usa as mesmas escalas das armas de fogo
const STATS = computed(() => {
  const s = res.value.stats
  return [
    { l: 'Dano', v: s.dmg, ic: 'sword', dice: true, bar: s.avg / 24.5, tip: s.dmgType },
    { l: 'Crítico', v: `${s.threat} / ×${s.crit}`, ic: PROP_ICON.Recuo, bar: (21 - s.threat) * s.crit / 18, tip: `${(21 - s.threat) * 5}% de chance, dados ×${s.crit}` },
    { l: 'Precisão', v: s.prec ? '+' + s.prec : '0', ic: PROP_ICON.Precisão, bar: (s.prec + 5) / 10, tip: 'reduz a Ameaça' },
    { l: 'Arremesso', v: s.thrown ? `${s.thrown[0]}/${s.thrown[1]} m` : '—', ic: PROP_ICON.Alcance, bar: s.thrown ? s.thrown[1] / 45 : 0, tip: 'distância normal/máxima' },
    { l: 'Peso', v: s.weight, ic: PROP_ICON.Peso, bar: s.weight / 8, tip: 'Peso 1: Leve; 4 ou mais: Pesada' },
    { l: 'Tamanho', v: s.size, ic: PROP_ICON.Tamanho, bar: s.size / 8, tip: '4 ou mais: Haste' }
  ].map(r => ({ ...r, bar: Math.min(1, Math.max(0, r.bar)) }))
})
const VIEW_KEY = 'deso.construir.vista'
const view = ref((() => { try { return localStorage.getItem(VIEW_KEY) || 'grade' } catch { return 'grade' } })())
watch(view, v => { try { localStorage.setItem(VIEW_KEY, v) } catch { /* indisponível */ } })
</script>

<template>
  <div class="wb-grid">
    <section class="wb-config no-print">
      <h3 class="ds-h"><MdiIcon name="tag-outline" :size="18" /> Identificação</h3>
      <div class="wb-row">
        <label class="fld">Nome<input type="text" v-model="b.name" placeholder="Nome da arma" /></label>
        <label class="fld">Base<input type="text" :value="b.base || 'Montada do zero'" disabled /></label>
      </div>
      <div class="wb-pills" role="radiogroup" aria-label="Material">
        <button v-for="m in MATERIALS" :key="m.id" class="chip" :class="{ on: b.material === m.id }" :title="locked ? 'O material de uma arma do Arsenal não muda' : m.desc" :disabled="locked && b.material !== m.id" @click="!locked && (b.material = m.id)">
          {{ m.id }} <small>×{{ m.mult }}</small>
        </button>
      </div>

      <h3 class="ds-h"><MdiIcon name="knife" :size="18" /> Tipo <small v-if="locked" class="wb-lock"><MdiIcon name="lock-outline" :size="13" /> travado: arma do Arsenal</small></h3>
      <div class="pick-grid tiny">
        <button v-for="t in MTYPES" :key="t.id" class="pick-card" :class="{ on: b.type === t.id }" :disabled="locked && b.type !== t.id" @click="setType(t.id)">
          <span class="pc-txt"><b>{{ t.id }}</b><small>1d{{ t.die }} {{ t.dmg }} · Ameaça {{ 20 - t.prec }}/×{{ t.crit }}</small><em>{{ t.desc }}</em></span>
        </button>
      </div>

      <h3 class="ds-h"><MdiIcon name="cog-outline" :size="18" /> Componentes</h3>
      <div v-for="[k, label, ic] in SLOTS" :key="k" class="wb-part">
        <label class="fld"><span><MdiIcon :name="ic" :size="15" /> {{ label }}</span>
          <select v-model="b[k]">
            <option v-for="x in opts[k]" :key="x.id" :value="x.id" :disabled="!!x.why">{{ optLabel(x) }}</option>
          </select>
        </label>
        <small v-if="sel(k)?.desc || sel(k)?.note" class="wb-desc" v-html="md([sel(k).desc, sel(k).note].filter(Boolean).join('. '))"></small>
        <label v-if="!DEFAULTS.includes(b[k])" class="wb-check"><input type="checkbox" v-model="b.improvised[k]" /> Peça improvisada (CD −3, Confiabilidade−)</label>
      </div>
    </section>

    <section class="wb-result">
      <div class="wb-card">
        <header class="wb-head">
          <MdiIcon name="knife" :size="30" />
          <div>
            <h2>{{ b.name || 'Arma sem nome' }}</h2>
            <small>{{ b.type }} · {{ res.stats.dmgType }} · {{ b.material }}<template v-if="b.base"> · base: {{ b.base }}</template></small>
          </div>
          <div class="wb-price"><span>Custo</span><b>◘{{ fmt(res.value.price) }}</b></div>
        </header>

        <div class="wb-view no-print" role="tablist" aria-label="Visualização dos atributos">
          <button role="tab" :aria-selected="view === 'grade'" :class="{ on: view === 'grade' }" @click="view = 'grade'"><MdiIcon name="view-grid-outline" :size="16" /> Ficha</button>
          <button role="tab" :aria-selected="view === 'barras'" :class="{ on: view === 'barras' }" @click="view = 'barras'"><MdiIcon name="chart-bar" :size="16" /> Gráfico</button>
        </div>
        <div v-if="view === 'grade'" class="ds-stats wb-stats wb-stats-3">
          <div v-for="r in STATS" :key="r.l">
            <MdiIcon :name="r.ic" :size="18" /><span>{{ r.l }}</span>
            <b v-if="r.dice" v-html="md('**' + r.v + '**')"></b><b v-else>{{ r.v }}</b>
          </div>
        </div>
        <figure v-else class="wb-bars" role="img" :aria-label="'Atributos: ' + STATS.map(r => r.l + ' ' + r.v).join(', ')">
          <div v-for="r in STATS" :key="r.l" class="wb-bar" :title="r.l + ': ' + r.v + ' — ' + r.tip">
            <span class="wb-bl"><MdiIcon :name="r.ic" :size="16" />{{ r.l }}</span>
            <span class="wb-track"><span class="wb-fill" :style="{ width: (r.bar * 100) + '%' }"></span></span>
            <b class="wb-bv">{{ r.v }}</b>
          </div>
          <figcaption>Cada atributo tem a própria escala. Passe o mouse para ver os valores.</figcaption>
        </figure>

        <dl class="wb-dl">
          <div><dt>Dano</dt><dd v-html="md('**' + res.stats.dmg + '** ' + res.stats.dmgType)"></dd></div>
          <div><dt>Empunhadura</dt><dd>{{ res.stats.size <= 2 ? 'Uma Mão' : 'Duas Mãos' }} (Tamanho {{ res.stats.size }})</dd></div>
          <div><dt>Durabilidade</dt><dd>Confiabilidade {{ signed(res.stats.conf) }} · <span v-html="md(res.stats.durability)"></span></dd></div>
          <div><dt>Ruído</dt><dd>{{ res.stats.noise }}</dd></div>
          <div v-if="res.melee.length"><dt>Outro ataque</dt><dd v-html="md(res.melee.join(' · '))"></dd></div>
        </dl>

        <div class="wb-traits"><span v-for="t in res.traits" :key="t" class="chip">{{ t }}</span></div>
        <ul v-if="res.notes.length" class="wb-notes"><li v-for="(n, i) in res.notes" :key="i" v-html="md(n)"></li></ul>
        <ul v-if="res.warnings.length" class="wb-warn"><li v-for="w in res.warnings" :key="w"><MdiIcon name="alert-outline" :size="15" /> {{ w }}</li></ul>

        <h4 class="wb-sub"><MdiIcon name="cog-outline" :size="16" /> Componentes</h4>
        <table class="ptable wb-table">
          <tr><th>Parte</th><th>Escolha</th><th>Propriedades</th></tr>
          <tr v-for="[part, id, p] in res.parts" :key="part"><td>{{ part }}</td><td>{{ id }}<small v-if="b.improvised?.[IMPROV_KEY[part]] && !DEFAULTS.includes(id)"> (improvisada)</small></td><td v-html="propsMd(p)"></td></tr>
          <tr class="tot"><td>Total</td><td></td><td v-html="propsMd(res.sum)"></td></tr>
        </table>

        <h4 class="wb-sub"><MdiIcon name="hammer-wrench" :size="16" /> Montagem</h4>
        <p v-if="!ops.length" class="wb-muted">Sem alterações em relação à arma base.</p>
        <table v-else class="ptable wb-table">
          <tr><th>Operação</th><th>Tempo</th><th>CD</th></tr>
          <tr v-for="o in ops" :key="o.op"><td>{{ o.op }}</td><td>{{ o.time }}</td><td>{{ o.cd || 'Sem teste' }}</td></tr>
        </table>
        <p class="wb-muted">Teste de Sabedoria (Artesanato) com um kit de ferramentas.</p>

        <h4 class="wb-sub"><MdiIcon name="cash-multiple" :size="16" /> Valor</h4>
        <table class="ptable wb-table">
          <tr><th>Fator</th><th>Conta</th><th>Pontos</th></tr>
          <tr v-for="[f, c, p] in res.value.perf" :key="f"><td>{{ f }}</td><td>{{ c }}</td><td>{{ fmt(Math.round(p * 10) / 10) }}</td></tr>
          <tr class="tot"><td>Total</td><td></td><td>{{ fmt(Math.round(res.value.points * 10) / 10) }}</td></tr>
        </table>
        <p class="wb-formula">{{ fmt(Math.round(res.value.points * 10) / 10) }} × {{ res.value.mult }} ({{ res.value.matName }}) = ◘{{ fmt(Math.round(res.value.exact * 10) / 10) }}, arredondado para <b>◘{{ fmt(res.value.price) }}</b></p>
      </div>
    </section>
  </div>
</template>

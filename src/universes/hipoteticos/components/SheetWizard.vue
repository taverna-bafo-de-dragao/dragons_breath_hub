<script setup>
// Assistente de criação do Hipotéticos: Facção → Background → Atributos → valores derivados →
// 6 Poderes (com a Suprema Corte) → identidade. Segue a ordem do Cap. 3 (Militantes) e do Cap. 2.
import { computed } from 'vue'
import { ArrowLeft, ArrowRight, Check } from 'lucide-vue-next'
import MdiIcon from '../../../components/MdiIcon.vue'
import { renderInline } from '../../../core/inline.js'
import { doRoll } from '../../../core/store.js'
import { asset } from '../../../core/universe.js'
import { factions } from '../lib/book.js'
import { ATTRS, ATTR, ARRAY, POINTS, DEFESAS, defFormula, derive, pointsUsed, arrayLeft, baseValid, findFaction } from '../lib/sheets.js'
import { pageIcon } from '../lib/iconmap.js'
import PowerEditor from './PowerEditor.vue'
import { fmtMoney, fmtUnitsWord } from '../lib/money.js'
import AttrBars from './AttrBars.vue'
import DieIcon from './DieIcon.vue'

const props = defineProps({ sheet: { type: Object, required: true } })
const emit = defineEmits(['done'])
const s = computed(() => props.sheet)
const d = computed(() => derive(s.value))

const STEPS = [
  { n: 1, t: 'Facção', i: 'account-group' },
  { n: 2, t: 'Background', i: 'card-account-details' },
  { n: 3, t: 'Atributos', i: 'chart-line' },
  { n: 4, t: 'Valores derivados', i: 'calculator-variant' },
  { n: 5, t: 'Poderes', i: 'auto-fix' },
  { n: 6, t: 'Identidade', i: 'account-tie-voice' }
]
const LAST = STEPS.length
const step = computed({ get: () => Math.min(s.value.etapa || 1, LAST), set: v => { s.value.etapa = v } })
const cur = computed(() => STEPS[step.value - 1])

// ---------- 1–2. Facção e Background ----------
const fac = computed(() => findFaction(s.value.faccao))
function pickFaction(f) { if (s.value.faccao !== f.id) { s.value.faccao = f.id; s.value.background = '' } }
function rollBackground() {
  const r = doRoll('1d12', { label: 'Background (d12)' })
  if (r && fac.value) s.value.background = fac.value.backgrounds.find(b => b.d === r.total)?.id || ''
}

// ---------- 3. Atributos ----------
function setMetodo(m) {
  if (s.value.metodo === m) return
  s.value.metodo = m
  for (const a of ATTRS) s.value.base[a.id] = m === 'pontos' ? 6 : 0
}
// no arranjo padrão, cada valor só pode ser usado uma vez
const arrayOptions = id => {
  const left = arrayLeft(s.value)
  const mine = Number(s.value.base[id]) || 0
  return [...new Set(ARRAY)].filter(v => v === mine || left.includes(v))
}
const used = computed(() => pointsUsed(s.value))
// arrastar a barra (distribuição por pontos): o valor mostrado já inclui o +1 do Background
function setFromBar(id, v) {
  const base = v - (d.value.bonusTo === id ? 1 : 0)
  if (base >= 1 && base <= 8) s.value.base[id] = base
}
const bump = (id, delta) => { const v = (Number(s.value.base[id]) || 1) + delta; if (v >= 1 && v <= 8) s.value.base[id] = v }

// ---------- navegação ----------
const problems = computed(() => {
  const p = Object.fromEntries(STEPS.map(x => [x.n, []]))
  if (!s.value.faccao) p[1].push('Escolha a Facção.')
  if (!s.value.background) p[2].push('Escolha ou role o Background.')
  if (!baseValid(s.value)) p[3].push(s.value.metodo === 'array' ? 'Distribua 4, 4, 6, 6, 8 e 8, um valor em cada atributo.' : `Distribua exatamente ${POINTS} pontos, de 1 a 8 em cada atributo (usados: ${used.value}).`)
  if (d.value.bonusOver && !s.value.bonusAlt) p[3].push(`O +1 do Background passaria de 8 em ${ATTR[d.value.bgAttr].name}: escolha outro atributo para ele.`)
  if (!s.value.poderes.some(x => x.nome.trim())) p[5].push('Nenhum Poder ainda. Você pode montá-los depois, com a Suprema Corte.')
  if (!s.value.nome.trim()) p[6].push('Dê um nome ao Hipotético.')
  return p
})
const blocking = n => (n === 1 && !s.value.faccao) || (n === 2 && !s.value.background) || (n === 3 && (!baseValid(s.value) || (d.value.bonusOver && !s.value.bonusAlt))) || (n === 6 && !s.value.nome.trim())
function go(n) {
  for (let k = 1; k < n; k++) if (blocking(k)) { n = k; break }
  step.value = n
  const top = document.querySelector('.wizard')?.getBoundingClientRect().top
  if (top < 0) window.scrollBy({ top: top - 70 })
}
function finish() {
  for (let k = 1; k <= LAST; k++) if (blocking(k)) { step.value = k; return }
  // Velho Conhecido da Justiça: começa a partida com 1 Processo
  if (d.value.bg?.id === 'vitima-da-sociedade-com-tornozeleira' && !s.value.processos) s.value.processos = 1
  s.value.etapa = 99
  emit('done')
}
</script>

<template>
  <section class="wizard hp-wizard">
    <ol class="stepper hp-stepper">
      <li v-for="st in STEPS" :key="st.n" :class="{ on: step === st.n, done: step > st.n }">
        <button @click="go(st.n)" :title="st.n + '. ' + st.t">
          <span class="st-n"><MdiIcon v-if="step > st.n" name="check" :size="18" /><template v-else>{{ st.n }}</template></span>
          <span class="st-t">{{ st.t }}</span>
        </button>
      </li>
    </ol>
    <p class="wz-kicker"><MdiIcon :name="cur.i" :size="16" /> Passo {{ step }} de {{ LAST }} · <RouterLink to="/hipoteticos/militantes">Militantes (Cap. 3)</RouterLink> · <RouterLink to="/hipoteticos/hipotetico/atributos">Atributos (Cap. 2)</RouterLink></p>

    <!-- 1. FACÇÃO -->
    <div v-if="step === 1" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="account-group" :size="26" /> Facção</h2>
      <p class="w-note">Todo Militante pertence a uma Facção. Ela dá um Traço, um Vício e a base eleitoral onde o Hipotético começa. Nenhuma é melhor que a outra; todas apanham igual.</p>
      <div class="hp-fac-pick">
        <button v-for="f in factions" :key="f.id" type="button" class="hp-fac-card" :class="['cor-' + f.cor, { on: s.faccao === f.id }]" @click="pickFaction(f)">
          <span class="hp-faction-lado"><MdiIcon :name="pageIcon(f.id)" :size="14" /> {{ f.lado }}</span>
          <b>{{ f.nome }}</b>
          <em>{{ f.intro }}</em>
          <span v-for="r in f.rules" :key="r.k" class="hp-fac-rule"><small>{{ r.k }}</small><span v-html="renderInline(r.v, { plain: true })"></span></span>
        </button>
      </div>
    </div>

    <!-- 2. BACKGROUND -->
    <div v-if="step === 2" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="card-account-details" :size="26" /> Background</h2>
      <p class="w-note">Escolha ou role <DieIcon :n="12" count="1" :size="16" />. O Background dá +1 em um atributo e um Talento próprio.</p>
      <div class="w-row"><button class="btn sm" @click="rollBackground"><DieIcon :n="12" :size="15" /> Rolar</button></div>
      <div class="hp-bg-pick">
        <button v-for="b in fac?.backgrounds || []" :key="b.id" type="button" class="hp-bg-opt" :class="{ on: s.background === b.id }" @click="s.background = b.id">
          <img :src="asset(b.img, 'hipoteticos')" alt="" loading="lazy" />
          <span class="hp-bg-d">{{ b.d }}</span>
          <span class="hp-bg-opt-t"><b>{{ b.name }}</b><small :style="{ color: ATTRS.find(a => a.name === b.attr)?.color }">+1 {{ b.attr }}</small></span>
        </button>
      </div>
      <div v-if="d.bg" class="wz-preview">
        <h4><MdiIcon name="star-circle" :size="16" /> {{ d.bg.name }} · +1 {{ d.bg.attr }}</h4>
        <p v-html="renderInline(d.bg.talent)"></p>
        <p class="hp-bg-roast">{{ d.bg.roast }}</p>
      </div>
    </div>

    <!-- 3. ATRIBUTOS -->
    <div v-if="step === 3" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="chart-line" :size="26" /> Atributos</h2>
      <p class="w-note">Distribua 4, 4, 6, 6, 8 e 8, ou {{ POINTS }} pontos (mínimo 1, máximo 8). O bônus do Background entra depois; se passar de 8, vai para outro atributo.</p>
      <div class="seg">
        <button class="chip" :class="{ on: s.metodo === 'array' }" @click="setMetodo('array')">4, 4, 6, 6, 8, 8</button>
        <button class="chip" :class="{ on: s.metodo === 'pontos' }" @click="setMetodo('pontos')">{{ POINTS }} pontos</button>
        <span v-if="s.metodo === 'pontos'" class="hp-pts" :class="{ bad: used !== POINTS }">{{ used }} / {{ POINTS }}</span>
      </div>
      <div class="hp-attr-pick">
        <div v-for="a in ATTRS" :key="a.id" class="hp-ap" :style="{ '--c': a.color }">
          <MdiIcon :name="a.icon" :size="24" />
          <b>{{ a.name }}</b>
          <select v-if="s.metodo === 'array'" :value="s.base[a.id] || ''" @change="e => s.base[a.id] = Number(e.target.value) || 0">
            <option value="">—</option><option v-for="v in arrayOptions(a.id)" :key="v" :value="v">{{ v }}</option>
          </select>
          <span v-else class="lvl-row"><button class="mini" @click="bump(a.id, -1)">−</button><span class="big-n">{{ s.base[a.id] }}</span><button class="mini" @click="bump(a.id, 1)">+</button></span>
          <span class="hp-ap-final" :class="{ plus: d.bonusTo === a.id }">{{ d.criacao[a.id] }}<small v-if="d.bonusTo === a.id"> (+1 {{ d.bg?.name }})</small></span>
          <small class="hp-ap-lim">Limite: {{ a.limite }}</small>
        </div>
      </div>
      <h3 class="wz-sub"><MdiIcon name="chart-bar" :size="20" /> Como o Hipotético fica <small>escala de 1 a 12 · na criação, o teto é 8{{ s.metodo === 'pontos' ? ' · arraste para distribuir os pontos' : '' }}</small></h3>
      <AttrBars :values="d.criacao" creation :editable="s.metodo === 'pontos'" @set="setFromBar">
        <template #side-head><span>Dano</span></template>
        <template #side="{ a }"><span class="hp-bar-dmg"><DieIcon v-if="d.dado[a.id]" :n="d.dado[a.id]" :size="16" />{{ d.dado[a.id] ? ' + T' : 'só T' }}</span></template>
      </AttrBars>
      <label v-if="d.bonusOver" class="fld hp-alt">O +1 de {{ d.bg?.name }} passaria de 8: coloque-o em
        <select v-model="s.bonusAlt"><option value="">Escolha…</option><option v-for="a in ATTRS.filter(x => x.id !== d.bgAttr && (Number(s.base[x.id]) || 0) < 8)" :key="a.id" :value="a.id">{{ a.name }}</option></select></label>
    </div>

    <!-- 4. VALORES DERIVADOS -->
    <div v-if="step === 4" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="calculator-variant" :size="26" /> Valores derivados</h2>
      <div class="wz-counters">
        <span class="stat big"><MdiIcon name="heart-pulse" :size="24" /><span>Integridade</span><b>{{ d.intMax }}</b><small>20 + Militância + Estratégia + Comunicação</small></span>
        <span class="stat big"><MdiIcon name="cash-multiple" :size="24" /><span>Orçamento</span><b class="hp-money">{{ fmtMoney(d.orcMax) }}</b><small>({{ fmtUnitsWord(d.orcMax) }}) · 10 + Popularidade + Manipulação + Aliados</small></span>
        <span v-for="df in d.defesas" :key="df.id" class="stat"><MdiIcon :name="df.icon" :size="24" /><span>{{ df.name }}</span><b>{{ df.total }}</b><small>{{ defFormula(df) }}</small></span>
        <span class="stat"><MdiIcon name="drama-masks" :size="24" /><span>Cara de Pau</span><b>1</b><small>Todo candidato já nasce com uma</small></span>
        <span class="stat"><MdiIcon name="map-marker" :size="24" /><span>Territórios</span><b>{{ d.baseTerr }}</b><small>{{ d.faccao?.rules.find(r => r.k.startsWith('Base'))?.k }}</small></span>
      </div>
      <h3 class="wz-sub"><MdiIcon name="dice-multiple" :size="20" /> Dados de dano</h3>
      <div class="hp-dice-row">
        <span v-for="a in ATTRS" :key="a.id" :style="{ '--c': a.color }"><MdiIcon :name="a.icon" :size="16" />{{ a.name }}<b><DieIcon v-if="d.dado[a.id]" :n="d.dado[a.id]" :size="17" />{{ d.dado[a.id] ? '' : '—' }} + T</b></span>
      </div>
    </div>

    <!-- 5. PODERES -->
    <div v-if="step === 5" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="auto-fix" :size="26" /> Poderes</h2>
      <p class="w-note">Todo Hipotético tem exatamente 6 Poderes: 1 Plausível, 2 Exagerados, 2 Absurdos e 1 Inconstitucional, criados pela Suprema Corte junto com o Militante. O custo é pago em Orçamento a cada uso. Se ainda não combinou com a Corte, pule: dá para montar na ficha depois.</p>
      <div class="hp-pw-list">
        <PowerEditor v-for="(p, i) in s.poderes" :key="i" :power="p" :n="i + 1" :attrs="d.cur" compact lock-level :capitalista="d.capitalista" />
      </div>
    </div>

    <!-- 6. IDENTIDADE -->
    <div v-if="step === 6" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="account-tie-voice" :size="26" /> Identidade</h2>
      <div class="fgrid">
        <label class="fld w2">Nome do Hipotético<input type="text" v-model="s.nome" placeholder="O candidato com o volume no máximo" autofocus /></label>
        <label class="fld">Militante (jogador)<input type="text" v-model="s.militante" /></label>
        <label class="fld">Partido<input type="text" v-model="s.partido" placeholder="Sigla de três letras e nenhuma ideologia" /></label>
        <label class="fld w4">Slogan<input type="text" v-model="s.slogan" placeholder="Cabe num santinho e não quer dizer nada" /></label>
        <label class="fld w2">Aparência<textarea v-model="s.aparencia" rows="2"></textarea></label>
        <label class="fld w2">Promessas de campanha<textarea v-model="s.promessas" rows="2" placeholder="Que ninguém vai cumprir"></textarea></label>
      </div>
    </div>

    <ul v-if="problems[step].length" class="wz-warn"><li v-for="p in problems[step]" :key="p">{{ p }}</li></ul>
    <div class="wz-nav">
      <button class="btn ghost" :disabled="step === 1" @click="go(step - 1)"><ArrowLeft :size="16" /> Voltar</button>
      <span class="wz-pos">{{ step }}/{{ LAST }} · {{ cur.t }}</span>
      <button v-if="step < LAST" class="btn" @click="go(step + 1)" :disabled="blocking(step)">Próximo <ArrowRight :size="16" /></button>
      <button v-else class="btn" @click="finish" :disabled="blocking(step)"><Check :size="16" /> Concluir e ver ficha</button>
    </div>
  </section>
</template>

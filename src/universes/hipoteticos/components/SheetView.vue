<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus, Copy, Trash2, Download, Upload, Printer } from 'lucide-vue-next'
import MdiIcon from '../../../components/MdiIcon.vue'
import SheetWizard from './SheetWizard.vue'
import PowerEditor from './PowerEditor.vue'
import CostTag from './CostTag.vue'
import { fmtMoney, fmtUnits, fmtUnitsWord } from '../lib/money.js'
import { CD_LABEL } from '../lib/powers.js'
import AttrBars from './AttrBars.vue'
import DieIcon from './DieIcon.vue'
import { renderInline } from '../../../core/inline.js'
import { slugify } from '../../../core/markdown.js'
import { fmtMod } from '../../../core/dice.js'
import { store, doRoll } from '../../../core/store.js'
import { asset } from '../../../core/universe.js'
import { factions } from '../lib/book.js'
import { pageIcon } from '../lib/iconmap.js'
import { ATTRS, ATTR, DEFESAS, defFormula, RECOMPENSAS, FASES, sheets, createSheet, duplicateSheet, deleteSheet, importSheet, derive, findFaction, findBackground, addAbalo, addPerseguicao } from '../lib/sheets.js'

const route = useRoute()
const router = useRouter()
const current = computed(() => sheets.find(s => s.id === route.params.id) || null)
const d = computed(() => current.value ? derive(current.value) : null)
const inWizard = computed(() => { const e = current.value?.etapa; return e >= 1 && e <= 6 })
const toTop = () => window.scrollTo({ top: 0 })
const BASE = '/hipoteticos/ficha'

function novo() { const s = createSheet(); router.push(BASE + '/' + s.id) }
function duplicar() { const s = duplicateSheet(current.value); router.push(BASE + '/' + s.id) }
function excluir() {
  if (!confirm(`Excluir a ficha "${current.value.nome || 'sem nome'}"? Esta ação não pode ser desfeita.`)) return
  deleteSheet(current.value.id); router.push(BASE)
}
function exportar() {
  const blob = new Blob([JSON.stringify(current.value, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `hipotetico-${slugify(current.value.nome || 'sem-nome')}.json`
  a.click(); URL.revokeObjectURL(a.href)
}
const fileIn = ref(null)
function importar(e) {
  const f = e.target.files[0]; if (!f) return
  f.text().then(t => { try { const s = importSheet(JSON.parse(t)); router.push(BASE + '/' + s.id) } catch { alert('Arquivo de ficha inválido.') } })
  e.target.value = ''
}
const printSheet = () => window.print()
const sheetName = s => s.nome || 'Hipotético sem nome'
const sheetSub = s => [findBackground(s.faccao, s.background)?.name, findFaction(s.faccao)?.nome, FASES[s.fase]].filter(Boolean).join(' · ')
const portraitOf = s => { const b = findBackground(s.faccao, s.background); return b ? asset(b.img, 'hipoteticos') : null }

// rolagens: d20 + atributo (Vantagem e Desvantagem pela bandeja de dados)
const roll = (label, bonus) => doRoll('1d20' + (bonus >= 0 ? '+' : '') + bonus, { label })
const rollDamage = (a, label) => {
  const T = d.value.territorios, die = d.value.dado[a]
  if (!die) { flash(`${label}: ${T} de dano (atributo 1–2: só os Territórios).`); return }
  doRoll(`1d${die}+${T}`, { label })
}
const mestre = computed(() => current.value?.background === 'mago-do-mindset-quantico')
const rollInit = () => doRoll('1d20+' + d.value.cur.est, { label: 'Iniciativa' + (mestre.value ? ' (Acordei às 4h57: Vantagem)' : ''), adv: mestre.value ? 1 : undefined })

// recursos: o valor atual começa no máximo e nunca passa dele
const clamp = (v, max) => Math.max(0, Math.min(max, Number(v) || 0))
const integ = computed({ get: () => Math.min(current.value.integridade ?? d.value.intMax, d.value.intMax), set: v => { current.value.integridade = clamp(v, d.value.intMax) } })
const orc = computed({ get: () => Math.min(current.value.orcamento ?? d.value.orcMax, d.value.orcMax), set: v => { current.value.orcamento = clamp(v, d.value.orcMax) } })
const terr = computed({ get: () => d.value.territorios, set: v => { current.value.territorios = Math.max(0, Number(v) || 0) } })
const pct = (v, max) => Math.max(0, Math.min(100, max ? v / max * 100 : 0))
const recontagem = computed(() => integ.value === 0)
const cara = v => { current.value.caraDePau = Math.max(0, Math.min(d.value.caraMax, (current.value.caraDePau || 0) + v)) }

// Abalo, Perseguição e bônus temporários
const msg = ref('')
const flash = t => { msg.value = t; if (t) setTimeout(() => { if (msg.value === t) msg.value = '' }, 4000) }
const abalo = a => flash(addAbalo(current.value, a))
const persegue = a => flash(addPerseguicao(current.value, a))
const tirar = (k, a) => { current.value[k][a] = Math.max(0, (current.value[k][a] || 0) - 1) }
const temp = (a, v) => { current.value.temp[a] = (current.value.temp[a] || 0) + v }
function semanaNova() {
  // fim da semana: Abalos e bônus temporários acabam; a Marca da Internet cai (fora da ficha)
  for (const a of ATTRS) { current.value.abalos[a.id] = 0; current.value.temp[a.id] = 0 }
  current.value.semana = (current.value.semana || 1) + 1
  flash('Nova semana: Abalos e Impulsos zerados. Lembre-se da Influência (+1 Território neutro).')
}

// usar um Poder: paga o custo, Inconstitucional dá Processo, Temporário/Permanente fica ativo
function usePower(i) {
  const p = current.value.poderes[i], c = d.value.poderes[i].custo
  orc.value = orc.value - c.total
  if (p.nivel === 'inconstitucional') processo(1)
  if (p.dur !== 'inst') p.ativo = true
  flash(`${p.nome}: −${fmtUnits(c.total)} de Orçamento${p.nivel === 'inconstitucional' ? ' e +1 Processo' : ''}.`)
}

// Recompensas e progressão
const addRecompensa = () => current.value.recompensas.push({ momento: RECOMPENSAS[0], attr: '' })

// Processos e Impeachment
const processo = v => { current.value.processos = Math.max(0, (current.value.processos || 0) + v) }

const TABS = [
  ['atributos', 'Atributos', 'chart-line'], ['acoes', 'Ataques e ações', 'sword-cross'], ['poderes', 'Poderes', 'auto-fix'],
  ['campanha', 'Campanha', 'map-marker'], ['militante', 'Militante', 'account-group'], ['progressao', 'Progressão', 'stairs-up'], ['historia', 'História', 'book-open-variant']
]
const tab = ref('atributos')
const editing = ref(false)
const fac = computed(() => d.value?.faccao)
const defOf = id => d.value.defesas.find(x => x.id === id)
const custoTotal = computed(() => d.value.poderes.reduce((s, p) => s + (p.nome ? p.custo.total : 0), 0))
</script>

<template>
  <div class="page-wrap wide sheet-page hp-sheet-page">
    <article class="article">
      <header class="chap-head sheet-head">
        <div><span class="kicker"><MdiIcon name="card-account-details-star" :size="15" /> Ferramenta · Capítulos 2 e 3</span></div>
        <h1 class="chap-title"><span class="title-ic"><MdiIcon name="card-account-details-star" :size="56" /></span>Ficha do Hipotético</h1>
        <p class="chap-sub">Crie o candidato seguindo os <RouterLink to="/hipoteticos/militantes">Militantes</RouterLink> e os <RouterLink to="/hipoteticos/hipotetico/atributos">Atributos</RouterLink>, e acompanhe Integridade, Orçamento, Processos e Territórios a cada Semana de Campanha. A ficha fica salva neste navegador.</p>
      </header>

      <div class="sheet-list no-print">
        <div class="sheet-list-actions">
          <button class="btn" @click="novo"><Plus :size="16" /> Nova ficha</button>
          <button class="btn ghost" @click="fileIn.click()"><Upload :size="16" /> Importar</button>
          <input ref="fileIn" type="file" accept="application/json" hidden @change="importar" />
        </div>
        <RouterLink v-for="s in sheets" :key="s.id" :to="BASE + '/' + s.id" class="sheet-chip" :class="{ on: current?.id === s.id }">
          <img v-if="portraitOf(s)" class="hp-chip-img" :src="portraitOf(s)" alt="" />
          <MdiIcon v-else name="account-tie-voice" :size="20" />
          <span><b>{{ sheetName(s) }}</b><small>{{ sheetSub(s) }}</small></span>
        </RouterLink>
      </div>

      <div v-if="!current" class="sheet-empty">
        <MdiIcon name="vote" :size="72" />
        <p v-if="sheets.length">Escolha uma ficha acima ou crie uma nova.</p>
        <p v-else>Nenhum Hipotético ainda. O Bostil está esperando o seu candidato.</p>
        <button class="btn" @click="novo"><Plus :size="16" /> Criar Hipotético</button>
      </div>

      <template v-else>
        <div class="sheet-actions no-print">
          <button class="btn sm ghost" @click="duplicar"><Copy :size="14" /> Duplicar</button>
          <button class="btn sm ghost" @click="exportar"><Download :size="14" /> Exportar</button>
          <button class="btn sm ghost" @click="printSheet"><Printer :size="14" /> Imprimir</button>
          <button v-if="!inWizard" class="btn sm ghost" @click="current.etapa = 1; toTop()"><MdiIcon name="format-list-numbered" :size="14" /> Refazer em etapas</button>
          <button v-else class="btn sm ghost" @click="current.etapa = 99"><MdiIcon name="card-account-details" :size="14" /> Pular para a ficha completa</button>
          <button class="btn sm ghost danger" @click="excluir"><Trash2 :size="14" /> Excluir</button>
        </div>

        <SheetWizard v-if="inWizard" :key="current.id" :sheet="current" @done="toTop" />
        <div v-else class="ds-sheet hp-sheet" :class="fac ? 'cor-' + fac.cor : ''">
          <!-- identidade -->
          <section class="ds-hero">
            <div class="ds-portrait"><img v-if="portraitOf(current)" :src="portraitOf(current)" alt="" /><MdiIcon v-else name="account-tie-voice" :size="72" /></div>
            <div class="ds-id">
              <input class="ds-name" v-model="current.nome" placeholder="Nome do Hipotético" aria-label="Nome" />
              <div class="ds-role">
                <MdiIcon :name="pageIcon(current.faccao) || 'account-group'" :size="18" />
                <b>{{ d.bg?.name || 'Sem Background' }}</b><span v-if="fac"> · {{ fac.nome }}</span>
              </div>
              <div class="ds-tags">
                <span v-if="current.partido" class="ds-tag" title="Partido"><MdiIcon name="flag-variant" :size="15" />{{ current.partido }}</span>
                <span v-if="current.militante" class="ds-tag" title="Militante"><MdiIcon name="account" :size="15" />{{ current.militante }}</span>
                <span class="ds-tag" title="Fase do jogo"><MdiIcon name="podium" :size="15" />{{ FASES[current.fase] }}</span>
                <span v-if="current.lado" class="ds-tag" title="Lado no Mandato"><MdiIcon :name="current.lado === 'oposicao' ? 'hand-back-right-off' : 'handshake'" :size="15" />{{ current.lado === 'oposicao' ? 'Oposição' : 'Coalizão' }}</span>
              </div>
              <p v-if="current.slogan" class="hp-slogan">“{{ current.slogan }}”</p>
              <button class="btn sm ghost no-print" @click="editing = !editing"><MdiIcon name="pencil" :size="14" /> {{ editing ? 'Fechar edição' : 'Editar origem' }}</button>
            </div>
            <div class="ds-level">
              <span class="ds-lv">{{ current.semana }}</span>
              <b>Semana</b>
              <small>de Campanha</small>
              <button class="btn sm no-print" @click="semanaNova"><MdiIcon name="calendar-arrow-right" :size="14" /> Próxima semana</button>
            </div>
          </section>

          <section v-if="editing" class="sheet-card ds-edit no-print">
            <div class="fgrid">
              <label class="fld">Militante<input type="text" v-model="current.militante" /></label>
              <label class="fld">Partido<input type="text" v-model="current.partido" /></label>
              <label class="fld w2">Slogan<input type="text" v-model="current.slogan" /></label>
              <label class="fld">Facção<select v-model="current.faccao" @change="current.background = ''"><option v-for="f in factions" :key="f.id" :value="f.id">{{ f.title }}</option></select></label>
              <label class="fld">Background<select v-model="current.background"><option value="">Escolha…</option><option v-for="b in fac?.backgrounds || []" :key="b.id" :value="b.id">{{ b.d }}. {{ b.name }}</option></select></label>
              <label class="fld">Fase<select v-model="current.fase"><option v-for="(n, k) in FASES" :key="k" :value="k">{{ n }}</option></select></label>
              <label class="fld">Semana<input type="number" min="1" max="10" v-model.number="current.semana" /></label>
            </div>
            <p class="w-note">Para mudar a distribuição dos atributos, use “Refazer em etapas”.</p>
          </section>

          <p v-if="msg" class="hp-flash" role="status">{{ msg }}</p>

          <!-- recursos -->
          <section class="ds-vitals">
            <div class="ds-vital hp-v-int" :class="{ alert: recontagem }">
              <span class="ds-vl"><MdiIcon name="heart-pulse" :size="18" /> Integridade</span>
              <div class="ds-vv"><button class="mini no-print" @click="integ = integ - 1">−</button><b>{{ integ }}</b><span>/ {{ d.intMax }}</span><button class="mini no-print" @click="integ = integ + 1">+</button></div>
              <div class="ds-bar"><i :style="{ width: pct(integ, d.intMax) + '%' }"></i></div>
              <small><b v-if="recontagem" class="ds-alert">Recontagem</b><template v-else>{{ integ < d.intMax / 2 ? 'Abaixo da metade: Pronunciamento dá Cara de Pau' : 'De pé' }}</template></small>
            </div>
            <div class="ds-vital hp-v-orc" :class="{ alert: orc === 0 }">
              <span class="ds-vl"><MdiIcon name="cash-multiple" :size="18" /> Orçamento</span>
              <div class="ds-vv"><button class="mini no-print" @click="orc = orc - 1">−</button><b class="hp-money">{{ fmtMoney(orc) }}</b><span>({{ orc }} / {{ fmtUnitsWord(d.orcMax) }})</span><button class="mini no-print" @click="orc = orc + 1">+</button></div>
              <div class="ds-bar"><i :style="{ width: pct(orc, d.orcMax) + '%' }"></i></div>
              <small><b v-if="orc === 0" class="ds-alert">Poderes bloqueados: só Desvio a Descoberto</b><template v-else>Desvio até <CostTag :units="d.cur.man" :size="13" /> por teste</template></small>
            </div>
            <div class="ds-vital hp-v-cara">
              <span class="ds-vl"><MdiIcon name="drama-masks" :size="18" /> Cara de Pau</span>
              <div class="ds-vv"><button class="mini no-print" @click="cara(-1)">−</button><b>{{ current.caraDePau }}</b><span>/ {{ d.caraMax === Infinity ? '∞' : d.caraMax }}</span><button class="mini no-print" @click="cara(1)">+</button></div>
              <div class="ds-bar"><i :style="{ width: (current.caraDePau ? 100 : 0) + '%' }"></i></div>
              <small>Vantagem ou Negar a Realidade (+1 Processo)</small>
            </div>
            <div class="ds-vital hp-v-proc" :class="{ alert: current.fase === 'mandato' && current.processos >= 10 }">
              <span class="ds-vl"><MdiIcon name="stamper" :size="18" /> Processos</span>
              <div class="ds-vv"><button class="mini no-print" @click="processo(-1)">−</button><b>{{ current.processos }}</b><span v-if="current.fase === 'mandato'">/ 10</span><button class="mini no-print" @click="processo(1)">+</button></div>
              <div class="ds-bar"><i :style="{ width: (current.fase === 'mandato' ? pct(current.processos, 10) : Math.min(100, current.processos * 10)) + '%' }"></i></div>
              <small><button class="btn sm ghost no-print" @click="doRoll('1d6', { label: 'Punição da Suprema Corte' })"><DieIcon :n="6" :size="15" /> Punição</button><template v-if="current.fase === 'mandato'"> Impeachment em 10</template></small>
            </div>
          </section>

          <!-- Defesas e referências -->
          <section class="ds-stats">
            <div v-for="df in d.defesas" :key="df.id" :title="defFormula(df)"><MdiIcon :name="df.icon" :size="18" /><span>{{ df.name }}</span><b>{{ df.total }}</b></div>
            <div><MdiIcon name="timer-sand" :size="18" /><span>Iniciativa</span><b><button class="dice" @click="rollInit">{{ fmtMod(d.cur.est) }}</button></b></div>
            <div><MdiIcon name="map-marker" :size="18" /><span>Territórios</span><b><input class="tiny hp-inline-n" type="number" min="0" v-model.number="terr" aria-label="Territórios" /></b></div>
            <div><MdiIcon name="vote" :size="18" /><span>Urnas</span><b><input class="tiny hp-inline-n" type="number" min="0" max="45" v-model.number="current.urnas" aria-label="Urnas" /></b></div>
            <div><MdiIcon name="airplane" :size="18" /><span>Viagens</span><b>{{ d.cur.est }}</b></div>
            <div><MdiIcon name="auto-fix" :size="18" /><span>Poderes ativos</span><b :class="{ 'hp-over': d.ativos > d.cur.ali }">{{ d.ativos }} / {{ d.cur.ali }}</b></div>
          </section>

          <div v-if="d.colapso.length" class="hp-colapso">
            <MdiIcon name="alert-octagon-outline" :size="20" /> <b>Colapso:</b>
            <span v-for="c in d.colapso" :key="c" class="cond" :data-c="c.toLowerCase()">{{ c }}</span>
            <small>Comoção: Vantagem em todas as Recuperações.</small>
          </div>

          <nav class="ds-tabs no-print" role="tablist">
            <button v-for="[k, l, ic] in TABS" :key="k" role="tab" :class="{ on: tab === k }" @click="tab = k"><MdiIcon :name="ic" :size="17" /><span>{{ l }}</span></button>
          </nav>

          <!-- Atributos -->
          <section v-show="tab === 'atributos'" class="ds-panel">
            <AttrBars :values="d.cur" :perm="d.perm">
              <template #side="{ a }">
                <button class="dice" :title="'Teste de ' + a.name" @click="roll('Teste de ' + a.name, d.cur[a.id])">{{ fmtMod(d.cur[a.id]) }}</button>
                <button class="dice" :title="'Dano · ' + a.dano" @click="rollDamage(a.id, 'Dano · ' + a.dano)"><DieIcon v-if="d.dado[a.id]" :n="d.dado[a.id]" :size="16" />{{ d.dado[a.id] ? '+' : '' }}{{ d.territorios }}</button>
              </template>
              <template #below="{ a }">
                <span class="hp-step" title="Abalos (temporários): o terceiro vira Perseguição">
                  <button class="mini no-print" title="Remover Abalo" :disabled="!current.abalos[a.id]" @click="tirar('abalos', a.id)">−</button>
                  <span class="hp-step-v"><MdiIcon name="trending-down" :size="14" />{{ current.abalos[a.id] }}/3</span>
                  <button class="mini no-print" title="Sofrer Abalo" @click="abalo(a.id)">+</button>
                </span>
                <span class="hp-step" title="Perseguições (permanentes)">
                  <button class="mini no-print" title="Remover Perseguição" :disabled="!current.perseguicoes[a.id]" @click="tirar('perseguicoes', a.id)">−</button>
                  <span class="hp-step-v"><MdiIcon name="account-cancel" :size="14" />{{ current.perseguicoes[a.id] }}</span>
                  <button class="mini no-print" title="Sofrer Perseguição" @click="persegue(a.id)">+</button>
                </span>
                <span class="hp-step" title="Impulsos e bônus temporários">
                  <button class="mini no-print" title="−1 temporário" @click="temp(a.id, -1)">−</button>
                  <span class="hp-step-v"><MdiIcon name="trending-up" :size="14" />{{ fmtMod(current.temp[a.id] || 0) }}</span>
                  <button class="mini no-print" title="+1 temporário" @click="temp(a.id, 1)">+</button>
                </span>
              </template>
            </AttrBars>
            <p class="w-note">Escala de 1 a 12; o ícone marca onde termina a faixa de cada dado de dano. Botões: teste (d20 + atributo) e dano. Contadores: Abalo, Perseguição e bônus temporário. Listras: o que Abalos tiraram. Faixa clara: Impulso. Abalo dura até o fim da sua próxima semana ou até uma Recuperação; o terceiro no mesmo atributo vira Perseguição. Ao cair, o atributo derruba 1 do valor atual de Integridade ou Orçamento.</p>
          </section>

          <!-- Ataques e ações -->
          <section v-show="tab === 'acoes'" class="ds-panel">
            <h3 class="ds-h"><MdiIcon name="sword-cross" :size="18" /> Ataques</h3>
            <div class="tbl-wrap"><table class="ptable hp-atk">
              <thead><tr><th>Atributo</th><th>Ataque Hipotético</th><th>Ataque Virtual <small class="hp-net"><MdiIcon name="web" :size="13" /> Internet</small></th><th>Defesa do alvo</th></tr></thead>
              <tbody>
                <tr v-for="a in ATTRS" :key="a.id" :style="{ '--c': a.color }">
                  <td><MdiIcon :name="a.icon" :size="16" /> <b>{{ a.name }}</b></td>
                  <td><b>{{ a.dano }}</b>
                    <button class="dice" @click="roll(a.dano, d.cur[a.id])">{{ fmtMod(d.cur[a.id]) }}</button>
                    <button class="dice" @click="rollDamage(a.id, 'Dano · ' + a.dano)"><DieIcon v-if="d.dado[a.id]" :n="d.dado[a.id]" :size="16" />{{ d.dado[a.id] ? '+' : '' }}{{ d.territorios }}</button></td>
                  <td><b>{{ a.abalo }}</b> <button class="dice" @click="roll(a.abalo, d.cur[a.id])">{{ fmtMod(d.cur[a.id]) }}</button> <small>−1 {{ ATTR[a.abala].name }}</small></td>
                  <td>{{ DEFESAS[a.defesa].name }}</td>
                </tr>
              </tbody>
            </table></div>
            <p class="w-note">Ataque Hipotético só dentro do Alcance; Ataque Virtual (Internet) alcança o mapa inteiro. 20 natural: Perseguição em vez de Abalo, ou dobro de dados de dano.</p>

            <div class="ds-grid3 hp-actions">
              <div class="ds-box">
                <h3 class="ds-h"><MdiIcon name="star-shooting" :size="18" /> Ações Especiais</h3>
                <div v-for="a in ATTRS" :key="a.id" class="hp-act">
                  <b>{{ a.especial[0] }}</b> <button class="dice" @click="roll(a.especial[0], d.cur[a.id])">{{ fmtMod(d.cur[a.id]) }}</button>
                  <small>{{ a.especial[1] }}. {{ a.especial[2] }}</small>
                </div>
              </div>
              <div class="ds-box">
                <h3 class="ds-h"><MdiIcon name="bandage" :size="18" /> Recuperação <small>CD 15</small></h3>
                <div v-for="a in ATTRS" :key="a.id" class="hp-act">
                  <b>{{ a.rec[0] }}</b> <button class="dice" @click="roll(a.rec[0], d.cur[a.id])">{{ fmtMod(d.cur[a.id]) }}</button>
                  <small>{{ a.rec[1] }} · recupera <DieIcon v-if="d.dado[a.id]" :n="d.dado[a.id]" :size="14" />{{ d.dado[a.id] ? ' + ' : '' }}{{ d.territorios }} ou remove um Abalo</small>
                </div>
              </div>
              <div class="ds-box">
                <h3 class="ds-h"><MdiIcon name="piggy-bank" :size="18" /> Arrecadação <small>CD 15</small></h3>
                <div v-for="a in ATTRS" :key="a.id" class="hp-act">
                  <b>{{ a.arr[0] }}</b> <button class="dice" @click="roll(a.arr[0], d.cur[a.id])">{{ fmtMod(d.cur[a.id]) }}</button>
                  <small>{{ a.arr[1] }} · <DieIcon v-if="d.dado[a.id]" :n="d.dado[a.id]" :size="14" />{{ d.dado[a.id] ? ' + ' : '' }}{{ d.territorios }} de Orçamento (× R$ 100 mil)</small>
                </div>
              </div>
            </div>
            <div class="w-row">
              <button class="btn sm ghost" @click="doRoll('1d20', { label: 'Fiscalização' })"><DieIcon :n="20" :size="15" /> Fiscalização</button>
              <button class="btn sm ghost" @click="roll('Disputar a Internet', d.cur.com + d.cur.mil + (current.faccao === 'hashtag' ? 1 : 0) + (current.background === 'cacador-de-clickbait' ? 1 : 0))"><MdiIcon name="web" :size="14" /> Disputar a Internet {{ fmtMod(d.cur.com + d.cur.mil + (current.faccao === 'hashtag' ? 1 : 0) + (current.background === 'cacador-de-clickbait' ? 1 : 0)) }}</button>
            </div>
          </section>

          <!-- Poderes -->
          <section v-show="tab === 'poderes'" class="ds-panel">
            <p class="w-note">Seis Poderes, criados com a Suprema Corte. Custo total da lista: <CostTag :units="custoTotal" />. Temporários e Permanentes ativos contam no Limite de Aliados ({{ d.ativos }}/{{ d.cur.ali }}).</p>
            <div class="hp-pw-list">
              <div v-for="(p, i) in current.poderes" :key="i" class="hp-pw-wrap">
                <PowerEditor :power="p" :n="i + 1" :attrs="d.cur" lock-level :capitalista="d.capitalista" />
                <div class="w-row no-print hp-pw-use">
                  <button class="btn sm hp-btn-money" :disabled="!p.nome || orc < d.poderes[i].custo.total" @click="usePower(i)">
                    <MdiIcon name="cash-minus" :size="15" /> Usar · {{ fmtMoney(d.poderes[i].custo.total) }} ({{ d.poderes[i].custo.total }})</button>
                  <span v-if="d.poderes[i].custo.cd === 'atributo'" class="hp-cd-chip" :title="'O alvo testa ' + ATTR[p.attr].name + ' contra esta CD'">{{ CD_LABEL.atributo }} {{ 8 + d.cur[p.attr] }}</span>
                  <button v-else class="btn sm ghost" :disabled="!p.nome" @click="roll(p.nome, d.cur[p.attr])"><DieIcon :n="20" :size="15" /> Rolar {{ fmtMod(d.cur[p.attr]) }}</button>
                  <label v-if="p.dur !== 'inst'" class="fld chk"><input type="checkbox" v-model="p.ativo" /> Ativo</label>
                </div>
              </div>
            </div>
          </section>

          <!-- Campanha -->
          <section v-show="tab === 'campanha'" class="ds-panel">
            <div class="ds-grid3">
              <div class="ds-box">
                <h3 class="ds-h"><MdiIcon name="flag-checkered" :size="18" /> Controle</h3>
                <label class="fld chk"><input type="checkbox" v-model="current.controla.internet" /> Internet <small>(+1 Jogo de Cintura)</small></label>
                <label class="fld chk"><input type="checkbox" v-model="current.controla.df" /> Distrito Federal <small>(+1 Foro Privilegiado)</small></label>
                <label class="fld chk"><input type="checkbox" v-model="current.controla.exterior" /> Exterior <small>(+1 Opinião Pública)</small></label>
                <p class="w-note">Urnas: maioria é 23 de 45.</p>
              </div>
              <div class="ds-box">
                <h3 class="ds-h"><MdiIcon name="podium" :size="18" /> Fase</h3>
                <select v-model="current.fase"><option v-for="(n, k) in FASES" :key="k" :value="k">{{ n }}</option></select>
                <template v-if="current.fase === 'mandato'">
                  <label class="fld chk"><input type="checkbox" v-model="current.eleito" /> Sou o Eleito <small>(+1 em tudo, Cara de Pau sem limite)</small></label>
                  <div v-if="!current.eleito" class="seg">
                    <button class="chip" :class="{ on: current.lado === 'oposicao' }" @click="current.lado = 'oposicao'">Oposição</button>
                    <button class="chip" :class="{ on: current.lado === 'coalizao' }" @click="current.lado = 'coalizao'">Coalizão</button>
                  </div>
                  <p v-if="!current.eleito" class="w-note">Trocar de lado rende 1 Processo por traição{{ current.faccao === 'lamuria' ? ', menos para o Mar de Lamúria' : '' }}.</p>
                </template>
              </div>
              <div class="ds-box" :class="{ 'hp-alert-box': recontagem }">
                <h3 class="ds-h"><MdiIcon name="counter" :size="18" /> Recontagem</h3>
                <button class="btn sm ghost" @click="roll('Recontagem (CD 10)', d.cur.pop)"><DieIcon :n="20" :size="15" /> Popularidade {{ fmtMod(d.cur.pop) }}</button>
                <div class="w-row">Sucessos <span class="stab"><i v-for="n in 3" :key="'s' + n" class="pip-btn" :class="{ on: current.recontagem.s >= n }" @click="current.recontagem.s = current.recontagem.s >= n ? n - 1 : n"></i></span></div>
                <div class="w-row">Falhas <span class="stab"><i v-for="n in 3" :key="'f' + n" class="pip-btn" :class="{ on: current.recontagem.f >= n }" @click="current.recontagem.f = current.recontagem.f >= n ? n - 1 : n"></i></span></div>
                <small class="w-note">A cada turno, −1 Popularidade (Perseguição). 3 sucessos: volta com 1 de Integridade. 3 falhas: Cassado.</small>
              </div>
            </div>
          </section>

          <!-- Militante -->
          <section v-show="tab === 'militante'" class="ds-panel">
            <div class="sheet-cols">
              <div v-if="fac" class="ds-box">
                <h3 class="ds-h"><MdiIcon :name="pageIcon(fac.id)" :size="18" /> {{ fac.title }}</h3>
                <p class="hp-bg-roast">{{ fac.intro }}</p>
                <p v-for="r in fac.rules" :key="r.k"><b>{{ r.k }}:</b> <span v-html="renderInline(r.v)"></span></p>
              </div>
              <div v-if="d.bg" class="ds-box">
                <h3 class="ds-h"><MdiIcon name="card-account-details" :size="18" /> {{ d.bg.name }} · +1 {{ d.bg.attr }}</h3>
                <p v-html="renderInline(d.bg.talent)"></p>
                <p class="hp-bg-roast">{{ d.bg.roast }}</p>
                <RouterLink :to="'/hipoteticos/militantes/' + fac.id + '/' + d.bg.id">Ver no livro ›</RouterLink>
              </div>
            </div>
          </section>

          <!-- Progressão -->
          <section v-show="tab === 'progressao'" class="ds-panel">
            <h3 class="ds-h"><MdiIcon name="arrow-up-bold-circle" :size="18" /> Recompensas <small>+1 permanente, máximo 12</small></h3>
            <div v-for="(r, i) in current.recompensas" :key="i" class="w-row">
              <select v-model="r.momento"><option v-for="m in RECOMPENSAS" :key="m">{{ m }}</option></select>
              <select v-model="r.attr"><option value="">Atributo…</option><option v-for="a in ATTRS" :key="a.id" :value="a.id">{{ a.name }}</option></select>
              <button class="mini" title="Remover" @click="current.recompensas.splice(i, 1)">×</button>
            </div>
            <button class="btn sm ghost no-print" @click="addRecompensa"><Plus :size="14" /> Recompensa</button>
            <table class="ptable hp-prog">
              <thead><tr><th>Atributo</th><th>Criação</th><th>Recompensas</th><th>Eleito</th><th>Perseguições</th><th>Permanente</th></tr></thead>
              <tbody><tr v-for="a in ATTRS" :key="a.id"><td><MdiIcon :name="a.icon" :size="15" /> {{ a.name }}</td><td>{{ d.criacao[a.id] }}</td><td>+{{ d.recomp[a.id] }}</td><td>{{ current.eleito ? '+1' : '—' }}</td><td>−{{ current.perseguicoes[a.id] }}</td><td><b>{{ d.perm[a.id] }}</b></td></tr></tbody>
            </table>
          </section>

          <!-- História -->
          <section v-show="tab === 'historia'" class="ds-panel">
            <div class="fgrid">
              <label class="fld w2">Aparência<textarea v-model="current.aparencia" rows="3"></textarea></label>
              <label class="fld w2">Promessas de campanha<textarea v-model="current.promessas" rows="3"></textarea></label>
              <label class="fld w4">Notas (acordos de mala, dívidas de favor, escândalos)<textarea v-model="current.notas" rows="4"></textarea></label>
            </div>
          </section>
        </div>
      </template>
    </article>
  </div>
</template>

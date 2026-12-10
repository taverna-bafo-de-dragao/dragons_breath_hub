<script setup>
// Mapa de Apuração — ferramenta da Suprema Corte (o Mestre) para acompanhar quem controla cada Território.
// Todos começam neutros; o Território conquistado ganha a cor do Hipotético. O Mestre adiciona e remove
// Hipotéticos, escolhe a cor (as 3 das Facções ou outra), troca quem controla cada Território e marca
// Urnas Anuladas (zera as Urnas) e Fronteiras Fechadas (borda tracejada). O placar conta Territórios e Urnas.
// "Finalizar Apuração" mostra o resultado: eleito, Segundo Turno ou, no Segundo Turno, o Eleito.
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import MdiIcon from '../../../components/MdiIcon.vue'
import BostilSvg from './BostilSvg.vue'
import { territories } from '../lib/book.js'
import { MAP_CREDIT } from '../lib/brasil-map.js'
import { sheets, findFaction } from '../lib/sheets.js'
import { apuracao, FACTION_COLORS, addCandidato, removeCandidato, setDono, resetApuracao, placar, militancia, limiteInternet,
  resultado, iniciarSegundoTurno, emDisputa } from '../lib/apuracao.js'

const byCode = Object.fromEntries(territories.map(t => [t.code, t]))
const cand = id => apuracao.candidatos.find(c => c.id === id) || null
const fillOf = code => cand(code === 'NET' ? apuracao.internet : apuracao.dono[code])?.cor || null
const score = computed(() => placar())
// Territórios que a Internet vai converter aparecem na cor do dono dela, clareada
const ghostOf = code => score.value.net.codes.includes(code) ? score.value.net.dono.cor : null
const pct = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%'
const turnoNome = computed(() => apuracao.turno === 2 ? 'Segundo Turno' : 'Primeiro Turno')
// no Segundo Turno, o placar e o pincel mostram só os finalistas
const naDisputa = computed(() => emDisputa())
const placarLista = computed(() => score.value.lista.filter(c => naDisputa.value.some(x => x.id === c.id)))

// clique no mapa: com o pincel, preenche direto; sem pincel, seleciona para editar
const sel = ref(null)
const brush = ref(null) // null = selecionar · 'neutro' · id do Hipotético
function pick(code) {
  if (brush.value) {
    const id = brush.value === 'neutro' ? null : brush.value
    const atual = code === 'NET' ? apuracao.internet : apuracao.dono[code]
    setDono(code, atual === id ? null : id) // clicar de novo com a mesma cor devolve à neutralidade
    sel.value = code
    return
  }
  sel.value = sel.value === code ? null : code
}
const cur = computed(() => sel.value === 'NET' ? { code: 'NET', nome: 'Internet', urnas: 0 } : sel.value ? byCode[sel.value] : null)
const donoSel = computed({
  get: () => (sel.value === 'NET' ? apuracao.internet : apuracao.dono[sel.value]) || '',
  set: v => setDono(sel.value, v || null)
})
const toggle = (k, code) => { if (apuracao[k][code]) delete apuracao[k][code]; else apuracao[k][code] = true }

// novo Hipotético
const novoNome = ref('')
const novaCor = ref(FACTION_COLORS[0].cor)
function adicionar() {
  if (!novoNome.value.trim()) return
  addCandidato(novoNome.value, novaCor.value)
  novoNome.value = ''
}
// fichas salvas que ainda não estão no mapa
const fichasFora = computed(() => sheets.filter(s => s.nome && !apuracao.candidatos.some(c => c.fichaId === s.id)))
const corDaFicha = s => FACTION_COLORS.find(f => f.faccao === s.faccao)?.cor || '#9d8f78'
const remover = c => { if (confirm(`Tirar ${c.nome} do mapa? Os Territórios dele voltam a ser neutros.`)) removeCandidato(c.id) }
const zerar = () => { if (confirm('Zerar a apuração? Todos os Territórios voltam a ser neutros, as marcações saem e a eleição volta ao Primeiro Turno.')) { resetApuracao(); sel.value = null; brush.value = null } }
const pctMaioria = u => Math.min(100, u / score.value.maioria * 100)

// Finalizar Apuração: modal com o placar final e o resultado
const final = ref(null)
const finalizar = () => { final.value = resultado() }
const fechar = () => { final.value = null }
function irAoSegundoTurno() {
  iniciarSegundoTurno(final.value.finalistas.map(c => c.id))
  final.value = null; sel.value = null; brush.value = null
}
const onKey = e => { if (e.key === 'Escape' && final.value) fechar() }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="page-wrap wide hp-apur-page">
    <article class="article">
      <header class="chap-head sheet-head">
        <div><span class="kicker"><MdiIcon name="gavel" :size="15" /> Ferramenta · Suprema Corte</span></div>
        <h1 class="chap-title"><span class="title-ic"><MdiIcon name="vote" :size="56" /></span>Mapa de Apuração</h1>
        <p class="chap-sub">Para o Mestre: acompanhe quem controla cada Território do Bostil. Todos começam neutros; o Território conquistado ganha a cor do Hipotético. Fica salvo neste navegador.</p>
      </header>

      <div class="hp-apur">
        <div class="hp-apur-main">
          <figure class="hp-map-fig hp-apur-map" @click.self="sel = null">
            <span class="hp-turno"><MdiIcon name="calendar-check" :size="15" /> {{ turnoNome }}</span>
            <BostilSvg neutral :fill-of="fillOf" :ghost-of="ghostOf" :selected="sel" :closed="apuracao.fechadas" :voided="apuracao.anuladas" @pick="pick" @clear="sel = null" />
            <figcaption class="hp-map-credit"><a :href="MAP_CREDIT.url" target="_blank" rel="noopener">{{ MAP_CREDIT.text }}</a> · {{ MAP_CREDIT.license }}</figcaption>
          </figure>

          <!-- Hipotéticos -->
          <section class="hp-apur-box">
            <h3 class="ds-h"><MdiIcon name="account-tie-voice" :size="18" /> Hipotéticos</h3>
            <div v-for="c in apuracao.candidatos" :key="c.id" class="hp-cand-row" :class="{ fora: apuracao.turno === 2 && !apuracao.finalistas.includes(c.id) }" :style="{ '--c': c.cor }">
              <input type="text" v-model="c.nome" aria-label="Nome do Hipotético" />
              <label class="hp-mil" :title="c.fichaId ? 'Militância da ficha' : 'Militância (para a Internet)'"><MdiIcon name="flag-variant" :size="14" />
                <input v-if="!c.fichaId" type="number" min="0" max="12" v-model.number="c.mil" aria-label="Militância" /><b v-else>{{ militancia(c) }}</b></label>
              <span class="hp-colors">
                <button v-for="f in FACTION_COLORS" :key="f.cor" type="button" class="hp-color" :class="{ on: c.cor === f.cor }" :style="{ background: f.cor }" :title="f.nome" @click="c.cor = f.cor"></button>
                <input type="color" v-model="c.cor" title="Outra cor" aria-label="Outra cor" />
              </span>
              <small v-if="apuracao.turno === 2 && !apuracao.finalistas.includes(c.id)" class="hp-cabo">cabo eleitoral</small>
              <button type="button" class="mini" title="Tirar do mapa" @click="remover(c)">×</button>
            </div>
            <form class="hp-cand-row hp-cand-new" @submit.prevent="adicionar" :style="{ '--c': novaCor }">
              <input type="text" v-model="novoNome" placeholder="Nome do Hipotético" aria-label="Nome do novo Hipotético" />
              <span class="hp-colors">
                <button v-for="f in FACTION_COLORS" :key="f.cor" type="button" class="hp-color" :class="{ on: novaCor === f.cor }" :style="{ background: f.cor }" :title="f.nome" @click="novaCor = f.cor"></button>
                <input type="color" v-model="novaCor" title="Outra cor" aria-label="Outra cor" />
              </span>
              <button type="submit" class="btn sm" :disabled="!novoNome.trim()">+ Adicionar</button>
            </form>
            <div v-if="fichasFora.length" class="hp-from-sheets">
              <small>Das fichas salvas:</small>
              <button v-for="s in fichasFora" :key="s.id" type="button" class="chip hp-brush-c" :style="{ '--c': corDaFicha(s) }" :title="findFaction(s.faccao)?.title || ''" @click="addCandidato(s.nome, corDaFicha(s), s.id)"><span class="hp-score-sw"></span>{{ s.nome }}</button>
            </div>
          </section>
        </div>

        <div class="hp-apur-side">
          <!-- placar -->
          <section class="hp-apur-box">
            <h3 class="ds-h"><MdiIcon name="podium" :size="18" /> Placar <small>maioria: {{ score.maioria }} Urnas</small></h3>
            <p v-if="!placarLista.length" class="w-note">Nenhum Hipotético no mapa ainda. Adicione abaixo do mapa.</p>
            <div v-for="c in placarLista" :key="c.id" class="hp-score" :style="{ '--c': c.cor }">
              <span class="hp-score-sw"></span>
              <b class="hp-score-n">{{ c.nome }} <small class="hp-score-pct">{{ pct(c.pct) }}</small></b>
              <span class="hp-score-v" title="Territórios"><MdiIcon name="map-marker" :size="15" />{{ c.territorios }}</span>
              <span class="hp-score-v" title="Urnas"><MdiIcon name="vote" :size="15" />{{ c.urnas }}</span>
              <span v-if="c.internet && apuracao.turno === 1" class="hp-score-net" :title="'A Internet converte ' + score.net.codes.length + ' Território(s) neutro(s): ' + (score.net.codes.join(', ') || 'nenhum')"><MdiIcon name="web" :size="15" />+{{ c.netUrnas }}</span>
              <span class="hp-score-bar"><i :style="{ width: pctMaioria(c.urnas) + '%' }"></i></span>
            </div>
            <div class="hp-score neutral">
              <span class="hp-score-sw"></span><b class="hp-score-n">Neutros</b>
              <span class="hp-score-v"><MdiIcon name="map-marker" :size="15" />{{ score.neutros }}</span>
              <span class="hp-score-v"><MdiIcon name="vote" :size="15" />{{ score.urnasNeutras }}</span>
            </div>
            <p v-if="score.net.dono" class="w-note hp-net-note"><MdiIcon name="web" :size="14" /> {{ score.net.dono.nome }} controla a Internet: no fim do Primeiro Turno converte {{ score.net.codes.length }} Território{{ score.net.codes.length === 1 ? '' : 's' }} neutro{{ score.net.codes.length === 1 ? '' : 's' }} (metade da Militância {{ militancia(score.net.dono) }} = {{ limiteInternet(score.net.dono) }}){{ score.net.codes.length ? ': ' + score.net.codes.join(', ') : '' }}<template v-if="score.net.semBase">. Ainda não tem Território para servir de base.</template>. Eles aparecem clareados no mapa.</p>
            <p v-if="score.anuladas" class="w-note"><MdiIcon name="vote-outline" :size="14" /> {{ score.anuladas }} Urna{{ score.anuladas > 1 ? 's' : '' }} anulada{{ score.anuladas > 1 ? 's' : '' }}.</p>
          </section>

          <!-- pincel: uma opção por linha -->
          <section class="hp-apur-box">
            <h3 class="ds-h"><MdiIcon name="brush" :size="18" /> Clique no mapa para preencher</h3>
            <div class="hp-brush">
              <button type="button" class="hp-brush-opt" :class="{ on: !brush }" @click="brush = null"><MdiIcon name="cursor-default-click" :size="17" /> Selecionar</button>
              <button type="button" class="hp-brush-opt" :class="{ on: brush === 'neutro' }" @click="brush = 'neutro'"><MdiIcon name="eraser" :size="17" /> Neutro</button>
              <button v-for="c in naDisputa" :key="c.id" type="button" class="hp-brush-opt hp-brush-c" :class="{ on: brush === c.id }" :style="{ '--c': c.cor }" @click="brush = c.id"><span class="hp-score-sw"></span>{{ c.nome }}</button>
            </div>
            <p class="w-note">Com um Hipotético escolhido, cada clique preenche o Território (clicar de novo devolve à neutralidade).</p>
          </section>

          <div class="hp-apur-actions">
            <button type="button" class="btn sm ghost danger" @click="zerar"><MdiIcon name="restore" :size="15" /> Zerar Apuração</button>
            <button type="button" class="btn sm" :disabled="!naDisputa.length" @click="finalizar"><MdiIcon name="flag-checkered" :size="15" /> Finalizar Apuração</button>
          </div>

          <!-- Território selecionado -->
          <section v-if="cur" class="hp-apur-box">
            <h3 class="ds-h"><MdiIcon :name="cur.code === 'NET' ? 'web' : cur.code === 'EX' ? 'airplane-takeoff' : 'map-marker'" :size="18" /> {{ cur.code === 'NET' || cur.code === 'EX' ? '' : cur.code + ' · ' }}{{ cur.nome }}</h3>
            <p v-if="cur.code !== 'NET'" class="hp-map-urnas"><MdiIcon name="vote" :size="18" /><span><b>{{ apuracao.anuladas[cur.code] ? 0 : cur.urnas }}</b> Urna{{ cur.urnas > 1 ? 's' : '' }} neste Território<template v-if="apuracao.anuladas[cur.code]"> (anuladas)</template></span></p>
            <label class="fld">Controlado por
              <select v-model="donoSel"><option value="">Neutro</option><option v-for="c in naDisputa" :key="c.id" :value="c.id">{{ c.nome }}</option></select></label>
            <template v-if="cur.code !== 'NET'">
              <label class="fld chk"><input type="checkbox" :checked="!!apuracao.anuladas[cur.code]" @change="toggle('anuladas', cur.code)" /> <MdiIcon name="vote-outline" :size="16" /> Urnas Anuladas <small>(o Território vale 0 Urnas)</small></label>
              <label class="fld chk"><input type="checkbox" :checked="!!apuracao.fechadas[cur.code]" @change="toggle('fechadas', cur.code)" /> <MdiIcon name="wall" :size="16" /> Fronteiras Fechadas <small>(borda tracejada no mapa)</small></label>
            </template>
          </section>
        </div>
      </div>
    </article>

    <!-- resultado da apuração -->
    <div v-if="final" class="hp-modal" @click.self="fechar">
      <div class="hp-modal-box" role="dialog" aria-modal="true" aria-labelledby="hp-res-t">
        <button type="button" class="mini hp-modal-x" title="Fechar" @click="fechar">×</button>
        <span class="kicker"><MdiIcon name="vote" :size="15" /> Apuração · {{ turnoNome }}</span>

        <div v-if="final.tipo === 'eleito'" class="hp-res-win" :style="{ '--c': final.eleito.cor }">
          <MdiIcon name="crown" :size="40" />
          <div><small>{{ apuracao.turno === 2 ? 'Eleito no Segundo Turno' : 'Eleito no Primeiro Turno' }}</small><h2 id="hp-res-t">{{ final.eleito.nome }}</h2>
            <p>{{ final.eleito.final }} Urnas ({{ pct(final.eleito.pctFinal) }}). O jogo passa ao Mandato.</p></div>
        </div>
        <div v-else-if="final.tipo === 'segundo'" class="hp-res-win runoff">
          <MdiIcon name="numeric-2-box" :size="40" />
          <div><small>Ninguém teve a maioria ({{ final.maioria }} Urnas)</small><h2 id="hp-res-t">Segundo Turno</h2>
            <p class="hp-res-vs"><template v-for="(c, i) in final.finalistas" :key="c.id"><b :style="{ color: c.cor }">{{ c.nome }}</b><span v-if="i === 0"> × </span></template></p>
            <p v-if="final.empateVaga" class="w-note">Empate na segunda vaga: a Suprema Corte decide quem vai ao Segundo Turno.</p>
            <p class="w-note">No Segundo Turno, todos os Territórios e Urnas viram neutros; os derrotados viram cabos eleitorais.</p></div>
        </div>
        <div v-else-if="final.tipo === 'empate'" class="hp-res-win runoff">
          <MdiIcon name="scale-balance" :size="40" />
          <div><small>Empate no Segundo Turno</small><h2 id="hp-res-t">Teste Resistido de Popularidade</h2>
            <p class="hp-res-vs"><b :style="{ color: final.empatados[0].cor }">{{ final.empatados[0].nome }}</b> × <b :style="{ color: final.empatados[1].cor }">{{ final.empatados[1].nome }}</b></p></div>
        </div>
        <div v-else class="hp-res-win runoff"><div><h2 id="hp-res-t">Sem Hipotéticos</h2><p>Adicione os Hipotéticos e preencha o mapa antes de finalizar.</p></div></div>

        <table v-if="final.lista.length" class="hp-res-table">
          <thead><tr><th></th><th>Hipotético</th><th>Territórios</th><th>Urnas</th><th v-if="apuracao.turno === 1">Internet</th><th>Total</th><th>%</th></tr></thead>
          <tbody>
            <tr v-for="(c, i) in final.lista" :key="c.id" :style="{ '--c': c.cor }">
              <td>{{ i + 1 }}º</td>
              <td><span class="hp-score-sw"></span> <b>{{ c.nome }}</b></td>
              <td>{{ c.territorios }}</td>
              <td>{{ c.urnas }}</td>
              <td v-if="apuracao.turno === 1">{{ c.netUrnas ? '+' + c.netUrnas : '—' }}</td>
              <td><b>{{ c.final }}</b></td>
              <td>{{ pct(c.pctFinal) }}</td>
            </tr>
          </tbody>
        </table>
        <p class="w-note">Urnas válidas: {{ final.validas }}<template v-if="final.anuladas"> ({{ final.anuladas }} anuladas)</template> · maioria: {{ final.maioria }}<template v-if="apuracao.turno === 1"> · a Internet converte antes da contagem</template>.</p>

        <div class="hp-modal-actions">
          <button v-if="final.tipo === 'segundo'" type="button" class="btn" @click="irAoSegundoTurno"><MdiIcon name="numeric-2-box" :size="16" /> Iniciar Segundo Turno</button>
          <button type="button" class="btn ghost" @click="fechar">Fechar</button>
        </div>
      </div>
    </div>
  </div>
</template>

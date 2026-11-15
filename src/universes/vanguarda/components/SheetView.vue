<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus, Copy, Trash2, Download, Upload, Printer, ChevronDown } from 'lucide-vue-next'
import MdiIcon from '../../../components/MdiIcon.vue'
import Blocks from '../../../components/Blocks.vue'
import SheetWizard from './SheetWizard.vue'
import ParamsEditor from './ParamsEditor.vue'
import { sheets, createSheet, duplicateSheet, deleteSheet, importSheet, derive, defenseOptions, levelForXp, XP_TABLE,
  PARAMS, ARCH_BY_ID, BACKGROUNDS, ARMORS, WEAPONS, TALENTS } from '../lib/sheets.js'
import { ORIGINS, ARCHETYPES, WEAPON_TRAININGS } from '../lib/sheetdata.js'
import { renderTree } from '../../../core/render.js'
import { renderInline } from '../../../core/inline.js'
import { slugify } from '../../../core/markdown.js'
import { fmtMod, rollDie } from '../../../core/dice.js'
import { cdSobrecarga } from '../lib/powerfmt.js'
import { store, doRoll } from '../../../core/store.js'
import { powers } from '../lib/book.js'
import { paramIcon, archetypeIcon, originIcon, levelIcon, categoryIcon } from '../lib/iconmap.js'
import { CONDITIONS } from '../lib/glossary.js'

const route = useRoute()
const router = useRouter()

const current = computed(() => sheets.find(s => s.id === route.params.id) || null)
const d = computed(() => current.value ? derive(current.value) : null)
const inWizard = computed(() => { const e = current.value?.etapa; return e >= 1 && e <= 9 })
const toTop = () => window.scrollTo({ top: 0 })
function refazer() { current.value.etapa = 1; toTop() }

function novo() { const s = createSheet(); router.push('/vanguarda/ficha/' + s.id) }
function duplicar() { const s = duplicateSheet(current.value); router.push('/vanguarda/ficha/' + s.id) }
function excluir() {
  if (!confirm(`Excluir a ficha "${current.value.nome || 'sem nome'}"? Esta ação não pode ser desfeita.`)) return
  deleteSheet(current.value.id); router.push('/vanguarda/ficha')
}
function exportar() {
  const blob = new Blob([JSON.stringify(current.value, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `ficha-${slugify(current.value.nome || 'heroi')}.json`
  a.click(); URL.revokeObjectURL(a.href)
}
const fileIn = ref(null)
function importar(e) {
  const f = e.target.files?.[0]; if (!f) return
  f.text().then(t => { try { const s = importSheet(JSON.parse(t)); router.push('/vanguarda/ficha/' + s.id) } catch { alert('Arquivo de ficha inválido.') } })
  e.target.value = ''
}

// ---- opções dependentes ----
const lineages = computed(() => ORIGINS.find(o => o.name === current.value?.origem)?.lineages || [])
// só reage a mudanças dentro da mesma ficha (trocar de ficha não limpa escolhas)
const sameSheet = (n, o) => o && n[0] === o[0] && n[1] !== o[1] && current.value
watch(() => [current.value?.id, current.value?.origem], (n, o) => { if (sameSheet(n, o) && !lineages.value.find(l => l.name === current.value.linhagem)) current.value.linhagem = '' })
watch(() => [current.value?.id, current.value?.linhagem], (n, o) => { if (sameSheet(n, o) && !d.value?.lin?.variants.some(v => v.id === current.value.linhagemVariante)) current.value.linhagemVariante = '' })
watch(() => [current.value?.id, current.value?.arquetipo], (n, o) => { if (sameSheet(n, o)) { current.value.espec = ''; current.value.periciasArq = [] } })
// Nível e XP andam juntos: mudar um ajusta o outro
watch(() => current.value?.nivel, n => { const s = current.value; if (!s || !n) return; const lv = Math.min(10, Math.max(1, n)); if (levelForXp(s.xp || 0) !== lv) s.xp = XP_TABLE[lv - 1] })
watch(() => current.value?.xp, xp => { const s = current.value; if (!s || xp == null) return; const l = levelForXp(xp); if (l !== s.nivel) s.nivel = l })

// ---- perícias ----
function toggleSkill(k) {
  const s = current.value, a = d.value.arch
  if (k.fromBg) return
  const inArq = s.periciasArq.indexOf(k.name), inExtra = s.periciasExtra.indexOf(k.name)
  if (inArq >= 0) { s.periciasArq.splice(inArq, 1); return }
  if (inExtra >= 0) { s.periciasExtra.splice(inExtra, 1); return }
  if (a && a.skillChoice.from.includes(k.name) && s.periciasArq.length < a.skillChoice.n) s.periciasArq.push(k.name)
  else s.periciasExtra.push(k.name)
}
const skillSource = k => k.fromBg ? 'Antecedente' : current.value.periciasArq.includes(k.name) ? 'Arquétipo' : current.value.periciasExtra.includes(k.name) ? 'Outra fonte' : ''
function toggleList(list, v) { const i = list.indexOf(v); i >= 0 ? list.splice(i, 1) : list.push(v) }

// ---- poderes ----
const powerQ = ref('')
const powerOptions = computed(() => {
  if (!d.value?.pp) return []
  const max = d.value.npMax ?? 0
  const q = powerQ.value.trim().toLowerCase()
  return powers.filter(p => p.lv <= max && !current.value.poderes.includes(p.n) && (!q || p.n.toLowerCase().includes(q))).slice(0, 40)
})
const myPowers = computed(() => current.value ? current.value.poderes.map(n => powers.find(p => p.n === n)).filter(Boolean).sort((a, b) => a.lv - b.lv || a.n.localeCompare(b.n, 'pt')) : [])
const countTec = computed(() => myPowers.value.filter(p => p.lv === 0).length)
const countPow = computed(() => myPowers.value.filter(p => p.lv > 0).length)

// ---- armas e itens ----
const weaponSel = ref('')
function addWeapon() { if (weaponSel.value) { current.value.armas.push(weaponSel.value); weaponSel.value = '' } }
const newItem = ref({ name: '', price: '' })
function addItem() { if (!newItem.value.name.trim()) return; current.value.itens.push({ name: newItem.value.name.trim(), price: Number(newItem.value.price) || 0 }); newItem.value = { name: '', price: '' } }
function importCart() { for (const it of store.cart) current.value.itens.push({ ...it }) ; store.cart.splice(0) }
const creditosIniciais = computed(() => { let t = 300; for (let l = 2; l <= (d.value?.L || 1); l++) t += l <= 4 ? 100 : l <= 10 ? 500 : 2500; return t })
const gasto = computed(() => current.value?.itens.reduce((s, i) => s + (Number(i.price) || 0), 0) || 0)

// ---- estado em jogo ----
const pvAtual = computed({ get: () => current.value.pvAtual ?? d.value.pvMax, set: v => { current.value.pvAtual = Math.max(0, Math.min(d.value.pvMax, Number(v) || 0)) } })
const EXAUSTAO = ['—', 'Desvantagem em Testes de Parâmetro', 'Deslocamento reduzido à metade', 'Desvantagem em Jogadas de Ataque e Testes de Integridade', 'PV máximos reduzidos à metade', 'Deslocamento reduzido a 0', 'O herói morre']

// ---- textos ----
const featHtml = f => renderTree(f.blocks)
const mdHtml = parts => parts.filter(Boolean).map(p => p.startsWith('- ') ? '<ul>' + p.split('\n').map(l => `<li>${renderInline(l.replace(/^- /, ''))}</li>`).join('') + '</ul>' : `<p>${renderInline(p)}</p>`).join('')
const linTree = computed(() => d.value?.lin ? renderTree(d.value.linBlocks) : [])
const open = ref({})
const tog = k => { open.value[k] = !open.value[k] }

function rollCheck(label, bonus) { doRoll('1d20' + (bonus >= 0 ? '+' : '') + bonus, { label }) }
const sheetName = s => s.nome || 'Herói sem nome'
const printSheet = () => window.print()
const sheetSub = s => [ARCH_BY_ID[s.arquetipo]?.name, s.linhagem, 'Nível ' + s.nivel].filter(Boolean).join(' · ')

// ---- layout: abas, edição e agrupamentos ----
const tab = ref('parametros')
const editing = ref(false)
const editParams = ref(false)
const TABS = computed(() => [
  ['parametros', 'Parâmetros e perícias', 'account-star'], ['combate', 'Combate', 'sword-cross'],
  ...(d.value?.pp ? [['poderes', 'Poderes', 'lightning-bolt']] : []),
  ['caracteristicas', 'Características', 'format-list-numbered'], ['equipamento', 'Equipamento', 'bag-personal'],
  ['jogo', 'Em jogo', 'heart-pulse'], ['progressao', 'Progressão', 'stairs-up'], ['identidade', 'Identidade', 'card-account-details-star']
])
const portrait = computed(() => { const img = d.value?.spec?.img || d.value?.arch?.img || ORIGINS.find(o => o.name === current.value?.origem)?.img; return img ? './img/vanguarda/' + img : null })
const skillsOf = id => d.value.skills.filter(k => k.param === id)
const saveOf = id => d.value.saves.find(s => s.id === id)
const pct = (v, max) => Math.max(0, Math.min(100, max ? v / max * 100 : 0))
const cargas = computed({ get: () => d.value.cargas - (current.value.cargasGastas || 0), set: v => { current.value.cargasGastas = Math.max(0, Math.min(d.value.cargas, d.value.cargas - (Number(v) || 0))) } })
const matrizes = computed({ get: () => d.value.L - (current.value.matrizesGastas || 0), set: v => { current.value.matrizesGastas = Math.max(0, Math.min(d.value.L, d.value.L - (Number(v) || 0))) } })
function recuperacao() { current.value.pvAtual = null; current.value.cargasGastas = 0; current.value.matrizesGastas = Math.max(0, (current.value.matrizesGastas || 0) - Math.max(1, Math.floor(d.value.L / 2))); current.value.exaustao = Math.max(0, current.value.exaustao - 1); current.value.estab = { s: 0, f: 0 } }
</script>

<template>
  <div class="page-wrap wide sheet-page">
    <article class="article">
      <header class="chap-head sheet-head">
        <div><span class="kicker"><MdiIcon name="card-account-details-star" :size="15" /> Ferramenta · Capítulo 5</span></div>
        <h1 class="chap-title"><span class="title-ic"><MdiIcon name="card-account-details-star" :size="56" /></span>Ficha de personagem</h1>
        <p class="chap-sub">Monte o herói seguindo o <RouterLink to="/vanguarda/criacao/criando-um-heroi">passo a passo do Capítulo 5</RouterLink>. Os valores derivados são calculados automaticamente e a ficha fica salva neste navegador.</p>
      </header>

      <!-- lista de fichas -->
      <div class="sheet-list no-print">
        <div class="sheet-list-actions">
          <button class="btn" @click="novo"><Plus :size="16" /> Nova ficha</button>
          <button class="btn ghost" @click="fileIn.click()"><Upload :size="16" /> Importar</button>
          <input ref="fileIn" type="file" accept="application/json" hidden @change="importar" />
        </div>
        <RouterLink v-for="s in sheets" :key="s.id" :to="'/vanguarda/ficha/' + s.id" class="sheet-chip" :class="{ on: current?.id === s.id }">
          <MdiIcon :name="archetypeIcon(ARCH_BY_ID[s.arquetipo]?.name) || 'account'" :size="20" />
          <span><b>{{ sheetName(s) }}</b><small>{{ sheetSub(s) }}</small></span>
        </RouterLink>
      </div>

      <div v-if="!current" class="sheet-empty">
        <MdiIcon name="card-account-details-star" :size="72" />
        <p v-if="sheets.length">Escolha uma ficha acima ou crie uma nova.</p>
        <p v-else>Você ainda não tem fichas. Comece um herói novo.</p>
        <button class="btn" @click="novo"><Plus :size="16" /> Criar ficha</button>
      </div>

      <template v-else>
        <div class="sheet-actions no-print">
          <button class="btn sm ghost" @click="duplicar"><Copy :size="14" /> Duplicar</button>
          <button class="btn sm ghost" @click="exportar"><Download :size="14" /> Exportar</button>
          <button class="btn sm ghost" @click="printSheet"><Printer :size="14" /> Imprimir</button>
          <button v-if="!inWizard" class="btn sm ghost" @click="refazer"><MdiIcon name="format-list-numbered" :size="14" /> Refazer em etapas</button>
          <button v-else class="btn sm ghost" @click="current.etapa = 99"><MdiIcon name="card-account-details" :size="14" /> Pular para a ficha completa</button>
          <button class="btn sm ghost danger" @click="excluir"><Trash2 :size="14" /> Excluir</button>
        </div>

        <SheetWizard v-if="inWizard" :key="current.id" :sheet="current" @done="toTop" />
        <div v-else class="ds-sheet">
          <!-- identidade -->
          <section class="ds-hero">
            <div class="ds-portrait"><img v-if="portrait" :src="portrait" alt="" /><MdiIcon v-else :name="archetypeIcon(d.arch?.name) || 'account'" :size="72" /></div>
            <div class="ds-id">
              <input class="ds-name" v-model="current.nome" placeholder="Nome heroico" aria-label="Nome heroico" />
              <div class="ds-role">
                <MdiIcon :name="archetypeIcon(d.arch?.name) || 'account-group'" :size="18" />
                <b>{{ d.arch?.name || 'Sem Arquétipo' }}</b><span v-if="d.spec"> · {{ d.spec.name }}</span>
                <span v-if="current.civil" class="ds-civil"> · {{ current.civil }}</span>
              </div>
              <div class="ds-tags">
                <span class="ds-tag" title="Origem"><MdiIcon :name="originIcon(current.origem) || 'dna'" :size="15" />{{ current.origem || '—' }}</span>
                <span class="ds-tag" title="Linhagem"><MdiIcon :name="originIcon(current.linhagem) || 'account-group'" :size="15" />{{ current.linhagem || '—' }}<template v-if="d.linVariant"> · {{ d.linVariant.name }}</template></span>
                <span class="ds-tag" title="Antecedente"><MdiIcon name="history" :size="15" />{{ current.antecedente || '—' }}</span>
              </div>
              <button class="btn sm ghost no-print" @click="editing = !editing"><MdiIcon name="pencil" :size="14" /> {{ editing ? 'Fechar edição' : 'Editar escolhas' }}</button>
            </div>
            <div class="ds-level">
              <span class="ds-lv">{{ d.L }}</span>
              <b>Nível {{ d.L }}</b>
              <small>{{ (current.xp || 0).toLocaleString('pt-BR') }} XP</small>
              <select class="no-print" v-model.number="current.nivel" aria-label="Nível"><option v-for="n in 10" :key="n" :value="n">Nível {{ n }}</option></select>
            </div>
          </section>

          <section v-if="editing" class="sheet-card ds-edit no-print">
            <div class="fgrid">
              <label class="fld w2">Identidade civil<input type="text" v-model="current.civil" placeholder="Secreta ou pública" /></label>
              <label class="fld">Jogador<input type="text" v-model="current.jogador" /></label>
              <label class="fld">XP<input type="number" min="0" step="100" v-model.number="current.xp" /></label>
              <label class="fld">Origem<select v-model="current.origem"><option value="">Escolha…</option><option v-for="o in ORIGINS" :key="o.id">{{ o.name }}</option></select></label>
              <label class="fld">Linhagem<select v-model="current.linhagem" :disabled="!lineages.length"><option value="">Escolha…</option><option v-for="l in lineages" :key="l.name">{{ l.name }}</option></select></label>
              <label v-if="d.lin?.variants.length" class="fld">Variante<select v-model="current.linhagemVariante"><option value="">Escolha…</option><option v-for="v in d.lin.variants" :key="v.id" :value="v.id">{{ v.name }}</option></select></label>
              <label class="fld">Arquétipo<select v-model="current.arquetipo"><option value="">Escolha…</option><option v-for="a in ARCHETYPES" :key="a.id" :value="a.id">{{ a.name }}</option></select></label>
              <label class="fld">Especialização<select v-model="current.espec" :disabled="!d.arch || !d.specUnlocked"><option value="">{{ d.arch && !d.specUnlocked ? `Disponível no ${d.arch.specLevel}º nível` : 'Escolha…' }}</option><option v-for="sp in d.arch?.specs || []" :key="sp.name">{{ sp.name }}</option></select></label>
              <label class="fld">Antecedente<select v-model="current.antecedente"><option value="">Escolha…</option><option v-for="b in BACKGROUNDS" :key="b.name">{{ b.name }}</option></select></label>
            </div>
          </section>

          <!-- marcadores vitais -->
          <section class="ds-vitals">
            <div class="ds-vital">
              <span class="ds-vl"><MdiIcon name="heart" :size="18" /> Pontos de Vida</span>
              <div class="ds-vv"><button class="mini no-print" @click="pvAtual = pvAtual - 1">−</button><b>{{ pvAtual }}</b><span>/ {{ d.pvMax }}</span><button class="mini no-print" @click="pvAtual = pvAtual + 1">+</button></div>
              <div class="ds-bar"><i :style="{ width: pct(pvAtual, d.pvMax) + '%' }"></i></div>
              <small><label class="no-print">Temporários <input class="tiny" type="number" min="0" v-model.number="current.pvTemp" /></label></small>
            </div>
            <div class="ds-vital charge">
              <span class="ds-vl"><MdiIcon name="flash" :size="18" /> Cargas Heroicas</span>
              <div class="ds-vv"><button class="mini no-print" @click="cargas = cargas - 1">−</button><b>{{ cargas }}</b><span>/ {{ d.cargas }}</span><button class="mini no-print" @click="cargas = cargas + 1">+</button></div>
              <div class="ds-bar"><i :style="{ width: pct(cargas, d.cargas) + '%' }"></i></div>
              <small>5 + nível</small>
            </div>
            <div class="ds-vital matrix">
              <span class="ds-vl"><MdiIcon name="heart-pulse" :size="18" /> Matrizes de Vitalidade</span>
              <div class="ds-vv"><button class="mini no-print" @click="matrizes = matrizes - 1">−</button><b>{{ matrizes }}</b><span>/ {{ d.L }}d{{ d.die }}</span><button class="mini no-print" @click="matrizes = matrizes + 1">+</button></div>
              <div class="ds-bar"><i :style="{ width: pct(matrizes, d.L) + '%' }"></i></div>
              <small><button class="btn sm ghost no-print" @click="recuperacao">Recuperação</button></small>
            </div>
            <div class="ds-vital tired">
              <span class="ds-vl"><MdiIcon name="battery-alert-variant-outline" :size="18" /> Exaustão</span>
              <div class="ds-vv"><button class="mini no-print" @click="current.exaustao = Math.max(0, current.exaustao - 1)">−</button><b>{{ current.exaustao }}</b><span>/ 6</span><button class="mini no-print" @click="current.exaustao = Math.min(6, current.exaustao + 1)">+</button></div>
              <div class="ds-bar"><i :style="{ width: pct(current.exaustao, 6) + '%' }"></i></div>
              <small>{{ current.exaustao ? EXAUSTAO[current.exaustao] : 'Sem Exaustão' }}</small>
            </div>
          </section>

          <!-- valores de referência -->
          <section class="ds-stats">
            <div><MdiIcon name="shield-half-full" :size="18" /><span>CA</span><b>{{ d.ca }}</b></div>
            <div><MdiIcon name="star-circle" :size="18" /><span>Proficiência</span><b>+{{ d.prof }}</b></div>
            <div><MdiIcon name="timer-sand" :size="18" /><span>Iniciativa</span><b><button class="dice" @click="rollCheck('Iniciativa', d.iniciativa)">{{ fmtMod(d.iniciativa) }}</button></b></div>
            <div><MdiIcon name="run-fast" :size="18" /><span>Deslocamento</span><b>{{ String(d.desloc).replace('.', ',') }} m</b></div>
            <div><MdiIcon name="eye" :size="18" /><span>Percepção passiva</span><b>{{ d.passiva }}</b></div>
            <template v-if="d.pp">
              <div><MdiIcon name="comment-check-outline" :size="18" /><span>CD de Poder</span><b>{{ d.cdPoder }}</b></div>
              <div><MdiIcon name="fire" :size="18" /><span>Ataque de Poder</span><b><button class="dice" @click="rollCheck('Ataque de Poder', d.atqPoder)">{{ fmtMod(d.atqPoder) }}</button></b></div>
              <div><MdiIcon :name="levelIcon(d.npMax || 0)" :size="18" /><span>NP máximo</span><b>{{ d.npMax ?? '—' }}</b></div>
            </template>
          </section>

          <!-- abas -->
          <nav class="ds-tabs no-print" role="tablist">
            <button v-for="[k, l, ic] in TABS" :key="k" role="tab" :class="{ on: tab === k }" @click="tab = k"><MdiIcon :name="ic" :size="17" /><span>{{ l }}</span></button>
          </nav>

          <!-- Parâmetros e perícias -->
          <section v-show="tab === 'parametros'" class="ds-panel">
            <div class="ds-attrs">
              <div v-for="p in PARAMS" :key="p.id" class="ds-attr">
                <div class="ds-attr-h">
                  <MdiIcon :name="paramIcon(p.name)" :size="22" />
                  <span class="ds-attr-n">{{ p.name }}</span>
                  <b class="ds-attr-v">{{ d.final[p.id] }}</b>
                  <button class="dice" @click="rollCheck('Teste de ' + p.name, d.mod[p.id])">{{ fmtMod(d.mod[p.id]) }}</button>
                </div>
                <div class="ds-row save" :class="{ on: saveOf(p.id).prof }">
                  <button class="pip-btn" :class="{ on: saveOf(p.id).prof }" :disabled="d.arch?.saves.includes(p.id)" @click="toggleList(current.integridadeExtra, p.id)" :title="d.arch?.saves.includes(p.id) ? 'Proficiência do Arquétipo' : 'Marcar proficiência (outra fonte)'"></button>
                  <MdiIcon name="shield-star" :size="14" /> Teste de Integridade
                  <button class="dice" @click="rollCheck('Integridade (' + p.name + ')', saveOf(p.id).total)">{{ fmtMod(saveOf(p.id).total) }}</button>
                </div>
                <div v-for="k in skillsOf(p.id)" :key="k.name" class="ds-row" :class="{ on: k.prof }">
                  <button class="pip-btn" :class="{ on: k.prof, bg: k.fromBg }" @click="toggleSkill(k)" :title="skillSource(k) || 'Marcar proficiência'"></button>
                  {{ k.name }}
                  <button v-if="k.prof" class="exp-btn" :class="{ on: k.exp }" @click="toggleList(current.especialista, k.name)" title="Especialista (dobra o Bônus de Proficiência)">★</button>
                  <button class="dice" @click="rollCheck(k.name, k.total)">{{ fmtMod(k.total) }}</button>
                </div>
                <div v-if="!skillsOf(p.id).length" class="ds-row muted">Sem perícias ligadas</div>
              </div>
            </div>
            <p class="w-note" v-if="d.arch">Perícias do Arquétipo: {{ current.periciasArq.length }}/{{ d.arch.skillChoice.n }}<template v-if="d.bg"> · Antecedente: {{ d.bg.skills.join(', ') }}</template>. Clique no círculo para marcar; ★ para Especialista.</p>
            <div class="no-print">
              <button class="btn sm ghost" @click="editParams = !editParams"><MdiIcon name="pencil" :size="14" /> {{ editParams ? 'Fechar' : 'Editar Parâmetros' }}</button>
              <div v-if="editParams" class="sheet-card" style="margin-top:10px"><ParamsEditor :sheet="current" :d="d" /></div>
            </div>
          </section>

          <!-- Combate -->
          <section v-show="tab === 'combate'" class="ds-panel">
            <div class="ds-ca">
              <MdiIcon name="shield-half-full" :size="34" />
              <div><b>CA {{ d.ca }}</b><small>{{ d.caFormula }}{{ d.shieldOk ? ' + escudo' : '' }}{{ current.caBonus ? ' + ' + current.caBonus : '' }}</small>
                <small>Treinamentos: {{ d.arch?.trainings.join(', ') || '—' }}</small></div>
            </div>
            <div class="fgrid no-print">
              <label class="fld w2">Armadura<select v-model="current.armadura"><option value="">Nenhuma</option><option v-for="a in ARMORS.filter(x => !x.shield)" :key="a.name">{{ a.name }} — {{ a.type }}</option></select></label>
              <label class="fld w2" v-if="!current.armadura">Defesa sem armadura<select v-model="current.defesa"><option v-for="o in defenseOptions(current, d.arch, d.lin)" :key="o.id" :value="o.id">{{ o.label }}</option></select></label>
              <label class="fld chk"><input type="checkbox" v-model="current.escudo" /> Escudo (+2)</label>
              <label class="fld">Bônus de CA<input type="number" v-model.number="current.caBonus" /></label>
              <label class="fld">Deslocamento extra (m)<input type="number" step="1.5" v-model.number="current.deslocExtra" /></label>
            </div>
            <div class="ds-weapons">
              <div v-for="(w, i) in d.attacks" :key="w.name + i" class="ds-weapon">
                <MdiIcon :name="w.ranged ? 'bow-arrow' : 'sword'" :size="22" />
                <div class="ds-w-main"><b>{{ w.name }}</b><small :class="{ warn: !w.trained || !w.skillProf }">{{ w.training }} · {{ w.skill }}{{ w.skillProf ? '' : ' (sem proficiência)' }}{{ w.trained ? '' : ' · sem Treinamento: Desvantagem' }}</small></div>
                <div class="ds-w-cell"><span>Ataque</span><button class="dice" @click="rollCheck('Ataque · ' + w.name, w.bonus)">{{ fmtMod(w.bonus) }}</button></div>
                <div class="ds-w-cell"><span>Dano</span><b><button class="dice" @click="doRoll(w.dmgExpr, { label: 'Dano · ' + w.name, adv: 0 })">{{ w.dmgExpr }}</button> <span v-html="renderInline(w.type, { noPowers: true })"></span></b></div>
                <div class="ds-w-cell"><span>Preço</span><b>{{ w.price }}</b></div>
                <div class="ds-w-cell"></div>
                <button class="mini no-print" title="Remover" @click="current.armas.splice(i, 1)">×</button>
                <small class="ds-w-props">{{ w.props }}</small>
              </div>
              <p v-if="!d.attacks.length" class="w-note">Nenhuma arma. Adicione abaixo.</p>
            </div>
            <div class="w-row no-print">
              <select v-model="weaponSel"><option value="">Adicionar arma…</option><optgroup v-for="t in WEAPON_TRAININGS" :key="t" :label="t"><option v-for="w in WEAPONS.filter(x => x.training === t)" :key="w.name">{{ w.name }}</option></optgroup></select>
              <button class="btn sm" @click="addWeapon"><Plus :size="14" /> Adicionar</button>
            </div>
            <p class="w-note">Golpe desarmado (Luta {{ fmtMod(d.skills.find(k => k.name === 'Luta')?.total ?? d.mod.pot) }}): 1 + POT ({{ 1 + d.mod.pot }}) de Dano de Concussão.</p>
          </section>

          <!-- Poderes -->
          <section v-if="d.pp" v-show="tab === 'poderes'" class="ds-panel">
            <div class="ds-supplies">
              <div><MdiIcon :name="paramIcon(PARAMS.find(p => p.id === d.pp).name)" :size="20" /><span>Parâmetro</span><small>{{ PARAMS.find(p => p.id === d.pp).name }}</small></div>
              <div v-if="d.tecnicas"><MdiIcon name="numeric-0-circle" :size="20" /><span>Técnicas</span><small>{{ countTec }}/{{ d.tecnicas }}</small></div>
              <div v-if="d.poderesN"><MdiIcon name="sigma" :size="20" /><span>Conhecidos</span><small>{{ countPow }}/{{ d.poderesN }}</small></div>
              <div v-else-if="d.arch?.power['Poderes preparados']"><MdiIcon name="sigma" :size="20" /><span>Preparados</span><small>{{ countPow }}</small></div>
            </div>
            <div class="power-list">
              <div v-for="p in myPowers" :key="p.n" class="power-row">
                <MdiIcon :name="levelIcon(p.lv)" :size="24" class="lvi" /><MdiIcon :name="categoryIcon(p.cat)" :size="18" />
                <a href="#" class="pw" @click.prevent="store.power = slugify(p.n)">{{ p.n }}</a>
                <small>{{ p.tempo }} · {{ p.alc }}<template v-if="p.lv"> · Sobrecarga CD {{ cdSobrecarga(p.lv) }}</template></small>
                <button class="mini no-print" @click="current.poderes.splice(current.poderes.indexOf(p.n), 1)">×</button>
              </div>
            </div>
            <div class="w-row no-print"><input type="search" v-model="powerQ" placeholder="Buscar poder até o NP máximo…" /></div>
            <div class="power-pick no-print" v-if="powerQ">
              <button v-for="p in powerOptions" :key="p.n" class="chip" @click="current.poderes.push(p.n); powerQ = ''"><MdiIcon :name="levelIcon(p.lv)" :size="20" />{{ p.n }}</button>
              <span v-if="!powerOptions.length" class="w-note">Nenhum poder encontrado até o NP {{ d.npMax }}.</span>
            </div>
            <div v-if="d.spec?.powerTables.length" class="subbox">
              <b>Poderes da Especialização ({{ d.spec.name }})</b>
              <div v-for="(t, i) in d.spec.powerTables" :key="i" v-html="'<table class=ptable><tr>' + t.head.map(h => '<th>' + h + '</th>').join('') + '</tr>' + t.rows.map(r => '<tr>' + r.map(c => '<td>' + renderInline(c) + '</td>').join('') + '</tr>').join('') + '</table>'"></div>
            </div>
          </section>

          <!-- Características -->
          <section v-show="tab === 'caracteristicas'" class="ds-panel">
            <template v-if="d.lin || d.bg">
              <h3 class="ds-h"><MdiIcon name="dna" :size="18" /> Linhagem e Antecedente</h3>
              <div v-if="d.lin" class="feat">
                <button class="feat-h" @click="tog('lin')"><MdiIcon :name="originIcon(d.lin.name) || 'dna'" :size="18" /> <b>{{ d.lin.name }}<template v-if="d.linVariant"> · {{ d.linVariant.name }}</template></b><small>{{ d.lin.origin }}</small><ChevronDown :size="16" :class="{ rot: open.lin }" /></button>
                <div v-if="open.lin" class="feat-b"><Blocks :nodes="linTree" /></div>
              </div>
              <div v-if="d.bg" class="feat">
                <button class="feat-h" @click="tog('bg')"><MdiIcon name="history" :size="18" /> <b>{{ d.bg.name }}</b><small>{{ d.bg.skills.join(', ') }} · {{ d.bg.tool }}</small><ChevronDown :size="16" :class="{ rot: open.bg }" /></button>
                <div v-if="open.bg" class="feat-b" v-html="mdHtml([d.bg.featureMd])"></div>
              </div>
            </template>
            <template v-if="d.feats.length">
              <h3 class="ds-h"><MdiIcon :name="archetypeIcon(d.arch?.name) || 'account-group'" :size="18" /> {{ d.arch.name }}</h3>
              <div v-for="f in d.feats" :key="f.name" class="feat">
                <button class="feat-h" @click="tog(f.name)"><span class="lvtag">{{ f.lvl }}º</span> <b>{{ f.name.replace(/\s*\(.*$/, '') }}</b><span v-if="f.ch" v-html="renderInline('{ch ' + f.ch + '}')"></span><ChevronDown :size="16" :class="{ rot: open[f.name] }" /></button>
                <div v-if="open[f.name]" class="feat-b"><Blocks :nodes="featHtml(f)" /></div>
              </div>
            </template>
            <template v-if="d.specFeats.length">
              <h3 class="ds-h"><MdiIcon name="source-branch" :size="18" /> {{ d.spec.name }}</h3>
              <div v-for="f in d.specFeats" :key="'s' + f.name" class="feat spec">
                <button class="feat-h" @click="tog('s' + f.name)"><span class="lvtag">{{ f.lvl }}º</span> <b>{{ f.name }}</b><span v-if="f.ch" v-html="renderInline('{ch ' + f.ch + '}')"></span><ChevronDown :size="16" :class="{ rot: open['s' + f.name] }" /></button>
                <div v-if="open['s' + f.name]" class="feat-b" v-html="mdHtml(f.md)"></div>
              </div>
            </template>
            <template v-if="d.talents.length || current.talentosExtra.length">
              <h3 class="ds-h"><MdiIcon name="star-four-points" :size="18" /> Talentos</h3>
              <div v-for="t in [...d.talents, ...current.talentosExtra]" :key="'t' + t" class="feat">
                <button class="feat-h" @click="tog('t' + t)"><MdiIcon name="star-four-points" :size="18" /> <b>{{ t }}</b><ChevronDown :size="16" :class="{ rot: open['t' + t] }" /></button>
                <div v-if="open['t' + t]" class="feat-b" v-html="mdHtml([TALENTS.find(x => x.name === t)?.md])"></div>
              </div>
            </template>
            <p v-if="!d.arch && !d.lin" class="w-note">Escolha Linhagem e Arquétipo para ver as características.</p>
          </section>

          <!-- Equipamento -->
          <section v-show="tab === 'equipamento'" class="ds-panel">
            <div class="ds-supplies">
              <div><MdiIcon name="wallet" :size="20" /><span>Créditos iniciais</span><small>{{ creditosIniciais.toLocaleString('pt-BR') }} cr</small></div>
              <div><MdiIcon name="credit-card" :size="20" /><span>Gastos</span><small>{{ gasto.toLocaleString('pt-BR') }} cr</small></div>
              <div :class="{ bad: gasto > creditosIniciais }"><MdiIcon name="cash" :size="20" /><span>Restam</span><small>{{ (creditosIniciais - gasto).toLocaleString('pt-BR') }} cr</small></div>
            </div>
            <ul class="cart-list">
              <li v-for="(it, i) in current.itens" :key="i"><span>{{ it.name }}</span><span>{{ (it.price || 0).toLocaleString('pt-BR') }} cr <button class="mini no-print" @click="current.itens.splice(i, 1)">×</button></span></li>
            </ul>
            <form class="w-row no-print" @submit.prevent="addItem">
              <input type="text" v-model="newItem.name" placeholder="Item" />
              <input type="number" v-model="newItem.price" placeholder="cr" style="width:80px" />
              <button class="btn sm" type="submit"><Plus :size="14" /></button>
              <button v-if="store.cart.length" type="button" class="btn sm ghost" @click="importCart">Trazer carrinho do Cap. 6 ({{ store.cart.length }})</button>
              <RouterLink v-else to="/vanguarda/equipamento" class="btn sm ghost">Abrir loja (Cap. 6)</RouterLink>
            </form>
            <textarea v-model="current.notasEquip" rows="3" placeholder="Outras posses, itens especiais, Vínculos…"></textarea>
          </section>

          <!-- Em jogo -->
          <section v-show="tab === 'jogo'" class="ds-panel">
            <div class="ds-grid3">
              <div class="ds-box">
                <h3 class="ds-h"><MdiIcon name="heart-pulse" :size="18" /> Testes de Estabilização</h3>
                <div class="w-row">Sucessos <span class="stab"><i v-for="n in 3" :key="'s' + n" class="pip-btn" :class="{ on: current.estab.s >= n }" @click="current.estab.s = current.estab.s >= n ? n - 1 : n"></i></span></div>
                <div class="w-row">Falhas <span class="stab"><i v-for="n in 3" :key="'f' + n" class="pip-btn" :class="{ on: current.estab.f >= n }" @click="current.estab.f = current.estab.f >= n ? n - 1 : n"></i></span></div>
              </div>
              <div class="ds-box">
                <h3 class="ds-h"><MdiIcon name="bed" :size="18" /> Recuperação</h3>
                <p class="w-note">Recupera os PV, as Cargas Heroicas, metade das Matrizes de Vitalidade (mínimo 1) e reduz a Exaustão em 1.</p>
                <button class="btn sm no-print" @click="recuperacao">Fazer Recuperação</button>
              </div>
              <div class="ds-box">
                <h3 class="ds-h"><MdiIcon name="battery-alert-variant-outline" :size="18" /> Exaustão</h3>
                <p class="w-note" v-if="current.exaustao"><span v-for="n in current.exaustao" :key="n">{{ n }}: {{ EXAUSTAO[n] }}<br></span></p>
                <p class="w-note" v-else>Sem Exaustão.</p>
              </div>
            </div>
            <h3 class="ds-h"><MdiIcon name="alert-circle" :size="18" /> Condições</h3>
            <div class="seg wrap">
              <button v-for="(c, k) in CONDITIONS" :key="k" class="chip" :class="{ on: current.condicoes.includes(k) }" @click="toggleList(current.condicoes, k)" :title="c.def">{{ c.name }}</button>
            </div>
          </section>

          <!-- Progressão -->
          <section v-show="tab === 'progressao'" class="ds-panel">
            <h3 class="ds-h"><MdiIcon name="arrow-up-bold-circle" :size="18" /> Evoluções</h3>
            <p class="w-note">+2 em um Parâmetro, +1 em dois Parâmetros ou um Talento.</p>
            <div v-for="lv in d.evoLevels" :key="lv" class="subbox" :class="{ locked: lv > d.L }">
              <b><span class="lvtag">{{ lv }}º</span> Evolução</b>
              <div class="w-row evo">
                <select :value="current.evolucoes[lv]?.tipo || ''" :disabled="lv > d.L" @change="e => current.evolucoes[lv] = { ...(current.evolucoes[lv] || {}), tipo: e.target.value }">
                  <option value="">Escolha…</option><option value="+2">+2 em um Parâmetro</option><option value="+1+1">+1 em dois</option><option value="talento">Talento</option>
                </select>
                <template v-if="current.evolucoes[lv]?.tipo === '+2' || current.evolucoes[lv]?.tipo === '+1+1'">
                  <select v-model="current.evolucoes[lv].a"><option value="">…</option><option v-for="p in PARAMS" :key="p.id" :value="p.id">{{ p.name }}</option></select>
                  <select v-if="current.evolucoes[lv].tipo === '+1+1'" v-model="current.evolucoes[lv].b"><option value="">…</option><option v-for="p in PARAMS" :key="p.id" :value="p.id">{{ p.name }}</option></select>
                </template>
                <select v-if="current.evolucoes[lv]?.tipo === 'talento'" v-model="current.evolucoes[lv].talento"><option value="">Talento…</option><option v-for="t in TALENTS" :key="t.name">{{ t.name }}</option></select>
              </div>
            </div>
            <h3 class="ds-h"><MdiIcon name="star-four-points" :size="18" /> Talentos de outras fontes</h3>
            <div class="w-row no-print">
              <select @change="e => { if (e.target.value) current.talentosExtra.push(e.target.value); e.target.value = '' }"><option value="">Adicionar talento (ex.: da Linhagem)…</option><option v-for="t in TALENTS" :key="t.name">{{ t.name }}</option></select>
              <button v-if="current.talentosExtra.length" class="btn sm ghost" @click="current.talentosExtra.pop()">Remover último</button>
            </div>
            <p class="w-note" v-if="current.talentosExtra.length">{{ current.talentosExtra.join(', ') }}</p>
          </section>

          <!-- Identidade -->
          <section v-show="tab === 'identidade'" class="ds-panel">
            <div class="fgrid">
              <label class="fld w4">Conceito<input type="text" v-model="current.conceito" placeholder="Quem é o herói e por que ele luta?" /></label>
              <label class="fld w2">Motivação<textarea v-model="current.motivacao" rows="2" placeholder="Vingança, dever, culpa, fé, curiosidade, redenção…"></textarea></label>
              <label class="fld w2">Código<textarea v-model="current.codigo" rows="2" placeholder="A linha que o herói não cruza."></textarea></label>
              <label class="fld w2">Vínculos<textarea v-model="current.vinculos" rows="2" placeholder="Duas pessoas importantes fora do uniforme."></textarea></label>
              <label class="fld w2">Aparência e uniforme<textarea v-model="current.aparencia" rows="2"></textarea></label>
              <label class="fld w4">Notas<textarea v-model="current.notas" rows="3"></textarea></label>
            </div>
          </section>
        </div>
      </template>
    </article>
  </div>
</template>

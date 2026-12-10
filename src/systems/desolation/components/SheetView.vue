<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus, Copy, Trash2, Download, Upload, Printer, ChevronDown, Dices } from 'lucide-vue-next'
import MdiIcon from '../../../components/MdiIcon.vue'
import SheetWizard from './SheetWizard.vue'
import { renderInline } from '../../../core/inline.js'
import { slugify } from '../../../core/markdown.js'
import { fmtMod } from '../../../core/dice.js'
import { store, doRoll } from '../../../core/store.js'
import { ATTRS, ATTR, SKILLS, SKILL, INSTINCTS, AGES, BUILDS, BLOOD_TYPES, ARCHETYPES, APTITUDES, APT_BY_NAME, TALENTS, TALENT, WEAPONS, PROGRESSION, BLOOD } from '../lib/sheetdata.js'
import { sheets, createSheet, duplicateSheet, deleteSheet, importSheet, derive, findSpec } from '../lib/sheets.js'
import { CONDITIONS } from '../lib/glossary.js'
import { archetypeIcon, perkIcon } from '../lib/iconmap.js'
import { titleCase, itemIcon } from '../lib/items.js'
import { recipeHtml } from '../lib/recipes.js'

const route = useRoute()
const router = useRouter()
const current = computed(() => sheets.find(s => s.id === route.params.id) || null)
const d = computed(() => current.value ? derive(current.value) : null)
const inWizard = computed(() => { const e = current.value?.etapa; return e >= 1 && e <= 9 })
const toTop = () => window.scrollTo({ top: 0 })

function novo() { const s = createSheet(); router.push('/desolacao/ficha/' + s.id) }
function duplicar() { const s = duplicateSheet(current.value); router.push('/desolacao/ficha/' + s.id) }
function excluir() {
  if (!confirm(`Excluir a ficha "${current.value.nome || 'sem nome'}"? Esta ação não pode ser desfeita.`)) return
  deleteSheet(current.value.id); router.push('/desolacao/ficha')
}
function exportar() {
  const blob = new Blob([JSON.stringify(current.value, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `sobrevivente-${slugify(current.value.nome || 'sem-nome')}.json`
  a.click(); URL.revokeObjectURL(a.href)
}
const fileIn = ref(null)
function importar(e) {
  const f = e.target.files[0]; if (!f) return
  f.text().then(t => { try { const s = importSheet(JSON.parse(t)); router.push('/desolacao/ficha/' + s.id) } catch { alert('Arquivo de ficha inválido.') } })
  e.target.value = ''
}
const printSheet = () => window.print()
const sheetName = s => s.nome || 'Sobrevivente sem nome'
const sheetSub = s => [findSpec(s.arquetipo, s.espec)?.name, s.instinto, 'Nível ' + s.nivel + ' · ' + (PROGRESSION[s.nivel - 1]?.titulo || '')].filter(Boolean).join(' · ')

// rolagens
const roll = (label, bonus) => doRoll('1d20' + (bonus >= 0 ? '+' : '') + bonus, { label })
function rollBlood() { const r = doRoll('1d100', { label: 'Tipo Sanguíneo' }); if (r) current.value.sangue = BLOOD.find(b => r.total >= b.min && r.total <= b.max)?.type || '' }
function rollMarcas() { const r = doRoll('2d6', { label: 'Marcas (× 10)' }); if (r) current.value.marcas = (current.value.marcas || 0) + r.total * 10 }

// trocar Arquétipo limpa a Especialidade
watch(() => [current.value?.id, current.value?.arquetipo], (n, o) => { if (o && n[0] === o[0] && n[1] !== o[1] && current.value) current.value.espec = '' })
const arch = computed(() => ARCHETYPES.find(a => a.id === current.value?.arquetipo) || null)

// trackers (valores atuais começam no máximo)
const pv = computed({ get: () => current.value.pvAtual ?? d.value.pvMax, set: v => { current.value.pvAtual = Math.max(0, Math.min(d.value.pvMax, Number(v) || 0)) } })
const sangue = computed({ get: () => current.value.sangueAtual ?? d.value.sangue, set: v => { current.value.sangueAtual = Math.max(0, Math.min(d.value.sangue, Number(v) || 0)) } })
const sanidade = computed({ get: () => current.value.sanidadeAtual ?? d.value.sanidade, set: v => { current.value.sanidadeAtual = Math.max(0, Math.min(d.value.sanidade, Number(v) || 0)) } })
const choque = computed(() => sangue.value <= 4)
const loucura = computed(() => sanidade.value === 0 ? 'Insano' : sanidade.value < d.value.sanidade / 2 ? 'Loucura de Longa Duração' : sanidade.value < d.value.sanidade ? 'Loucura de Curta Duração' : '')
const EXAUSTAO = ['Sem Exaustão', 'Desvantagem em testes de atributo e de perícia', 'Deslocamento à metade', 'Desvantagem em Jogadas de Ataque e Testes de Resistência', 'PV máximos à metade', 'Deslocamento 0', 'Morte']
function toggleCond(k) { const i = current.value.condicoes.indexOf(k); i >= 0 ? current.value.condicoes.splice(i, 1) : current.value.condicoes.push(k) }

// perks
const open = ref({})
const tog = k => { open.value[k] = !open.value[k] }
const blocksHtml = blocks => blocks.map(b => b.t === 'box' && b.name === 'receitas' ? '<p class="recipes-label">Receitas:</p><div class="recipe-grid">' + b.children.filter(c => c.name === 'receita').map(recipeHtml).join('') + '</div>' : b.t === 'p' ? `<p>${renderInline(b.md)}</p>` : (b.t === 'ul' || b.t === 'ol') ? `<ul>${b.items.map(i => `<li>${renderInline(i.md)}</li>`).join('')}</ul>` : b.t === 'table' ? `<table class="ptable"><tr>${b.head.map(h => `<th>${h}</th>`).join('')}</tr>${b.rows.map(r => `<tr>${r.map(c => `<td>${renderInline(c)}</td>`).join('')}</tr>`).join('')}</table>` : '').join('')
const perkHtml = p => p.blocks ? blocksHtml(p.blocks) : `<p>${renderInline(p.md)}</p>`

// Aptidões e Melhorias
const APT_SLOT_LV = [1, 2, 6, 7, 10]
function setApt(i, v) { while (current.value.aptidoes.length <= i) current.value.aptidoes.push(''); current.value.aptidoes[i] = v }
const aptRepeated = n => d.value.aptInfo[n]?.repeated || []
const replacements = (n, k) => { const cur = current.value.trocas[n + '|' + k]; const free = x => x.name === cur || !d.value.skills.find(y => y.name === x.name && y.prof); const same = SKILLS.filter(x => x.attr === SKILL[k]?.attr && x.name !== k && free(x)); return same.length ? same : SKILLS.filter(x => x.name !== k && free(x)) }
function setMelh(lv, patch) { current.value.melhorias[lv] = { ...(current.value.melhorias[lv] || {}), ...patch } }

// armas e itens
const weaponQ = ref('')
const weaponOpts = computed(() => WEAPONS.filter(w => !weaponQ.value || w.name.toLowerCase().includes(weaponQ.value.toLowerCase())))
const addWeapon = n => { if (n && !current.value.armas.includes(n)) current.value.armas.push(n) }
const newItem = ref('')
function addItem() { if (!newItem.value.trim()) return; current.value.itens.push({ name: titleCase(newItem.value.trim()) }); newItem.value = '' }
const itemHtml = n => renderInline(n, { noTerms: true })

// layout: abas, edição da origem e agrupamentos
const TABS = [
  ['atributos', 'Atributos e perícias', 'account-star'], ['combate', 'Combate', 'crosshairs-gps'], ['perks', 'Vantagens', 'star-box'],
  ['equipamento', 'Equipamento', 'bag-personal'], ['sobrevivencia', 'Sobrevivência', 'campfire'], ['progressao', 'Progressão', 'stairs-up'], ['historia', 'História', 'book-open-variant']
]
const tab = ref('atributos')
const editing = ref(false)
const portrait = computed(() => d.value?.spec?.img ? './img/desolation/' + d.value.spec.img : null)
const skillsOf = id => d.value.skills.filter(k => k.attr === id)
const saveOf = id => d.value.saves.find(s => s.id === id)
const perkGroups = computed(() => {
  const g = {}
  for (const p of d.value.perks) (g[p.src] ||= []).push(p)
  return Object.entries(g)
})
const pct = (v, max) => Math.max(0, Math.min(100, max ? v / max * 100 : 0))
</script>

<template>
  <div class="page-wrap wide sheet-page">
    <article class="article">
      <header class="chap-head sheet-head">
        <div><span class="kicker"><MdiIcon name="card-account-details-star" :size="15" /> Ferramenta · Capítulo 2</span></div>
        <h1 class="chap-title"><span class="title-ic"><MdiIcon name="card-account-details-star" :size="56" /></span>Ficha do sobrevivente</h1>
        <p class="chap-sub">Crie o sobrevivente seguindo o <RouterLink to="/desolacao/criacao/passo-a-passo">passo a passo do Capítulo 2</RouterLink> e acompanhe comida, água, sangue e sanidade durante o jogo. A ficha fica salva neste navegador.</p>
      </header>

      <div class="sheet-list no-print">
        <div class="sheet-list-actions">
          <button class="btn" @click="novo"><Plus :size="16" /> Nova ficha</button>
          <button class="btn ghost" @click="fileIn.click()"><Upload :size="16" /> Importar</button>
          <input ref="fileIn" type="file" accept="application/json" hidden @change="importar" />
        </div>
        <RouterLink v-for="s in sheets" :key="s.id" :to="'/desolacao/ficha/' + s.id" class="sheet-chip" :class="{ on: current?.id === s.id }">
          <MdiIcon :name="archetypeIcon(ARCHETYPES.find(a => a.id === s.arquetipo)?.name) || 'account'" :size="20" />
          <span><b>{{ sheetName(s) }}</b><small>{{ sheetSub(s) }}</small></span>
        </RouterLink>
      </div>

      <div v-if="!current" class="sheet-empty">
        <MdiIcon name="card-account-details-star" :size="72" />
        <p v-if="sheets.length">Escolha uma ficha acima ou crie uma nova.</p>
        <p v-else>Nenhum sobrevivente ainda. Só joga quem atravessou pelo menos 5 dias do surto.</p>
        <button class="btn" @click="novo"><Plus :size="16" /> Criar sobrevivente</button>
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
        <div v-else class="ds-sheet">
          <!-- identidade -->
          <section class="ds-hero">
            <div class="ds-portrait"><img v-if="portrait" :src="portrait" alt="" /><MdiIcon v-else name="account" :size="72" /></div>
            <div class="ds-id">
              <input class="ds-name" v-model="current.nome" placeholder="Nome do sobrevivente" aria-label="Nome" />
              <div class="ds-role">
                <MdiIcon :name="archetypeIcon(arch?.name) || 'account-group'" :size="18" />
                <b>{{ d.spec?.name || 'Sem Especialidade' }}</b><span v-if="arch"> · {{ arch.name }}</span>
              </div>
              <div class="ds-tags">
                <span class="ds-tag" title="Instinto"><MdiIcon name="lightning-bolt" :size="15" />{{ current.instinto || '—' }}</span>
                <span class="ds-tag" title="Idade"><MdiIcon name="timer-sand" :size="15" />{{ current.idade || '—' }}</span>
                <span class="ds-tag" title="Porte Físico"><MdiIcon name="human-male-height" :size="15" />{{ current.porte || '—' }}</span>
                <span class="ds-tag" title="Tipo Sanguíneo"><MdiIcon name="blood-bag" :size="15" />{{ current.sangue && current.sangue !== '?' ? current.sangue : 'Tipo ?' }}</span>
              </div>
              <button class="btn sm ghost no-print" @click="editing = !editing"><MdiIcon name="pencil" :size="14" /> {{ editing ? 'Fechar edição' : 'Editar origem' }}</button>
            </div>
            <div class="ds-level">
              <span class="ds-lv">{{ d.L }}</span>
              <b>{{ d.prog.titulo }}</b>
              <small>Dia {{ d.prog.dia }}</small>
              <select class="no-print" v-model.number="current.nivel" aria-label="Nível"><option v-for="p in PROGRESSION" :key="p.nivel" :value="p.nivel">Nível {{ p.nivel }} · {{ p.titulo }}</option></select>
            </div>
          </section>

          <section v-if="editing" class="sheet-card ds-edit no-print">
            <div class="fgrid">
              <label class="fld">Jogador<input type="text" v-model="current.jogador" /></label>
              <label class="fld">Instinto<select v-model="current.instinto"><option v-for="x in INSTINCTS" :key="x.name">{{ x.name }}</option></select></label>
              <label class="fld">Idade<select v-model="current.idade"><option v-for="x in AGES" :key="x.name">{{ x.name }}</option></select></label>
              <label class="fld">Porte Físico<select v-model="current.porte"><option v-for="x in BUILDS" :key="x.name">{{ x.name }}</option></select></label>
              <label class="fld">Tipo Sanguíneo
                <span class="w-row" style="margin:0"><select v-model="current.sangue"><option value="?">Desconhecido</option><option v-for="t in BLOOD_TYPES" :key="t">{{ t }}</option></select><button class="mini" title="Rolar d100" @click="rollBlood"><Dices :size="12" /></button></span></label>
              <label class="fld">Arquétipo<select v-model="current.arquetipo"><option v-for="a in ARCHETYPES" :key="a.id" :value="a.id">{{ a.name }}</option></select></label>
              <label class="fld">Especialidade<select v-model="current.espec"><option value="">Escolha…</option><option v-for="sp in arch?.specs || []" :key="sp.name">{{ sp.name }}</option></select></label>
            </div>
          </section>

          <!-- marcadores vitais -->
          <section class="ds-vitals">
            <div class="ds-vital">
              <span class="ds-vl"><MdiIcon name="heart" :size="18" /> Pontos de Vida</span>
              <div class="ds-vv"><button class="mini no-print" @click="pv = pv - 1">−</button><b>{{ pv }}</b><span>/ {{ d.pvMax }}</span><button class="mini no-print" @click="pv = pv + 1">+</button></div>
              <div class="ds-bar"><i :style="{ width: pct(pv, d.pvMax) + '%' }"></i></div>
              <small><label class="no-print">Temporários <input class="tiny" type="number" v-model.number="current.pvTemp" /></label></small>
            </div>
            <div class="ds-vital blood" :class="{ alert: choque || current.sangrando }">
              <span class="ds-vl"><MdiIcon name="water" :size="18" /> Sangue</span>
              <div class="ds-vv"><button class="mini no-print" @click="sangue = sangue - 1">−</button><b>{{ sangue }}</b><span>/ {{ d.sangue }}</span><button class="mini no-print" @click="sangue = sangue + 1">+</button></div>
              <div class="ds-bar"><i :style="{ width: pct(sangue, d.sangue) + '%' }"></i></div>
              <small><label><input type="checkbox" v-model="current.sangrando" /> Sangrando</label><b v-if="choque" class="ds-alert">Choque Hipovolêmico</b></small>
            </div>
            <div class="ds-vital mind">
              <span class="ds-vl"><MdiIcon name="brain" :size="18" /> Sanidade</span>
              <div class="ds-vv"><button class="mini no-print" @click="sanidade = sanidade - 1">−</button><b>{{ sanidade }}</b><span>/ {{ d.sanidade }}</span><button class="mini no-print" @click="sanidade = sanidade + 1">+</button></div>
              <div class="ds-bar"><i :style="{ width: pct(sanidade, d.sanidade) + '%' }"></i></div>
              <small>{{ loucura || 'Estável' }}</small>
            </div>
            <div class="ds-vital tired">
              <span class="ds-vl"><MdiIcon name="battery-low" :size="18" /> Exaustão</span>
              <div class="ds-vv"><button class="mini no-print" @click="current.exaustao = Math.max(0, current.exaustao - 1)">−</button><b>{{ current.exaustao }}</b><span>/ 6</span><button class="mini no-print" @click="current.exaustao = Math.min(6, current.exaustao + 1)">+</button></div>
              <div class="ds-bar"><i :style="{ width: pct(current.exaustao, 6) + '%' }"></i></div>
              <small>{{ EXAUSTAO[current.exaustao] }}</small>
            </div>
          </section>

          <!-- valores de referência -->
          <section class="ds-stats">
            <div><MdiIcon name="shield-half-full" :size="18" /><span>CA</span><b>{{ d.ca }}</b></div>
            <div><MdiIcon name="star-circle" :size="18" /><span>Proficiência</span><b>{{ fmtMod(d.prof) }}</b></div>
            <div><MdiIcon name="timer-sand" :size="18" /><span>Iniciativa</span><b><button class="dice" @click="roll('Iniciativa', d.iniciativa)">{{ fmtMod(d.iniciativa) }}</button></b></div>
            <div><MdiIcon name="run-fast" :size="18" /><span>Deslocamento</span><b>{{ d.desloc }} m</b></div>
            <div><MdiIcon name="eye" :size="18" /><span>Percepção passiva</span><b>{{ d.passiva }}</b></div>
            <div><MdiIcon name="weight-kilogram" :size="18" /><span>Carga</span><b>{{ d.carga }} kg</b></div>
            <div><MdiIcon name="account-group" :size="18" /><span>Liderança</span><b>{{ d.lideranca }}</b></div>
            <div><MdiIcon name="hammer-wrench" :size="18" /><span>CD da Receita</span><b>{{ d.cdReceita ?? '—' }}</b></div>
          </section>

          <!-- abas -->
          <nav class="ds-tabs no-print" role="tablist">
            <button v-for="[k, l, ic] in TABS" :key="k" role="tab" :class="{ on: tab === k }" @click="tab = k"><MdiIcon :name="ic" :size="17" /><span>{{ l }}</span></button>
          </nav>

          <!-- Atributos e perícias -->
          <section v-show="tab === 'atributos'" class="ds-panel">
            <div class="ds-attrs">
              <div v-for="a in ATTRS" :key="a.id" class="ds-attr">
                <div class="ds-attr-h">
                  <MdiIcon :name="a.icon" :size="22" />
                  <span class="ds-attr-n">{{ a.name }}</span>
                  <b class="ds-attr-v">{{ d.final[a.id] }}</b>
                  <button class="dice" @click="roll('Teste de ' + a.name, d.mod[a.id])">{{ fmtMod(d.mod[a.id]) }}</button>
                </div>
                <div class="ds-row save" :class="{ on: saveOf(a.id).prof }">
                  <span class="pip" :class="{ on: saveOf(a.id).prof }"></span><MdiIcon name="shield-star" :size="14" /> Teste de Resistência
                  <button class="dice" @click="roll('Teste de Resistência de ' + a.name, saveOf(a.id).total)">{{ fmtMod(saveOf(a.id).total) }}</button>
                </div>
                <div v-for="k in skillsOf(a.id)" :key="k.name" class="ds-row" :class="{ on: k.prof }" :title="k.prof ? k.src.join(', ') : ''">
                  <span class="pip" :class="{ on: k.prof }"></span>{{ k.name }}
                  <button class="dice" @click="roll(k.name, k.total)">{{ fmtMod(k.total) }}</button>
                </div>
                <div v-if="!skillsOf(a.id).length" class="ds-row muted">Soma {{ fmtMod(d.mod.con) }} aos PV por Nível</div>
              </div>
            </div>
            <div v-if="d.instRepeated" class="w-row no-print"><label class="fld">Instinto repetido: outro Teste de Resistência
              <select v-model="current.instintoTR"><option value="">Escolha…</option><option v-for="a in ATTRS.filter(x => !d.spec?.saves.includes(x.id))" :key="a.id" :value="a.id">{{ a.name }}</option></select></label></div>
          </section>

          <!-- Combate -->
          <section v-show="tab === 'combate'" class="ds-panel">
            <div class="ds-ca">
              <MdiIcon name="shield-half-full" :size="34" />
              <div><b>CA {{ d.ca }}</b><small>Proteção {{ d.caBase }} + Esquiva {{ fmtMod(d.esquiva) }} ({{ d.esquivaCap === Infinity ? 'total' : d.esquivaCap === 0 ? 'nenhuma' : 'máx. +' + d.esquivaCap }}){{ current.caBonus ? ' + ' + current.caBonus : '' }}</small>
                <small class="ds-prot">{{ d.spec?.protection.md.replace(/\*\*/g, '') }}</small></div>
              <label class="ds-cab no-print">Bônus <input class="tiny" type="number" v-model.number="current.caBonus" /></label>
            </div>
            <div class="ds-weapons">
              <div v-for="(w, i) in d.attacks" :key="w.name" class="ds-weapon">
                <MdiIcon :name="w.firearm ? 'pistol' : 'sword'" :size="22" />
                <div class="ds-w-main"><b>{{ w.name }}</b><small :class="{ warn: !w.trained }">{{ w.type }}{{ w.trained ? '' : ' · sem proficiência' }}</small></div>
                <div class="ds-w-cell"><span>Ataque</span><button class="dice" @click="roll('Ataque · ' + w.name, w.bonus)">{{ fmtMod(w.bonus) }}</button></div>
                <div class="ds-w-cell"><span>Dano</span><b v-html="renderInline(w.dmg)"></b></div>
                <div class="ds-w-cell"><span>Crítico</span><b>{{ w.crit }}</b></div>
                <div class="ds-w-cell"><span>Alcance</span><b>{{ w.range || 'Corpo a corpo' }}</b></div>
                <button class="mini no-print" title="Remover" @click="current.armas.splice(i, 1)">×</button>
                <small class="ds-w-props" v-html="renderInline(w.props, { noTerms: true })"></small>
              </div>
              <p v-if="!d.attacks.length" class="w-note">Nenhuma arma. Adicione abaixo.</p>
            </div>
            <div class="w-row no-print">
              <input type="search" v-model="weaponQ" placeholder="Buscar arma do Cap. 6…" />
              <select @change="e => { addWeapon(e.target.value); e.target.value = '' }"><option value="">Adicionar arma…</option><option v-for="w in weaponOpts" :key="w.name" :value="w.name">{{ w.name }} ({{ w.type }})</option></select>
            </div>
          </section>

          <!-- Vantagens -->
          <section v-show="tab === 'perks'" class="ds-panel">
            <div v-for="[src, list] in perkGroups" :key="src" class="ds-perk-group">
              <h3 class="ds-h">{{ src }}</h3>
              <div v-for="p in list" :key="p.name" class="feat" :class="{ locked: p.lvl > d.L }">
                <button class="feat-h" @click="tog(src + p.name)">
                  <MdiIcon :name="perkIcon(p.name) || 'star-box'" :size="18" /> <b>{{ p.name }}</b><small>{{ p.lvl }}º Nível</small>
                  <ChevronDown :size="16" :class="{ rot: open[src + p.name] }" />
                </button>
                <div v-if="open[src + p.name]" class="feat-b" v-html="perkHtml(p)"></div>
              </div>
            </div>
          </section>

          <!-- Equipamento -->
          <section v-show="tab === 'equipamento'" class="ds-panel">
            <div class="ds-supplies">
              <div><MdiIcon name="square-circle-outline" :size="22" /><span>Marcas</span><input class="tiny" type="number" v-model.number="current.marcas" /><button class="mini no-print" title="+2d6 × 10" @click="rollMarcas"><Dices :size="12" /></button></div>
              <div><MdiIcon name="food-drumstick" :size="22" /><span>Comida</span><input class="tiny" type="number" v-model.number="current.comida" /><small>porções · {{ d.comidaDia }}/dia</small></div>
              <div><MdiIcon name="cup-water" :size="22" /><span>Água</span><input class="tiny" type="number" step="0.5" v-model.number="current.agua" /><small>L · 1/dia</small></div>
            </div>
            <ul class="sp-items wide">
              <li v-for="(it, i) in current.itens" :key="i"><MdiIcon :name="itemIcon(it.name)" :size="17" /><span v-html="itemHtml(it.name)"></span><button class="mini no-print" @click="current.itens.splice(i, 1)">×</button></li>
            </ul>
            <form class="w-row no-print" @submit.prevent="addItem"><input type="text" v-model="newItem" placeholder="Novo item (ex.: lanterna, 2 ataduras)" /><button class="btn sm" type="submit"><Plus :size="14" /> Adicionar</button></form>
          </section>

          <!-- Sobrevivência -->
          <section v-show="tab === 'sobrevivencia'" class="ds-panel">
            <div class="ds-grid3">
              <div class="ds-box">
                <h3 class="ds-h"><MdiIcon name="biohazard" :size="18" /> Infecção</h3>
                <select v-model="current.infeccao"><option value="">Saudável</option><option value="incubacao">Incubação</option><option value="colapso">Colapso Neurológico</option></select>
                <div v-if="current.infeccao === 'incubacao'" class="w-row"><input class="tiny" type="number" v-model.number="current.incubacao" /> dias restantes <button class="mini" @click="doRoll('4d4', { label: 'Incubação (dias)' })"><Dices :size="12" /></button></div>
              </div>
              <div class="ds-box">
                <h3 class="ds-h"><MdiIcon name="heart-pulse" :size="18" /> Testes contra a Morte</h3>
                <div class="w-row">Sucessos <span class="stab"><i v-for="n in 3" :key="'s' + n" class="pip-btn" :class="{ on: current.morte.s >= n }" @click="current.morte.s = current.morte.s >= n ? n - 1 : n"></i></span></div>
                <div class="w-row">Falhas <span class="stab"><i v-for="n in 3" :key="'f' + n" class="pip-btn" :class="{ on: current.morte.f >= n }" @click="current.morte.f = current.morte.f >= n ? n - 1 : n"></i></span></div>
              </div>
              <div class="ds-box">
                <h3 class="ds-h"><MdiIcon name="lightbulb-on" :size="18" /> Inspiração</h3>
                <label class="fld chk" style="padding:0"><input type="checkbox" v-model="current.inspiracao" /> Tenho Inspiração (máx. 1)</label>
                <small class="w-note" v-if="d.inst">Também ativa o sucesso automático do Instinto em {{ ATTR[d.inst.save].name }}.</small>
              </div>
            </div>
            <h3 class="ds-h"><MdiIcon name="alert-circle" :size="18" /> Condições</h3>
            <div class="seg wrap">
              <button v-for="(c, k) in CONDITIONS" :key="k" class="chip" :class="{ on: current.condicoes.includes(k) }" :title="c.def" @click="toggleCond(k)">{{ c.name }}</button>
            </div>
          </section>

          <!-- Progressão -->
          <section v-show="tab === 'progressao'" class="ds-panel">
            <div class="sheet-cols">
              <div>
                <h3 class="ds-h"><MdiIcon name="toolbox" :size="18" /> Aptidões</h3>
                <div v-for="(lv, i) in APT_SLOT_LV" :key="lv" class="subbox" :class="{ locked: lv > d.L }">
                  <b><span class="lvtag">{{ lv }}º</span> {{ i === 0 ? 'Aptidão Inicial' : 'Ponto de Aptidão' }}</b>
                  <select :value="current.aptidoes[i] || ''" :disabled="lv > d.L" @change="e => setApt(i, e.target.value)"><option value="">—</option><option v-for="a in APTITUDES" :key="a.name" :disabled="current.aptidoes.includes(a.name) && current.aptidoes[i] !== a.name">{{ a.name }}</option></select>
                  <template v-if="current.aptidoes[i] && lv <= d.L">
                    <p class="w-note" v-html="renderInline('**Benefício:** ' + APT_BY_NAME[current.aptidoes[i]].fields['Benefício'])"></p>
                    <label v-if="APT_BY_NAME[current.aptidoes[i]].choice" class="fld">Perícia<select v-model="current.escolhas[current.aptidoes[i]]"><option value="">Escolha…</option><option v-for="k in APT_BY_NAME[current.aptidoes[i]].choice.from" :key="k">{{ k }}</option></select></label>
                    <label v-for="k in aptRepeated(current.aptidoes[i])" :key="k" class="fld">{{ k }} repetida: outra perícia
                      <select v-model="current.trocas[current.aptidoes[i] + '|' + k]"><option value="">Escolha…</option><option v-for="x in replacements(current.aptidoes[i], k)" :key="x.name">{{ x.name }}</option></select></label>
                  </template>
                </div>
              </div>
              <div>
                <h3 class="ds-h"><MdiIcon name="arrow-up-bold-circle" :size="18" /> Pontos de Melhoria</h3>
                <p class="w-note">+2 num atributo (ou +1 em dois), até 20, ou 1 Talento.</p>
                <div v-for="lv in [4, 8, 9]" :key="lv" class="subbox" :class="{ locked: lv > d.L }">
                  <b><span class="lvtag">{{ lv }}º</span> Ponto de Melhoria</b>
                  <div class="w-row">
                    <select :value="current.melhorias[lv]?.tipo || ''" :disabled="lv > d.L" @change="e => setMelh(lv, { tipo: e.target.value })"><option value="">Escolha…</option><option value="+2">+2 num atributo</option><option value="+1+1">+1 em dois</option><option value="talento">Talento</option></select>
                    <template v-if="current.melhorias[lv]?.tipo === '+2' || current.melhorias[lv]?.tipo === '+1+1'">
                      <select :value="current.melhorias[lv].a || ''" @change="e => setMelh(lv, { a: e.target.value })"><option value="">Atributo…</option><option v-for="a in ATTRS" :key="a.id" :value="a.id">{{ a.name }}</option></select>
                      <select v-if="current.melhorias[lv].tipo === '+1+1'" :value="current.melhorias[lv].b || ''" @change="e => setMelh(lv, { b: e.target.value })"><option value="">Atributo…</option><option v-for="a in ATTRS" :key="a.id" :value="a.id" :disabled="a.id === current.melhorias[lv].a">{{ a.name }}</option></select>
                    </template>
                    <template v-if="current.melhorias[lv]?.tipo === 'talento'">
                      <select :value="current.melhorias[lv].talento || ''" @change="e => setMelh(lv, { talento: e.target.value, talentoAttr: '' })"><option value="">Talento…</option><option v-for="t in TALENTS" :key="t.name" :disabled="d.talents.includes(t.name) && current.melhorias[lv].talento !== t.name">{{ t.name }}</option></select>
                      <select v-if="TALENT[current.melhorias[lv].talento]?.attrs.length > 1" :value="current.melhorias[lv].talentoAttr || ''" @change="e => setMelh(lv, { talentoAttr: e.target.value })"><option value="">+1 em…</option><option v-for="a in TALENT[current.melhorias[lv].talento].attrs" :key="a" :value="a">{{ ATTR[a].name }}</option></select>
                    </template>
                  </div>
                  <p v-if="current.melhorias[lv]?.talento" class="w-note" v-html="renderInline(TALENT[current.melhorias[lv].talento]?.md || '')"></p>
                </div>
                <div v-if="d.talents.includes('Perito')" class="subbox">
                  <b>Perito: 3 perícias</b>
                  <div class="w-row"><select v-for="i in 3" :key="i" v-model="current.perito[i - 1]"><option value="">Perícia…</option><option v-for="k in SKILLS" :key="k.name">{{ k.name }}</option></select></div>
                </div>
              </div>
            </div>
          </section>

          <!-- História -->
          <section v-show="tab === 'historia'" class="ds-panel">
            <div class="fgrid">
              <label class="fld w4">Quem ele perdeu<textarea v-model="current.perdeu" rows="2"></textarea></label>
              <label class="fld w2">Onde estava no dia do surto<textarea v-model="current.surto" rows="2"></textarea></label>
              <label class="fld w2">O que o mantém vivo<textarea v-model="current.motivo" rows="2"></textarea></label>
              <label class="fld w2">Aparência<textarea v-model="current.aparencia" rows="2"></textarea></label>
              <label class="fld w2">Notas<textarea v-model="current.notas" rows="3"></textarea></label>
            </div>
          </section>
        </div>
      </template>
    </article>
  </div>
</template>

<script setup>
// Assistente de criação do Desolação: segue o "Passo a passo" do Capítulo 2.
import { computed, ref } from 'vue'
import { ArrowLeft, ArrowRight, Check, Dices } from 'lucide-vue-next'
import MdiIcon from '../../../components/MdiIcon.vue'
import { renderInline } from '../../../core/inline.js'
import { doRoll } from '../../../core/store.js'
import { fmtMod } from '../../../core/dice.js'
import { ATTRS, ATTR, SKILLS, SKILL, INSTINCTS, AGES, BUILDS, BLOOD, BLOOD_TYPES, KNOW_BLOOD, ARCHETYPES, APTITUDES, APT_BY_NAME, WEAPON } from '../lib/sheetdata.js'
import { derive, findSpec } from '../lib/sheets.js'
import { archetypeIcon, perkIcon } from '../lib/iconmap.js'
import { splitItems, titleCase, itemIcon } from '../lib/items.js'
import { recipeHtml } from '../lib/recipes.js'

const props = defineProps({ sheet: { type: Object, required: true } })
const emit = defineEmits(['done'])
const s = computed(() => props.sheet)
const d = computed(() => derive(s.value))

const STEPS = [
  { n: 1, t: 'Instinto', i: 'lightning-bolt' },
  { n: 2, t: 'Idade', i: 'timer-sand' },
  { n: 3, t: 'Porte Físico', i: 'human-male-height' },
  { n: 4, t: 'Tipo Sanguíneo', i: 'blood-bag' },
  { n: 5, t: 'Arquétipo e Especialidade', i: 'account-group' },
  { n: 6, t: 'Aptidão Inicial', i: 'toolbox' },
  { n: 7, t: 'Valores derivados', i: 'calculator-variant' },
  { n: 8, t: 'Recursos', i: 'bag-personal' },
  { n: 9, t: 'História', i: 'card-account-details-star' }
]
const LAST = STEPS.length
const step = computed({ get: () => Math.min(s.value.etapa || 1, LAST), set: v => { s.value.etapa = v } })
const cur = computed(() => STEPS[step.value - 1])
const modsText = m => Object.entries(m).filter(([, v]) => v).map(([k, v]) => `${ATTR[k].ab} ${v > 0 ? '+' : '−'}${Math.abs(v)}`).join(', ') || '—'

// ---------- 4. Tipo Sanguíneo ----------
function rollBlood() {
  const r = doRoll('1d100', { label: 'Tipo Sanguíneo' })
  if (!r) return
  const v = r.total
  s.value.sangueRolado = v
  s.value.sangue = BLOOD.find(b => v >= b.min && v <= b.max)?.type || ''
}
const knowsBlood = computed(() => d.value.arch && KNOW_BLOOD.includes(d.value.arch.name))

// ---------- 5. Arquétipo e Especialidade ----------
const arch = computed(() => ARCHETYPES.find(a => a.id === s.value.arquetipo) || null)
function pickArch(a) { if (s.value.arquetipo !== a.id) { s.value.arquetipo = a.id; s.value.espec = '' } }
const spec = computed(() => findSpec(s.value.arquetipo, s.value.espec))
const perkHtml = p => p.blocks.map(b => b.t === 'box' && b.name === 'receitas' ? '<p class="recipes-label">Receitas:</p><div class="recipe-grid">' + b.children.filter(c => c.name === 'receita').map(recipeHtml).join('') + '</div>' : b.t === 'p' ? '<p>' + renderInline(b.md) + '</p>' : b.t === 'ul' ? '<ul>' + b.items.map(i => '<li>' + renderInline(i.md) + '</li>').join('') + '</ul>' : '').join('')

// ---------- 6. Aptidão Inicial ----------
const aptQ = ref('')
const aptList = computed(() => APTITUDES.filter(a => !aptQ.value || (a.name + ' ' + a.desc + ' ' + (a.fields['Perícias'] || '')).toLowerCase().includes(aptQ.value.toLowerCase())))
const apt = computed(() => APT_BY_NAME[s.value.aptidoes[0]] || null)
function pickApt(a) { s.value.aptidoes[0] = a.name }
const aptRep = computed(() => d.value.aptInfo[s.value.aptidoes[0]]?.repeated || [])
// substitutas: outras perícias do mesmo atributo que o sobrevivente ainda não tem
const replacements = k => { const cur = s.value.trocas[apt.value.name + '|' + k]; const free = x => x.name === cur || !d.value.skills.find(y => y.name === x.name && y.prof); const same = SKILLS.filter(x => x.attr === SKILL[k]?.attr && x.name !== k && free(x)); return same.length ? same : SKILLS.filter(x => x.name !== k && free(x)) }

// ---------- 8. Recursos ----------
// os Recursos (comida e água) ficam nos contadores da ficha; aqui só entram os itens
const equipMd = computed(() => [spec.value?.equip, apt.value?.equip].filter(Boolean))
const equipItems = computed(() => equipMd.value.flatMap(splitItems))
function rollMarcas() {
  const r = doRoll('2d6', { label: 'Marcas iniciais (× 10)' })
  if (r) s.value.marcas = r.total * 10
}

// ---------- navegação ----------
const problems = computed(() => {
  const p = Object.fromEntries(STEPS.map(x => [x.n, []]))
  if (!s.value.instinto) p[1].push('Escolha o Instinto.')
  if (!s.value.idade) p[2].push('Escolha a Idade.')
  if (!s.value.porte) p[3].push('Escolha o Porte Físico.')
  if (!s.value.sangue) p[4].push('Role o Tipo Sanguíneo ou deixe como Desconhecido.')
  if (!s.value.arquetipo) p[5].push('Escolha o Arquétipo.')
  else if (!s.value.espec) p[5].push('Escolha a Especialidade.')
  if (!s.value.aptidoes[0]) p[6].push('Escolha a Aptidão Inicial.')
  if (apt.value?.choice && !s.value.escolhas[apt.value.name]) p[6].push('Escolha a perícia da Aptidão.')
  for (const k of aptRep.value) if (!s.value.trocas[apt.value.name + '|' + k]) p[6].push(`Você já tem ${k}: escolha outra perícia de ${ATTR[SKILL[k].attr].name}.`)
  if (d.value.over18.length) p[7].push(`Na criação, nenhum atributo passa de 18 (${d.value.over18.map(a => ATTR[a].ab).join(', ')} ficou em 18).`)
  if (d.value.instRepeated && !s.value.instintoTR) p[7].push('O Teste de Resistência do Instinto repete um da Especialidade: escolha outro.')
  if (s.value.marcas == null) p[8].push('Role as Marcas iniciais (2d6 × 10).')
  if (!s.value.nome.trim()) p[9].push('Dê um nome ao sobrevivente.')
  return p
})
const blocking = n => (n === 1 && !s.value.instinto) || (n === 2 && !s.value.idade) || (n === 3 && !s.value.porte) || (n === 5 && !spec.value) || (n === 6 && !apt.value) || (n === 9 && !s.value.nome.trim())
function go(n) {
  for (let k = 1; k < n; k++) if (blocking(k)) { n = k; break }
  step.value = n
  const top = document.querySelector('.wizard')?.getBoundingClientRect().top
  if (top < 0) window.scrollBy({ top: top - 70 })
}
function finish() {
  for (let k = 1; k <= LAST; k++) if (blocking(k)) { step.value = k; return }
  // equipamento inicial vira a lista da ficha; armas reconhecidas entram em Combate
  if (!s.value.itens.length) s.value.itens = equipItems.value.map(x => ({ name: titleCase(x.replace(/\*\*/g, '')) }))
  if (!s.value.armas.length) {
    const names = Object.keys(WEAPON)
    for (const x of equipItems.value) {
      const base = x.replace(/\s*\(.*$/, '').trim().toLowerCase()
      const w = names.find(n => n.toLowerCase() === base || n.toLowerCase().split(/ ou |, /).includes(base))
      if (w && !s.value.armas.includes(w)) s.value.armas.push(w)
    }
  }
  s.value.etapa = 99
  emit('done')
}
</script>

<template>
  <section class="wizard">
    <ol class="stepper">
      <li v-for="st in STEPS" :key="st.n" :class="{ on: step === st.n, done: step > st.n }">
        <button @click="go(st.n)" :title="st.n + '. ' + st.t">
          <span class="st-n"><MdiIcon v-if="step > st.n" name="check" :size="18" /><template v-else>{{ st.n }}</template></span>
          <span class="st-t">{{ st.t }}</span>
        </button>
      </li>
    </ol>
    <p class="wz-kicker"><MdiIcon :name="cur.i" :size="16" /> Passo {{ step }} de {{ LAST }} · <RouterLink to="/desolacao/criacao/passo-a-passo">Passo a passo (Cap. 2)</RouterLink></p>

    <!-- 1. INSTINTO -->
    <div v-if="step === 1" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="lightning-bolt" :size="26" /> Instinto</h2>
      <p class="w-note">Como o sobrevivente reage quando tudo dá errado: +2 num atributo, −2 em outro, proficiência no Teste de Resistência do atributo favorecido e sucesso automático nele ao gastar a Inspiração.</p>
      <div class="pick-grid">
        <button v-for="x in INSTINCTS" :key="x.name" class="pick-card" :class="{ on: s.instinto === x.name }" @click="s.instinto = x.name; s.instintoTR = ''">
          <span class="pc-ic"><MdiIcon :name="perkIcon(x.perk) || 'lightning-bolt'" :size="22" /></span>
          <span class="pc-txt"><b>{{ x.name }}</b><small>Vantagem: {{ x.perk }} · {{ modsText(x.mods) }}</small><em><MdiIcon name="shield-star" :size="13" /> Teste de Resistência de {{ ATTR[x.save].name }}</em></span>
        </button>
      </div>
    </div>

    <!-- 2. IDADE -->
    <div v-if="step === 2" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="timer-sand" :size="26" /> Idade</h2>
      <p class="w-note">Em que fase da vida o colapso pegou o sobrevivente.</p>
      <div class="pick-grid small">
        <button v-for="x in AGES" :key="x.name" class="pick-card" :class="{ on: s.idade === x.name }" @click="s.idade = x.name">
          <span class="pc-ic"><MdiIcon name="timer-sand" :size="22" /></span>
          <span class="pc-txt"><b>{{ x.name }}</b><small>{{ modsText(x.mods) }}</small></span>
        </button>
      </div>
    </div>

    <!-- 3. PORTE FÍSICO -->
    <div v-if="step === 3" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="human-male-height" :size="26" /> Porte Físico</h2>
      <p class="w-note">Define o Dado de Vida, os Pontos de Sangue e quantas porções de comida o corpo exige por dia.</p>
      <div class="pick-grid small">
        <button v-for="x in BUILDS" :key="x.name" class="pick-card" :class="{ on: s.porte === x.name }" @click="s.porte = x.name">
          <span class="pc-ic"><MdiIcon name="human-male-height" :size="22" /></span>
          <span class="pc-txt"><b>{{ x.name }}</b><small>{{ modsText(x.mods) }}</small>
            <em><MdiIcon name="dice-d10" :size="13" /> d{{ x.die }} · <MdiIcon name="water" :size="13" /> {{ x.blood }} Sangue · <MdiIcon name="food-drumstick" :size="13" /> {{ x.food }} porç{{ x.food > 1 ? 'ões' : 'ão' }}/dia</em></span>
        </button>
      </div>
    </div>

    <!-- 4. TIPO SANGUÍNEO -->
    <div v-if="step === 4" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="blood-bag" :size="26" /> Tipo Sanguíneo</h2>
      <p class="w-note">Médicos, Militares e Socorristas sabem o próprio tipo e rolam na criação. Os outros só descobrem com um exame; até lá, o Mestre rola em segredo.</p>
      <div class="w-row">
        <button class="btn" @click="rollBlood"><Dices :size="16" /> Rolar d100</button>
        <label class="fld">Tipo<select v-model="s.sangue"><option value="">—</option><option v-for="t in BLOOD_TYPES" :key="t">{{ t }}</option><option value="?">Desconhecido (o Mestre rola)</option></select></label>
      </div>
      <div class="wz-counters" v-if="s.sangue">
        <span class="stat big"><MdiIcon name="blood-bag" :size="28" /><span>Tipo Sanguíneo</span><b>{{ s.sangue === '?' ? '?' : s.sangue }}</b><small v-if="s.sangueRolado">d100: {{ s.sangueRolado }}</small></span>
      </div>
      <table class="ptable"><tr><th>d100</th><th>Tipo</th></tr><tr v-for="b in BLOOD" :key="b.type" :class="{ hl: s.sangue === b.type }"><td>{{ b.min === b.max ? (b.min === 100 ? '00' : b.min) : String(b.min).padStart(2, '0') + '–' + b.max }}</td><td>{{ b.type }}</td></tr></table>
    </div>

    <!-- 5. ARQUÉTIPO E ESPECIALIDADE -->
    <div v-if="step === 5" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="account-group" :size="26" /> Arquétipo e Especialidade</h2>
      <p class="w-note">O que o sobrevivente fazia antes do fim. O Arquétipo dá uma perícia e 2 Vantagens; a Especialidade, a ficha completa e 3 Vantagens ao longo dos Níveis.</p>
      <div class="pick-grid origins">
        <button v-for="a in ARCHETYPES" :key="a.id" class="pick-card img" :class="{ on: s.arquetipo === a.id }" @click="pickArch(a)">
          <img :src="'./img/desolation/' + a.specs[0].img" alt="" loading="lazy" />
          <span class="pc-lbl"><MdiIcon :name="archetypeIcon(a.name)" :size="20" /> {{ a.name }}<small>Perícia: {{ a.skill }}</small></span>
        </button>
      </div>
      <template v-if="arch">
        <h3 class="wz-sub"><MdiIcon :name="archetypeIcon(arch.name)" :size="20" /> Especialidade em {{ arch.name }}</h3>
        <div class="pick-grid origins">
          <button v-for="sp in arch.specs" :key="sp.name" class="pick-card img" :class="{ on: s.espec === sp.name }" @click="s.espec = sp.name">
            <img v-if="sp.img" :src="'./img/desolation/' + sp.img" alt="" loading="lazy" />
            <span class="pc-lbl">{{ sp.name }}<small>{{ sp.desc }}</small></span>
          </button>
        </div>
        <h3 class="wz-sub"><MdiIcon name="star-box" :size="20" /> Vantagens do 1º Nível</h3>
        <div class="perk-list">
          <div v-for="p in [...arch.perks, ...(spec?.perks.filter(x => x.lvl === 1) || [])]" :key="p.name" class="feat">
            <div class="feat-h"><MdiIcon :name="perkIcon(p.name) || 'star-box'" :size="18" /><b>{{ p.name }}</b><small>{{ p.lvl }}º Nível</small></div>
            <div class="feat-b" v-html="perkHtml(p)"></div>
          </div>
        </div>
      </template>
    </div>

    <!-- 6. APTIDÃO INICIAL -->
    <div v-if="step === 6" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="toolbox" :size="26" /> Aptidão Inicial</h2>
      <p class="w-note">O que o sobrevivente fazia por gosto: dá perícias, o equipamento listado e uma Vantagem. Perícia repetida: escolha outra do mesmo atributo.</p>
      <input type="search" v-model="aptQ" placeholder="Filtrar Aptidões (ex.: fogo, caça, moto)…" class="wz-search" />
      <div class="pick-grid">
        <button v-for="a in aptList" :key="a.name" class="pick-card" :class="{ on: s.aptidoes[0] === a.name }" @click="pickApt(a)">
          <span class="pc-txt"><b>{{ a.name }}</b><small>{{ a.desc }}</small><em><MdiIcon name="star-circle" :size="13" /> {{ a.choice ? 'Escolha 1: ' + a.choice.from.join(', ') : a.skills.join(', ') }}</em></span>
        </button>
      </div>
      <div v-if="apt" class="wz-preview">
        <h4><MdiIcon name="toolbox" :size="20" /> {{ apt.name }}</h4>
        <p v-html="renderInline('**Benefício:** ' + apt.fields['Benefício'])"></p>
        <p v-if="apt.fields['Abstinência']" v-html="renderInline('**Abstinência:** ' + apt.fields['Abstinência'])"></p>
        <div class="w-row" v-if="apt.choice">
          <label class="fld">Perícia escolhida<select v-model="s.escolhas[apt.name]"><option value="">Escolha…</option><option v-for="k in apt.choice.from" :key="k">{{ k }}</option></select></label>
        </div>
        <div class="w-row" v-for="k in aptRep" :key="k">
          <label class="fld">{{ k }} repetida: outra de {{ ATTR[SKILL[k].attr].name }}<select v-model="s.trocas[apt.name + '|' + k]"><option value="">Escolha…</option><option v-for="x in replacements(k)" :key="x.name">{{ x.name }}</option></select></label>
        </div>
      </div>
    </div>

    <!-- 7. VALORES DERIVADOS -->
    <div v-if="step === 7" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="calculator-variant" :size="26" /> Valores derivados</h2>
      <table class="ptable attr-table">
        <thead><tr><th>Atributo</th><th class="num">Base</th><th class="num">Instinto</th><th class="num">Idade</th><th class="num">Porte</th><th class="num">Especialidade</th><th class="num">Valor</th><th class="num">Mod.</th></tr></thead>
        <tbody>
          <tr v-for="a in ATTRS" :key="a.id" :class="{ warnrow: d.over18.includes(a.id) }">
            <td><MdiIcon :name="a.icon" :size="18" /> <b>{{ a.name }}</b></td>
            <td class="num">10</td>
            <td class="num">{{ d.parts.inst[a.id] ? fmtMod(d.parts.inst[a.id]) : '' }}</td>
            <td class="num">{{ d.parts.age[a.id] ? fmtMod(d.parts.age[a.id]) : '' }}</td>
            <td class="num">{{ d.parts.build[a.id] ? fmtMod(d.parts.build[a.id]) : '' }}</td>
            <td class="num">{{ d.parts.spec[a.id] ? fmtMod(d.parts.spec[a.id]) : '' }}</td>
            <td class="num"><b class="pval">{{ d.final[a.id] }}</b></td>
            <td class="num"><b>{{ fmtMod(d.mod[a.id]) }}</b></td>
          </tr>
        </tbody>
      </table>
      <div class="wz-counters derived">
        <span class="stat big"><MdiIcon name="heart" :size="28" /><span>Pontos de Vida</span><b>{{ d.pvMax }}</b><small>d{{ d.die }} máximo {{ fmtMod(d.mod.con) }}</small></span>
        <span class="stat big"><MdiIcon name="shield-half-full" :size="28" /><span>CA</span><b>{{ d.ca }}</b><small>proteção {{ d.caBase }} + Esquiva {{ fmtMod(d.esquiva) }}</small></span>
        <span class="stat"><MdiIcon name="star-circle" :size="24" /><span>Bônus de Proficiência</span><b>{{ fmtMod(d.prof) }}</b><small>+{{ d.prog.prof }} {{ fmtMod(d.mod.int) }} (INT)</small></span>
        <span class="stat"><MdiIcon name="timer-sand" :size="24" /><span>Iniciativa</span><b>{{ fmtMod(d.iniciativa) }}</b></span>
        <span class="stat"><MdiIcon name="run-fast" :size="24" /><span>Deslocamento</span><b>{{ d.desloc }} m</b></span>
        <span class="stat"><MdiIcon name="brain" :size="24" /><span>Sanidade</span><b>{{ d.sanidade }}</b></span>
        <span class="stat"><MdiIcon name="water" :size="24" /><span>Pontos de Sangue</span><b>{{ d.sangue }}</b></span>
        <span class="stat"><MdiIcon name="weight-kilogram" :size="24" /><span>Capacidade de Carga</span><b>{{ d.carga }} kg</b></span>
        <span class="stat"><MdiIcon name="account-group" :size="24" /><span>Liderança</span><b>{{ d.lideranca }}</b><small>seguidores</small></span>
        <span class="stat"><MdiIcon name="hammer-wrench" :size="24" /><span>CD da Receita</span><b>{{ d.cdReceita }}</b></span>
      </div>
      <h3 class="wz-sub"><MdiIcon name="shield-star" :size="20" /> Testes de Resistência</h3>
      <div class="skill-pick">
        <span v-for="sv in d.saves" :key="sv.id" class="chip" :class="{ on: sv.prof }"><MdiIcon :name="sv.icon" :size="15" />{{ sv.name }} {{ fmtMod(sv.total) }}</span>
      </div>
      <div v-if="d.instRepeated" class="w-row">
        <label class="fld">O Instinto repete {{ ATTR[d.inst.save].name }}: escolha outro Teste de Resistência
          <select v-model="s.instintoTR"><option value="">Escolha…</option><option v-for="a in ATTRS.filter(x => !d.spec?.saves.includes(x.id))" :key="a.id" :value="a.id">{{ a.name }}</option></select></label>
      </div>
      <h3 class="wz-sub"><MdiIcon name="star-circle" :size="20" /> Perícias proficientes</h3>
      <div class="skill-pick">
        <span v-for="k in d.skills.filter(x => x.prof)" :key="k.name" class="chip on" :title="k.src.join(', ')"><MdiIcon name="star-circle" :size="15" />{{ k.name }} {{ fmtMod(k.total) }}</span>
      </div>
    </div>

    <!-- 8. RECURSOS -->
    <div v-if="step === 8" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="bag-personal" :size="26" /> Recursos</h2>
      <p class="w-note">Todo sobrevivente começa com 3 porções de comida e 2 L de água, além do equipamento da Especialidade e da Aptidão e de 2d6 × 10 Marcas.</p>
      <div class="wz-counters">
        <span class="stat"><MdiIcon name="food-drumstick" :size="24" /><span>Comida</span><b>{{ s.comida }}</b><small>porções · consome {{ d.comidaDia }}/dia</small></span>
        <span class="stat"><MdiIcon name="cup-water" :size="24" /><span>Água</span><b>{{ s.agua }} L</b><small>consome 1 L/dia</small></span>
        <span class="stat" :class="{ bad: s.marcas == null }"><MdiIcon name="square-circle-outline" :size="24" /><span>Marcas</span><b>{{ s.marcas ?? '—' }}</b>
          <small><button class="btn sm" @click="rollMarcas"><Dices :size="14" /> Rolar 2d6 × 10</button></small></span>
      </div>
      <h3 class="wz-sub"><MdiIcon name="bag-personal" :size="20" /> Equipamento inicial</h3>
      <ul class="sp-items wide">
        <li v-for="(x, i) in equipItems" :key="i"><MdiIcon :name="itemIcon(x)" :size="17" /><span v-html="renderInline(titleCase(x), { noTerms: true })"></span></li>
      </ul>
      <p class="w-note">Proteção: {{ spec?.protection.md.replace(/\*\*/g, '') }} (CA {{ spec?.protection.ca }} + Esquiva).</p>
    </div>

    <!-- 9. HISTÓRIA -->
    <div v-if="step === 9" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="card-account-details-star" :size="26" /> História</h2>
      <div class="fgrid">
        <label class="fld w2">Nome<input type="text" v-model="s.nome" placeholder="Como os outros sobreviventes te chamam" autofocus /></label>
        <label class="fld">Jogador<input type="text" v-model="s.jogador" /></label>
        <label class="fld w4">Quem ele perdeu<textarea v-model="s.perdeu" rows="2"></textarea></label>
        <label class="fld w2">Onde estava no dia do surto<textarea v-model="s.surto" rows="2"></textarea></label>
        <label class="fld w2">O que o mantém vivo<textarea v-model="s.motivo" rows="2"></textarea></label>
        <label class="fld w4">Aparência<textarea v-model="s.aparencia" rows="2"></textarea></label>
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

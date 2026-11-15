<script setup>
// Assistente de criação: segue os 9 passos de "Criando um herói" (Capítulo 5).
import { computed, ref } from 'vue'
import { ArrowLeft, ArrowRight, Check, Plus } from 'lucide-vue-next'
import MdiIcon from '../../../components/MdiIcon.vue'
import ParamsEditor from './ParamsEditor.vue'
import PowerBrowser from './PowerBrowser.vue'
import { derive, grantedPowers, defenseOptions, XP_TABLE, BACKGROUNDS, ARMORS, WEAPONS } from '../lib/sheets.js'
import { ORIGINS, ARCHETYPES, SKILLS, WEAPON_TRAININGS, armorTraining } from '../lib/sheetdata.js'
import { powers } from '../lib/book.js'
import { slugify } from '../../../core/markdown.js'
import { renderInline } from '../../../core/inline.js'
import { fmtMod } from '../../../core/dice.js'
import { store } from '../../../core/store.js'
import { originIcon, archetypeIcon, specIcon, levelIcon, categoryIcon, paramIcon, svg } from '../lib/iconmap.js'
import { GLYPHS } from '../lib/powerfmt.js'

const props = defineProps({ sheet: { type: Object, required: true } })
const emit = defineEmits(['done'])
const s = computed(() => props.sheet)
const d = computed(() => derive(s.value))

const STEPS = [
  { n: 1, t: 'Conceito', i: 'lightbulb-on' },
  { n: 2, t: 'Origem e Linhagem', i: 'dna' },
  { n: 3, t: 'Arquétipo e Especialização', i: 'account-group' },
  { n: 4, t: 'Parâmetros', i: 'account-star' },
  { n: 5, t: 'Antecedente', i: 'history' },
  { n: 6, t: 'Poderes', i: 'lightning-bolt' },
  { n: 7, t: 'Valores derivados', i: 'calculator-variant' },
  { n: 8, t: 'Créditos e equipamento', i: 'bag-personal' },
  { n: 9, t: 'Identidade', i: 'card-account-details-star' }
]
const LAST = STEPS.length
const step = computed({ get: () => Math.min(s.value.etapa || 1, LAST), set: v => { s.value.etapa = v } })
const cur = computed(() => STEPS[step.value - 1])

// ---------- 1. Conceito ----------
function setLevel(n) { s.value.nivel = Math.min(10, Math.max(1, Number(n) || 1)); s.value.xp = XP_TABLE[s.value.nivel - 1] }
const tier = computed(() => d.value.L <= 2 ? 'protegem o bairro' : d.value.L <= 5 ? 'protegem a cidade' : d.value.L <= 8 ? 'protegem o país e o mundo' : 'protegem a realidade')

// ---------- 2. Origem e Linhagem ----------
const origin = computed(() => ORIGINS.find(o => o.name === s.value.origem) || null)
function pickOrigin(o) { if (s.value.origem !== o.name) { s.value.origem = o.name; s.value.linhagem = ''; s.value.linhagemVariante = '' } }
function pickLineage(l) { if (s.value.linhagem !== l.name) { s.value.linhagem = l.name; s.value.linhagemVariante = '' } }
const lineageQ = ref('')
const lineages = computed(() => {
  const q = lineageQ.value.trim().toLowerCase()
  return (origin.value?.lineages || []).filter(l => !q || (l.name + ' ' + l.text).toLowerCase().includes(q))
})
// resumo do texto da variante sem o nome em negrito
const variantSummary = v => { const b = v.blocks[0]; const md = b.md || b.items?.[0]?.md || ''; return renderInline(md.replace(/^\*\*[^*]+\*\*\s*/, '')) }
const ADJ = { Humanos: 'Humana', Parahumanos: 'Parahumana', Mutantes: 'Mutante', Visitantes: 'Visitante' }

// ---------- 3. Arquétipo e Especialização ----------
function pickArch(a) { if (s.value.arquetipo !== a.id) { s.value.arquetipo = a.id; s.value.espec = ''; s.value.periciasArq = [] } }
function toggleSkill(name) {
  const a = d.value.arch
  if (!a || d.value.bg?.skills.includes(name)) return
  const i = s.value.periciasArq.indexOf(name)
  if (i >= 0) s.value.periciasArq.splice(i, 1)
  else if (s.value.periciasArq.length < a.skillChoice.n) s.value.periciasArq.push(name)
}
const skillState = name => d.value.bg?.skills.includes(name) || d.value.arch?.combatSkills.includes(name) ? 'bg' : s.value.periciasArq.includes(name) ? 'on' : ''
const skillsLeft = computed(() => d.value.arch ? d.value.arch.skillChoice.n - s.value.periciasArq.length : 0)
const saveNames = computed(() => d.value.saves.filter(x => x.prof).map(x => x.name).join(' e ') || '—')

// ---------- 4. Parâmetros ----------
const params = ref(null)
const linBonusDone = computed(() => s.value.bonusModo === '1-1-1' ? new Set(s.value.bonus111.filter(Boolean)).size === 3 : s.value.bonusModo === '2' ? !!s.value.bonus2 : !!(s.value.bonus2 && s.value.bonus1))

// ---------- 5. Antecedente ----------
function pickBg(b) {
  s.value.antecedente = b.name
  // perícia repetida: a do Arquétipo é liberada para outra escolha
  s.value.periciasArq = s.value.periciasArq.filter(k => !b.skills.includes(k))
}

// ---------- 6. Poderes ----------
const granted = computed(() => grantedPowers(s.value, d.value))
const grantedNames = computed(() => granted.value.filter(g => g.ok).map(g => g.name))
// poderes concedidos não contam no limite
const chosen = computed(() => s.value.poderes.filter(n => !grantedNames.value.includes(n)).map(n => powers.find(p => p.n === n)).filter(Boolean))
const nTec = computed(() => chosen.value.filter(p => p.lv === 0).length)
const nPow = computed(() => chosen.value.filter(p => p.lv > 0).length)
function togglePower(p) { const i = s.value.poderes.indexOf(p.n); i >= 0 ? s.value.poderes.splice(i, 1) : s.value.poderes.push(p.n) }
const limitTec = computed(() => d.value.tecnicasN)
const limitPow = computed(() => d.value.poderesN ? Number(d.value.poderesN) : d.value.preparados)
const powKind = computed(() => d.value.poderesN ? 'conhecidos' : d.value.preparados ? 'preparados' : '')
const overTec = computed(() => limitTec.value != null && nTec.value > limitTec.value)
const overPow = computed(() => limitPow.value != null && nPow.value > limitPow.value)
const leftTec = computed(() => limitTec.value != null ? limitTec.value - nTec.value : 0)
const leftPow = computed(() => limitPow.value != null ? limitPow.value - nPow.value : 0)
const countLabel = n => n > 0 ? 'faltam ' + n : n < 0 ? 'remova ' + (-n) : 'completo'

// ---------- 8. Créditos e equipamento ----------
const trainings = computed(() => new Set(d.value.arch?.trainings || []))
const shield = computed(() => ARMORS.find(a => a.shield))
const defOpts = computed(() => defenseOptions(s.value, d.value.arch, d.value.lin))
function toggleWeapon(w) { const i = s.value.armas.indexOf(w.name); i >= 0 ? s.value.armas.splice(i, 1) : s.value.armas.push(w.name) }
const weaponQ = ref('')
const newItem = ref({ name: '', price: '' })
function addItem() { if (!newItem.value.name.trim()) return; s.value.itens.push({ name: newItem.value.name.trim(), price: Number(newItem.value.price) || 0 }); newItem.value = { name: '', price: '' } }
const priceOf = str => Number(String(str || '').replace(/\./g, '').match(/\d+/)?.[0] || 0)
const creditos = computed(() => { let t = 300; for (let l = 2; l <= d.value.L; l++) t += l <= 4 ? 100 : l <= 10 ? 500 : 2500; return t })
const gastoTotal = computed(() =>
  s.value.armas.reduce((t, n) => t + priceOf(WEAPONS.find(w => w.name === n)?.price), 0) +
  priceOf(ARMORS.find(a => a.name === s.value.armadura)?.price) + (s.value.escudo ? priceOf(shield.value?.price) : 0) +
  s.value.itens.reduce((t, i) => t + (Number(i.price) || 0), 0))

// ---------- navegação ----------
const problems = computed(() => {
  const p = Object.fromEntries(STEPS.map(x => [x.n, []]))
  if (!s.value.conceito?.trim()) p[1].push('Resuma o conceito do herói em uma frase.')
  if (!s.value.linhagem) p[2].push('Escolha a Origem e a Linhagem.')
  else if (d.value.lin?.variants.length && !d.value.linVariant) p[2].push('Escolha a variante da Linhagem.')
  if (!s.value.arquetipo) p[3].push('Escolha um Arquétipo.')
  if (d.value.arch && d.value.specUnlocked && !s.value.espec) p[3].push(`Escolha a Especialização (disponível desde o ${d.value.arch.specLevel}º nível).`)
  if (skillsLeft.value > 0) p[3].push(`Faltam ${skillsLeft.value} perícia(s) do Arquétipo.`)
  if (s.value.metodo === 'compra' && params.value && params.value.pointsSpent < 27) p[4].push(`Ainda restam ${27 - params.value.pointsSpent} pontos de compra.`)
  if (!linBonusDone.value) p[4].push('Aplique o aumento de Parâmetros da Linhagem.')
  if (!s.value.antecedente) p[5].push('Escolha um Antecedente.')
  if (skillsLeft.value > 0 && s.value.antecedente) p[5].push(`O Antecedente repetiu perícia(s) do Arquétipo: escolha ${skillsLeft.value} outra(s) no passo 3.`)
  if (overTec.value) p[6].push(`Técnicas acima do limite: remova ${-leftTec.value}.`)
  if (overPow.value) p[6].push(`Poderes ${powKind.value} acima do limite: remova ${-leftPow.value}.`)
  if (d.value.pp && leftTec.value > 0) p[6].push(`Faltam ${leftTec.value} Técnica(s).`)
  if (d.value.pp && leftPow.value > 0) p[6].push(`Faltam ${leftPow.value} poder(es) ${powKind.value}.`)
  if (gastoTotal.value > creditos.value) p[8].push('Gastos acima dos créditos iniciais.')
  if (!s.value.nome.trim()) p[9].push('Dê um nome heroico.')
  return p
})
// passos que impedem avançar
const blocking = n => (n === 2 && (!s.value.linhagem || (d.value.lin?.variants.length && !d.value.linVariant))) || (n === 3 && !s.value.arquetipo) || (n === 9 && !s.value.nome.trim())
function go(n) {
  for (let k = 1; k < n; k++) if (blocking(k)) { n = k; break }
  step.value = n
  const top = document.querySelector('.wizard')?.getBoundingClientRect().top
  if (top < 0) window.scrollBy({ top: top - 70 })
}
function finish() {
  for (let k = 1; k <= LAST; k++) if (blocking(k)) { step.value = k; return }
  s.value.etapa = 99
  emit('done')
}
const blocksHtml = blocks => blocks.map(b => b.t === 'p' ? `<p>${renderInline(b.md)}</p>` : (b.t === 'ul' || b.t === 'ol') ? `<ul>${b.items.map(i => `<li>${renderInline(i.md)}</li>`).join('')}</ul>` : b.t === 'table' ? `<table class="ptable"><tr>${b.head.map(h => `<th>${h}</th>`).join('')}</tr>${b.rows.map(r => `<tr>${r.map(c => `<td>${renderInline(c)}</td>`).join('')}</tr>`).join('')}</table>` : '').join('')
</script>

<template>
  <section class="wizard">
    <!-- indicador de passos -->
    <ol class="stepper">
      <li v-for="st in STEPS" :key="st.n" :class="{ on: step === st.n, done: step > st.n }">
        <button @click="go(st.n)" :title="st.n + '. ' + st.t">
          <span class="st-n"><MdiIcon v-if="step > st.n" name="check" :size="18" /><template v-else>{{ st.n }}</template></span>
          <span class="st-t">{{ st.t }}</span>
        </button>
      </li>
    </ol>
    <p class="wz-kicker"><MdiIcon :name="cur.i" :size="16" /> Passo {{ step }} de {{ LAST }} · <RouterLink to="/vanguarda/criacao/criando-um-heroi">Criando um herói (Cap. 5)</RouterLink></p>

    <!-- 1. CONCEITO -->
    <div v-if="step === 1" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="lightbulb-on" :size="26" /> Conceito</h2>
      <p class="w-note">Em uma frase: quem é o herói e por que ele luta?</p>
      <label class="fld w4">Conceito<input type="text" v-model="s.conceito" placeholder="Uma engenheira que transformou a armadura do pai num traje de combate." autofocus /></label>
      <div class="fgrid" style="margin-top:10px">
        <label class="fld">Jogador<input type="text" v-model="s.jogador" /></label>
      </div>
      <div class="lvl-pick">
        <label class="fld">Nível inicial</label>
        <div class="lvl-row">
          <button class="mini" @click="setLevel(s.nivel - 1)">−</button>
          <b class="big-n">{{ s.nivel }}</b>
          <button class="mini" @click="setLevel(s.nivel + 1)">+</button>
          <input type="range" min="1" max="10" :value="s.nivel" @input="e => setLevel(e.target.value)" aria-label="Nível" />
          <span class="xp-out"><MdiIcon name="stairs-up" :size="18" /> {{ (s.xp || 0).toLocaleString('pt-BR') }} XP</span>
        </div>
        <p class="w-note">O XP acompanha o nível automaticamente. No {{ s.nivel }}º nível, os heróis {{ tier }}. O padrão é começar no 1º; combine com o Mestre.</p>
      </div>
    </div>

    <!-- 2. ORIGEM E LINHAGEM -->
    <div v-if="step === 2" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="dna" :size="26" /> Origem e Linhagem</h2>
      <p class="w-note">Escolha de onde vêm os poderes e a Linhagem. Os traços ficam anotados na ficha.</p>
      <div class="pick-grid origins">
        <button v-for="o in ORIGINS" :key="o.id" class="pick-card img" :class="{ on: s.origem === o.name }" @click="pickOrigin(o)">
          <img :src="'./img/vanguarda/' + o.img" alt="" loading="lazy" />
          <span class="pc-lbl"><MdiIcon :name="originIcon(o.name)" :size="22" /> {{ o.name }}<small>{{ o.lineages.length }} Linhagens</small></span>
        </button>
      </div>
      <template v-if="origin">
        <h3 class="wz-sub">Linhagem {{ ADJ[origin.name] || '' }}</h3>
        <input type="search" v-model="lineageQ" placeholder="Filtrar por nome ou traço (voo, veneno, Visão Noturna…)" class="wz-search" />
        <div class="pick-grid">
          <button v-for="l in lineages" :key="l.name" class="pick-card" :class="{ on: s.linhagem === l.name }" @click="pickLineage(l)">
            <span class="pc-ic"><MdiIcon :name="originIcon(l.name) || 'account'" :size="22" /></span>
            <span class="pc-txt"><b>{{ l.name }}<i v-if="l.variants.length" class="var-badge">{{ l.variants.length }} variantes</i></b><small>{{ l.concept }}</small><em v-if="l.movement !== '—' || l.darkvision">{{ [l.movement !== '—' ? l.movement : '', l.darkvision ? 'Visão Noturna ' + l.darkvision + ' m' : ''].filter(Boolean).join(' · ') }}</em></span>
          </button>
        </div>
        <template v-if="d.lin?.variants.length">
          <h3 class="wz-sub"><MdiIcon name="source-branch" :size="20" /> Variante de {{ d.lin.name }} <small>escolha uma</small></h3>
          <div class="pick-grid">
            <button v-for="v in d.lin.variants" :key="v.id" class="pick-card variant" :class="{ on: s.linhagemVariante === v.id }" @click="s.linhagemVariante = v.id">
              <span class="pc-txt"><b>{{ v.name }}</b>
                <small v-if="v.grants">{{ v.grants.map(g => g.lvl + 'º ' + g.name).join(' · ') }}</small>
                <small v-else v-html="variantSummary(v)"></small>
              </span>
            </button>
          </div>
        </template>
        <div v-if="d.lin" class="wz-preview">
          <h4><MdiIcon :name="originIcon(d.lin.name) || 'account'" :size="20" /> Traços: {{ d.lin.name }}<template v-if="d.linVariant"> · {{ d.linVariant.name }}</template></h4>
          <div v-html="blocksHtml(d.linBlocks)"></div>
          <p v-if="d.lin.variants.length && !d.linVariant" class="w-note">Escolha uma variante acima para ver os traços dela.</p>
        </div>
      </template>
    </div>

    <!-- 3. ARQUÉTIPO E ESPECIALIZAÇÃO -->
    <div v-if="step === 3" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="account-group" :size="26" /> Arquétipo e Especialização</h2>
      <div class="pick-grid">
        <button v-for="a in ARCHETYPES" :key="a.id" class="pick-card" :class="{ on: s.arquetipo === a.id }" @click="pickArch(a)">
          <span class="pc-ic"><MdiIcon :name="archetypeIcon(a.name)" :size="22" /></span>
          <span class="pc-txt"><b>{{ a.name }}</b><small>{{ a.ficha['Parâmetro principal'] }} · d{{ a.die }} · {{ a.powerParam ? 'usa poderes' : 'sem poderes' }}</small></span>
        </button>
      </div>

      <template v-if="d.arch">
        <h3 class="wz-sub"><MdiIcon name="clipboard-list" :size="20" /> Variáveis</h3>
        <div class="wz-counters">
          <span class="stat"><MdiIcon name="heart" :size="24" /><span>Pontos de Vida (1º)</span><b>{{ 3 * d.arch.die }}</b><small>3 × d{{ d.arch.die }} + mod. de Resistência</small></span>
          <span class="stat"><MdiIcon name="dice-d10" :size="24" /><span>Matriz de Vitalidade</span><b>d{{ d.arch.die }}</b></span>
          <span class="stat"><MdiIcon name="shield-check" :size="24" /><span>Integridade</span><b class="sm">{{ saveNames }}</b></span>
        </div>
        <p class="w-note">Características até o {{ d.L }}º nível: {{ d.feats.map(f => f.name).join(' · ') || '—' }}</p>

        <h3 class="wz-sub">Perícias <small>{{ d.arch.skillChoice.n - skillsLeft }}/{{ d.arch.skillChoice.n }}</small></h3>
        <p class="w-note">Escolha {{ d.arch.skillChoice.n }} entre as perícias do Arquétipo.<template v-if="d.arch.combatSkills.length"> As perícias de combate do Arquétipo ({{ d.arch.combatSkills.join(', ') }}) já vêm marcadas.</template><template v-if="d.bg"> As do Antecedente (verde) já contam.</template></p>
        <div class="skill-pick">
          <button v-for="k in SKILLS" :key="k.name" class="chip" :class="{ on: skillState(k.name) === 'on', bgk: skillState(k.name) === 'bg', dim: !d.arch.skillChoice.from.includes(k.name) && !skillState(k.name) }"
            :disabled="!d.arch.skillChoice.from.includes(k.name) && skillState(k.name) !== 'on'" @click="toggleSkill(k.name)">
            <MdiIcon name="star-circle" :size="15" />{{ k.name }}
          </button>
        </div>
        <div class="wz-counters" style="margin-top:12px">
          <span class="stat"><MdiIcon name="star-box" :size="24" /><span>Treinamentos</span><b class="sm">{{ d.arch.trainings.join(', ') || '—' }}</b></span>
          <span class="stat"><MdiIcon name="toolbox" :size="24" /><span>Ferramentas</span><b class="sm">{{ d.arch.tools }}</b></span>
        </div>

        <h3 class="wz-sub">Especialização</h3>
        <p v-if="!d.specUnlocked" class="w-note">A Especialização é escolhida no {{ d.arch.specLevel }}º nível. Seu herói está no {{ d.L }}º: ela fica liberada ao subir de nível.</p>
        <div v-else class="pick-grid small">
          <button v-for="sp in d.arch.specs" :key="sp.name" class="pick-card" :class="{ on: s.espec === sp.name }" @click="s.espec = sp.name">
            <span class="spec-badge"><span v-html="svg(specIcon(sp.name) || 'source-branch')"></span></span>
            <span class="pc-txt"><b>{{ sp.name }}</b><small>{{ sp.features.filter(f => f.lvl <= d.L).map(f => f.name).join(' · ') }}</small></span>
          </button>
        </div>
      </template>
    </div>

    <!-- 4. PARÂMETROS -->
    <div v-if="step === 4" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="account-star" :size="26" /> Parâmetros</h2>
      <p class="w-note">Gere os seis valores, distribua-os e aplique o aumento da Linhagem. Todos os jogadores da mesa usam o mesmo método.</p>
      <ParamsEditor ref="params" :sheet="s" :d="d" wizard />
    </div>

    <!-- 5. ANTECEDENTE -->
    <div v-if="step === 5" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="history" :size="26" /> Antecedente</h2>
      <p class="w-note">O que o herói fazia antes de vestir a máscara.</p>
      <div class="pick-grid small">
        <button v-for="b in BACKGROUNDS" :key="b.name" class="pick-card" :class="{ on: s.antecedente === b.name }" @click="pickBg(b)">
          <span class="pc-txt"><b>{{ b.name }}</b><small>{{ b.skills.join(', ') }} · {{ b.tool }}</small><em>{{ b.feature }}</em></span>
        </button>
      </div>
      <p v-if="d.bg" class="wz-preview inline" v-html="renderInline(d.bg.featureMd)"></p>
    </div>

    <!-- 6. PODERES -->
    <div v-if="step === 6" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="lightning-bolt" :size="26" /> Poderes</h2>
      <template v-if="d.pp">
        <div class="wz-counters">
          <span class="stat"><MdiIcon :name="levelIcon(d.npMax || 0)" :size="24" /><span>NP máximo</span><b>{{ d.npMax ?? 0 }}</b><small>{{ d.L }}º nível</small></span>
          <span v-if="limitTec != null" class="stat" :class="{ bad: overTec, ok: leftTec === 0 }"><MdiIcon name="numeric-0-circle" :size="24" /><span>Técnicas</span><b>{{ nTec }}/{{ limitTec }}</b><small>{{ countLabel(leftTec) }}</small></span>
          <span v-if="limitPow != null" class="stat" :class="{ bad: overPow, ok: leftPow === 0 }"><MdiIcon name="sigma" :size="24" /><span>Poderes {{ powKind }}</span><b>{{ nPow }}/{{ limitPow }}</b><small>{{ countLabel(leftPow) }}</small></span>
          <span class="stat"><MdiIcon name="gift" :size="24" /><span>Concedidos</span><b>{{ grantedNames.length }}</b><small>fora do limite</small></span>
          <span class="stat"><MdiIcon name="comment-check-outline" :size="24" /><span>CD de Poder</span><b>{{ d.cdPoder }}</b></span>
        </div>
        <p class="w-note">
          <template v-if="limitTec != null">Escolha <b>{{ limitTec }} Técnica(s)</b> (Nível de Poder 0)</template><template v-if="limitTec != null && limitPow != null"> e </template>
          <template v-if="limitPow != null"><b>{{ limitPow }} poder(es) {{ powKind }}</b> de Nível de Poder 1 a {{ d.npMax }}</template>.
          <template v-if="powKind === 'preparados'"> Preparados: {{ d.arch.power['Poderes preparados'] }}</template>
        </p>
      </template>
      <p v-else class="wz-preview inline">O <b>{{ d.arch?.name || 'Arquétipo' }}</b> não tem Uso de Poderes: não há poderes a escolher. Os concedidos pela Linhagem ou pela Especialização aparecem abaixo.</p>

      <template v-if="granted.length">
        <h3 class="wz-sub"><MdiIcon name="gift" :size="20" /> Poderes concedidos</h3>
        <div class="granted-chips">
          <a v-for="g in granted" :key="g.name + g.source" href="#" class="chip" :class="{ locked: !g.ok }" @click.prevent="store.power = slugify(g.name)" :title="g.source + ' · ' + g.note">
            <MdiIcon :name="g.ok ? levelIcon(powers.find(p => p.n === g.name)?.lv ?? 0) : 'lock'" :size="18" />{{ g.name }}<small>{{ g.source }} · {{ g.note }}</small>
          </a>
        </div>
      </template>

      <template v-if="d.pp">
        <h3 class="wz-sub"><MdiIcon name="book-open-page-variant" :size="20" /> Lista de poderes <small>até o Nível de Poder {{ d.npMax ?? 0 }}</small></h3>
        <PowerBrowser :max-lv="d.npMax ?? 0" :picked="s.poderes" :granted="grantedNames" @toggle="togglePower" />
      </template>
    </div>

    <!-- 7. VALORES DERIVADOS -->
    <div v-if="step === 7" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="calculator-variant" :size="26" /> Valores derivados</h2>
      <p class="w-note">Calculados automaticamente a partir das escolhas anteriores.</p>
      <div class="wz-counters derived">
        <span class="stat big"><MdiIcon name="heart" :size="28" /><span>Pontos de Vida</span><b>{{ d.pvMax }}</b><small>3 × {{ d.die }} {{ fmtMod(d.mod.res) }}<template v-if="d.L > 1"> + {{ d.L - 1 }} × ({{ d.die }} {{ fmtMod(d.mod.res) }})</template></small></span>
        <span class="stat big"><MdiIcon name="shield-half-full" :size="28" /><span>Classe de Armadura</span><b>{{ d.ca }}</b><small>{{ d.caFormula }}</small></span>
        <span class="stat"><MdiIcon name="run-fast" :size="24" /><span>Iniciativa</span><b>{{ fmtMod(d.iniciativa) }}</b><small>mod. de Reflexos</small></span>
        <span class="stat"><MdiIcon name="shoe-print" :size="24" /><span>Deslocamento</span><b>{{ d.desloc }} m</b><small>{{ d.extraMov || '—' }}</small></span>
        <span class="stat"><MdiIcon name="medal" :size="24" /><span>Proficiência</span><b>+{{ d.prof }}</b></span>
        <span class="stat"><MdiIcon name="dice-d10" :size="24" /><span>Matrizes de Vitalidade</span><b>{{ d.L }}d{{ d.die }}</b></span>
        <span v-if="d.pp" class="stat"><MdiIcon name="comment-check-outline" :size="24" /><span>CD de Poder</span><b>{{ d.cdPoder }}</b><small>8 + {{ d.prof }} {{ fmtMod(d.mod[d.pp]) }}</small></span>
        <span v-if="d.pp" class="stat"><MdiIcon name="target" :size="24" /><span>Ataque de Poder</span><b>{{ fmtMod(d.atqPoder) }}</b></span>
        <span class="stat"><MdiIcon name="eye" :size="24" /><span>Percepção passiva</span><b>{{ d.passiva }}</b></span>
        <span class="stat"><MdiIcon name="flash" :size="24" /><span>Cargas Heroicas</span><b>{{ d.cargas }}</b><small>5 + nível</small></span>
      </div>
      <h3 class="wz-sub"><MdiIcon name="shield-check" :size="20" /> Testes de Integridade</h3>
      <div class="skill-pick">
        <span v-for="sv in d.saves" :key="sv.id" class="chip" :class="{ on: sv.prof }"><MdiIcon :name="paramIcon(sv.name)" :size="15" />{{ sv.name }} {{ fmtMod(sv.total) }}</span>
      </div>
      <h3 class="wz-sub"><MdiIcon name="star-circle" :size="20" /> Perícias proficientes</h3>
      <div class="skill-pick">
        <span v-for="k in d.skills.filter(x => x.prof)" :key="k.name" class="chip" :class="k.fromBg ? 'bgk' : 'on'">{{ k.name }} {{ fmtMod(k.total) }}</span>
        <span v-if="!d.skills.some(x => x.prof)" class="w-note">Nenhuma ainda.</span>
      </div>
      <p class="w-note">A CA muda se o herói vestir armadura no próximo passo. Ataques com armas também aparecem depois da escolha do equipamento.</p>
    </div>

    <!-- 8. CRÉDITOS E EQUIPAMENTO -->
    <div v-if="step === 8" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="bag-personal" :size="26" /> Créditos e equipamento</h2>
      <div class="wz-counters">
        <span class="stat"><MdiIcon name="wallet" :size="24" /><span>Créditos iniciais</span><b>{{ creditos.toLocaleString('pt-BR') }}</b><small v-if="d.L > 1">300 cr + valor por nível acima do 1º</small></span>
        <span class="stat" :class="{ bad: gastoTotal > creditos }"><MdiIcon name="credit-card" :size="24" /><span>Restantes</span><b>{{ (creditos - gastoTotal).toLocaleString('pt-BR') }}</b></span>
        <span class="stat"><MdiIcon name="shield-half-full" :size="24" /><span>CA</span><b>{{ d.ca }}</b><small>{{ d.caFormula }}</small></span>
        <span class="stat"><MdiIcon name="star-box" :size="24" /><span>Treinamentos</span><b class="sm">{{ d.arch?.trainings.join(', ') || '—' }}</b></span>
      </div>

      <h3 class="wz-sub"><MdiIcon name="shield" :size="20" /> Armadura</h3>
      <div class="pick-grid small">
        <button class="pick-card" :class="{ on: !s.armadura }" @click="s.armadura = ''"><span class="pc-txt"><b>Sem armadura</b><small>Defesa sem armadura</small></span></button>
        <button v-for="a in ARMORS.filter(x => !x.shield)" :key="a.name" class="pick-card" :class="{ on: s.armadura === a.name, warnc: !trainings.has(armorTraining(a)) }" @click="s.armadura = a.name">
          <span class="pc-txt"><b>{{ a.name }}</b><small>CA {{ a.base }}{{ a.addRef ? ' + REF' + (a.maxRef ? ' (máx. ' + a.maxRef + ')' : '') : '' }} · {{ a.price }}</small><em>{{ a.type }}{{ a.stealth === 'Desvantagem' ? ' · Furtividade com Desvantagem' : '' }}{{ trainings.has(armorTraining(a)) ? '' : ' · sem Treinamento' }}</em></span>
        </button>
      </div>
      <div class="w-row">
        <label v-if="!s.armadura && defOpts.length > 1" class="fld">Defesa sem armadura<select v-model="s.defesa"><option v-for="o in defOpts" :key="o.id" :value="o.id">{{ o.label }}</option></select></label>
        <label class="fld chk"><input type="checkbox" v-model="s.escudo" /> Escudo (+2 na CA · {{ shield?.price }})</label>
      </div>

      <h3 class="wz-sub"><MdiIcon name="pistol" :size="20" /> Armas</h3>
      <input type="search" v-model="weaponQ" placeholder="Filtrar armas…" class="wz-search" />
      <div v-for="t in WEAPON_TRAININGS" :key="t">
        <h4 class="wz-mini"><MdiIcon :name="t === 'Armamento Leve' ? 'knife-military' : t === 'Armamento Pesado' ? 'bomb' : 'pistol'" :size="16" /> {{ t }} <small v-if="!trainings.has(t)" class="warn">sem Treinamento</small></h4>
        <div class="pick-grid tiny">
          <button v-for="w in WEAPONS.filter(x => x.training === t && (!weaponQ || x.name.toLowerCase().includes(weaponQ.toLowerCase())))" :key="w.name" class="pick-card" :class="{ on: s.armas.includes(w.name) }" @click="toggleWeapon(w)">
            <span class="pc-txt"><b>{{ w.name }}</b><small v-html="renderInline(w.dmg, { noPowers: true })"></small><em>{{ w.skill }} · {{ w.props }} · {{ w.price }}</em></span>
          </button>
        </div>
      </div>

      <h3 class="wz-sub"><MdiIcon name="toolbox" :size="20" /> Equipamento geral e ferramentas</h3>
      <ul class="cart-list">
        <li v-for="(it, i) in s.itens" :key="i"><span>{{ it.name }}</span><span>{{ (it.price || 0).toLocaleString('pt-BR') }} cr <button class="mini" @click="s.itens.splice(i, 1)">×</button></span></li>
      </ul>
      <form class="w-row" @submit.prevent="addItem">
        <input type="text" v-model="newItem.name" placeholder="Item (ex.: Kit de invasão)" />
        <input type="number" v-model="newItem.price" placeholder="cr" style="width:90px" />
        <button class="btn sm" type="submit"><Plus :size="14" /> Adicionar</button>
        <button v-if="store.cart.length" type="button" class="btn sm ghost" @click="s.itens.push(...store.cart.map(x => ({ ...x }))); store.cart.splice(0)">Trazer carrinho do Cap. 6 ({{ store.cart.length }})</button>
        <RouterLink v-else to="/vanguarda/equipamento" class="btn sm ghost">Ver tabelas do Cap. 6</RouterLink>
      </form>
    </div>

    <!-- 9. IDENTIDADE -->
    <div v-if="step === 9" class="wz-body">
      <h2 class="sc-title"><MdiIcon name="card-account-details-star" :size="26" /> Identidade</h2>
      <div class="fgrid">
        <label class="fld w2">Nome heroico<input type="text" v-model="s.nome" placeholder="O nome que a imprensa e os vilões usam." autofocus /></label>
        <label class="fld w2">Identidade civil<input type="text" v-model="s.civil" placeholder="Nome civil · secreta ou pública" /></label>
        <label class="fld w4">Aparência e uniforme<textarea v-model="s.aparencia" rows="2"></textarea></label>
        <label class="fld w2">Motivação<textarea v-model="s.motivacao" rows="2" placeholder="Vingança, dever, culpa, fé, curiosidade, redenção…"></textarea></label>
        <label class="fld w2">Código pessoal<textarea v-model="s.codigo" rows="2" placeholder="A linha que o herói não cruza."></textarea></label>
        <label class="fld w4">Vínculos<textarea v-model="s.vinculos" rows="2" placeholder="Duas pessoas importantes fora do uniforme."></textarea></label>
      </div>
    </div>

    <!-- avisos e navegação -->
    <ul v-if="problems[step].length" class="wz-warn"><li v-for="p in problems[step]" :key="p">{{ p }}</li></ul>
    <div class="wz-nav">
      <button class="btn ghost" :disabled="step === 1" @click="go(step - 1)"><ArrowLeft :size="16" /> Voltar</button>
      <span class="wz-pos">{{ step }}/{{ LAST }} · {{ cur.t }}</span>
      <button v-if="step < LAST" class="btn" @click="go(step + 1)" :disabled="blocking(step)">Próximo <ArrowRight :size="16" /></button>
      <button v-else class="btn" @click="finish" :disabled="blocking(step)"><Check :size="16" /> Concluir e ver ficha</button>
    </div>
  </section>
</template>

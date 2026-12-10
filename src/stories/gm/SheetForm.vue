<script setup lang="ts">
// Formulário da ficha (Personagem e Inimigo). Altera o objeto `sheet` recebido, que é o rascunho do
// PageEditor; ele grava junto com os textos da página.
import { computed, ref } from 'vue'
import { ArrowDown, ArrowUp, Calculator, ImagePlus, Plus, X } from 'lucide-vue-next'
import { IMAGE_SETS, abilityIcon, damageIcon, imageUrl, proficiencyIcon, skillIcon, type ImageOption, type ImageSetId } from '../images'
import { campanhas } from '../store'
import { createPage } from '../model'
import { featureFromOption, inheritedFeatures, optionsFor, type GrantSource } from '../grants'
import type { Grant } from '../rules'
import FeatureDetails from '../FeatureDetails.vue'
import { renderInline, renderMarkdown } from '../markdown'
import ImagePicker from './ImagePicker.vue'
import EquipForm from './EquipForm.vue'
import ResourceList from './ResourceList.vue'
import SpellcastingForm from './SpellcastingForm.vue'
import PageIcon from '../PageIcon.vue'
import PagePicker from './PagePicker.vue'
import type { Campaign } from '../types'
import { REPUTATION_MAX, REPUTATION_MIN, REPUTATION_TYPES, autoRenown, rankRequirement, type Reputation } from '../sheet'
import { byTitle, typeLabel } from '../ui'
import { FAITH_TYPES, RACE_TYPES } from '../refs'
import RechargeField from './RechargeField.vue'
import {
  ABILITIES, ALIGNMENTS, CRS, DAMAGE_LISTS, DAMAGE_TYPES, FEATURE_LISTS, FEATURE_ORIGINS, PROFICIENCIES, PROFICIENCY_GROUPS, SIZES, SKILLS, averageHp, mod, pbFor, signed, skillBonus, saveBonus,
  type Ability, type Choice, type ClassChoice, type DamageList, type DamageType, type FeatureList, type Sheet,
} from '../sheet'

// main: a primeira ficha do personagem (as outras não têm reputação: ela é do personagem)
const props = withDefaults(defineProps<{ sheet: Sheet; campaign?: Campaign; main?: boolean }>(), { main: true })
const s = props.sheet

// ---------- retrato ----------
const picking = ref<'token' | 'splash' | null>(null)
function onPick(o: ImageOption | null) { if (picking.value) s[picking.value] = o?.key ?? '' }

// ---------- origem: páginas existentes (ou criadas só nesta campanha) ----------
// Classe (com subclasse e nível), raça ou sub-raça, antecedente, talentos e divindades apontam para
// páginas. A ficha herda os traços delas (grants.ts); a escolha guarda uma cópia do ícone e do nome.
type RefField = 'race' | 'deities' | 'background' | 'feats' | 'class' | 'subclass'
const REF_TYPES: Record<RefField, string[]> = { race: RACE_TYPES, deities: FAITH_TYPES, background: ['antecedente'], feats: ['talento'], class: ['classe'], subclass: ['subclasse'] }
/** Tipo da página nova ao criar pelo seletor (divindades: só em Nova página). */
const CREATE_TYPE: Partial<Record<RefField, string>> = { race: 'raca', background: 'antecedente', feats: 'talento', class: 'classe', subclass: 'subclasse' }
const REF_TITLE: Record<RefField, string> = { race: 'Raça', deities: 'Divindades e Religiões', background: 'Antecedente', feats: 'Talentos', class: 'Classe', subclass: 'Subclasse' }
const pickingRef = ref<{ f: RefField; i?: number } | null>(null)
const classAt = (i?: number) => (i === undefined ? null : s.classes[i] ?? null)
function refOptions(r: { f: RefField; i?: number }) {
  const types = REF_TYPES[r.f]
  const parent = r.f === 'subclass' ? classAt(r.i)?.page ?? null : null
  return Object.values(props.campaign?.pages ?? {}).filter(p => types.includes(p.type) && (r.f !== 'subclass' || p.parent === parent)).sort(byTitle)
}
function refSelected(r: { f: RefField; i?: number }): string[] {
  const one = (id?: string | null) => (id ? [id] : [])
  switch (r.f) {
    case 'race': return one(s.race?.page)
    case 'background': return one(s.background?.page)
    case 'class': return one(classAt(r.i)?.page)
    case 'subclass': return one(classAt(r.i)?.subclass)
    case 'deities': return s.deities.map(d => d.page ?? '').filter(Boolean)
    case 'feats': return s.feats.map(d => d.page ?? '').filter(Boolean)
  }
}
const choiceOf = (id: string): Choice => { const p = props.campaign!.pages[id]; return { page: id, image: p.image, name: p.title } }
function toggleIn(list: Choice[], id: string) {
  const i = list.findIndex(d => d.page === id)
  if (i >= 0) list.splice(i, 1)
  else list.push(choiceOf(id))
}
function toggleRef(id: string) {
  const r = pickingRef.value
  if (!r || !props.campaign?.pages[id]) return
  const c = classAt(r.i)
  switch (r.f) {
    case 'deities': toggleIn(s.deities, id); return
    case 'feats': toggleIn(s.feats, id); return
    case 'race': s.race = s.race?.page === id ? null : choiceOf(id); break
    case 'background': s.background = s.background?.page === id ? null : choiceOf(id); break
    case 'class':
      if (!c) break
      if (c.page !== id) {
        Object.assign(c, choiceOf(id))
        if (c.subclass && props.campaign.pages[c.subclass]?.parent !== id) delete c.subclass
      }
      if (c.level === null) c.level = 1
      break
    case 'subclass':
      if (!c) break
      if (c.subclass === id) delete c.subclass
      else c.subclass = id
      break
  }
  pickingRef.value = null
}
/** Cria a página (só nesta campanha) e já a escolhe. */
function createRef(title: string) {
  const r = pickingRef.value
  const type = r && CREATE_TYPE[r.f]
  if (!r || !type || !props.campaign) return
  const parent = r.f === 'subclass' ? classAt(r.i)?.page ?? null : null
  let id = ''
  const issues = campanhas().mutate(props.campaign.id, c => { const res = createPage(c, { type, title, parent }); if (res.page) id = res.page.id; return res.issues })
  if (issues.length) { alert(issues.join('\n')); return }
  if (id) toggleRef(id)
}
const refPage = (c: { page?: string } | null | undefined) => (c?.page ? props.campaign?.pages[c.page] ?? null : null)
const subPage = (c: ClassChoice) => (c.subclass ? props.campaign?.pages[c.subclass] ?? null : null)
/** Nova classe na lista e já abre o seletor de páginas de Classe. */
function addClass() {
  s.classes.push({ image: '', name: '', level: 1 })
  pickingRef.value = { f: 'class', i: s.classes.length - 1 }
}
const levelOf = (c: ClassChoice) => (c.level === null ? '' : String(c.level))
function setLevel(c: ClassChoice, v: string) { const n = parseInt(v, 10); c.level = v.trim() === '' || Number.isNaN(n) ? null : n }

// ---------- o que a ficha herda das páginas ----------
// links da prévia levam à página no editor do Mestre
const href = (p: { id: string }) => `#/campanhas/mestre/${props.campaign?.id}/${p.id}`
const md = (x: string) => renderInline(x, props.campaign!, href)
const block = (x: string) => (/\n/.test(x.trim()) ? renderMarkdown(x, props.campaign!, href) : `<p>${md(x)}</p>`)
const inherited = computed(() => inheritedFeatures(s, props.campaign))
const choices = computed(() => optionsFor(s, props.campaign))
const normName = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
const ownIndex = (name: string): { list: FeatureList; i: number } | null => {
  const k = normName(name)
  for (const l of ['traits', 'actions', 'bonusActions', 'reactions'] as const) {
    const i = s[l].findIndex(f => normName(f.name) === k)
    if (i >= 0) return { list: l, i }
  }
  return null
}
/** Marca ou desmarca uma opção: a escolhida vira um traço da própria ficha. */
function toggleOption(g: Grant, src: GrantSource) {
  const at = ownIndex(g.name)
  if (at) s[at.list].splice(at.i, 1)
  else s[g.list].push(featureFromOption(g, src))
}

// ---------- danos ----------
const toggleProficiency = (id: string) => {
  const i = s.proficiencies.indexOf(id)
  if (i >= 0) s.proficiencies.splice(i, 1)
  else s.proficiencies.push(id)
}
const toggleDamage = (list: DamageList, d: DamageType) => {
  const arr = s.damage[list]
  const i = arr.indexOf(d)
  if (i >= 0) arr.splice(i, 1)
  else arr.push(d)
}

const pb = computed(() => pbFor(s))
const avg = computed(() => averageHp(s.hpDice))

function toggleSave(a: Ability) {
  const i = s.saves.indexOf(a)
  if (i >= 0) s.saves.splice(i, 1)
  else s.saves.push(a)
}
/** Perícia: nenhuma → proficiente → especialista → nenhuma. */
function cycleSkill(id: string) {
  const r = s.skills[id]
  if (!r) s.skills[id] = 1
  else if (r === 1) s.skills[id] = 2
  else delete s.skills[id]
}
const pbText = computed({
  get: () => (s.pb === null ? '' : String(s.pb)),
  set: (v: string) => { const n = parseInt(v, 10); s.pb = v.trim() === '' || Number.isNaN(n) ? null : n },
})

// ---------- reputação ----------
/** Primeiro o tipo (Nação, Facção ou Grupo), depois a grade com as páginas existentes desse tipo. */
const repType = ref<string | null>(null)
const orgsOf = (type: string) => Object.values(props.campaign?.pages ?? {}).filter(p => p.type === type)
function toggleReputation(id: string) {
  const i = s.reputations.findIndex(r => r.org === id)
  if (i >= 0) s.reputations.splice(i, 1)
  else s.reputations.push({ org: id, level: 0, renown: null })
}
/** Rank digitado: inteiro de −5 a +5 (vazio vira 0). */
function setRank(r: Reputation, e: Event) {
  const el = e.target as HTMLInputElement
  const n = Math.trunc(Number(el.value))
  r.level = Number.isFinite(n) ? Math.min(REPUTATION_MAX, Math.max(REPUTATION_MIN, n)) : 0
  el.value = String(r.level)
}
/** Renome digitado; vazio volta ao cálculo automático pelo rank. */
function setRenown(r: Reputation, e: Event) {
  const v = (e.target as HTMLInputElement).value.trim()
  const n = Math.trunc(Number(v))
  r.renown = v === '' || !Number.isFinite(n) ? null : n
}
const add = (list: FeatureList) => s[list].push({ name: '', text: '', image: '', origin: '', level: null, recharge: '', charges: null })
/** Ícone de uma habilidade: traços na grade de características (dnd/feats), o resto na de ações. */
const featureSet = (list: FeatureList): ImageSetId => (list === 'traits' ? 'feat' : 'action')
const featPick = ref<{ list: FeatureList; i: number } | null>(null)
function onFeatPick(o: ImageOption | null) {
  const p = featPick.value
  const f = p ? s[p.list][p.i] : null
  if (!f) return
  if (o && !f.name.trim()) f.name = o.label
  f.image = o?.key ?? ''
}
function setFeatLevel(f: { level?: number | null }, v: string) {
  const n = Math.trunc(Number(v))
  f.level = v.trim() === '' || !Number.isFinite(n) ? null : Math.max(0, n)
}
const drop = (list: FeatureList, i: number) => s[list].splice(i, 1)
function move(list: FeatureList, i: number, d: number) {
  const arr = s[list]
  const j = i + d
  if (j < 0 || j >= arr.length) return
  ;[arr[i], arr[j]] = [arr[j], arr[i]]
}
const one: Record<FeatureList, string> = { traits: 'Traço', actions: 'Ação', bonusActions: 'Ação Bônus', reactions: 'Reação', legendary: 'Ação Lendária' }
const placeholder: Record<FeatureList, string> = {
  traits: 'Ex.: Faro Aguçado. Vantagem em testes de Sabedoria (Percepção) que usem o olfato.',
  actions: 'Ex.: *Ataque Corpo a Corpo com Arma:* +5 para atingir, alcance 1,5 m, um alvo. *Acerto:* 7 (1d8 + 3) de dano cortante.',
  bonusActions: 'Ex.: Fuga Ágil. Usa Desengajar ou Esconder.',
  reactions: 'Ex.: Aparar. +2 na CA contra um ataque corpo a corpo que veria.',
  legendary: 'Ex.: Ataque de Cauda. Faz um ataque de cauda.',
}
</script>

<template>
  <div class="hs-sf">
    <fieldset>
      <legend>Retrato e origem</legend>
      <div class="hs-art">
        <button type="button" class="hs-art-btn round" :aria-label="`Escolher ${IMAGE_SETS.token.label}`" @click="picking = 'token'">
          <img v-if="imageUrl(s.token)" :src="imageUrl(s.token)" alt="" />
          <ImagePlus v-else :size="22" />
          <span>Token</span>
        </button>
        <button type="button" class="hs-art-btn wide" :aria-label="`Escolher ${IMAGE_SETS.splash.label}`" @click="picking = 'splash'">
          <img v-if="imageUrl(s.splash)" :src="imageUrl(s.splash)" alt="" />
          <ImagePlus v-else :size="22" />
          <span>Splash Art</span>
        </button>
      </div>
      <div class="hs-origin">
        <p class="hs-sf-h">Classes</p>
        <div v-for="(c, i) in s.classes" :key="'c' + i" class="hs-pick hs-pick-cls">
          <button type="button" class="hs-pick-img" :aria-label="`Escolher a classe ${i + 1}`" title="Escolher a classe" @click="pickingRef = { f: 'class', i }">
            <PageIcon v-if="refPage(c)" :page="refPage(c)!" />
            <img v-else-if="imageUrl(c.image)" :src="imageUrl(c.image)" alt="" />
            <ImagePlus v-else :size="18" />
          </button>
          <div class="grow hs-ref-f">
            <span class="hs-spf-lbl">Classe</span>
            <button v-if="refPage(c) || !c.name.trim()" type="button" class="hs-nation-pick" @click="pickingRef = { f: 'class', i }">{{ refPage(c)?.title ?? 'Escolher a classe…' }}</button>
            <input v-else v-model="c.name" type="text" title="Classe sem página: escolha uma página para herdar as características" />
          </div>
          <div class="grow hs-ref-f">
            <span class="hs-spf-lbl">Subclasse</span>
            <button type="button" class="hs-nation-pick" :disabled="!refPage(c)" :title="refPage(c) ? '' : 'Escolha a classe primeiro'" @click="pickingRef = { f: 'subclass', i }">
              <PageIcon v-if="subPage(c)" class="hs-chip-ic" :page="subPage(c)!" />{{ subPage(c)?.title ?? '—' }}
            </button>
          </div>
          <label class="hs-level"><span>Nível</span><input :value="levelOf(c)" type="text" inputmode="numeric" placeholder="—" @input="setLevel(c, ($event.target as HTMLInputElement).value)" /></label>
          <button type="button" class="btn ghost sm icon" aria-label="Remover classe" @click="s.classes.splice(i, 1)"><X :size="14" /></button>
        </div>
        <button type="button" class="btn ghost sm hs-add" @click="addClass"><Plus :size="14" /> Classe</button>

        <p class="hs-sf-h">Raça e antecedente</p>
        <div class="hs-origin-pair">
          <div v-for="f in (['race', 'background'] as const)" :key="f" class="hs-pick">
            <button type="button" class="hs-pick-img" :aria-label="`Escolher: ${REF_TITLE[f]}`" :title="`Escolher: ${REF_TITLE[f]}`" @click="pickingRef = { f }">
              <PageIcon v-if="refPage(s[f])" :page="refPage(s[f])!" />
              <img v-else-if="imageUrl(s[f]?.image)" :src="imageUrl(s[f]?.image)" alt="" />
              <ImagePlus v-else :size="18" />
            </button>
            <div class="grow hs-ref-f">
              <span class="hs-spf-lbl">{{ REF_TITLE[f] }}</span>
              <button type="button" class="hs-nation-pick" @click="pickingRef = { f }">{{ refPage(s[f])?.title ?? (s[f]?.name.trim() || `Escolher: ${REF_TITLE[f].toLowerCase()}…`) }}</button>
            </div>
            <button v-if="s[f]" type="button" class="btn ghost sm icon" :aria-label="`Remover: ${REF_TITLE[f]}`" @click="s[f] = null"><X :size="14" /></button>
          </div>
        </div>

        <p class="hs-sf-h">Divindades</p>
        <ul class="hs-pf-chips">
          <li v-for="(d, i) in s.deities" :key="'d' + i" class="chip">
            <PageIcon v-if="refPage(d)" class="hs-chip-ic" :page="refPage(d)!" />{{ refPage(d)?.title ?? d.name }}
            <button type="button" :aria-label="`Remover ${d.name}`" @click="s.deities.splice(i, 1)"><X :size="12" /></button>
          </li>
          <li v-if="campaign && !refOptions({ f: 'deities' }).length" class="hs-meta">Nenhuma Divindade ou Religião ainda. Crie em Nova página.</li>
          <li v-else><button type="button" class="btn ghost sm" @click="pickingRef = { f: 'deities' }"><Plus :size="14" /> Divindade ou Religião</button></li>
        </ul>
        <PagePicker v-if="pickingRef" :title="REF_TITLE[pickingRef.f]" :pages="refOptions(pickingRef)" :selected="refSelected(pickingRef)"
          :create="campaign && CREATE_TYPE[pickingRef.f] ? REF_TITLE[pickingRef.f] : undefined" @toggle="toggleRef" @create="createRef" @close="pickingRef = null" />
      </div>
    </fieldset>
    <ImagePicker v-if="picking" :set="picking" :current="s[picking]" @pick="onPick" @close="picking = null" />
    <fieldset>
      <legend>Identidade</legend>
      <div class="hs-fields">
        <label><span>Tamanho</span><select v-model="s.size"><option v-for="z in SIZES" :key="z" :value="z">{{ z }}</option></select></label>
        <label class="grow"><span>Tipo</span><input v-model="s.kind" type="text" placeholder="humanoide (elfo), dragão, morto-vivo…" /></label>
        <label class="grow">
          <span>Tendência</span>
          <input v-model="s.alignment" type="text" list="hs-alignments" placeholder="neutro e mau" />
          <datalist id="hs-alignments"><option v-for="a in ALIGNMENTS" :key="a" :value="a" /></datalist>
        </label>
      </div>
    </fieldset>

    <fieldset>
      <legend>Defesa e movimento</legend>
      <div class="hs-fields">
        <label><span>CA</span><input v-model.number="s.ac" type="number" min="0" /></label>
        <label class="grow"><span>Origem da CA</span><input v-model="s.acNote" type="text" placeholder="armadura natural, cota de malha…" /></label>
        <label><span>PV</span><input v-model.number="s.hp" type="number" min="1" /></label>
        <label class="grow">
          <span>Dados de vida</span>
          <span class="hs-inline">
            <input v-model="s.hpDice" type="text" placeholder="6d8 + 18" />
            <button type="button" class="btn ghost sm icon" :disabled="avg === null" :title="avg === null ? 'Use o formato NdM + K' : `Usar a média: ${avg}`" aria-label="Usar a média dos dados" @click="avg !== null && (s.hp = avg)"><Calculator :size="15" /></button>
          </span>
        </label>
        <label class="full"><span>Deslocamento</span><input v-model="s.speed" type="text" placeholder="9 m, escalar 9 m, voo 18 m" /></label>
      </div>
    </fieldset>

    <fieldset>
      <legend>Atributos</legend>
      <div class="hs-abil-in">
        <label v-for="a in ABILITIES" :key="a.id" :title="a.label">
          <img v-if="abilityIcon(a.id)" class="hs-abil-ic" :src="abilityIcon(a.id)" alt="" />
          <span>{{ a.short }}</span>
          <input v-model.number="s.scores[a.id]" type="number" min="1" max="30" />
          <em>{{ signed(mod(s.scores[a.id] || 0)) }}</em>
        </label>
      </div>
    </fieldset>

    <fieldset>
      <legend>Desafio e proficiências</legend>
      <div class="hs-fields">
        <label>
          <span>Nível de Desafio</span>
          <input v-model="s.cr" type="text" list="hs-crs" placeholder="vazio = sem ND" class="hs-short" />
          <datalist id="hs-crs"><option v-for="c in CRS" :key="c" :value="c" /></datalist>
        </label>
        <label>
          <span>Bônus de prof.</span>
          <input v-model="pbText" type="text" inputmode="numeric" :placeholder="`auto (${signed(pb)})`" class="hs-short" />
        </label>
      </div>
      <p class="hs-sf-h">Testes de resistência</p>
      <div class="hs-chips">
        <button v-for="a in ABILITIES" :key="a.id" type="button" class="chip" :class="{ on: s.saves.includes(a.id) }" :aria-pressed="s.saves.includes(a.id)" @click="toggleSave(a.id)">
          <img v-if="abilityIcon(a.id)" class="hs-chip-ic" :src="abilityIcon(a.id)" alt="" />{{ a.short }} {{ signed(saveBonus(s, a.id)) }}
        </button>
      </div>
      <p class="hs-sf-h">Perícias <small>clique: proficiente, de novo: especialista (★)</small></p>
      <div v-for="a in ABILITIES.filter(x => SKILLS.some(k => k.ability === x.id))" :key="a.id" class="hs-skill-grp">
        <span class="hs-skill-grp-h"><img v-if="abilityIcon(a.id)" :src="abilityIcon(a.id)" alt="" />{{ a.label }}</span>
        <div class="hs-chips">
        <button v-for="k in SKILLS.filter(x => x.ability === a.id)" :key="k.id" type="button" class="chip" :class="{ on: s.skills[k.id] }" :aria-pressed="!!s.skills[k.id]" @click="cycleSkill(k.id)">
          <img v-if="skillIcon(k.id)" class="hs-chip-ic" :src="skillIcon(k.id)" alt="" />{{ k.label }}{{ s.skills[k.id] ? ` ${signed(skillBonus(s, k.id))}` : '' }}{{ s.skills[k.id] === 2 ? ' ★' : '' }}
        </button>
        </div>
      </div>
    </fieldset>

    <fieldset>
      <legend>Danos</legend>
      <template v-for="list in DAMAGE_LISTS" :key="list.id">
        <p class="hs-sf-h">{{ list.label }}</p>
        <div class="hs-chips">
          <button v-for="d in DAMAGE_TYPES" :key="d.id" type="button" class="chip" :class="{ on: s.damage[list.id].includes(d.id) }" :aria-pressed="s.damage[list.id].includes(d.id)" @click="toggleDamage(list.id, d.id)">
            <img v-if="damageIcon(list.id, d.id)" class="hs-chip-ic" :src="damageIcon(list.id, d.id)" alt="" />{{ d.label }}
          </button>
        </div>
        <input v-model="s[list.note]" class="hs-dmg-note" type="text" :aria-label="`Observação: ${list.label}`" placeholder="Observação (opcional): de ataques não mágicos…" />
      </template>
    </fieldset>

    <fieldset>
      <legend>Condições, sentidos e idiomas</legend>
      <div class="hs-fields">
        <label class="grow"><span>Imunidades a condição</span><input v-model="s.conditionImmunities" type="text" /></label>
        <label class="grow"><span>Sentidos extras (as passivas são calculadas)</span><input v-model="s.senses" type="text" placeholder="visão no escuro 18 m" /></label>
        <label class="grow"><span>Idiomas</span><input v-model="s.languages" type="text" placeholder="Comum, Élfico" /></label>
      </div>
    </fieldset>

    <fieldset>
      <legend>Equipamento</legend>
      <EquipForm :sheet="s" />
    </fieldset>

    <fieldset v-if="campaign && main">
      <legend>Reputação</legend>
      <div v-for="(r, i) in s.reputations" :key="r.org" class="hs-repf">
        <span class="hs-repf-ic"><PageIcon v-if="campaign.pages[r.org]" :page="campaign.pages[r.org]" /></span>
        <span class="hs-repf-name">{{ campaign.pages[r.org]?.title ?? r.org }}<small>{{ campaign.pages[r.org] ? typeLabel(campaign.pages[r.org].type) : '' }}</small></span>
        <span class="hs-repf-lvls">
          <label><span>Rank</span><input type="number" :min="REPUTATION_MIN" :max="REPUTATION_MAX" step="1" :value="r.level" @change="setRank(r, $event)" /></label>
          <label><span>Renome</span><input type="number" step="1" :value="r.renown ?? ''" :placeholder="`${autoRenown(r.level)} (auto)`" @change="setRenown(r, $event)" /></label>
          <button v-if="r.renown !== null" type="button" class="btn ghost sm" title="Voltar ao renome calculado pelo rank" @click="r.renown = null">Auto</button>
        </span>
        <small v-if="rankRequirement(r.level)" class="hs-repf-lbl">{{ rankRequirement(r.level) }}</small>
        <button type="button" class="btn ghost sm icon" aria-label="Remover reputação" @click="s.reputations.splice(i, 1)"><X :size="14" /></button>
      </div>
      <div class="hs-repf-add">
        <button v-for="t in REPUTATION_TYPES" :key="t" type="button" class="btn ghost sm" :disabled="!orgsOf(t).length"
          :title="orgsOf(t).length ? `Escolher ${typeLabel(t)}` : `Nenhuma página de ${typeLabel(t)} na campanha`" @click="repType = t">
          <Plus :size="14" /> {{ typeLabel(t) }} <small>{{ orgsOf(t).length }}</small>
        </button>
      </div>
      <PagePicker v-if="repType" :title="`Reputação: ${typeLabel(repType)}`" :pages="orgsOf(repType)" :selected="s.reputations.map(r => r.org)"
        @toggle="toggleReputation" @close="repType = null" />
    </fieldset>

    <fieldset>
      <legend>Recursos</legend>
      <ResourceList :list="s.resources" label="Recursos do personagem" />
    </fieldset>

    <fieldset>
      <legend>Proficiências</legend>
      <template v-for="g in PROFICIENCY_GROUPS" :key="g.id">
        <p class="hs-sf-h">{{ g.label }}</p>
        <div class="hs-chips">
          <button v-for="p in PROFICIENCIES.filter(x => x.group === g.id)" :key="p.id" type="button" class="chip" :class="{ on: s.proficiencies.includes(p.id) }" :aria-pressed="s.proficiencies.includes(p.id)" @click="toggleProficiency(p.id)">
            <img v-if="proficiencyIcon(p.id)" class="hs-chip-ic" :src="proficiencyIcon(p.id)" alt="" />{{ p.label }}
          </button>
        </div>
      </template>
      <input v-model="s.toolsNote" class="hs-dmg-note" type="text" aria-label="Outras ferramentas" placeholder="Outras ferramentas (opcional): ferramentas de ladrão, kit de herbalismo…" />
    </fieldset>

    <p class="hs-meta hs-dmg-help">
      Nos textos de traços, ações e magias vale a marcação de dano e cura do bg3.wiki:
      <code v-pre>{{damage info | 1d8+4 | Fire}}</code>, <code v-pre>{{healing info | 2d4+2}}</code>,
      <code v-pre>{{damage text | 2d6 | Fogo}}</code>, <code v-pre>{{damage type | Fire}}</code>.
      Opções: <code v-pre>modifier = melee/ranged/finesse/spell</code>, <code v-pre>per = turno</code>,
      <code v-pre>save = Destreza</code>, <code v-pre>save dc = 15</code>, <code v-pre>save effect = half</code>.
    </p>
    <fieldset v-if="choices.length">
      <legend>Escolhas</legend>
      <p class="hs-meta">Opções das páginas escolhidas (até o nível atual). A marcada entra na ficha como um traço próprio.</p>
      <div v-for="g in choices" :key="g.source.page.id + g.choice" class="hs-sf-choice">
        <p class="hs-sf-h">{{ g.choice }} <small>{{ g.source.page.title }}</small></p>
        <div class="hs-chips">
          <button v-for="o in g.grants" :key="o.name" type="button" class="chip" :class="{ on: !!ownIndex(o.name) }" :aria-pressed="!!ownIndex(o.name)" :title="o.text.slice(0, 300)" @click="toggleOption(o, g.source)">
            <img v-if="imageUrl(o.image || g.source.page.image)" class="hs-chip-ic" :src="imageUrl(o.image || g.source.page.image)" alt="" />{{ o.name }}
          </button>
        </div>
      </div>
    </fieldset>
    <template v-for="list in FEATURE_LISTS" :key="list.id">
    <fieldset>
      <legend>{{ list.label }}</legend>
      <div v-if="list.id !== 'legendary' && inherited[list.id].length" class="hs-sf-inh">
        <p class="hs-sf-h">Das páginas <small>muda quando a página muda; escreva um com o mesmo nome abaixo para substituir</small></p>
        <FeatureDetails v-for="(f, i) in inherited[list.id]" :key="'h' + i" :feature="f" :md="md" :block="block" hub />
      </div>
      <label v-if="list.id === 'legendary'" class="hs-feat-intro">
        <span>Texto de abertura</span>
        <textarea v-model="s.legendaryIntro" class="inp" rows="2" placeholder="Pode realizar 3 ações lendárias, escolhidas entre as opções abaixo…"></textarea>
      </label>
      <div v-for="(f, i) in s[list.id]" :key="i" class="hs-feat hs-feat-ic">
        <button type="button" class="hs-pick-img" :aria-label="`Escolher ícone (${list.label} ${i + 1})`" title="Escolher ícone" @click="featPick = { list: list.id, i }">
          <img v-if="imageUrl(f.image)" :src="imageUrl(f.image)" alt="" />
          <ImagePlus v-else :size="18" />
        </button>
        <div class="hs-feat-main">
        <div class="hs-feat-head">
          <input v-model="f.name" type="text" placeholder="Nome" :aria-label="`Nome (${list.label} ${i + 1})`" />

          <button type="button" class="btn ghost sm icon" aria-label="Subir" :disabled="i === 0" @click="move(list.id, i, -1)"><ArrowUp :size="14" /></button>
          <button type="button" class="btn ghost sm icon" aria-label="Descer" :disabled="i === s[list.id].length - 1" @click="move(list.id, i, 1)"><ArrowDown :size="14" /></button>
          <button type="button" class="btn ghost sm icon" aria-label="Remover" @click="drop(list.id, i)"><X :size="14" /></button>
        </div>
        <div class="hs-feat-meta">
          <label><span>Origem</span><select v-model="f.origin" class="hs-feat-origin" :aria-label="`Origem (${list.label} ${i + 1})`" title="Origem">
            <option v-for="o in FEATURE_ORIGINS" :key="o.id" :value="o.id">{{ o.label }}</option>
          </select></label>
          <label><span>Nível</span><input :value="f.level ?? ''" class="hs-feat-level" type="number" min="0" placeholder="—" :aria-label="`Nível (${list.label} ${i + 1})`" title="Nível" @input="setFeatLevel(f, ($event.target as HTMLInputElement).value)" /></label>
          <RechargeField :target="f" />
        </div>
        <textarea v-model="f.text" class="inp" rows="2" :placeholder="placeholder[list.id]" :aria-label="`Texto (${list.label} ${i + 1})`"></textarea>
        </div>
      </div>
      <button type="button" class="btn ghost sm" @click="add(list.id)"><Plus :size="14" /> {{ one[list.id] }}</button>
    </fieldset>
    <!-- talentos logo abaixo dos traços -->
    <fieldset v-if="list.id === 'traits'">
      <legend>Talentos</legend>
    <ul class="hs-pf-chips">
      <li v-for="(d, i) in s.feats" :key="'f' + i" class="chip">
        <PageIcon v-if="refPage(d)" class="hs-chip-ic" :page="refPage(d)!" />{{ refPage(d)?.title ?? d.name }}
        <button type="button" :aria-label="`Remover ${d.name}`" @click="s.feats.splice(i, 1)"><X :size="12" /></button>
      </li>
      <li><button type="button" class="btn ghost sm" @click="pickingRef = { f: 'feats' }"><Plus :size="14" /> Talento</button></li>
    </ul>
    </fieldset>
    </template>

    <fieldset>
      <legend>Conjuração</legend>
      <SpellcastingForm :sheet="s" />
    </fieldset>
    <ImagePicker v-if="featPick" :set="featureSet(featPick.list)" :current="s[featPick.list][featPick.i]?.image ?? ''" @pick="onFeatPick" @close="featPick = null" />
  </div>
</template>

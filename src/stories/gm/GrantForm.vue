<script setup lang="ts">
// Traços e características que a página concede à ficha (raça, sub-raça, classe, subclasse,
// antecedente, talento), no formato da ficha: ícone, nome, lista (traço, ação, ação bônus, reação),
// nível, recarga, opção de uma escolha e texto. Edita uma cópia e grava a lista inteira a cada mudança
// (o evento change sobe dos campos até o contêiner).
import { computed, ref, watch } from 'vue'
import { ArrowDown, ArrowUp, ClipboardPaste, ImagePlus, Plus, X } from 'lucide-vue-next'
import ImagePicker from './ImagePicker.vue'
import RechargeField from './RechargeField.vue'
import EffectsForm from './EffectsForm.vue'
import { abilityIcon, imageUrl, uiIcon, type ImageOption } from '../images'
import { ABILITIES, hasEffects, type Ability } from '../sheet'
import { GRANT_LISTS, blankGrant, parsePastedGrants, sanitizeGrants, type Grant } from '../rules'
import type { Page } from '../types'

const props = defineProps<{ page: Page }>()
const emit = defineEmits<{ change: [grants: Grant[]] }>()

const list = ref<Grant[]>([])
// grava a cada mudança (campos, botões e listas internas), sem regravar o que acabou de chegar da página
let last = ''
let timer: ReturnType<typeof setTimeout> | undefined
watch(() => props.page.grants, v => { list.value = sanitizeGrants(JSON.parse(JSON.stringify(v ?? []))); last = JSON.stringify(list.value) }, { immediate: true })
function commit() {
  clearTimeout(timer)
  const j = JSON.stringify(list.value)
  if (j === last) return
  last = j
  emit('change', sanitizeGrants(JSON.parse(j)))
}
watch(list, () => { clearTimeout(timer); timer = setTimeout(commit, 250) }, { deep: true })
/** Efeitos abertos (por traço). */
const fxOpen = ref<number | null>(null)
function toggleAcAbility(g: Grant, a: Ability) {
  const i = g.acAbilities.indexOf(a)
  if (i >= 0) g.acAbilities.splice(i, 1)
  else g.acAbilities.push(a)
}
function setAcBase(g: Grant, v: string) { const n = Math.trunc(Number(v)); g.acBase = v.trim() === '' || !Number.isFinite(n) ? null : n }
const fxCount = (g: Grant) => (hasEffects(g) || g.acBase !== null || g.actions.length || g.spells.length || g.resources.length)

const withLevel = computed(() => props.page.type === 'classe' || props.page.type === 'subclasse')
const choiceNames = computed(() => [...new Set(list.value.map(g => g.option).filter(Boolean))])
const open = ref<number | null>(null)

function add() {
  list.value.push(blankGrant())
  open.value = list.value.length - 1
  commit()
}
function drop(i: number) { list.value.splice(i, 1); open.value = null; commit() }
function move(i: number, d: number) {
  const j = i + d
  if (j < 0 || j >= list.value.length) return
  ;[list.value[i], list.value[j]] = [list.value[j], list.value[i]]
  open.value = j
  commit()
}
function setLevel(g: Grant, v: string) { const n = Math.trunc(Number(v)); g.level = v.trim() === '' || !Number.isFinite(n) ? null : Math.max(0, n) }

const picking = ref<number | null>(null)
function onPick(o: ImageOption | null) {
  const g = picking.value !== null ? list.value[picking.value] : null
  if (!g) return
  if (o && !g.name.trim()) g.name = o.label
  g.image = o?.key ?? ''
  commit()
}
// ---------- colar texto ----------
const pasting = ref(false)
const pasted = ref('')
const pasteReport = ref('')
/** Um traço por parágrafo ("**Nome.** texto"): preenche o de mesmo nome (o esqueleto) ou cria um novo. */
function applyPaste() {
  const items = parsePastedGrants(pasted.value)
  const key = (x: string) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
  let filled = 0, added = 0
  for (const it of items) {
    const g = list.value.find(x => key(x.name) === key(it.name))
    if (g) { g.text = it.text; filled++ }
    else { list.value.push({ ...blankGrant(), name: it.name, text: it.text }); added++ }
  }
  pasteReport.value = items.length ? `${filled} preenchido(s), ${added} novo(s).` : 'Nenhum traço reconhecido: comece cada um com o nome e um ponto (ex.: **Garras.** texto).'
  if (items.length) { pasted.value = ''; pasting.value = false; commit() }
}
const listLabel = (id: string) => GRANT_LISTS.find(l => l.id === id)?.label ?? ''
const summary = (g: Grant) => [listLabel(g.list), g.level !== null && withLevel.value ? `${g.level}º nível` : '', g.option && `opção de ${g.option}`, fxCount(g) ? 'com efeitos' : ''].filter(Boolean).join(' · ')
</script>

<template>
  <fieldset class="hs-sf hs-gf">
    <legend>Traços concedidos à ficha</legend>
    <p class="hs-meta">A ficha que escolher esta página recebe estes traços. Opções de uma escolha (ex.: Estilo de Luta) não entram sozinhas: o jogador marca a sua.</p>
    <div v-for="(g, i) in list" :key="i" class="hs-feat hs-spf" :class="{ open: open === i }">
      <div class="hs-spf-head">
        <button type="button" class="hs-pick-img" :aria-label="`Escolher ícone (traço ${i + 1})`" title="Escolher ícone" @click="picking = i">
          <img v-if="imageUrl(g.image || page.image)" :src="imageUrl(g.image || page.image)" alt="" />
          <ImagePlus v-else :size="18" />
        </button>
        <button type="button" class="hs-spf-sum" :aria-expanded="open === i" @click="open = open === i ? null : i">
          <b>{{ g.name.trim() || 'Novo traço' }}</b>
          <small>{{ summary(g) }}</small>
        </button>
        <button type="button" class="btn ghost sm icon" aria-label="Subir" :disabled="i === 0" @click="move(i, -1)"><ArrowUp :size="14" /></button>
        <button type="button" class="btn ghost sm icon" aria-label="Descer" :disabled="i === list.length - 1" @click="move(i, 1)"><ArrowDown :size="14" /></button>
        <button type="button" class="btn ghost sm icon" aria-label="Remover traço" @click="drop(i)"><X :size="14" /></button>
      </div>
      <div v-if="open === i" class="hs-spf-body">
        <div class="hs-fields">
          <label class="grow"><span>Nome</span><input v-model="g.name" type="text" /></label>
          <label>
            <span>Lista</span>
            <select v-model="g.list"><option v-for="l in GRANT_LISTS" :key="l.id" :value="l.id">{{ l.label }}</option></select>
          </label>
          <label v-if="withLevel"><span>Nível</span><input :value="g.level ?? ''" class="hs-short" type="number" min="0" placeholder="—" @input="setLevel(g, ($event.target as HTMLInputElement).value)" /></label>
          <label class="grow">
            <span>Opção de (escolha)</span>
            <input v-model="g.option" type="text" :list="`hs-gf-opts-${page.id}`" placeholder="vazio = entra na ficha" />
          </label>
        </div>
        <div class="hs-feat-meta"><RechargeField :target="g" /></div>
        <label class="hs-feat-intro"><span>Texto</span><textarea v-model="g.text" class="inp" rows="4"></textarea></label>
        <button type="button" class="btn ghost sm hs-gf-fxbtn" :aria-expanded="fxOpen === i" @click="fxOpen = fxOpen === i ? null : i">
          {{ fxOpen === i ? 'Fechar efeitos' : 'Efeitos na ficha' }}<template v-if="fxCount(g) && fxOpen !== i"> (preenchidos)</template>
        </button>
        <div v-if="fxOpen === i" class="hs-gf-fx">
          <p class="hs-meta">Calculados na ficha de quem tem este traço, como os de um equipamento.</p>
          <section class="hs-isf-sect">
            <p class="hs-sf-h hs-ifl-h"><img :src="uiIcon('Armour_class_icon_frame')" alt="" />Classe de Armadura <small class="hs-meta">sem armadura: base + atributos (vale a maior entre esta e a da ficha)</small></p>
            <div class="hs-fields">
              <label class="hs-isf-num"><span>CA base</span><input :value="g.acBase ?? ''" type="number" placeholder="—" @input="setAcBase(g, ($event.target as HTMLInputElement).value)" /></label>
            </div>
            <div class="hs-chips">
              <button v-for="a in ABILITIES" :key="a.id" type="button" class="chip" :class="{ on: g.acAbilities.includes(a.id) }" :aria-pressed="g.acAbilities.includes(a.id)" @click="toggleAcAbility(g, a.id)">
                <img v-if="abilityIcon(a.id)" class="hs-chip-ic" :src="abilityIcon(a.id)" alt="" />+ {{ a.label }}
              </button>
            </div>
          </section>
          <EffectsForm :fx="g" :classes="page.type === 'classe' ? [page.id] : page.type === 'subclasse' && page.parent ? [page.parent] : []" />
        </div>
      </div>
    </div>
    <datalist :id="`hs-gf-opts-${page.id}`"><option v-for="o in choiceNames" :key="o" :value="o" /></datalist>
    <div class="hs-spf-add">
      <button type="button" class="btn ghost sm" @click="add"><Plus :size="14" /> Traço</button>
      <button type="button" class="btn ghost sm" :aria-expanded="pasting" @click="pasting = !pasting; pasteReport = ''"><ClipboardPaste :size="14" /> Colar texto</button>
    </div>
    <div v-if="pasting" class="hs-gf-paste" @change.stop>
      <p class="hs-meta">Um traço por parágrafo, começando pelo nome e um ponto: <code>**Garras.** Você tem garras…</code> (o negrito é opcional). O traço com o mesmo nome recebe o texto; os outros entram como novos.</p>
      <textarea v-model="pasted" class="inp" rows="8" aria-label="Texto dos traços"></textarea>
      <div class="hs-row"><button type="button" class="btn sm" :disabled="!pasted.trim()" @click="applyPaste">Aplicar</button></div>
    </div>
    <p v-if="pasteReport" class="hs-meta">{{ pasteReport }}</p>
    <ImagePicker v-if="picking !== null" :set="list[picking]?.list === 'traits' ? 'feat' : 'action'" :current="list[picking]?.image ?? ''" @pick="onPick" @close="picking = null" />
  </fieldset>
</template>

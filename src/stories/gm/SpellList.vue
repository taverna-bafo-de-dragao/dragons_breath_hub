<script setup lang="ts">
// Lista de magias com a ficha completa (da ficha do personagem ou de um item): ícone da grade de
// magias, nome, nível, escola, tempo de conjuração, alcance, componentes, duração, descrição e "em
// níveis superiores". Cada magia fica recolhida numa linha e abre ao clicar. Altera a lista recebida.
// "Da lista de magias" escolhe páginas de Magia da campanha: a magia fica ligada à página (os dados vêm
// dela ao mostrar a ficha); "Desligar" copia os dados atuais e libera a edição.
import { computed, ref } from 'vue'
import { ArrowDown, ArrowUp, BookOpen, ImagePlus, Link2Off, Plus, X } from 'lucide-vue-next'
import PagePicker from './PagePicker.vue'
import { useCampaign } from '../campaignContext'
import { spellFromPage } from '../rules'
import { byTitle } from '../ui'
import ImagePicker from './ImagePicker.vue'
import { imageUrl, uiIcon, type ImageOption } from '../images'
import { ACTION_TYPES, SPELL_LEVELS, SPELL_SCHOOLS, blankSpell, rechargeText, spellLevelLabel, spellTypeLabel, type Spell } from '../sheet'
import RechargeField from './RechargeField.vue'

// `classes`: ids das páginas de Classe da ficha, para mostrar primeiro as magias da lista delas
const props = withDefaults(defineProps<{ list: Spell[]; label?: string; classes?: string[] }>(), { label: 'Magias', classes: () => [] })
const campaign = useCampaign()
const hasCampaign = computed(() => !!campaign?.value)
const pageOf = (sp: Spell) => (sp.page ? campaign?.value?.pages[sp.page] ?? null : null)

// ---------- da lista de magias (páginas) ----------
const fromPages = ref(false)
const allSpells = ref(false)
/** Filtra pelas classes da ficha quando alguma delas tem lista de magias. */
const byClass = computed(() => !allSpells.value && Object.values(campaign?.value?.pages ?? {}).some(p => p.type === 'magia' && p.spell?.classes.some(c => props.classes.includes(c))))
const spellPages = computed(() => {
  const all = Object.values(campaign?.value?.pages ?? {}).filter(p => p.type === 'magia')
  const cls = props.classes.filter(Boolean)
  const mine = byClass.value ? all.filter(p => p.spell?.classes.some(c => cls.includes(c))) : all
  return mine.sort((a, b) => (a.spell?.level ?? 0) - (b.spell?.level ?? 0) || byTitle(a, b))
})
function togglePage(id: string) {
  const i = props.list.findIndex(sp => sp.page === id)
  if (i >= 0) { props.list.splice(i, 1); return }
  const p = campaign?.value?.pages[id]
  if (p) props.list.push({ ...spellFromPage(p), recharge: '', charges: null })
}
/** Desliga da página: guarda os dados atuais dela na ficha e libera a edição. */
function unlink(sp: Spell) {
  const p = pageOf(sp)
  if (p) Object.assign(sp, spellFromPage(p), { recharge: sp.recharge, charges: sp.charges })
  delete sp.page
}
/** A magia aberta para edição (as outras ficam recolhidas numa linha). */
const open = ref<number | null>(null)
function add() {
  props.list.push(blankSpell())
  open.value = props.list.length - 1
}
function drop(i: number) {
  props.list.splice(i, 1)
  open.value = null
}
function move(i: number, d: number) {
  const j = i + d
  if (j < 0 || j >= props.list.length) return
  ;[props.list[i], props.list[j]] = [props.list[j], props.list[i]]
  open.value = j
}
const picking = ref<number | null>(null)
function onPick(o: ImageOption | null) {
  const sp = picking.value !== null ? props.list[picking.value] : null
  if (!sp) return
  if (o && !sp.name.trim()) sp.name = o.label
  sp.image = o?.key ?? ''
}
</script>

<template>
  <div class="hs-ifl">
    <p class="hs-sf-h hs-ifl-h"><img :src="uiIcon('Spellbook_Icon')" alt="" />{{ label }}</p>
    <div v-for="(sp, i) in list" :key="i" class="hs-feat hs-spf" :class="{ open: open === i }">
      <div class="hs-spf-head">
        <button type="button" class="hs-pick-img" :aria-label="`Escolher ícone (magia ${i + 1})`" title="Escolher ícone" @click="picking = i">
          <img v-if="imageUrl(sp.image)" :src="imageUrl(sp.image)" alt="" />
          <ImagePlus v-else :size="18" />
        </button>
        <button type="button" class="hs-spf-sum" :aria-expanded="open === i" @click="open = open === i ? null : i">
          <b>{{ (pageOf(sp)?.title ?? sp.name).trim() || 'Nova magia' }}</b>
          <small>{{ [spellTypeLabel(sp), rechargeText(sp)].filter(Boolean).join(' · ') }}</small>
        </button>
        <button type="button" class="btn ghost sm icon" aria-label="Subir" :disabled="i === 0" @click="move(i, -1)"><ArrowUp :size="14" /></button>
        <button type="button" class="btn ghost sm icon" aria-label="Descer" :disabled="i === list.length - 1" @click="move(i, 1)"><ArrowDown :size="14" /></button>
        <button type="button" class="btn ghost sm icon" aria-label="Remover magia" @click="drop(i)"><X :size="14" /></button>
      </div>
      <div v-if="open === i && pageOf(sp)" class="hs-spf-body">
        <p class="hs-spf-linked hs-meta">
          <span>Da página <b>{{ pageOf(sp)!.title }}</b>: nome, dados e texto vêm dela.</span>
          <button type="button" class="btn ghost sm" title="Copiar os dados da página para a ficha e editar aqui" @click="unlink(sp)"><Link2Off :size="14" /> Desligar da página</button>
        </p>
        <div class="hs-feat-meta"><RechargeField :target="sp" /></div>
      </div>
      <div v-else-if="open === i" class="hs-spf-body">
        <div class="hs-fields">
          <label class="grow"><span>Nome</span><input v-model="sp.name" type="text" placeholder="Bola de Fogo" /></label>
          <label>
            <span>Nível</span>
            <select v-model.number="sp.level"><option v-for="n in SPELL_LEVELS" :key="n" :value="n">{{ spellLevelLabel(n) }}</option></select>
          </label>
          <label>
            <span>Escola</span>
            <select v-model="sp.school"><option value="">—</option><option v-for="k in SPELL_SCHOOLS" :key="k.id" :value="k.id">{{ k.label }}</option></select>
          </label>
        </div>
        <div class="hs-fields">
          <div class="grow hs-spf-action">
            <span class="hs-spf-lbl">Ação</span>
            <div class="hs-chips" role="radiogroup" aria-label="Ação para conjurar">
              <button v-for="t in ACTION_TYPES" :key="t.id" type="button" class="chip" role="radio" :class="{ on: sp.actionType === t.id }" :aria-checked="sp.actionType === t.id" @click="sp.actionType = t.id">
                <img v-if="imageUrl(t.icon)" class="hs-chip-ic" :src="imageUrl(t.icon)" alt="" />{{ t.label }}
              </button>
            </div>
          </div>
          <label class="grow"><span class="hs-inline-h"><img :src="uiIcon('Range_Icon')" alt="" />Alcance</span><input v-model="sp.range" type="text" placeholder="45 m" /></label>
        </div>
        <div class="hs-fields">
          <label class="grow"><span>Componentes</span><input v-model="sp.components" type="text" placeholder="V, S, M (um pouco de guano de morcego e enxofre)" /></label>
          <label class="grow"><span class="hs-inline-h"><img :src="uiIcon('Concentration_Icon')" alt="" />Duração</span><input v-model="sp.duration" type="text" placeholder="Instantânea; Concentração, até 1 minuto" /></label>
        </div>
        <div class="hs-feat-meta"><RechargeField :target="sp" /></div>
        <label class="hs-feat-intro"><span>Descrição</span><textarea v-model="sp.description" class="inp" rows="4" placeholder="Ex.: Cada criatura na área sofre {{damage info | 8d6 | Fire | save = Destreza | save effect = half}}."></textarea></label>
        <label class="hs-feat-intro"><span class="hs-inline-h"><img :src="uiIcon('Upcast_Icon')" alt="" />Em níveis superiores</span><textarea v-model="sp.higherLevels" class="inp" rows="2"></textarea></label>
      </div>
    </div>
    <div class="hs-spf-add">
      <button v-if="hasCampaign" type="button" class="btn ghost sm" @click="fromPages = true"><BookOpen :size="14" /> Da lista de magias</button>
      <button type="button" class="btn ghost sm" @click="add"><Plus :size="14" /> Magia</button>
    </div>
    <PagePicker v-if="fromPages" :title="byClass ? 'Magias das classes' : 'Magias'" :pages="spellPages" :selected="list.map(sp => sp.page ?? '').filter(Boolean)"
      @toggle="togglePage" @close="fromPages = false; allSpells = false">
      <template v-if="byClass || allSpells" #tools>
        <label class="hs-picker-opt"><input v-model="allSpells" type="checkbox" /> Todas as magias</label>
      </template>
    </PagePicker>
    <ImagePicker v-if="picking !== null" set="spell" :current="list[picking]?.image ?? ''" @pick="onPick" @close="picking = null" />
  </div>
</template>

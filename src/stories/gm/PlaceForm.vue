<script setup lang="ts">
// Seções de Região, Nação, Cidade e Distrito no gerenciador. Altera o rascunho `place` (o PageEditor grava).
// Localização vem da árvore (só leitura). Raças, Religiões e os campos de Política (Liderança, Conselho,
// Segurança, Alianças, Guerras) escolhem páginas existentes numa grade.
// Campo vazio mostra o herdado (do ancestral: Região › Nação › Cidade › Distrito); mexer numa lista
// herdada começa a lista própria a partir dela.
import { computed, ref } from 'vue'
import { Plus, X } from 'lucide-vue-next'
import PagePicker from './PagePicker.vue'
import PageIcon from '../PageIcon.vue'
import { pagesOf } from '../model'
import { typeLabel, byTitle } from '../ui'
import {
  CITY_SIZES, FIELD_LABELS, PLACE_SECTIONS, REL_MAX, REL_TYPES, effectiveList, effectiveText, isRelField, locationOf,
  type InheritText, type PlaceField, type PlaceInfo, type RelField,
} from '../place'
import { FAITH_TYPES, RACE_TYPES } from '../refs'
import type { Campaign, Page } from '../types'

const props = defineProps<{ campaign: Campaign; page: Page; place: PlaceInfo | null; hrefBase: string }>()

const sections = computed(() => PLACE_SECTIONS[props.page.type] ?? [])
const location = computed(() => locationOf(props.campaign, props.page))

// ---------- campos que escolhem páginas ----------
type PageField = RelField | 'races' | 'religions'
const isPageField = (f: string): f is PageField => isRelField(f) || f === 'races' || f === 'religions'
const typesOf = (f: PageField) => (f === 'races' ? RACE_TYPES : f === 'religions' ? FAITH_TYPES : REL_TYPES[f])
const picking = ref<PageField | null>(null)
/** Páginas que podem entrar no campo (as já escolhidas aparecem marcadas na grade). */
const options = (f: PageField) => pagesOf(props.campaign).filter(p => p.id !== props.page.id && typesOf(f).includes(p.type)).sort(byTitle)
/** O que vale agora: as próprias ou as herdadas. */
const listOf = (f: PageField) => effectiveList(props.campaign, props.page, f, props.place?.[f] ?? [])
const single = (f: PageField) => isRelField(f) && REL_MAX[f] === 1
function toggle(id: string) {
  const f = picking.value, pl = props.place
  if (!f || !pl) return
  const base = pl[f].length ? pl[f] : listOf(f).keys
  if (single(f)) {
    // Liderança: um só; escolher troca, escolher o mesmo tira
    pl[f] = base.includes(id) ? [] : [id]
    picking.value = null
    return
  }
  pl[f] = base.includes(id) ? base.filter(x => x !== id) : [...base, id]
}
const unrelate = (f: PageField, id: string) => {
  const pl = props.place
  if (!pl) return
  pl[f] = (pl[f].length ? pl[f] : listOf(f).keys).filter(x => x !== id)
}
const ADD_LABEL: Record<PageField, string> = {
  races: 'Raça', religions: 'Religião', leaders: 'Liderança', council: 'Conselheiro', security: 'Segurança', allies: 'Aliança', wars: 'Guerra',
}
const typesHint = (f: PageField) => typesOf(f).map(typeLabel).join(', ')
const emptyHint = (f: PageField) => `Nenhuma página de ${typesHint(f)} ainda. Crie em Nova página.`

const TEXTS: Partial<Record<PlaceField, string>> = {
  aliases: 'Separados por vírgula', population: 'Ex.: 12.000 habitantes', demonym: 'Ex.: valdrense',
  imports: 'Ex.: grãos, ferro', exports: 'Ex.: vinho, tecidos', government: 'Ex.: Monarquia, Conselho de mercadores',
}
const isText = (f: string): f is PlaceField => f in TEXTS
/** Texto herdado (Gentílico, Tipo de Governo), mostrado como sugestão quando o campo está vazio. */
const inheritedText = (f: PlaceField) => (f === 'demonym' || f === 'government' ? effectiveText(props.campaign, props.page, f as InheritText, props.place?.[f] ?? '') : null)
const placeholderOf = (f: PlaceField) => {
  const t = inheritedText(f)
  return t?.from ? t.text : TEXTS[f]
}
</script>

<template>
  <div class="hs-sf hs-pf">
    <PagePicker v-if="picking && place" :title="FIELD_LABELS[picking]" :pages="options(picking)" :selected="listOf(picking).keys" @toggle="toggle" @close="picking = null" />
    <fieldset v-for="sec in sections" :key="sec.id">
      <legend>{{ sec.label }}</legend>
      <div class="hs-fields">
        <template v-for="f in sec.fields" :key="f">
          <div v-if="f === 'location'" class="hs-pf-row full">
            <span class="hs-pf-lbl">{{ FIELD_LABELS.location }}</span>
            <p v-if="location.length" class="hs-pf-loc">
              <template v-for="(a, i) in location" :key="a.id"><span v-if="i">, </span><RouterLink :to="`${hrefBase}/${a.id}`">{{ a.title }}</RouterLink></template>
            </p>
            <p v-else class="hs-meta">Escolha onde fica em "Fica dentro de".</p>
          </div>

          <label v-else-if="f === 'size' && place">
            <span>{{ FIELD_LABELS.size }}</span>
            <select v-model="place.size">
              <option value="">—</option>
              <option v-for="s in CITY_SIZES" :key="s.id" :value="s.id">{{ s.label }}</option>
            </select>
          </label>

          <label v-else-if="isText(f) && place" :class="f === 'aliases' || f === 'imports' || f === 'exports' || f === 'government' ? 'grow' : ''">
            <span>{{ FIELD_LABELS[f] }}<small v-if="inheritedText(f)?.from && !(place[f] as string).trim()" class="hs-pf-inh"> · herdado de {{ inheritedText(f)!.from!.title }}</small></span>
            <input v-model="place[f]" type="text" :placeholder="placeholderOf(f)" />
          </label>

          <div v-else-if="isPageField(f) && place" class="hs-pf-row full">
            <span class="hs-pf-lbl">{{ FIELD_LABELS[f] }}<small v-if="listOf(f).from"> · {{ single(f) ? 'herdada' : 'herdadas' }} de {{ listOf(f).from!.title }}</small></span>
            <ul class="hs-pf-chips" :class="{ inherited: listOf(f).from }">
              <li v-for="id in listOf(f).keys" :key="id" class="chip">
                <PageIcon v-if="campaign.pages[id]" class="hs-chip-ic" :page="campaign.pages[id]" />
                <RouterLink :to="`${hrefBase}/${id}`">{{ campaign.pages[id]?.title ?? id }}</RouterLink>
                <small v-if="isRelField(f)">{{ campaign.pages[id] ? typeLabel(campaign.pages[id].type) : '' }}</small>
                <button type="button" :aria-label="`Remover ${campaign.pages[id]?.title ?? id}`" @click="unrelate(f, id)"><X :size="12" /></button>
              </li>
              <li v-if="!options(f).length && !listOf(f).keys.length" class="hs-meta">{{ emptyHint(f) }}</li>
              <li v-else-if="!single(f) || !listOf(f).keys.length">
                <button type="button" class="btn ghost sm" :title="typesHint(f)" @click="picking = f"><Plus :size="14" /> {{ ADD_LABEL[f] }}</button>
              </li>
              <li v-else><button type="button" class="btn ghost sm" :title="typesHint(f)" @click="picking = f">Trocar</button></li>
            </ul>
          </div>
        </template>
      </div>
    </fieldset>
  </div>
</template>

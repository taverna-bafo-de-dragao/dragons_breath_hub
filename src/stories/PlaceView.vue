<script setup lang="ts">
// Seções dos lugares na Wiki: só os campos preenchidos; seção vazia não aparece. Campo vazio que
// herda (Região › Nação › Cidade › Distrito) mostra o herdado, com a nota de onde veio.
import { computed } from 'vue'
import { FIELD_LABELS, PLACE_SECTIONS, effectiveList, effectiveText, isRelField, locationOf, sizeLabel, type PlaceField } from './place'
import { typeLabel } from './ui'
import PageIcon from './PageIcon.vue'
import type { Campaign, Page } from './types'

const props = defineProps<{ campaign: Campaign; page: Page; base: string }>()

type Row =
  | { field: string; kind: 'pages'; pages: Page[]; typed: boolean; from?: Page | null }
  | { field: string; kind: 'chips'; pages: Page[]; from: Page | null }
  | { field: string; kind: 'text'; text: string; from?: Page | null }

const sections = computed(() => {
  const pl = props.page.place
  return (PLACE_SECTIONS[props.page.type] ?? []).map(sec => {
    const rows: Row[] = []
    for (const f of sec.fields) {
      if (f === 'location') { const pages = locationOf(props.campaign, props.page); if (pages.length) rows.push({ field: f, kind: 'pages', pages, typed: false }); continue }
      if (!pl) continue
      if (f === 'races' || f === 'religions') {
        const { keys, from } = effectiveList(props.campaign, props.page, f)
        const pages = keys.map(id => props.campaign.pages[id]).filter((p): p is Page => !!p)
        if (pages.length) rows.push({ field: f, kind: 'chips', from, pages })
      } else if (isRelField(f)) {
        const { keys, from } = effectiveList(props.campaign, props.page, f)
        const pages = keys.map(id => props.campaign.pages[id]).filter((p): p is Page => !!p)
        if (pages.length) rows.push({ field: f, kind: 'pages', pages, typed: true, from })
      } else if (f === 'demonym' || f === 'government') {
        const { text, from } = effectiveText(props.campaign, props.page, f)
        if (text.trim()) rows.push({ field: f, kind: 'text', text: text.trim(), from })
      } else {
        const text = f === 'size' ? sizeLabel(pl.size) : (pl[f as PlaceField] as string).trim()
        if (text) rows.push({ field: f, kind: 'text', text })
      }
    }
    return { ...sec, rows }
  }).filter(s => s.rows.length)
})
const label = (f: string) => FIELD_LABELS[f as keyof typeof FIELD_LABELS]
</script>

<template>
  <div v-if="sections.length" class="hs-pv">
    <section v-for="sec in sections" :key="sec.id" class="hs-pv-sect">
      <h3>{{ sec.label }}</h3>
      <dl>
        <div v-for="r in sec.rows" :key="r.field" class="hs-pv-row">
          <dt>{{ label(r.field) }}</dt>
          <dd v-if="r.kind === 'text'">{{ r.text }}<small v-if="r.from" class="hs-pv-from">Herdado de <RouterLink :to="`${base}/${r.from.id}`">{{ r.from.title }}</RouterLink></small></dd>
          <dd v-else-if="r.kind === 'pages'">
            <template v-for="(p, i) in r.pages" :key="p.id"><span v-if="i">, </span><PageIcon v-if="r.typed" class="hs-pv-ic" :page="p" /><RouterLink :to="`${base}/${p.id}`">{{ p.title }}</RouterLink><small v-if="r.typed" class="hs-pv-type"> ({{ typeLabel(p.type) }})</small></template>
            <small v-if="r.from" class="hs-pv-from">Herdadas de <RouterLink :to="`${base}/${r.from.id}`">{{ r.from.title }}</RouterLink></small>
          </dd>
          <dd v-else>
            <ul class="hs-pf-chips">
              <li v-for="p in r.pages" :key="p.id" class="chip"><PageIcon class="hs-chip-ic" :page="p" /><RouterLink :to="`${base}/${p.id}`">{{ p.title }}</RouterLink></li>
            </ul>
            <small v-if="r.from" class="hs-pv-from">Herdadas de <RouterLink :to="`${base}/${r.from.id}`">{{ r.from.title }}</RouterLink></small>
          </dd>
        </div>
      </dl>
    </section>
  </div>
</template>

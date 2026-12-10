<script setup lang="ts">
// Divindade e Religião na Wiki (e no editor da Religião): domínios, alinhamento e adoradores. Na
// Religião (e no Panteão), os adoradores são os das suas divindades, com a nota de onde vêm.
import { computed } from 'vue'
import PageIcon from './PageIcon.vue'
import { alignmentLabel, deitiesOf, domainLabel, worshippersOf } from './deity'
import type { Campaign, Page } from './types'

const props = defineProps<{ campaign: Campaign; page: Page; base: string }>()
const isDeity = computed(() => props.page.type === 'divindade')
const domains = computed(() => (props.page.deity?.domains ?? []).map(domainLabel))
const alignment = computed(() => alignmentLabel(props.page.deity?.alignment ?? ''))
const worshippers = computed(() => worshippersOf(props.campaign, props.page).map(id => props.campaign.pages[id]).filter((p): p is Page => !!p))
const deityCount = computed(() => (isDeity.value ? 0 : deitiesOf(props.campaign, props.page.id).length))
</script>

<template>
  <section v-if="domains.length || alignment || worshippers.length" class="hs-pv hs-dv">
    <section class="hs-pv-sect">
      <h3>{{ isDeity ? 'Divindade' : 'Fé' }}</h3>
      <dl>
        <div v-if="domains.length" class="hs-pv-row">
          <dt>Domínios</dt>
          <dd><ul class="hs-pf-chips"><li v-for="d in domains" :key="d" class="chip">{{ d }}</li></ul></dd>
        </div>
        <div v-if="alignment" class="hs-pv-row"><dt>Alinhamento</dt><dd>{{ alignment }}</dd></div>
        <div v-if="worshippers.length" class="hs-pv-row">
          <dt>Adoradores</dt>
          <dd>
            <ul class="hs-pf-chips"><li v-for="w in worshippers" :key="w.id" class="chip"><PageIcon class="hs-chip-ic" :page="w" /><RouterLink :to="`${base}/${w.id}`">{{ w.title }}</RouterLink></li></ul>
            <small v-if="!isDeity" class="hs-pv-from">Herdados das {{ deityCount }} divindades desta fé</small>
          </dd>
        </div>
      </dl>
    </section>
  </section>
</template>

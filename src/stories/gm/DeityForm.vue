<script setup lang="ts">
// Divindade no gerenciador: domínios (chips do D&D), alinhamento e adoradores (páginas de Raça e Sub-raça,
// numa grade). Grava direto (setField no PageEditor); o símbolo é o ícone da página (dnd/deities).
import { ref, watch } from 'vue'
import { Plus, X } from 'lucide-vue-next'
import PagePicker from './PagePicker.vue'
import PageIcon from '../PageIcon.vue'
import { pagesOf } from '../model'
import { byTitle } from '../ui'
import { RACE_TYPES } from '../refs'
import type { Campaign } from '../types'
import { ALIGNMENTS, DOMAINS, blankDeity, type DeityInfo } from '../deity'

const props = defineProps<{ deity: DeityInfo | undefined; campaign: Campaign; hrefBase: string }>()
const emit = defineEmits<{ change: [deity: DeityInfo] }>()
// cópia local: mudanças seguidas (antes de a página voltar atualizada) se somam em vez de se perderem
const local = ref<DeityInfo>({ ...blankDeity(), ...(props.deity ?? {}) })
watch(() => props.deity, d => { local.value = { ...blankDeity(), ...(d ?? {}) } }, { deep: true })
const cur = () => local.value
const save = (patch: Partial<DeityInfo>) => { local.value = { ...local.value, ...patch }; emit('change', local.value) }

const toggleDomain = (id: string) => {
  const d = cur().domains
  save({ domains: d.includes(id) ? d.filter(x => x !== id) : DOMAINS.map(x => x.id).filter(x => x === id || d.includes(x)) })
}
const picking = ref(false)
const races = () => pagesOf(props.campaign).filter(p => RACE_TYPES.includes(p.type)).sort(byTitle)
function toggleRace(id: string) {
  const w = cur().worshippers
  save({ worshippers: w.includes(id) ? w.filter(x => x !== id) : [...w, id] })
}
const titleOf = (id: string) => props.campaign.pages[id]?.title ?? id
</script>

<template>
  <fieldset class="hs-sf hs-df">
    <legend>Divindade</legend>
    <PagePicker v-if="picking" title="Adoradores" :pages="races()" :selected="cur().worshippers" @toggle="toggleRace" @close="picking = false" />
    <div class="hs-fields">
      <div class="hs-pf-row full">
        <span class="hs-pf-lbl">Domínios</span>
        <div class="hs-chips" role="group" aria-label="Domínios">
          <button v-for="d in DOMAINS" :key="d.id" type="button" class="chip" :class="{ on: cur().domains.includes(d.id) }" :aria-pressed="cur().domains.includes(d.id)" @click="toggleDomain(d.id)">{{ d.label }}</button>
        </div>
      </div>
      <label>
        <span>Alinhamento</span>
        <select :value="cur().alignment" @change="save({ alignment: ($event.target as HTMLSelectElement).value })">
          <option value="">—</option>
          <option v-for="a in ALIGNMENTS" :key="a.id" :value="a.id">{{ a.label }}</option>
        </select>
      </label>
      <div class="hs-pf-row full">
        <span class="hs-pf-lbl">Adoradores</span>
        <ul class="hs-pf-chips">
          <li v-for="k in cur().worshippers" :key="k" class="chip">
            <PageIcon v-if="campaign.pages[k]" class="hs-chip-ic" :page="campaign.pages[k]" /><RouterLink :to="`${hrefBase}/${k}`">{{ titleOf(k) }}</RouterLink>
            <button type="button" :aria-label="`Remover ${titleOf(k)}`" @click="save({ worshippers: cur().worshippers.filter(x => x !== k) })"><X :size="12" /></button>
          </li>
          <li v-if="!races().length" class="hs-meta">Nenhuma página de Raça ainda. Crie em Nova página.</li>
          <li v-else><button type="button" class="btn ghost sm" @click="picking = true"><Plus :size="14" /> Raça</button></li>
        </ul>
      </div>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
// Tabela de sorteio de uma Masmorra (salas, grupos ou itens): cada linha é um registro com o peso
// dele. Vazia = a Masmorra sorteia entre todos, cada um com o peso padrão do próprio registro.
import { computed, ref } from 'vue'
import { Plus, X } from 'lucide-vue-next'
import type { WeightedRef } from '../../dungeon/data'

const props = defineProps<{ list: WeightedRef[]; options: { id: string; name: string; weight?: number }[]; empty: string }>()
const pick = ref('')
const free = computed(() => props.options.filter(o => !props.list.some(r => r.id === o.id)))
const nameOf = (id: string) => props.options.find(o => o.id === id)?.name ?? `${id} (desconhecido)`
const total = computed(() => props.list.reduce((n, r) => n + (Number(r.weight) || 0), 0))
const pct = (w: number) => (total.value > 0 ? Math.round((Number(w) / total.value) * 100) : 0)
function add(): void {
  const o = props.options.find(x => x.id === pick.value)
  if (!o) return
  props.list.push({ id: o.id, weight: o.weight ?? 1 })
  pick.value = ''
}
const remove = (i: number) => props.list.splice(i, 1)
</script>

<template>
  <div class="wt">
    <p v-if="!list.length" class="ms-note">{{ empty }}</p>
    <ul v-else class="wt-rows">
      <li v-for="(r, i) in list" :key="r.id">
        <span class="wt-name">{{ nameOf(r.id) }}</span>
        <label class="wt-w">Peso <input v-model.number="r.weight" type="number" min="0.1" step="0.5" /></label>
        <small class="wt-pct">{{ pct(r.weight) }}%</small>
        <button class="wt-x" type="button" title="Tirar da tabela" @click="remove(i)"><X :size="13" /></button>
      </li>
    </ul>
    <div v-if="free.length" class="wt-add">
      <select v-model="pick"><option value="">Adicionar…</option><option v-for="o in free" :key="o.id" :value="o.id">{{ o.name }}</option></select>
      <button class="cb-btn" type="button" :disabled="!pick" @click="add"><Plus :size="14" /></button>
    </div>
  </div>
</template>

<style scoped>
.wt { display: flex; flex-direction: column; gap: 6px; }
.wt-rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.wt-rows li { display: grid; grid-template-columns: minmax(0, 1fr) auto 40px 26px; align-items: center; gap: 8px; padding: 3px 6px; background: #0f1218; border: 1px solid var(--line); border-radius: 3px; }
.wt-name { font: 600 13px var(--font-ui); color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wt-w { display: inline-flex; align-items: center; gap: 6px; font: 600 11px var(--font-ui); color: var(--ink-3); text-transform: uppercase; }
.wt-w input { width: 64px; height: 26px; background: #0b0d11; color: var(--ink); border: 1px solid var(--line-2); border-radius: 3px; padding: 0 6px; font: 500 13px var(--font-ui); }
.wt-pct { font: 600 12px var(--font-ui); color: var(--ink-3); text-align: right; }
.wt-x { width: 24px; height: 24px; display: grid; place-items: center; background: none; border: 1px solid var(--line-2); border-radius: 3px; color: var(--ink-2); cursor: pointer; }
.wt-x:hover { color: var(--foe, #ff5a4f); border-color: var(--foe, #ff5a4f); }
.wt-add { display: flex; gap: 6px; }
.wt-add select { flex: 1; height: 30px; background: #0b0d11; color: var(--ink); border: 1px solid var(--line-2); border-radius: 3px; font: 500 13px var(--font-ui); }
</style>

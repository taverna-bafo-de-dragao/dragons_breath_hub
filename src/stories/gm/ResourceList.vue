<script setup lang="ts">
// Lista de recursos (da ficha ou de um item): ícone da grade de recursos, nome, quantidade e recarga.
// Altera a lista recebida.
import { ref } from 'vue'
import { ImagePlus, Plus, X } from 'lucide-vue-next'
import ImagePicker from './ImagePicker.vue'
import { imageUrl, uiIcon, type ImageOption } from '../images'
import type { Resource } from '../sheet'
import RechargeField from './RechargeField.vue'

const props = withDefaults(defineProps<{ list: Resource[]; label?: string; /** Recursos da ficha, para um item conceder um deles. */ existing?: Resource[] }>(), { label: 'Recursos' })
/** Recursos da ficha que dá para escolher (com nome). */
const choices = () => (props.existing ?? []).filter(r => r.name.trim())
function useExisting(e: Event) {
  const sel = e.target as HTMLSelectElement
  const r = choices()[Number(sel.value)]
  sel.value = ''
  if (r) props.list.push({ image: r.image, name: r.name, qty: 1, recharge: r.recharge, charges: r.charges ?? null, text: r.text ?? '' })
}
const picking = ref<number | null>(null)
const add = () => props.list.push({ image: '', name: '', qty: 1, recharge: 'longo', charges: null, text: '' })
const drop = (i: number) => props.list.splice(i, 1)
function setQty(r: Resource, v: string) {
  const n = Math.trunc(Number(v))
  r.qty = v.trim() === '' || !Number.isFinite(n) ? null : Math.max(0, n)
}
function onPick(o: ImageOption | null) {
  const r = picking.value !== null ? props.list[picking.value] : null
  if (!r) return
  if (o && !r.name.trim()) r.name = o.label
  r.image = o?.key ?? ''
}
</script>

<template>
  <div class="hs-ifl">
    <p class="hs-sf-h hs-ifl-h"><img v-if="uiIcon('Recharge_Icons')" :src="uiIcon('Recharge_Icons')" alt="" />{{ label }}</p>
    <div v-for="(r, i) in list" :key="i" class="hs-res-row">
      <button type="button" class="hs-pick-img" :aria-label="`Escolher ícone (recurso ${i + 1})`" title="Escolher ícone" @click="picking = i">
        <img v-if="imageUrl(r.image)" :src="imageUrl(r.image)" alt="" />
        <ImagePlus v-else :size="18" />
      </button>
      <label class="grow"><span>Nome</span><input v-model="r.name" type="text" placeholder="Fúria, Ki, Espaço de Magia…" /></label>
      <label class="hs-res-qty"><span>Qtd.</span><input :value="r.qty ?? ''" type="number" min="0" inputmode="numeric" @input="setQty(r, ($event.target as HTMLInputElement).value)" /></label>
      <RechargeField :target="r" />
      <button type="button" class="btn ghost sm icon" aria-label="Remover recurso" @click="drop(i)"><X :size="14" /></button>
      <textarea :value="r.text ?? ''" class="inp hs-res-text" rows="2" placeholder="Descrição (opcional)" :aria-label="`Descrição (recurso ${i + 1})`" @input="r.text = ($event.target as HTMLTextAreaElement).value"></textarea>
    </div>
    <span class="hs-res-add">
      <button type="button" class="btn ghost sm" @click="add"><Plus :size="14" /> Recurso</button>
      <select v-if="choices().length" class="hs-res-existing" aria-label="Conceder um recurso da ficha" @change="useExisting">
        <option value="">+ Recurso da ficha…</option>
        <option v-for="(r, i) in choices()" :key="i" :value="i">{{ r.name }}</option>
      </select>
    </span>
    <ImagePicker v-if="picking !== null" set="resource" :current="list[picking]?.image ?? ''" @pick="onPick" @close="picking = null" />
  </div>
</template>

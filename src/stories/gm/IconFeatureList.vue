<script setup lang="ts">
// Lista de características, ações ou magias de um item: ícone (grade da pasta do tipo), nome e texto.
// Altera a lista recebida.
import { ref } from 'vue'
import { ImagePlus, Plus, X } from 'lucide-vue-next'
import ImagePicker from './ImagePicker.vue'
import { imageUrl, type ImageOption } from '../images'
import { ACTION_TYPES, type ItemFeature } from '../sheet'
import RechargeField from './RechargeField.vue'

const props = defineProps<{ list: ItemFeature[]; set: 'feat' | 'action' | 'spell'; label: string; one: string; icon: string }>()
const picking = ref<number | null>(null)
const add = () => props.list.push({ image: '', name: '', text: '', recharge: '', charges: null, ...(props.set === 'action' ? { actionType: 'acao' as const } : {}) })
const drop = (i: number) => props.list.splice(i, 1)
function onPick(o: ImageOption | null) {
  const f = picking.value !== null ? props.list[picking.value] : null
  if (!f) return
  // o nome acompanha o ícone, a não ser que já tenha sido escrito
  if (o && !f.name.trim()) f.name = o.label
  f.image = o?.key ?? ''
}
</script>

<template>
  <div class="hs-ifl">
    <p class="hs-sf-h hs-ifl-h"><img v-if="icon" :src="icon" alt="" />{{ label }}</p>
    <div v-for="(f, i) in list" :key="i" class="hs-feat hs-ifl-row">
      <button type="button" class="hs-pick-img" :aria-label="`Escolher ícone (${one} ${i + 1})`" title="Escolher ícone" @click="picking = i">
        <img v-if="imageUrl(f.image)" :src="imageUrl(f.image)" alt="" />
        <ImagePlus v-else :size="18" />
      </button>
      <div class="hs-ifl-body">
        <div class="hs-feat-head">
          <input v-model="f.name" type="text" placeholder="Nome" :aria-label="`Nome (${one} ${i + 1})`" />
          <button type="button" class="btn ghost sm icon" aria-label="Remover" @click="drop(i)"><X :size="14" /></button>
        </div>
        <div v-if="set === 'action'" class="hs-chips hs-act-types" role="radiogroup" aria-label="Tipo de ação">
          <button v-for="t in ACTION_TYPES" :key="t.id" type="button" class="chip" role="radio" :class="{ on: (f.actionType ?? 'acao') === t.id }" :aria-checked="(f.actionType ?? 'acao') === t.id" @click="f.actionType = t.id">
            <img v-if="imageUrl(t.icon)" class="hs-chip-ic" :src="imageUrl(t.icon)" alt="" />{{ t.label }}
          </button>
        </div>
        <div class="hs-feat-meta"><RechargeField :target="f" /></div>
        <textarea v-model="f.text" class="inp" rows="2" placeholder="Descrição" :aria-label="`Descrição (${one} ${i + 1})`"></textarea>
      </div>
    </div>
    <button type="button" class="btn ghost sm" @click="add"><Plus :size="14" /> {{ one }}</button>
    <ImagePicker v-if="picking !== null" :set="set" :current="list[picking]?.image ?? ''" @pick="onPick" @close="picking = null" />
  </div>
</template>

<script setup lang="ts">
// Abertura do pacote (pack_opening.gd): as cartas caem viradas e desviram uma a uma, da
// esquerda para a direita. Clicar durante a revelação mostra o resto de uma vez.
import { playEventSound } from './audio'
import { CONFIG } from '../engine/config'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Sparkles } from 'lucide-vue-next'
import { RARITY_LABELS, Rarity } from '../engine/enums'
import type { BoosterPack, Receipt } from '../engine/economy/shop'
import { RARITY_COLORS } from '../data.js'
import GameCard from './GameCard.vue'

const props = withDefaults(defineProps<{ pack: BoosterPack; receipt: Receipt; count?: number }>(), { count: 1 })
const emit = defineEmits<{ (e: 'close'): void }>()

const revealed = ref(0)
let timer: ReturnType<typeof setInterval> | null = null
const done = computed(() => revealed.value >= props.receipt.cards.length)

/** Cartas novas: a primeira cópia de cada carta que não estava na coleção. */
const isNew = computed(() => {
  const fresh = new Set(props.receipt.newCards)
  const seen = new Set<string>()
  return props.receipt.cards.map(id => {
    if (!fresh.has(id) || seen.has(id)) return false
    seen.add(id)
    return true
  })
})
const best = computed(() => Math.max(...props.receipt.rarities))
const summary = computed(() => {
  const news = isNew.value.filter(Boolean).length
  return `${news} carta(s) nova(s) · melhor: ${RARITY_LABELS[best.value]}`
})
const color = (r: number) => (RARITY_COLORS as any)[RARITY_LABELS[r]] ?? '#888'

function skip(): void {
  if (done.value) return
  revealed.value = props.receipt.cards.length
  stop()
}
function stop(): void { if (timer) { clearInterval(timer); timer = null } }
function onKey(e: KeyboardEvent): void {
  if (!done.value) { skip(); return }
  if (e.key === 'Escape' || e.key === 'Enter') emit('close')
}
onMounted(() => {
  // vários pacotes: a revelação acelera para não durar uma eternidade (x10 = 50 cartas)
  const gap = props.count > 1 ? Math.max(70, CONFIG.ui_pack_reveal_gap / Math.min(6, props.count)) : CONFIG.ui_pack_reveal_gap
  timer = setInterval(() => { revealed.value++; playEventSound('card'); if (done.value) stop() }, gap)
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => { stop(); window.removeEventListener('keydown', onKey) })
</script>

<template>
  <div class="cbm-end po" @click="skip">
    <div class="po-box" @click.stop="skip">
      <span class="cbm-end-kicker">{{ count > 1 ? `${count} pacotes` : 'Pacote' }} {{ pack.display_name }}</span>
      <h2 class="po-title">{{ done ? 'Pacote aberto' : 'Abrindo…' }}</h2>
      <ul class="po-row" :class="{ many: count > 1 }">
        <li v-for="(id, i) in receipt.cards" :key="i" class="po-slot" :class="{ up: i < revealed, legendary: receipt.rarities[i] === Rarity.LEGENDARY }" :style="{ '--rar': color(receipt.rarities[i]) }">
          <div class="po-flip">
            <div class="po-back"><span>?</span></div>
            <div class="po-front"><GameCard :id="id" /></div>
          </div>
          <span v-if="i < revealed" class="po-cap" :style="{ color: color(receipt.rarities[i]) }">
            {{ RARITY_LABELS[receipt.rarities[i]] }}<b v-if="isNew[i]"> · Nova!</b>
          </span>
        </li>
      </ul>
      <p class="po-sum">{{ done ? summary : 'Clique para ver todas.' }}</p>
      <button class="cb-btn primary" :disabled="!done" @click.stop="emit('close')"><Sparkles :size="15" /> Continuar</button>
    </div>
  </div>
</template>

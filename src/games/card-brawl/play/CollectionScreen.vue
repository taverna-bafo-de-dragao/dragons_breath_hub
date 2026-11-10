<script setup lang="ts">
// Coleção (o lado esquerdo do deck_builder.gd, mais a venda do player_progress.gd): todas as
// cartas do jogo, as do jogador em destaque, e a venda de cópias pelo valor da raridade.
import { computed, ref } from 'vue'
import { Coins } from 'lucide-vue-next'
import { RARITY_LABELS } from '../engine/enums'
import { MINIMUM_COLLECTION } from '../engine/economy/progress'
import { CARDS } from './setup'
import { useProgress } from './store'
import CardBrowser from './CardBrowser.vue'
import GameCard from './GameCard.vue'
import ScreenHead from './ScreenHead.vue'

const emit = defineEmits<{ (e: 'back'): void }>()
const progress = useProgress()
const mine = ref(true)
const picked = ref('')
const notice = ref('')

const count = (id: string) => progress.countOf(id)
const summary = computed(() => { void progress.revision; return { distinct: progress.distinctCards(), total: progress.totalCards(), all: CARDS.all().length } })
const detail = computed(() => {
  void progress.revision
  const c = picked.value ? CARDS.get(picked.value) : null
  if (!c) return null
  return { id: c.id, owned: progress.countOf(c.id), value: progress.saleValue(c.id), canSell: progress.canSell(c.id), rarity: RARITY_LABELS[c.rarity] }
})
function sell(): void {
  const d = detail.value
  if (!d) return
  const paid = progress.sellCard(d.id)
  notice.value = paid ? `Vendida por ${paid} moedas.` : `A coleção não pode ficar com menos de ${MINIMUM_COLLECTION} cartas.`
}
function pick(id: string): void { picked.value = id; notice.value = '' }
</script>

<template>
  <div class="ms">
    <ScreenHead title="Coleção" @back="emit('back')">
      <span class="ms-sub">{{ summary.distinct }} de {{ summary.all }} cartas diferentes · {{ summary.total }} no total</span>
    </ScreenHead>
    <div class="ms-split">
      <CardBrowser :count="count" :owned-only="mine" :selected="picked" @pick="pick">
        <template #bar>
          <label class="cbm-auto"><input v-model="mine" type="checkbox" /> Só as minhas</label>
        </template>
      </CardBrowser>
      <aside class="ms-side">
        <template v-if="detail">
          <GameCard :id="detail.id" size="big" />
          <p class="ms-own">Você tem <b>{{ detail.owned }}</b> cópia(s).</p>
          <button class="cb-btn" :disabled="!detail.canSell" @click="sell"><Coins :size="15" /> Vender 1 (+{{ detail.value }})</button>
          <p class="ms-note">Cartas {{ detail.rarity }} valem {{ detail.value }} moedas. A coleção nunca fica com menos de {{ MINIMUM_COLLECTION }} cartas.</p>
          <p v-if="notice" class="ms-notice">{{ notice }}</p>
        </template>
        <p v-else class="ms-note">Clique numa carta para ver os detalhes e vender cópias.</p>
      </aside>
    </div>
  </div>
</template>

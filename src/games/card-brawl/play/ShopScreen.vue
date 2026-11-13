<script setup lang="ts">
// Loja (shop_screen.gd): os pacotes em ordem de preço, trancados até o nível de conta pedido.
// Comprar abre o pacote na hora (PackOpening), e a loja espera ele ser fechado.
import { CONFIG } from '../engine/config'
import { computed, ref } from 'vue'
import { Coins, Lock, PackageOpen, ShoppingCart } from 'lucide-vue-next'
import { COLLECTION_LABELS, RARITY_LABELS } from '../engine/enums'
import { CATALOG, REFUSAL_TEXT, buyPacks, isStocked, poolByRarity, refusal, type BoosterPack, type Receipt } from '../engine/economy/shop'
import { Rng } from '../engine/rng'
import { RARITY_COLORS, img, wiki } from '../data.js'
import { CARDS } from './setup'
import { useProgress } from './store'
import PackOpening from './PackOpening.vue'
import GameIcon from '../GameIcon.vue'
import { gameIcon } from '../icons'
import ScreenHead from './ScreenHead.vue'

const emit = defineEmits<{ (e: 'back'): void }>()
const progress = useProgress()
const receipt = ref<Receipt | null>(null)
const opened = ref<BoosterPack | null>(null)
const openedCount = ref(1)
/** Quantidades oferecidas em cada pacote. */
const AMOUNTS = [1, 5, 10]
const notice = ref('')

const shelf = computed(() => {
  void progress.revision
  // pacote de coleção que ainda não tem cartas fica fora da vitrine
  return CATALOG.filter(p => isStocked(p, CARDS)).map(p => {
    const buckets = poolByRarity(p, CARDS)
    const reason = refusal(progress, p)
    return {
      pack: p,
      label: COLLECTION_LABELS[p.collection],
      icon: !!gameIcon(COLLECTION_LABELS[p.collection]),
      size: [...buckets.values()].reduce((a, b) => a + b.length, 0),
      rarities: [...buckets.keys()].sort((a, b) => a - b).map(r => ({ r, n: buckets.get(r)!.length, label: RARITY_LABELS[r], color: (RARITY_COLORS as any)[RARITY_LABELS[r]] })),
      locked: reason === 'locked',
      reason,
      // cada quantidade: o preço total e se dá para pagar
      buys: AMOUNTS.map(n => ({ n, price: p.price * n, afford: !reason && progress.canAfford(p.price * n) })),
    }
  })
})
const pity = computed(() => { void progress.revision; return Math.max(0, CONFIG.pity_packs - progress.packsSinceLegendary) })

function buy(p: BoosterPack, count: number): void {
  const r = buyPacks(progress, p, count, new Rng())
  if (!r.ok) { notice.value = REFUSAL_TEXT[r.reason as Exclude<typeof r.reason, ''>] ?? ''; return }
  notice.value = ''
  opened.value = p
  openedCount.value = r.packs
  receipt.value = r
}
</script>

<template>
  <div class="ms">
    <ScreenHead title="Loja" @back="emit('back')">
      <span class="ms-sub">Lendária garantida em até {{ pity }} pacote(s)</span>
    </ScreenHead>
    <p v-if="notice" class="ms-notice shop-notice">{{ notice }}</p>
    <ul class="shop-grid">
      <li v-for="s in shelf" :key="s.pack.id">
        <article class="shop-pack" :class="{ locked: s.locked }">
          <div class="shop-face">
            <GameIcon v-if="s.icon" :name="s.label" :size="38" />
            <PackageOpen v-else :size="40" />
            <span class="shop-n">{{ s.pack.card_count }} cartas</span>
          </div>
          <div class="shop-body">
            <b class="op-name">{{ s.pack.display_name }}</b>
            <span class="op-blurb">{{ s.pack.description }}</span>
            <span class="shop-rar">
              <i v-for="x in s.rarities" :key="x.r" :style="{ color: x.color }" :title="x.label">{{ x.n }} {{ x.label }}</i>
            </span>
            <span class="op-pool">{{ s.size }} cartas no pacote</span>
          </div>
          <div class="shop-buys">
            <span v-if="s.locked" class="shop-lock"><Lock :size="15" /> Libera no nível {{ s.pack.required_account_level }}</span>
            <template v-else>
              <button v-for="b in s.buys" :key="b.n" class="cb-btn" :class="{ primary: b.n === 1 && b.afford }" :disabled="!b.afford"
                :title="b.afford ? `${b.n} pacote(s) por ${b.price} moedas` : (s.reason ? REFUSAL_TEXT[s.reason as 'locked'] : REFUSAL_TEXT.not_enough_coins)" @click="buy(s.pack, b.n)">
                <ShoppingCart :size="15" /> Comprar x{{ b.n }} <small><Coins :size="12" /> {{ b.price }}</small>
              </button>
            </template>
          </div>
        </article>
      </li>
    </ul>
    <PackOpening v-if="receipt && opened" :pack="opened" :receipt="receipt" :count="openedCount" @close="receipt = null; opened = null" />
  </div>
</template>

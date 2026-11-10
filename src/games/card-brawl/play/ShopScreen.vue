<script setup lang="ts">
// Loja (shop_screen.gd): os pacotes em ordem de preço, trancados até o nível de conta pedido.
// Comprar abre o pacote na hora (PackOpening), e a loja espera ele ser fechado.
import { computed, ref } from 'vue'
import { Coins, Lock, PackageOpen } from 'lucide-vue-next'
import { COLLECTION_LABELS, RARITY_LABELS } from '../engine/enums'
import { CATALOG, PITY_PACKS, REFUSAL_TEXT, buyPack, poolByRarity, refusal, type BoosterPack, type Receipt } from '../engine/economy/shop'
import { Rng } from '../engine/rng'
import { RARITY_COLORS, img, wiki } from '../data.js'
import { CARDS } from './setup'
import { useProgress } from './store'
import PackOpening from './PackOpening.vue'
import ScreenHead from './ScreenHead.vue'

const emit = defineEmits<{ (e: 'back'): void }>()
const progress = useProgress()
const receipt = ref<Receipt | null>(null)
const opened = ref<BoosterPack | null>(null)
const notice = ref('')

const elementIcon = (label: string): string => {
  const g = (wiki.glossary as any)?.elements?.find((x: any) => x.name === label)
  return g?.icon ? img(g.icon) : ''
}

const shelf = computed(() => {
  void progress.revision
  return CATALOG.map(p => {
    const buckets = poolByRarity(p, CARDS)
    const reason = refusal(progress, p)
    return {
      pack: p,
      label: COLLECTION_LABELS[p.collection],
      icon: elementIcon(COLLECTION_LABELS[p.collection] ?? ''),
      size: [...buckets.values()].reduce((a, b) => a + b.length, 0),
      rarities: [...buckets.keys()].sort((a, b) => a - b).map(r => ({ r, n: buckets.get(r)!.length, label: RARITY_LABELS[r], color: (RARITY_COLORS as any)[RARITY_LABELS[r]] })),
      locked: reason === 'locked',
      reason,
    }
  })
})
const pity = computed(() => { void progress.revision; return Math.max(0, PITY_PACKS - progress.packsSinceLegendary) })

function buy(p: BoosterPack): void {
  const r = buyPack(progress, p, new Rng())
  if (!r.ok) { notice.value = REFUSAL_TEXT[r.reason as Exclude<typeof r.reason, ''>] ?? ''; return }
  notice.value = ''
  opened.value = p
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
            <img v-if="s.icon" :src="s.icon" alt="" />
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
          <button class="cb-btn" :class="{ primary: !s.reason }" :disabled="!!s.reason" :title="s.reason ? REFUSAL_TEXT[s.reason as 'locked'] : ''" @click="buy(s.pack)">
            <template v-if="s.locked"><Lock :size="15" /> Nível {{ s.pack.required_account_level }}</template>
            <template v-else><Coins :size="15" /> {{ s.pack.price }}</template>
          </button>
        </article>
      </li>
    </ul>
    <PackOpening v-if="receipt && opened" :pack="opened" :receipt="receipt" @close="receipt = null; opened = null" />
  </div>
</template>

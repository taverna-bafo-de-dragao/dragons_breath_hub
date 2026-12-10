<script setup lang="ts">
// O ícone de uma página (token, brasão, ícone escolhido ou o padrão do tipo), em qualquer tamanho.
// Organização sem ícone próprio herda o da organização pai (precisa da campanha aberta, via inject).
import { computed } from 'vue'
import { pageVisual } from './pageIcons'
import { useCampaign } from './campaignContext'
import type { Page } from './types'

const props = defineProps<{ page: Pick<Page, 'type' | 'image' | 'icon' | 'sheet'> & { parent?: string | null; nation?: string | null }; size?: number }>()
const campaign = useCampaign()
const v = computed(() => pageVisual(props.page, campaign?.value?.pages))
</script>

<template>
  <img v-if="v.kind === 'img'" class="hs-pic" :class="{ round: v.round }" :src="v.url" alt="" :style="size ? { width: `${size}px`, height: `${size}px` } : undefined" />
  <svg v-else class="hs-pic mdi" viewBox="0 0 24 24" aria-hidden="true" :width="size" :height="size"><path fill="currentColor" :d="v.path" /></svg>
</template>

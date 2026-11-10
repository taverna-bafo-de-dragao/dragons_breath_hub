<script setup lang="ts">
// Cabeçalho das telas do jogo: voltar ao menu, título e o saldo do jogador.
import { computed } from 'vue'
import { ArrowLeft, Coins, Award } from 'lucide-vue-next'
import { useProgress } from './store'

defineProps<{ title: string; kicker?: string }>()
const emit = defineEmits<{ (e: 'back'): void }>()
const progress = useProgress()
const level = computed(() => { void progress.revision; return progress.accountLevel() })
</script>

<template>
  <header class="ms-head">
    <button class="cb-btn ghost" @click="emit('back')"><ArrowLeft :size="16" /> Menu</button>
    <div class="ms-title">
      <span class="op-kicker">{{ kicker ?? 'Card Brawl Tactics' }}</span>
      <h1>{{ title }}</h1>
    </div>
    <slot />
    <div class="ms-wallet">
      <span title="Nível de conta"><Award :size="16" /> Nível <b>{{ level }}</b></span>
      <span title="Moedas"><Coins :size="16" /> <b>{{ progress.coins }}</b></span>
    </div>
  </header>
</template>

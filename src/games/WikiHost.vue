<script setup>
// Abre a Wiki do jogo da rota (#/jogos/<id>/wiki/...).
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getGame } from './index.js'
const route = useRoute()
const game = computed(() => getGame(route.params.g))
</script>

<template>
  <component v-if="game?.wiki" :is="game.wiki" :game="game" />
  <div v-else class="cbw-empty" style="padding:60px var(--gutter)">Wiki não encontrada. <RouterLink to="/">Voltar ao HUB</RouterLink></div>
</template>

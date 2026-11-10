<script setup lang="ts">
// Rota #/jogos/card-brawl/jogar: carrega as imagens (as mesmas da Wiki) e abre uma partida.
// Fase 3: baralho inicial contra baralho inicial, com um oponente que só compra e passa.
import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { loadWiki, wiki } from '../data.js'
import { MatchController } from './controller'
import MatchView from './MatchView.vue'
import './play.css'

const router = useRouter()
const ctl = shallowRef<MatchController | null>(null)
const key = shallowRef(0)

function newMatch(): void {
  ctl.value = new MatchController(0, 0)
  if (import.meta.env.DEV) (window as any).__cb = ctl.value
  key.value++
}

onMounted(async () => {
  document.title = 'Card Brawl Tactics · Partida'
  await loadWiki()
  newMatch()
})
onBeforeUnmount(() => { document.title = 'HUB · Universos de RPG' })
</script>

<template>
  <div class="cb-game">
    <p v-if="wiki.error" class="cb-loading">Não foi possível carregar o jogo ({{ wiki.error }}).</p>
    <p v-else-if="!ctl" class="cb-loading">Carregando…</p>
    <MatchView v-else :key="key" :ctl="ctl" @restart="newMatch" @exit="router.push('/jogos/card-brawl/wiki')" />
  </div>
</template>

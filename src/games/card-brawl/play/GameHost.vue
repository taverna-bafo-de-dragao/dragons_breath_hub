<script setup lang="ts">
// Rota #/jogos/card-brawl/jogar: carrega as imagens (as mesmas da Wiki), mostra a escolha do
// oponente e abre a partida contra a IA.
import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { loadWiki, wiki } from '../data.js'
import { MatchController } from './controller'
import { newSetup } from './setup'
import MatchView from './MatchView.vue'
import OpponentPicker from './OpponentPicker.vue'
import './play.css'

const router = useRouter()
const ctl = shallowRef<MatchController | null>(null)
const ready = shallowRef(false)
const key = shallowRef(0)

function start(profileId: string | null): void {
  ctl.value?.dispose()
  ctl.value = new MatchController(newSetup(profileId))
  if (import.meta.env.DEV) (window as any).__cb = ctl.value
  key.value++
}
function rematch(): void { start(ctl.value?.setup.profileId ?? null) }
function choose(): void { ctl.value?.dispose(); ctl.value = null }
const exit = () => router.push('/jogos/card-brawl/wiki')

onMounted(async () => {
  document.title = 'Card Brawl Tactics · Partida'
  await loadWiki()
  ready.value = true
})
onBeforeUnmount(() => {
  ctl.value?.dispose()
  document.title = 'HUB · Universos de RPG'
})
</script>

<template>
  <div class="cb-game">
    <p v-if="wiki.error" class="cb-loading">Não foi possível carregar o jogo ({{ wiki.error }}).</p>
    <p v-else-if="!ready" class="cb-loading">Carregando…</p>
    <OpponentPicker v-else-if="!ctl" @pick="start" @exit="exit" />
    <MatchView v-else :key="key" :ctl="ctl" @restart="rematch" @choose="choose" @exit="exit" />
  </div>
</template>

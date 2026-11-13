<script setup lang="ts">
// Rota #/jogos/card-brawl/jogar/<tela>: carrega as imagens (as mesmas da Wiki) e mostra o menu
// ou uma das telas do jogo. A partida vive aqui enquanto a tela "jogar" estiver aberta.
import { computed, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadWiki, wiki } from '../data.js'
import { MatchController } from './controller'
import { newSetup } from './setup'
import { playerAvatar } from './avatar'
import { enterFullscreen, leaveFullscreen, settings, useProgress } from './store'
import { STARTER_DECK_NAME } from '../engine/economy/progress'
import { playEventSound, playMusic } from './audio'
import MatchView from './MatchView.vue'
import CardTipLayer from './CardTipLayer.vue'
import MenuScreen from './MenuScreen.vue'
import DeckPicker from './DeckPicker.vue'
import DeckBuilder from './DeckBuilder.vue'
import CollectionScreen from './CollectionScreen.vue'
import ShopScreen from './ShopScreen.vue'
import ProfileScreen from './ProfileScreen.vue'
import OptionsScreen from './OptionsScreen.vue'
import CreditsScreen from './CreditsScreen.vue'
import './play.css'
import './meta.css'
import './hud.css'

const route = useRoute()

// sons da interface: cursor ao passar por uma opção (botão, carta, item de menu…) e seleção ao clicar
const OPTION = 'button, a[href], [role="button"], select, .gc, .mc-item, .mm-item, .cbm-hand-card'
let lastOption: Element | null = null
const isOff = (el: Element) => (el as HTMLButtonElement).disabled === true || el.getAttribute('aria-disabled') === 'true'
function onOptionOver(e: PointerEvent): void {
  const el = (e.target as Element | null)?.closest?.(OPTION) ?? null
  if (el === lastOption) return
  lastOption = el
  if (el && !isOff(el)) playEventSound('cursor')
}
function onOptionClick(e: MouseEvent): void {
  const el = (e.target as Element | null)?.closest?.(OPTION)
  if (el && !isOff(el)) playEventSound('select')
}
const router = useRouter()
const ctl = shallowRef<MatchController | null>(null)
const ready = shallowRef(false)
const key = shallowRef(0)

const SCREENS: Record<string, any> = {
  baralhos: DeckBuilder, colecao: CollectionScreen, loja: ShopScreen, perfil: ProfileScreen, opcoes: OptionsScreen, creditos: CreditsScreen,
}
const screen = computed(() => String(route.params.screen ?? ''))
const TITLES: Record<string, string> = {
  '': 'Menu', jogar: 'Partida', baralhos: 'Baralhos', colecao: 'Coleção', loja: 'Loja', perfil: 'Perfil', opcoes: 'Opções', creditos: 'Créditos',
}
watch(screen, s => {
  document.title = `Card Brawl Tactics · ${TITLES[s] ?? 'Menu'}`
  if (s !== 'jogar') endMatch()
  if (!ctl.value) playMusic('menu')
}, { immediate: true })

const go = (s: string) => router.push(s ? `/jogos/card-brawl/jogar/${s}` : '/jogos/card-brawl/jogar')

/** O oponente é sorteado (profileId null); a revanche repete o mesmo. */
function start(profileId: string | null): void {
  enterFullscreen()
  ctl.value?.dispose()
  const progress = useProgress()
  const name = progress.deckNames().includes(settings.lastDeck) ? settings.lastDeck : STARTER_DECK_NAME
  ctl.value = new MatchController(newSetup(profileId, { deck: progress.getDeck(name), deckName: name, name: progress.displayName, skill: progress.loadout(), avatar: playerAvatar(progress) }))
  if (import.meta.env.DEV) (window as any).__cb = ctl.value
  key.value++
}
function rematch(): void { start(ctl.value?.setup.profileId ?? null) }
function endMatch(): void { ctl.value?.dispose(); ctl.value = null }

// abre em tela cheia (Opções); se o navegador recusar agora, tenta de novo a cada clique até
// conseguir uma vez (depois disso, sair da tela cheia é escolha do jogador)
const onFirstClick = () => enterFullscreen()
const onFullscreenChange = () => {
  if (!document.fullscreenElement) return
  window.removeEventListener('pointerdown', onFirstClick, { capture: true })
  document.removeEventListener('fullscreenchange', onFullscreenChange)
}
// no jogo publicado: sem botão direito (acima), sem arrastar imagens e sem os atalhos de ver o
// código, salvar a página ou abrir as ferramentas do navegador
const blockKeys = (e: KeyboardEvent) => {
  const k = e.key.toLowerCase()
  const ctrl = e.ctrlKey || e.metaKey
  if (k === 'f12' || (ctrl && (k === 'u' || k === 's' || k === 'p')) || (ctrl && e.shiftKey && (k === 'i' || k === 'j' || k === 'c'))) {
    e.preventDefault()
    e.stopPropagation()
  }
}
onMounted(async () => {
  if (import.meta.env.PROD) window.addEventListener('keydown', blockKeys, true)
  enterFullscreen()
  window.addEventListener('pointerdown', onFirstClick, { capture: true })
  document.addEventListener('fullscreenchange', onFullscreenChange)
  await loadWiki()
  useProgress()
  ready.value = true
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', blockKeys, true)
  window.removeEventListener('pointerdown', onFirstClick, { capture: true })
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  leaveFullscreen()
  endMatch()
  playMusic(null)
  document.title = 'HUB · Universos de RPG'
})
</script>

<template>
  <div class="cb-game" @contextmenu.prevent @dragstart.prevent @pointerover="onOptionOver" @click.capture="onOptionClick">
    <p v-if="wiki.error" class="cb-loading">Não foi possível carregar o jogo ({{ wiki.error }}).</p>
    <p v-else-if="!ready" class="cb-loading">Carregando…</p>
    <template v-else-if="screen === 'jogar'">
      <DeckPicker v-if="!ctl" @start="start(null)" @exit="go('')" @decks="go('baralhos')" />
      <MatchView v-else :key="key" :ctl="ctl" @restart="rematch" @choose="endMatch" @exit="go('')" />
    </template>
    <component :is="SCREENS[screen]" v-else-if="SCREENS[screen]" @back="go('')" />
    <MenuScreen v-else @go="go" @wiki="router.push('/jogos/card-brawl/wiki')" @hub="router.push('/')" />
    <CardTipLayer />
  </div>
</template>

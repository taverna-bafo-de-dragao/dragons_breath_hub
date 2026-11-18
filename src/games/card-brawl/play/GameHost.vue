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
import VersusScreen from './VersusScreen.vue'
import { screenWipe } from './screens'
import CardTipLayer from './CardTipLayer.vue'
import MenuScreen from './MenuScreen.vue'
import DeckPicker from './DeckPicker.vue'
import DeckBuilder from './DeckBuilder.vue'
import CollectionScreen from './CollectionScreen.vue'
import ShopScreen from './ShopScreen.vue'
import ProfileScreen from './ProfileScreen.vue'
import OptionsScreen from './OptionsScreen.vue'
import CreditsScreen from './CreditsScreen.vue'
import DungeonScreen from './dungeon/DungeonScreen.vue'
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
/** Antes do tabuleiro, a tela de versus (a partida espera, `held`). */
const versus = shallowRef(false)
const key = shallowRef(0)

const SCREENS: Record<string, any> = {
  baralhos: DeckBuilder, colecao: CollectionScreen, loja: ShopScreen, perfil: ProfileScreen, opcoes: OptionsScreen, creditos: CreditsScreen, masmorra: DungeonScreen,
}
const screen = computed(() => String(route.params.screen ?? ''))
const TITLES: Record<string, string> = {
  '': 'Menu', jogar: 'Partida', baralhos: 'Baralhos', colecao: 'Coleção', loja: 'Loja', perfil: 'Perfil', opcoes: 'Opções', creditos: 'Créditos', masmorra: 'Masmorra',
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
  const progress = useProgress()
  const name = progress.deckNames().includes(settings.lastDeck) ? settings.lastDeck : STARTER_DECK_NAME
  // a partida começa no motor (iniciativa rolada) e espera a tela de versus
  const next = new MatchController(newSetup(profileId, { deck: progress.getDeck(name), deckName: name, name: progress.displayName, skill: progress.loadout(), avatar: playerAvatar(progress) }), true)
  void screenWipe(() => {
    ctl.value?.dispose()
    ctl.value = next
    if (import.meta.env.DEV) (window as any).__cb = next
    versus.value = true
    key.value++
  })
}
/** Fim da tela de versus: a transição de novo e o tabuleiro; a partida anda. */
let leaving = false
function versusDone(): void {
  if (leaving) return
  leaving = true
  void screenWipe(() => { versus.value = false; leaving = false }).then(() => ctl.value?.release())
}
function rematch(): void { start(ctl.value?.setup.profileId ?? null) }
function endMatch(): void { ctl.value?.dispose(); ctl.value = null; versus.value = false }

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
  document.title = 'Taverna Bafo de Dragão - HUB'
})
</script>

<template>
  <div class="cb-game" @contextmenu.prevent @dragstart.prevent @pointerover="onOptionOver" @click.capture="onOptionClick">
    <p v-if="wiki.error" class="cb-loading">Não foi possível carregar o jogo ({{ wiki.error }}).</p>
    <p v-else-if="!ready" class="cb-loading">Carregando…</p>
    <template v-else-if="screen === 'jogar'">
      <DeckPicker v-if="!ctl" @start="start(null)" @exit="go('')" @decks="go('baralhos')" />
      <VersusScreen v-else-if="versus" :key="'vs' + key" :ctl="ctl" @done="versusDone" />
      <MatchView v-else :key="key" :ctl="ctl" @restart="rematch" @choose="endMatch" @exit="go('')" />
    </template>
    <component :is="SCREENS[screen]" v-else-if="SCREENS[screen]" @back="go('')" />
    <MenuScreen v-else @go="go" @wiki="router.push('/jogos/card-brawl/wiki')" @hub="router.push('/')" />
    <CardTipLayer />
  </div>
</template>

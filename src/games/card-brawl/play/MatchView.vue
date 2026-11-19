<script setup lang="ts">
// Tela da partida: o tabuleiro ocupa a tela inteira e tudo o mais flutua por cima dele.
//   canto superior direito: oponente, e abaixo o registro de batalha (recolhível)
//   canto inferior esquerdo: você, e acima o inspetor (recolhível)
//   embaixo, no centro: baralho | mão | cemitério, com as ações acima
// Atalhos: D compra, Espaço passa a vez, Esc cancela.
import { CONFIG } from '../engine/config'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { SkipForward, Home, Maximize, Minimize, ScrollText, PanelLeftClose, PanelLeftOpen, ChevronRight } from 'lucide-vue-next'
import { playMusic } from './audio'
import { BoardScene, type SpriteInfo } from './BoardScene'
import { img, wiki } from '../data.js'
import GameCard from './GameCard.vue'
import CardBack from './CardBack.vue'
import GravePile from './GravePile.vue'
import DrawFlight, { type Box } from './DrawFlight.vue'
import SummonerPanel from './SummonerPanel.vue'
import Inspector from './Inspector.vue'
import ResultPanel from './ResultPanel.vue'
import TokenTip from './TokenTip.vue'
import ContextMenu from './ContextMenu.vue'
import GameIcon from '../GameIcon.vue'
import { hudScaleFor, settings } from './store'
import type { MatchController } from './controller'

const props = defineProps<{ ctl: MatchController }>()
const emit = defineEmits<{ (e: 'restart'): void; (e: 'choose'): void; (e: 'exit'): void }>()
const ctl = props.ctl
const host = ref<HTMLElement | null>(null)
let scene: BoardScene | null = null
// tamanho da HUD: a escala das Opções, ou a automática pelo tamanho da janela
const viewport = ref({ w: window.innerWidth, h: window.innerHeight })
const onResize = () => { viewport.value = { w: window.innerWidth, h: window.innerHeight } }
window.addEventListener('resize', onResize)
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
const hud = computed(() => hudScaleFor(settings.hudScale, viewport.value.w, viewport.value.h))
watch(hud, k => scene?.setHudScale(k))

const spriteFor = (cardId: string): SpriteInfo | null => {
  const w = (wiki.byId as Record<string, any>)[cardId]
  if (!w) {
    // objeto do Ambiente: o sprite da carta cuja arte ele usa
    const art = (ctl.card(cardId) as any)?.object ? (ctl.card(cardId) as any).art : null
    const look = art ? (wiki.cards as any[]).find(l => l.artPath === art) : null
    return look?.sprite ? { src: img(look.sprite.src), frames: look.sprite.frames, w: look.sprite.w, h: look.sprite.h } : null
  }
  if (w.sprite) return { src: img(w.sprite.src), frames: w.sprite.frames, w: w.sprite.w, h: w.sprite.h }
  return w.art ? { src: img(w.art), frames: 1, w: 16, h: 16 } : null
}

onMounted(async () => {
  scene = new BoardScene(host.value!, ctl, spriteFor)
  await scene.init()
  ctl.animationIdle = () => scene?.whenIdle() ?? Promise.resolve()
  scene.setHudScale(hud.value)
  if (import.meta.env.DEV) (window as any).__scene = scene
  window.addEventListener('keydown', onKey)
  document.addEventListener('fullscreenchange', onFullscreen)
  playMusic('match')
})
onBeforeUnmount(() => {
  playMusic('menu')
  window.removeEventListener('keydown', onKey)
  document.removeEventListener('fullscreenchange', onFullscreen)
  ctl.animationIdle = null
  scene?.destroy()
})
watch(() => [ctl.version.value, ctl.ui.mode, ctl.ui.creatureId, ctl.ui.handIndex], () => scene?.sync())

function onKey(e: KeyboardEvent): void {
  if ((e.target as HTMLElement)?.tagName?.match(/input|textarea|select/i)) return
  if (e.key === 'Escape') { ctl.clearSelection(); return }
  // Alvo Único com mais de um alvo: Enter lança com os alvos já escolhidos (menos que o limite)
  if (e.key === 'Enter' && ctl.ui.picks.length && ctl.pickLimit() !== null) { e.preventDefault(); ctl.confirmPicks(); return }
  if (e.key === 'Backspace' && ctl.ui.picks.length) { e.preventDefault(); ctl.undoPick(); return }
  if (e.key.toLowerCase() === 'd') { ctl.draw(); return }
  if (e.key === ' ') { e.preventDefault(); ctl.endTurn() }
}

// --- tela cheia do navegador ---
const fullscreen = ref(!!document.fullscreenElement)
const onFullscreen = () => { fullscreen.value = !!document.fullscreenElement }
function toggleFullscreen(): void {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.documentElement.requestFullscreen?.().catch(() => {})
}

// --- mão, baralho e cemitério ---
const hand = computed(() => {
  void ctl.version.value
  return ctl.me().hand.map((id, i) => ({ id, i, playable: !!ctl.card(id) && ctl.canPlay(ctl.card(id)!) }))
})
const deckCount = computed(() => { void ctl.version.value; return ctl.me().deck.length })

// --- compra: a carta vira sobre o Baralho e voa até a mão (DrawFlight) ---
/** Posições da mão com uma carta a caminho (escondidas até ela chegar). */
const arriving = ref(new Set<number>())
const flights = ref<{ key: number; id: string; i: number; from: Box; to: Box }[]>([])
let flightKey = 0
const boxOf = (el: Element): Box => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }
function launchFlight(id: string, i: number): void {
  const deck = document.querySelector('.cbm .pile.deck')
  const slot = document.querySelectorAll('.hud-tray .cbm-hand-card')[i]
  if (!deck || !slot || !deck.getBoundingClientRect().width) { arriving.value.delete(i); return }
  flights.value.push({ key: ++flightKey, id, i, from: boxOf(deck), to: boxOf(slot) })
}
function landed(key: number, i: number): void {
  flights.value = flights.value.filter(f => f.key !== key)
  arriving.value.delete(i)
}
// cartas novas no fim da mão (o resto igual) são compras: cada uma voa, uma depois da outra
watch(() => hand.value.map(c => c.id), async (now, before) => {
  if (!before || now.length <= before.length || !before.every((id, i) => now[i] === id)) return
  const fresh = now.slice(before.length).map((id, k) => ({ id, i: before.length + k }))
  for (const f of fresh) arriving.value.add(f.i)
  await nextTick()
  fresh.forEach((f, k) => window.setTimeout(() => launchFlight(f.id, f.i), k * 140))
})
/** Quantas cartas o oponente tem na mão (o verso de cada uma aparece abaixo do painel dele). */
const foeHand = computed(() => { void ctl.version.value; return ctl.state.getPlayer(ctl.opponent).hand.length })
// cartas da mão se sobrepõem só quando não cabem lado a lado. O espaço é medido na faixa de
// baixo inteira (largura fixa entre os painéis), não na mão: medir a mão realimentava a
// sobreposição e juntava todas as cartas.
const trayEl = ref<HTMLElement | null>(null)
const trayWidth = ref(0)
let handObserver: ResizeObserver | null = null
const CARD_W = 136
const overlap = computed(() => {
  const n = hand.value.length
  if (n < 2 || !trayWidth.value) return 6
  // clientWidth já vem na escala da própria faixa (o zoom de 60% do celular não entra na conta);
  // baralho e cemitério ficam fora dela, na coluna da direita
  const room = trayWidth.value
  return Math.min(6, Math.floor((room - n * CARD_W) / (n - 1)))
})
/** A mão do oponente se sobrepõe como a do jogador, na mesma largura. */
const foeOverlap = computed(() => {
  const n = foeHand.value
  if (n < 2 || !trayWidth.value) return 6
  return Math.min(6, Math.floor((trayWidth.value - n * CARD_W) / (n - 1)))
})
onMounted(() => {
  handObserver = new ResizeObserver(() => { trayWidth.value = trayEl.value?.clientWidth ?? 0 })
  if (trayEl.value) handObserver.observe(trayEl.value)
})
onBeforeUnmount(() => handObserver?.disconnect())
const myTurn = computed(() => { void ctl.version.value; return ctl.isMyTurn() })
const mustDraw = computed(() => { void ctl.version.value; return myTurn.value && !ctl.me().hasDrawnThisTurn && ctl.me().deck.length > 0 })
const mustDiscard = computed(() => { void ctl.version.value; return myTurn.value && ctl.me().excessCards() > 0 })
const selected = computed(() => { void ctl.version.value; return ctl.selectedHandCard() })
const over = computed(() => { void ctl.version.value; return ctl.state.isOver() })
/**
 * O resultado só aparece depois que todas as animações e efeitos acabam, e uma pausa depois disso
 * (Mestre › Configurações › Versus e resultado).
 */
const showResult = ref(false)
watch(over, async done => {
  if (!done) { showResult.value = false; return }
  // a fila do tabuleiro pode receber eventos novos enquanto esvazia: espera até ficar parada
  for (let i = 0; i < 50; i++) {
    await (scene?.whenIdle() ?? Promise.resolve())
    await new Promise(r => setTimeout(r, 120))
    if (!ctl.ui.animating && !ctl.ui.presenting && !ctl.ui.entrance) break
  }
  await new Promise(r => setTimeout(r, CONFIG.ui_result_delay))
  if (ctl.state.isOver()) showResult.value = true
}, { immediate: true })
/** Alvos já escolhidos num Alvo Único com mais de um alvo (o botão Confirmar aparece com 1 ou mais). */
const pickCount = computed(() => { void ctl.version.value; return ctl.pickLimit() !== null ? ctl.ui.picks.length : 0 })
const hint = computed(() => {
  void ctl.version.value
  if (over.value) return ''
  if (!myTurn.value && ctl.ui.mode !== 'choose') return 'Vez do oponente…'
  // Alvo Único com mais de um alvo: escolhe cada criatura e confirma
  const limit = ctl.pickLimit()
  // o invocador também pode ser o alvo: o avatar dele destaca e aceita o clique
  const summoner = ctl.summonerTargetable(1 - ctl.human) || ctl.summonerTargetable(ctl.human) ? ' Clique no avatar para mirar o invocador.' : ''
  if (limit === null && summoner && (ctl.ui.mode === 'spell' || ctl.ui.mode === 'choose')) return (ctl.ui.mode === 'spell' ? 'Escolha onde lançar a magia.' : 'Escolha o alvo (casas amarelas).') + summoner
  if (limit !== null) {
    const n = ctl.ui.picks.length
    const max = limit === Infinity ? 'quantos quiser' : `até ${limit}`
    if (ctl.pickCumulative()) return (n ? `${n} de ${max} golpe(s), o mesmo alvo pode repetir: Confirmar (ou Enter) lança já; Backspace desfaz.` : `Escolha ${max} golpes (o mesmo alvo pode repetir) e confirme.`) + summoner
    return n ? `${n} de ${max} alvo(s): Confirmar (ou Enter) lança já; escolha mais ou clique de novo para desmarcar.` : `Escolha de 1 ${limit === Infinity ? 'a quantos quiser' : `até ${limit}`} alvos e confirme.`
  }
  switch (ctl.ui.mode) {
    case 'choose': return 'Escolha onde soltar o efeito (casas amarelas); o cursor mostra a área.'
    case 'summon': return 'Escolha uma casa verde para invocar.'
    case 'spell': return 'Escolha onde lançar a magia.'
    case 'attach': return 'Escolha uma criatura sua.'
    case 'creature': return 'Botão direito na criatura: mover, atacar ou ataque direto.'
    case 'move': return 'Escolha uma casa azul para mover.'
    case 'attack': return 'Escolha um inimigo em vermelho.'
  }
  if (selected.value) return 'Botão direito na carta: jogar, Ritual ou descartar.'
  if (mustDraw.value) return 'Compre uma carta para começar o turno (D ou clique no baralho).'
  if (mustDiscard.value) return 'Mão cheia: escolha uma carta e descarte.'
  return 'Jogue cartas, mova e ataque. Espaço passa a vez.'
})
/** Ícones das ações da dica: invocar, mover e atacar. */
const hintIcons = computed(() => {
  void ctl.version.value
  if (over.value || !myTurn.value) return []
  if (ctl.ui.mode === 'summon') return ['Invocar']
  if (ctl.ui.mode === 'move') return ['Mover']
  if (ctl.ui.mode === 'attack') return ['Atacar']
  return []
})
// menu do botão direito: título e itens
const menuItems = computed(() => { void ctl.version.value; void ctl.ui.menu; return ctl.menuItems() })
const menuTitle = computed(() => {
  const m = ctl.ui.menu
  if (!m) return ''
  if (m.kind === 'hand') return selected.value?.display_name ?? ''
  return ctl.state.getCreature(m.id)?.card.display_name ?? ''
})
// toque longo numa carta da mão abre o menu (no celular não há botão direito)
let press: ReturnType<typeof setTimeout> | null = null
let pressed = false
function pressStart(e: PointerEvent, index: number): void {
  if (e.pointerType === 'mouse') return
  pressed = false
  press = setTimeout(() => { pressed = true; ctl.openHandMenu(index, e.clientX, e.clientY) }, 500)
}
function pressEnd(): void { if (press) clearTimeout(press); press = null }
function clickHand(index: number, e: MouseEvent): void {
  if (pressed) { pressed = false; return }
  ctl.pickHand(index, { x: e.clientX, y: e.clientY })
}

// no celular os painéis cobrem o tabuleiro: abrem só quando o jogador toca na aba
const narrowQuery = window.matchMedia('(max-width: 760px)')
const narrow = ref(narrowQuery.matches)
const onNarrow = () => { narrow.value = narrowQuery.matches }
narrowQuery.addEventListener('change', onNarrow)
onBeforeUnmount(() => narrowQuery.removeEventListener('change', onNarrow))

// --- inspetor: abre com uma criatura inspecionada ou uma carta escolhida; o jogador força ---
type Panel = 'auto' | 'open' | 'closed'
const insMode = ref<Panel>('auto')
const insContent = computed(() => !!ctl.ui.inspect)
const insVisible = computed(() => insMode.value === 'open' || (insMode.value === 'auto' && insContent.value && !narrow.value))
watch(() => ctl.ui.inspect, (now, before) => {
  // algo novo para ver reabre um inspetor fechado à mão
  if (now && (!before || JSON.stringify(now) !== JSON.stringify(before)) && insMode.value === 'closed') insMode.value = 'auto'
})
const toggleIns = () => { insMode.value = insVisible.value ? 'closed' : 'open' }

// --- registro: abre sozinho quando chega algo novo e recolhe depois; o jogador força ---
const logMode = ref<Panel>('auto')
const logPeek = ref(false)
let peekTimer: ReturnType<typeof setTimeout> | null = null
watch(() => ctl.log.length && ctl.log[0]?.id, () => {
  logPeek.value = true
  if (peekTimer) clearTimeout(peekTimer)
  peekTimer = setTimeout(() => { logPeek.value = false }, CONFIG.ui_log_peek)
})
const logVisible = computed(() => logMode.value === 'open' || (logMode.value === 'auto' && logPeek.value && !narrow.value))
const toggleLog = () => { logMode.value = logVisible.value ? 'closed' : 'open' }
const lastLine = computed(() => ctl.log[0]?.text ?? '')
</script>

<template>
  <div class="cbm" @contextmenu.prevent :style="{ '--hud': hud, '--peek': foeHand ? CONFIG.ui_foe_hand_peek / 100 : 0 }">
    <div ref="host" class="cbm-board"></div>

    <!-- topo: navegação e dica -->
    <div class="hud-corner">
      <button class="hud-icon" title="Sair para o menu" @click="emit('exit')"><Home :size="18" /></button>
      <button class="hud-icon" :title="fullscreen ? 'Sair da tela cheia' : 'Tela cheia'" @click="toggleFullscreen">
        <Minimize v-if="fullscreen" :size="18" /><Maximize v-else :size="18" />
      </button>
    </div>
    <!-- a mão do oponente: no topo, fora do tabuleiro como a do jogador, centrada no mesmo eixo, do mesmo
         tamanho, de cabeça para baixo e só uma parte à mostra (Mestre › Configurações › Mesa). Cada
         carta é um botão, para os efeitos que escolhem uma carta da mão do oponente (revelar). -->
    <div v-if="foeHand" class="hud-foe" :title="`${foeHand} carta${foeHand === 1 ? '' : 's'} na mão do oponente`">
      <div class="cbm-hand foe-hand" :style="{ '--overlap': foeOverlap + 'px'}">
        <button v-for="i in foeHand" :key="i" type="button" class="cbm-hand-card foe-card" :data-index="i - 1" :aria-label="`Carta ${i} da mão do oponente`">
          <CardBack :width="CARD_W" />
        </button>
      </div>
    </div>
    <div class="hud-hint" :class="{ mine: myTurn }"><GameIcon v-for="n in hintIcons" :key="n" :name="n" :size="16" />{{ hint }}</div>
    <button v-if="pickCount" class="hud-picks cb-btn primary" @click="ctl.confirmPicks()">Confirmar {{ pickCount }} {{ ctl.pickCumulative() ? 'golpe' : 'alvo' }}{{ pickCount === 1 ? '' : 's' }}</button>

    <!-- oponente e registro (direita) -->
    <div class="hud-right">
      <div class="hud-foe-row">
        <GravePile :ctl="ctl" :seat="ctl.opponent" />
        <SummonerPanel :ctl="ctl" :seat="ctl.opponent" />
      </div>
      <div class="hud-log" :class="{ open: logVisible }">
        <button class="hud-tab" :title="logVisible ? 'Recolher o registro' : 'Abrir o registro'" @click="toggleLog">
          <ScrollText :size="15" /><span>Registro</span><ChevronRight :size="15" class="hud-chev" />
        </button>
        <ol v-if="logVisible" class="cbm-log">
          <li v-for="l in ctl.log" :key="l.id" :class="'log-' + l.kind">{{ l.text }}</li>
        </ol>
        <p v-else-if="lastLine" class="hud-last">{{ lastLine }}</p>
      </div>
    </div>

    <!-- inspetor e você (esquerda) -->
    <div class="hud-left">
      <div class="hud-ins" :class="{ open: insVisible }">
        <button class="hud-tab" :title="insVisible ? 'Recolher o inspetor' : 'Abrir o inspetor'" @click="toggleIns">
          <PanelLeftClose v-if="insVisible" :size="15" /><PanelLeftOpen v-else :size="15" /><span>Inspetor</span>
        </button>
        <Inspector v-if="insVisible" :ctl="ctl" />
      </div>
      <div class="hud-me">
        <SummonerPanel :ctl="ctl" :seat="ctl.human" />
        <GravePile :ctl="ctl" :seat="ctl.human" />
      </div>
    </div>

    <!-- mão (centro, embaixo) -->
    <div class="hud-actions">
      <div class="cbm-actions">
        <button class="cb-btn primary" :disabled="!myTurn || mustDraw || ctl.ui.animating" @click="ctl.endTurn()"><SkipForward :size="16" /> Passar a vez <kbd>Espaço</kbd></button>
        <label class="cbm-auto"><input type="checkbox" v-model="ctl.ui.autoDraw" @change="settings.autoDraw = ctl.ui.autoDraw" /> Comprar automaticamente</label>
      </div>
    </div>
    <!-- baralho e cemitério: lado a lado, à direita da mão, abaixo do registro -->
    <div class="hud-piles">
      <button class="pile deck" :class="{ due: mustDraw }" :disabled="!mustDraw" :title="mustDraw ? 'Comprar (D)' : 'Baralho'" @click="ctl.draw()">
          <CardBack /><b>{{ deckCount }}</b><small>Baralho</small>
        </button>
    </div>
    <div ref="trayEl" class="hud-bottom">
      <div class="hud-tray">
        <div class="cbm-hand" :style="{ '--overlap': overlap + 'px' }">
          <button v-for="c in hand" :key="c.i + c.id" class="cbm-hand-card" :class="{ up: ctl.ui.handIndex === c.i, arriving: arriving.has(c.i) }"
            @click="clickHand(c.i, $event)" @contextmenu.prevent="ctl.openHandMenu(c.i, $event.clientX, $event.clientY)"
            @pointerdown="pressStart($event, c.i)" @pointerup="pressEnd" @pointerleave="pressEnd" @pointercancel="pressEnd">
            <GameCard :id="c.id" :playable="c.playable" :selected="ctl.ui.handIndex === c.i" />
          </button>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <DrawFlight v-for="f in flights" :key="f.key" :id="f.id" :from="f.from" :to="f.to" @done="landed(f.key, f.i)" />
    </Teleport>
    <TokenTip :ctl="ctl" />
    <ContextMenu v-if="ctl.ui.menu && menuItems.length" :key="ctl.ui.menu.kind + (ctl.ui.menu.kind === 'hand' ? ctl.ui.menu.index : ctl.ui.menu.id)"
      :x="ctl.ui.menu.x" :y="ctl.ui.menu.y" :title="menuTitle" :items="menuItems" @pick="(id: string) => ctl.chooseMenu(id)" @close="ctl.closeMenu()" />
    <transition name="cbm-fade"><div v-if="ctl.ui.toast" class="cbm-toast">{{ ctl.ui.toast }}</div></transition>
    <!-- carta invocada: apresentada no centro da tela, no desenho da mão, antes da Splash Art -->
    <transition name="cbm-present">
      <div v-if="ctl.ui.presenting" :key="ctl.ui.presenting.key" class="cbm-present" :style="{ '--present-scale': CONFIG.ui_card_present_scale, '--present-in': CONFIG.ui_card_present_in + 'ms', '--present-out': CONFIG.ui_card_present_out + 'ms', '--present-y': CONFIG.ui_card_present_y + 'vh' }">
        <div class="cbm-present-pos"><GameCard :id="ctl.ui.presenting.cardId" /></div>
      </div>
    </transition>
    <transition name="cbm-splash">
      <div v-if="ctl.ui.entrance" :key="ctl.ui.entrance.key" class="cbm-entrance">
        <img :src="img(ctl.ui.entrance.splash)" alt="" />
        <b>{{ ctl.card(ctl.ui.entrance.cardId)?.display_name }}</b>
      </div>
    </transition>
    <ResultPanel v-if="showResult" :ctl="ctl" @again="emit('restart')" @choose="emit('choose')" @exit="emit('exit')" />
  </div>
</template>

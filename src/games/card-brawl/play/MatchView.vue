<script setup lang="ts">
// Tela da partida: invocadores à esquerda, tabuleiro no centro, inspetor e registro à direita,
// mão embaixo. Atalhos: D compra, Espaço passa a vez, Esc cancela.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Layers, SkipForward, X, Trash2, Play, Droplet, ZoomIn, ZoomOut, Maximize2 } from 'lucide-vue-next'
import { playMusic } from './audio'
import { CardType, ClassEffect } from '../engine/enums'
import { cardType, isCreature, printedClassEffects } from '../engine/cards'
import { BoardScene, type SpriteInfo } from './BoardScene'
import { wiki } from '../data.js'
import { img } from '../data.js'
import GameCard from './GameCard.vue'
import SummonerPanel from './SummonerPanel.vue'
import Inspector from './Inspector.vue'
import ResultPanel from './ResultPanel.vue'
import { settings } from './store'
import type { MatchController } from './controller'

const props = defineProps<{ ctl: MatchController }>()
const emit = defineEmits<{ (e: 'restart'): void; (e: 'choose'): void; (e: 'exit'): void }>()
const ctl = props.ctl
const host = ref<HTMLElement | null>(null)
let scene: BoardScene | null = null

const spriteFor = (cardId: string): SpriteInfo | null => {
  const w = (wiki.byId as Record<string, any>)[cardId]
  if (!w) return null
  if (w.sprite) return { src: img(w.sprite.src), frames: w.sprite.frames, w: w.sprite.w, h: w.sprite.h }
  return w.art ? { src: img(w.art), frames: 1, w: 16, h: 16 } : null
}

onMounted(async () => {
  scene = new BoardScene(host.value!, ctl, spriteFor)
  await scene.init()
  window.addEventListener('keydown', onKey)
  playMusic('match')
})
onBeforeUnmount(() => {
  playMusic('menu')
  window.removeEventListener('keydown', onKey)
  scene?.destroy()
})
watch(() => [ctl.version.value, ctl.ui.mode, ctl.ui.creatureId, ctl.ui.handIndex], () => scene?.sync())

function onKey(e: KeyboardEvent): void {
  if ((e.target as HTMLElement)?.tagName?.match(/input|textarea|select/i)) return
  if (e.key === 'Escape') { ctl.clearSelection(); return }
  if (e.key.toLowerCase() === 'd') { ctl.draw(); return }
  if (e.key === ' ') { e.preventDefault(); ctl.endTurn() }
}

const hand = computed(() => {
  void ctl.version.value
  return ctl.me().hand.map((id, i) => ({ id, i, playable: !!ctl.card(id) && ctl.canPlay(ctl.card(id)!) }))
})
const oppHand = computed(() => { void ctl.version.value; return ctl.them().hand.length })
const myTurn = computed(() => { void ctl.version.value; return ctl.isMyTurn() })
const mustDraw = computed(() => { void ctl.version.value; return myTurn.value && !ctl.me().hasDrawnThisTurn && ctl.me().deck.length > 0 })
const mustDiscard = computed(() => { void ctl.version.value; return myTurn.value && ctl.me().excessCards() > 0 })
const selected = computed(() => { void ctl.version.value; return ctl.selectedHandCard() })
const canRitual = computed(() => isCreature(selected.value) && printedClassEffects(selected.value).includes(ClassEffect.RITUAL))
const over = computed(() => { void ctl.version.value; return ctl.state.isOver() })
const hint = computed(() => {
  void ctl.version.value
  if (over.value) return ''
  if (!myTurn.value) return 'Vez do oponente…'
  switch (ctl.ui.mode) {
    case 'choose': return 'Escolha o alvo do efeito (casas amarelas).'
    case 'summon': return 'Escolha uma casa verde para invocar.'
    case 'spell': return 'Escolha onde lançar a magia.'
    case 'attach': return 'Escolha uma criatura sua.'
    case 'play': return 'Clique em Jogar para pôr a carta em jogo.'
    case 'creature': return 'Azul: mover · Vermelho: atacar.'
  }
  if (mustDraw.value) return 'Compre uma carta para começar o turno (D).'
  if (mustDiscard.value) return 'Mão cheia: escolha uma carta e descarte.'
  return 'Jogue cartas, mova e ataque. Espaço passa a vez.'
})
const playLabel = computed(() => {
  const c = selected.value
  if (!c) return ''
  return cardType(c) === CardType.SCENARIO ? 'Pôr cenário' : cardType(c) === CardType.QUEST ? 'Aceitar missão' : ''
})
</script>

<template>
  <div class="cbm">
    <div class="cbm-left">
      <SummonerPanel :ctl="ctl" :seat="ctl.opponent" />
      <div class="cbm-opp-hand" :title="`${oppHand} cartas na mão do oponente`">
        <span v-for="n in oppHand" :key="n" class="cbm-back"></span>
      </div>
      <div class="cbm-spacer"></div>
      <SummonerPanel :ctl="ctl" :seat="ctl.human" />
      <label class="cbm-auto"><input type="checkbox" v-model="ctl.ui.autoDraw" @change="settings.autoDraw = ctl.ui.autoDraw" /> Comprar automaticamente</label>
    </div>

    <div class="cbm-center">
      <div class="cbm-hint" :class="{ mine: myTurn }">{{ hint }}</div>
      <div class="cbm-board-wrap">
        <div ref="host" class="cbm-board"></div>
        <div class="cbm-zoom">
          <button class="cb-btn ghost" title="Aproximar (roda do mouse ou pinça)" @click="scene?.setZoom(scene.zoom * 1.4)"><ZoomIn :size="16" /></button>
          <button class="cb-btn ghost" title="Afastar" @click="scene?.setZoom(scene.zoom / 1.4)"><ZoomOut :size="16" /></button>
          <button class="cb-btn ghost" title="Tabuleiro inteiro (duplo clique)" @click="scene?.resetCamera()"><Maximize2 :size="16" /></button>
        </div>
        <transition name="cbm-splash">
          <div v-if="ctl.ui.entrance" :key="ctl.ui.entrance.key" class="cbm-entrance">
            <img :src="img(ctl.ui.entrance.splash)" alt="" />
            <b>{{ ctl.card(ctl.ui.entrance.cardId)?.display_name }}</b>
          </div>
        </transition>
      </div>
      <transition name="cbm-fade"><div v-if="ctl.ui.toast" class="cbm-toast">{{ ctl.ui.toast }}</div></transition>
    </div>

    <div class="cbm-right">
      <Inspector :ctl="ctl" />
      <ol class="cbm-log">
        <li v-for="l in ctl.log" :key="l.id" :class="'log-' + l.kind">{{ l.text }}</li>
      </ol>
    </div>

    <div class="cbm-bottom">
      <div class="cbm-actions">
        <button class="cb-btn" :disabled="!mustDraw" @click="ctl.draw()"><Layers :size="16" /> Comprar <kbd>D</kbd></button>
        <button class="cb-btn primary" :disabled="!myTurn || mustDraw" @click="ctl.endTurn()"><SkipForward :size="16" /> Passar a vez <kbd>Espaço</kbd></button>
        <template v-if="selected && myTurn">
          <button v-if="playLabel" class="cb-btn" @click="ctl.playSelected()"><Play :size="16" /> {{ playLabel }}</button>
          <button v-if="canRitual" class="cb-btn" title="Paga o Nível com vida em vez de EXP" @click="ctl.ui.payWithHp = !ctl.ui.payWithHp" :class="{ on: ctl.ui.payWithHp }"><Droplet :size="16" /> {{ ctl.ui.payWithHp ? 'Pagando com vida' : 'Pagar com vida (Ritual)' }}</button>
          <button class="cb-btn" @click="ctl.discardSelected()"><Trash2 :size="16" /> Descartar</button>
          <button class="cb-btn ghost" @click="ctl.clearSelection()"><X :size="16" /> Cancelar <kbd>Esc</kbd></button>
        </template>
      </div>
      <div class="cbm-hand">
        <button v-for="c in hand" :key="c.i + c.id" class="cbm-hand-card" :class="{ up: ctl.ui.handIndex === c.i }" @click="ctl.pickHand(c.i)">
          <GameCard :id="c.id" :playable="c.playable" :selected="ctl.ui.handIndex === c.i" />
        </button>
      </div>
    </div>

    <ResultPanel v-if="over" :ctl="ctl" @again="emit('restart')" @choose="emit('choose')" @exit="emit('exit')" />
  </div>
</template>

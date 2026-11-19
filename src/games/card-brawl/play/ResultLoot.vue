<script setup lang="ts">
// Os ganhos do fim de jogo: primeiro o baú abre (pixelfx pickups/chest-open); depois cada ganho
// aparece um de cada vez, num carrossel — moedas (coin-spin), EXP de conta (xp-orb azul) e, na
// vitória com espólio, a carta vencida, que vira de costas para a frente.
import { computed, onBeforeUnmount, ref } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import PickupFx from './dungeon/PickupFx.vue'
import GameCard from './GameCard.vue'
import CountUp from './CountUp.vue'

const props = withDefaults(defineProps<{ coins: number; exp: number; spoils?: string | null; foe: string; delay?: number }>(), { spoils: null, delay: 0 })

/** Tempo de cada ganho na tela antes de passar ao próximo (ms). */
const SLIDE_MS = 1900
const XP_BLUE = '#4aa3ff'
/** Pixels de tela por pixel do efeito: os pickups são pequenos dentro do quadro deles. */
const PICKUP_SCALE = 3
// o baú (quadro de 176×112) e o orbe ocupam o quadro na largura; PickupFx desenha num quadrado
const CHEST_PX = 176 * PICKUP_SCALE
const XP_PX = 72 * PICKUP_SCALE

type Slide = { key: 'coins' | 'exp' | 'card' }
const slides = computed<Slide[]>(() => [{ key: 'coins' }, { key: 'exp' }, ...(props.spoils ? [{ key: 'card' as const }] : [])])

const phase = ref<'wait' | 'chest' | 'loot'>('wait')
const index = ref(0)
const dir = ref<1 | -1>(1)
let timer = 0
let auto = true

const startTimer = window.setTimeout(() => { phase.value = 'chest' }, props.delay)
function opened(): void {
  phase.value = 'loot'
  schedule()
}
function schedule(): void {
  window.clearTimeout(timer)
  if (!auto || index.value >= slides.value.length - 1) return
  timer = window.setTimeout(() => { dir.value = 1; index.value++; schedule() }, SLIDE_MS)
}
/** Navegar à mão para o carrossel automático. */
function go(to: number): void {
  if (to < 0 || to >= slides.value.length || to === index.value) return
  auto = false
  window.clearTimeout(timer)
  dir.value = to > index.value ? 1 : -1
  index.value = to
}
/** Clicar no baú pula a animação. */
function skip(): void { if (phase.value !== 'loot') { window.clearTimeout(startTimer); opened() } }
onBeforeUnmount(() => { window.clearTimeout(timer); window.clearTimeout(startTimer) })
</script>

<template>
  <div class="res-loot" @click="skip">
    <div v-if="phase !== 'loot'" class="res-loot-chest">
      <PickupFx v-if="phase === 'chest'" id="pickups/chest-open" :size="CHEST_PX" once @done="opened" />
    </div>
    <template v-else>
      <div class="res-loot-stage">
        <button class="res-loot-nav" :disabled="index === 0" aria-label="Anterior" @click.stop="go(index - 1)"><ChevronLeft :size="20" /></button>
        <Transition :name="dir > 0 ? 'loot-next' : 'loot-prev'" mode="out-in">
          <div v-if="slides[index].key === 'coins'" key="coins" class="res-loot-item">
            <PickupFx id="pickups/coin-spin" :size="56 * PICKUP_SCALE" />
            <b><CountUp :value="coins" prefix="+" /></b>
            <span>moedas</span>
          </div>
          <div v-else-if="slides[index].key === 'exp'" key="exp" class="res-loot-item">
            <PickupFx id="pickups/xp-orb" :tint="XP_BLUE" :size="XP_PX" />
            <b class="xp"><CountUp :value="exp" prefix="+" /></b>
            <span>EXP de conta</span>
          </div>
          <div v-else key="card" class="res-loot-item">
            <div class="res-loot-flip">
              <div class="res-loot-back"><img :src="'./games/card-brawl-web/emblem-pixel.png'" alt="" /></div>
              <div class="res-loot-front"><GameCard :id="spoils!" :playable="true" /></div>
            </div>
            <span>Espólio: uma carta do baralho de {{ foe }}</span>
          </div>
        </Transition>
        <button class="res-loot-nav" :disabled="index === slides.length - 1" aria-label="Próximo" @click.stop="go(index + 1)"><ChevronRight :size="20" /></button>
      </div>
      <div class="res-loot-dots">
        <button v-for="(s, i) in slides" :key="s.key" :class="{ on: i === index }" :aria-label="'Ganho ' + (i + 1)" @click.stop="go(i)"></button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.res-loot { margin-top: 8px; display: flex; flex-direction: column; align-items: center; gap: 8px; min-height: 250px; justify-content: center; }
.res-loot-chest { width: 528px; height: 336px; margin: 0 -60px; display: grid; place-items: center; overflow: hidden; cursor: pointer; }
.res-loot-stage { display: flex; align-items: center; gap: 14px; }
.res-loot-item { width: 240px; min-height: 250px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font: 600 14px var(--font-ui); color: var(--ink-2); text-align: center; }
.res-loot-item b { font: 40px/1 var(--font-display); color: var(--ink); }
.res-loot-item b.xp { color: #6db8ff; }
.res-loot-nav { width: 32px; height: 32px; display: grid; place-items: center; background: #0f1218; border: 1px solid var(--line-2); border-radius: 3px; color: var(--ink-2); cursor: pointer; }
.res-loot-nav:disabled { opacity: .25; cursor: default; }
.res-loot-dots { display: flex; gap: 6px; }
.res-loot-dots button { width: 8px; height: 8px; padding: 0; border-radius: 50%; border: 0; background: var(--line-2); cursor: pointer; }
.res-loot-dots button.on { background: var(--cb); }

/* a carta vencida: começa de costas e vira */
.res-loot-flip { position: relative; perspective: 900px; transform-style: preserve-3d; animation: loot-flip .9s .25s cubic-bezier(.3, .7, .3, 1) both; }
.res-loot-back, .res-loot-front { backface-visibility: hidden; }
.res-loot-back { position: absolute; inset: 0; display: grid; place-items: center; background: repeating-linear-gradient(45deg, #1a1f29 0 8px, #141821 8px 16px); border: 2px solid var(--line-2); border-radius: 6px; transform: rotateY(180deg); }
.res-loot-back img { width: 56%; image-rendering: pixelated; }
@keyframes loot-flip { from { transform: rotateY(180deg) scale(.9); } to { transform: rotateY(0) scale(1); } }

.loot-next-enter-active, .loot-next-leave-active, .loot-prev-enter-active, .loot-prev-leave-active { transition: transform .28s ease, opacity .28s ease; }
.loot-next-enter-from, .loot-prev-leave-to { transform: translateX(40px); opacity: 0; }
.loot-next-leave-to, .loot-prev-enter-from { transform: translateX(-40px); opacity: 0; }
</style>

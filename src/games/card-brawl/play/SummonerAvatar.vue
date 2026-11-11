<script setup lang="ts">
// Avatar do invocador no painel da partida: o sprite animado da carta escolhida. Golpes e curas
// no invocador acontecem aqui: a folha de efeito toca por cima (uma vez) e a marca com ícone e
// valor aparece enquanto o avatar escurece.
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { CONFIG } from '../engine/config'
import SpriteAnim from '../SpriteAnim.vue'
import GameIcon from '../GameIcon.vue'
import { avatarSprite, fitAvatar } from './avatar'
import type { SummonerFx } from './controller'

const props = withDefaults(defineProps<{ cardId: string | null; fx: SummonerFx | null; size?: number }>(), { size: 56 })
const sprite = computed(() => avatarSprite(props.cardId))
const FRAME = 64

const canvas = ref<HTMLCanvasElement | null>(null)
const playing = ref(false)
const badge = ref<SummonerFx['badge'] | null>(null)
let timer: ReturnType<typeof setInterval> | null = null
let badgeTimer: ReturnType<typeof setTimeout> | null = null

function stop(): void { if (timer) clearInterval(timer); timer = null; playing.value = false }

/** Toca uma linha da folha uma vez no canvas por cima do avatar. */
function play(src: string, row: number, fps: number): void {
  stop()
  const img = new Image()
  img.onload = () => {
    const c = canvas.value
    if (!c) return
    const ctx = c.getContext('2d')!
    ctx.imageSmoothingEnabled = false
    const frames = Math.max(1, Math.floor(img.width / FRAME))
    let f = 0
    playing.value = true
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height)
      if (f >= frames) { stop(); return }
      ctx.drawImage(img, f * FRAME, row * FRAME, FRAME, FRAME, 0, 0, c.width, c.height)
      f++
    }
    draw()
    timer = setInterval(draw, 1000 / Math.max(1, fps))
  }
  img.src = src
}

watch(() => props.fx?.key, () => {
  const fx = props.fx
  if (!fx) return
  if (fx.src) play(fx.src, fx.row ?? 0, fx.fps ?? CONFIG.anim_fps)
  if (fx.badge) {
    badge.value = fx.badge
    if (badgeTimer) clearTimeout(badgeTimer)
    badgeTimer = setTimeout(() => { badge.value = null }, CONFIG.anim_badge)
  }
})
onBeforeUnmount(() => { stop(); if (badgeTimer) clearTimeout(badgeTimer) })
</script>

<template>
  <span class="sa" :class="{ dim: !!badge }" :style="{ width: size + 'px', height: size + 'px', '--badge-ms': CONFIG.anim_badge + 'ms', '--dim': CONFIG.anim_badge_dim }">
    <SpriteAnim v-if="sprite" :sprite="sprite" :scale="fitAvatar(sprite, size - 6)" />
    <canvas v-show="playing" ref="canvas" class="sa-fx" :width="size * 2" :height="size * 2"></canvas>
    <span v-if="badge" :key="fx?.key" class="sa-badge" :class="badge.tone">
      <GameIcon :name="badge.icon" :size="Math.round(size * 0.36)" /><b v-if="badge.text">{{ badge.text }}</b>
    </span>
  </span>
</template>

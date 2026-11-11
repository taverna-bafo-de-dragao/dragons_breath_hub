<script setup lang="ts">
// O popup das partes da carta, por cima de tudo (fora do recorte das cartas).
import { computed } from 'vue'
import GameIcon from '../GameIcon.vue'
import { tipState } from './tip'

const style = computed(() => {
  // acima do item; perto do topo da tela, abaixo
  const above = tipState.y > 140
  const x = Math.max(150, Math.min(window.innerWidth - 150, tipState.x))
  return above
    ? { left: x + 'px', top: tipState.y - 8 + 'px', transform: 'translate(-50%, -100%)' }
    : { left: x + 'px', top: tipState.y + 30 + 'px', transform: 'translate(-50%, 0)' }
})
</script>

<template>
  <Teleport to="body">
    <div v-if="tipState.visible && tipState.content" class="card-tip" :style="style">
      <div class="card-tip-head">
        <GameIcon v-if="tipState.content.icon" :name="tipState.content.icon" :color="tipState.content.color" :size="20" />
        <b>{{ tipState.content.title }}</b>
      </div>
      <p v-if="tipState.content.text">{{ tipState.content.text }}</p>
    </div>
  </Teleport>
</template>

<style>
.card-tip { position: fixed; z-index: 1000; max-width: 280px; padding: 8px 10px; background: #0d1016; border: 1px solid #2c323d; border-top: 2px solid #8be04e; border-radius: 4px; box-shadow: 4px 4px 0 #000; pointer-events: none; color: #c9ced8; font: 500 13px/1.35 "Barlow Condensed", "Arial Narrow", sans-serif; }
.card-tip-head { display: flex; align-items: center; gap: 6px; }
.card-tip-head b { font: 700 15px "Barlow Condensed", sans-serif; color: #fff; letter-spacing: .3px; }
.card-tip p { margin: 4px 0 0; white-space: pre-line; }
</style>

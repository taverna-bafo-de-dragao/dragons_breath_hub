<script setup lang="ts">
// Menu flutuante do botão direito (ou toque longo): as ações de uma carta da mão ou de um token.
// Aparece junto do ponteiro, sem sair da tela; fecha com Esc, clique fora ou depois de escolher.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import GameIcon from '../GameIcon.vue'
import type { MenuItem } from './controller'

const props = defineProps<{ x: number; y: number; title: string; items: MenuItem[] }>()
const emit = defineEmits<{ (e: 'pick', id: string): void; (e: 'close'): void }>()

const el = ref<HTMLElement | null>(null)
const pos = ref({ left: props.x, top: props.y })
async function place(): Promise<void> {
  await nextTick()
  const box = el.value?.getBoundingClientRect()
  const w = box?.width ?? 200, h = box?.height ?? 160
  pos.value = { left: Math.max(6, Math.min(props.x, window.innerWidth - w - 6)), top: Math.max(6, Math.min(props.y, window.innerHeight - h - 6)) }
}
watch(() => [props.x, props.y, props.items.length], place)

// clique fora fecha; na carta ou no tabuleiro, quem decide é o controlador (o segundo clique reabre)
const onDown = (e: PointerEvent) => {
  const t = e.target as Element
  if (!el.value || el.value.contains(t)) return
  if (t.closest?.('.cbm-hand-card, .cbm-board')) return
  emit('close')
}
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); emit('close') } }
onMounted(() => {
  void place()
  // no próximo quadro: o clique que abriu o menu não pode fechá-lo
  setTimeout(() => window.addEventListener('pointerdown', onDown, true))
  window.addEventListener('keydown', onKey, true)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', onDown, true)
  window.removeEventListener('keydown', onKey, true)
})
const style = computed(() => ({ left: pos.value.left + 'px', top: pos.value.top + 'px' }))
</script>

<template>
  <div ref="el" class="ctx" :style="style" role="menu" @contextmenu.prevent>
    <b class="ctx-title">{{ title }}</b>
    <button v-for="it in items" :key="it.id" class="ctx-item" :class="{ danger: it.danger }" role="menuitem" :disabled="it.disabled" :title="it.hint || ''" @click="emit('pick', it.id)">
      <GameIcon :name="it.icon" :size="16" />
      <span>{{ it.label }}<small v-if="it.disabled && it.hint">{{ it.hint }}</small></span>
    </button>
  </div>
</template>

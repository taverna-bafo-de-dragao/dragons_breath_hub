<script setup>
// Seletor com ícone: cada opção mostra só o seu ícone e o nome, na sua cor (sem custo nem descrição).
// options: [{ value, label, icon, color, disabled }] ou, para grupos, [{ group: 'Título' }, ...opções]
import { ref, computed, onBeforeUnmount } from 'vue'
import MdiIcon from '../../../components/MdiIcon.vue'

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  options: { type: Array, required: true },
  placeholder: { type: String, default: 'Escolha…' },
  label: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])
const open = ref(false)
const root = ref(null)
const cur = computed(() => props.options.find(o => !o.group && o.value === props.modelValue) || null)

function close(e) { if (!root.value?.contains(e.target)) open.value = false }
function toggle() {
  open.value = !open.value
  if (open.value) setTimeout(() => document.addEventListener('pointerdown', close), 0)
  else document.removeEventListener('pointerdown', close)
}
function pick(o) {
  if (o.disabled) return
  emit('update:modelValue', o.value)
  open.value = false
  document.removeEventListener('pointerdown', close)
}
onBeforeUnmount(() => document.removeEventListener('pointerdown', close))
</script>

<template>
  <div ref="root" class="hp-pick" :class="{ open }" @keydown.esc="open = false">
    <button type="button" class="hp-pick-btn" :aria-label="label" :aria-expanded="open" @click="toggle">
      <template v-if="cur"><MdiIcon :name="cur.icon" :size="18" :style="{ color: cur.color }" /><span :style="{ color: cur.color }">{{ cur.label }}</span></template>
      <span v-else class="hp-pick-ph">{{ placeholder }}</span>
      <MdiIcon name="chevron-down" :size="16" class="hp-pick-chev" />
    </button>
    <ul v-if="open" class="hp-pick-list" role="listbox" :aria-label="label">
      <template v-for="(o, i) in options" :key="o.group ? 'g' + i : o.value">
        <li v-if="o.group" class="hp-pick-group">{{ o.group }}</li>
        <li v-else>
          <button type="button" role="option" :aria-selected="o.value === modelValue" :class="{ on: o.value === modelValue }" :disabled="o.disabled" @click="pick(o)">
            <MdiIcon :name="o.icon" :size="18" :style="{ color: o.color }" /><span :style="{ color: o.color }">{{ o.label }}</span>
          </button>
        </li>
      </template>
    </ul>
  </div>
</template>

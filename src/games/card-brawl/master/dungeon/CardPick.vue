<script setup lang="ts">
// Escolhe uma carta pelo nome (com sugestões); só cartas do tipo pedido, quando houver um.
import { computed, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'
import { CARDS } from '../../play/setup'
import { cardType } from '../../engine/cards'

const props = defineProps<{ modelValue: string | null; type?: number; placeholder?: string }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: string | null): void }>()
const listId = `cardpick-${Math.random().toString(36).slice(2)}`
const options = computed(() => CARDS.all().filter(c => props.type === undefined || cardType(c) === props.type)
  .map(c => ({ id: c.id, name: c.display_name })).sort((a, b) => a.name.localeCompare(b.name)))
const nameOf = (id: string | null) => (id ? CARDS.get(id)?.display_name ?? id : '')
const text = ref(nameOf(props.modelValue))
watch(() => props.modelValue, v => { text.value = nameOf(v) })
const invalid = ref(false)
function commit(): void {
  const t = text.value.trim()
  if (!t) { invalid.value = false; emit('update:modelValue', null); return }
  const hit = options.value.find(o => o.name.toLowerCase() === t.toLowerCase() || o.id === t)
  invalid.value = !hit
  if (hit) { emit('update:modelValue', hit.id); text.value = hit.name }
}
const clear = () => { text.value = ''; commit() }
</script>

<template>
  <span class="cpk" :class="{ bad: invalid }">
    <input v-model="text" type="text" :list="listId" :placeholder="placeholder ?? 'Nome da carta (vazio = nenhuma)'" @change="commit" @keydown.enter.prevent="commit" />
    <button v-if="modelValue" type="button" title="Nenhuma" @click="clear"><X :size="13" /></button>
    <datalist :id="listId"><option v-for="o in options" :key="o.id" :value="o.name" /></datalist>
  </span>
</template>

<style scoped>
.cpk { display: flex; gap: 4px; align-items: center; }
.cpk input { flex: 1; min-width: 0; }
.cpk.bad input { border-color: #ff8a7e !important; }
.cpk button { width: 26px; height: 26px; display: grid; place-items: center; background: none; border: 1px solid var(--line-2); border-radius: 3px; color: var(--ink-2); cursor: pointer; flex: none; }
</style>

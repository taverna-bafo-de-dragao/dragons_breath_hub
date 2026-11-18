<script setup lang="ts">
// Formulário de uma Sala: forma, faixa de raio, o que ela pode esconder (com peso) e o chão.
import { computed, watch } from 'vue'
import { Square, Dices } from 'lucide-vue-next'
import { ROOM_SHAPES, roomShape, type RoomDef } from '../../dungeon/data'

const props = defineProps<{ rec: RoomDef }>()
const r = props.rec
const shape = computed(() => roomShape(r.shape))
// trocar a forma traz o raio para dentro da faixa dela
watch(() => r.shape, () => {
  const s = shape.value
  if (!s) return
  r.radius_min = Math.min(Math.max(r.radius_min, s.min), s.max)
  r.radius_max = Math.min(Math.max(r.radius_max, r.radius_min), s.max)
})
const CONTENTS: { key: keyof RoomDef['contents']; label: string }[] = [
  { key: 'empty', label: 'Vazia' }, { key: 'item', label: 'Item' }, { key: 'group', label: 'Grupo de Inimigos' }, { key: 'summoner', label: 'Invocador' },
]
const total = computed(() => CONTENTS.reduce((n, c) => n + (Number(r.contents[c.key]) || 0), 0))
const pct = (k: keyof RoomDef['contents']) => (total.value > 0 ? Math.round((Number(r.contents[k]) / total.value) * 100) : 0)
</script>

<template>
  <section class="mst-box">
    <h3><Square :size="18" /> Sala</h3>
    <div class="mgrid">
      <label class="mf"><span class="mf-label">Nome</span><input v-model="r.name" type="text" /></label>
      <label class="mf"><span class="mf-label">Forma</span>
        <select v-model.number="r.shape"><option v-for="s in ROOM_SHAPES" :key="s.shape" :value="s.shape">{{ s.label }} (raio {{ s.min }} a {{ s.max }})</option></select>
      </label>
      <label class="mf"><span class="mf-label">Raio mínimo</span><input v-model.number="r.radius_min" type="number" :min="shape?.min" :max="shape?.max" /></label>
      <label class="mf"><span class="mf-label">Raio máximo</span><input v-model.number="r.radius_max" type="number" :min="shape?.min" :max="shape?.max" /></label>
      <label class="mf"><span class="mf-label">Peso <small>· quando a Masmorra não tem tabela própria</small></span><input v-model.number="r.weight" type="number" min="0.1" step="0.5" /></label>
      <label class="mf"><span class="mf-label">Chão <small>· textura, opcional</small></span><input type="text" :value="r.floor ?? ''" placeholder="Nenhuma" @change="r.floor = ($event.target as HTMLInputElement).value.trim() || null" /></label>
    </div>
  </section>
  <section class="mst-box">
    <h3><Dices :size="18" /> O que pode esconder <small>peso de cada conteúdo; os totais da Masmorra limitam grupos, invocadores e itens</small></h3>
    <div class="mgrid">
      <label v-for="c in CONTENTS" :key="c.key" class="mf">
        <span class="mf-label">{{ c.label }} <small>· {{ pct(c.key) }}%</small></span>
        <input v-model.number="r.contents[c.key]" type="number" min="0" step="0.5" />
      </label>
    </div>
  </section>
</template>

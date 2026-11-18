<script setup lang="ts">
// Prévia do mapa de uma Masmorra no Mestre: gera com uma seed (digitável, para repetir um mapa) e
// desenha salas, corredores, portas trancadas e o conteúdo de cada sala.
import { computed, ref } from 'vue'
import { Shuffle } from 'lucide-vue-next'
import type { DungeonData, DungeonDef } from '../../dungeon/data'
import { generateDungeon, type RoomContent } from '../../dungeon/generator'

const props = defineProps<{ dungeon: DungeonDef; data: DungeonData }>()
const seed = ref(1)
const map = computed(() => generateDungeon(props.dungeon, props.data, seed.value || 1))
const reroll = () => { seed.value = Math.floor(Math.random() * 999999) + 1 }

const COLORS: Record<RoomContent['kind'], string> = {
  entrance: '#8be04e', boss: '#ff5a4f', empty: '#3a4150', item: '#4fb7ff', key: '#f2c230', group: '#c46bff', summoner: '#ff9f43',
}
const LABELS: Record<RoomContent['kind'], string> = {
  entrance: 'Entrada', boss: 'Chefe', empty: 'Vazia', item: 'Item', key: 'Chave', group: 'Grupo', summoner: 'Invocador',
}
const roomColor = (c: RoomContent) => (c.kind === 'key' ? props.data.keys[c.key]?.color ?? COLORS.key : COLORS[c.kind])
const view = computed(() => {
  const b = map.value.bounds
  return `${b.minX - 1} ${b.minY - 1} ${b.maxX - b.minX + 3} ${b.maxY - b.minY + 3}`
})
const counts = computed(() => {
  const out: Partial<Record<RoomContent['kind'], number>> = {}
  for (const r of map.value.rooms) out[r.content.kind] = (out[r.content.kind] ?? 0) + 1
  return out
})
const locked = computed(() => map.value.doors.filter(d => d.lock).length)
const title = (c: RoomContent) => {
  switch (c.kind) {
    case 'item': return `Item: ${props.data.items[c.item]?.name ?? c.item}`
    case 'key': return `Chave de ${props.data.keys[c.key]?.name ?? c.key}`
    case 'group': return `Grupo: ${props.data.groups[c.group]?.name ?? c.group}`
    default: return LABELS[c.kind]
  }
}
</script>

<template>
  <section class="mst-box mp">
    <h3>Prévia do mapa</h3>
    <div class="mp-seed">
      <label>Seed <input v-model.number="seed" type="number" min="1" /></label>
      <button class="cb-btn" type="button" title="Outra seed" @click="reroll"><Shuffle :size="14" /></button>
    </div>
    <svg v-if="map.rooms.length" :viewBox="view" class="mp-svg" aria-label="Mapa gerado">
      <g v-for="d in map.doors" :key="'d' + d.index">
        <rect v-for="(c, i) in d.cells" :key="i" :x="c.x" :y="c.y" width="1" height="1"
          :fill="d.lock ? data.keys[d.lock]?.color ?? '#fff' : d.extra ? '#56606f' : '#6d7787'" />
      </g>
      <g v-for="r in map.rooms" :key="'r' + r.index">
        <title>{{ title(r.content) }} · {{ data.rooms[r.def]?.name ?? r.def }}, raio {{ r.radius }}</title>
        <rect v-for="(c, i) in r.cells" :key="i" :x="c.x + 0.05" :y="c.y + 0.05" width="0.9" height="0.9" :fill="roomColor(r.content)" />
      </g>
    </svg>
    <p v-else class="ms-note">Nenhuma sala gerada.</p>
    <ul class="mp-legend">
      <li v-for="(n, kind) in counts" :key="kind"><i :style="{ background: COLORS[kind as RoomContent['kind']] }"></i>{{ LABELS[kind as RoomContent['kind']] }} {{ n }}</li>
      <li v-if="locked"><i class="mp-lock"></i>{{ locked }} porta(s) trancada(s)</li>
    </ul>
    <small class="ms-note">{{ map.rooms.length }} salas · {{ map.doors.length }} corredores</small>
    <ul v-if="map.notes.length" class="mst-issues"><li v-for="n in map.notes" :key="n" class="aviso">{{ n }}</li></ul>
  </section>
</template>

<style scoped>
.mp { display: flex; flex-direction: column; gap: 8px; }
.mp h3 { margin-bottom: 0; }
.mp-seed { display: flex; align-items: center; gap: 6px; }
.mp-seed label { flex: 1; display: flex; align-items: center; gap: 6px; font: 600 11px var(--font-ui); color: var(--ink-3); text-transform: uppercase; }
.mp-seed input { flex: 1; min-width: 0; height: 28px; background: #0b0d11; color: var(--ink); border: 1px solid var(--line-2); border-radius: 3px; padding: 0 6px; font: 500 13px var(--font-ui); }
.mp-svg { width: 100%; height: auto; max-height: 340px; background: #0b0d11; border: 1px solid var(--line-2); border-radius: 3px; }
.mp-legend { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 4px 10px; font: 600 12px var(--font-ui); color: var(--ink-2); }
.mp-legend i { display: inline-block; width: 10px; height: 10px; margin-right: 4px; vertical-align: -1px; }
.mp-lock { background: linear-gradient(90deg, #cd7f32, #c0c0c0, #ffd700); }
</style>

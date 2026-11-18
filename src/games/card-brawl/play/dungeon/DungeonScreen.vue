<script setup lang="ts">
// Modo Masmorra (#/jogos/card-brawl/jogar/masmorra): sem incursão, escolhe a Masmorra e o baralho
// (fica o mesmo até o fim, decisão D5) e entra; com uma incursão salva, volta direto a ela.
// O mapa não é salvo: sai da seed com os dados em uso (DUNGEON).
import { computed, ref, shallowRef } from 'vue'
import { Castle, Lock, ArrowRight, Layers } from 'lucide-vue-next'
import { CONFIG } from '../../engine/config'
import { ELEMENT_LABELS } from '../../engine/enums'
import { STARTER_DECK_NAME } from '../../engine/economy/progress'
import { DUNGEON, type DungeonDef } from '../../dungeon/data'
import { generateDungeon } from '../../dungeon/generator'
import { flee, loadRun, newRun, saveRun, type RunEvent, type RunState } from '../../dungeon/run'
import { settings, useProgress } from '../store'
import { playerAvatar } from '../avatar'
import ScreenHead from '../ScreenHead.vue'
import GameIcon from '../../GameIcon.vue'
import ExplorationView from './ExplorationView.vue'

const emit = defineEmits<{ (e: 'back'): void }>()
const progress = useProgress()
const store = (() => { try { return window.localStorage } catch { return null } })()

// incursão salva (só a que ainda está em andamento e cuja Masmorra ainda existe)
const saved = store ? loadRun(store) : null
const run = shallowRef<RunState | null>(saved && saved.status === 'active' && DUNGEON.dungeons[saved.dungeon] ? saved : null)
const ended = ref<RunState | null>(null)
const map = computed(() => {
  const r = run.value
  const d = r ? DUNGEON.dungeons[r.dungeon] : null
  return r && d ? generateDungeon(d, DUNGEON, r.seed) : null
})

// --- escolha ---
const level = computed(() => { void progress.revision; return progress.accountLevel() })
const done = (): string[] => { try { return JSON.parse(store?.getItem('card-brawl/masmorra-feitas') ?? '[]') } catch { return [] } }
const list = computed(() => Object.values(DUNGEON.dungeons).map(d => {
  const needsLevel = level.value < d.requires.level
  const needsDungeon = !!d.requires.dungeon && !done().includes(d.requires.dungeon)
  const lock = needsLevel ? `Nível de conta ${d.requires.level}` : needsDungeon ? `Concluir ${DUNGEON.dungeons[d.requires.dungeon!]?.name ?? d.requires.dungeon}` : ''
  return { d, lock }
}))
const pick = ref<string>(list.value.find(x => !x.lock)?.d.id ?? '')
const deckNames = computed(() => { void progress.revision; return progress.deckNames().filter(n => !progress.validateOwned(progress.getDeck(n)).length) })
const deck = ref(settings.lastDeck && deckNames.value.includes(settings.lastDeck) ? settings.lastDeck : deckNames.value.includes(STARTER_DECK_NAME) ? STARTER_DECK_NAME : deckNames.value[0] ?? '')

function enter(): void {
  const d: DungeonDef | undefined = DUNGEON.dungeons[pick.value]
  if (!d || !deck.value) return
  const seed = (Math.floor(Math.random() * 0x7fffffff) >>> 0) || 1
  const m = generateDungeon(d, DUNGEON, seed)
  if (!m.rooms.length) { alert('Esta Masmorra não tem salas para sortear.'); return }
  settings.lastDeck = deck.value
  ended.value = null
  run.value = newRun(m, deck.value, CONFIG.starting_hp)
  if (store) saveRun(run.value, store)
}

// --- exploração ---
function update(next: RunState, events: RunEvent[]): void {
  for (const e of events) if (e.kind === 'pickup' && e.coins) { progress.earn(e.coins); progress.save() }
  run.value = next
  if (store) saveRun(next, store)
}
function doFlee(): void {
  if (!run.value) return
  ended.value = flee(run.value)
  run.value = null
  if (store) saveRun(null, store)
}
</script>

<template>
  <ExplorationView v-if="run && map" :run="run" :map="map" :data="DUNGEON" :dungeon="DUNGEON.dungeons[run.dungeon]" :avatar="playerAvatar(progress)"
    @update="update" @flee="doFlee" @leave="emit('back')" />
  <div v-else class="ms dgs">
    <ScreenHead title="Masmorra" kicker="Incursão" @back="emit('back')" />
    <p v-if="ended" class="ms-notice">Você fugiu de {{ DUNGEON.dungeons[ended.dungeon]?.name ?? 'uma Masmorra' }} com {{ ended.coins }} moeda(s). As chaves e os bônus ficaram para trás.</p>
    <p class="ms-note">Escolha uma Masmorra e o baralho. O baralho fica o mesmo até o fim da incursão, e o PV não volta entre as batalhas.</p>
    <ul class="dgs-list">
      <li v-for="x in list" :key="x.d.id">
        <button class="dgs-card" :class="{ on: pick === x.d.id, locked: !!x.lock }" :disabled="!!x.lock" @click="pick = x.d.id">
          <span class="dgs-icon"><Castle v-if="!x.lock" :size="30" /><Lock v-else :size="26" /></span>
          <span class="dgs-body">
            <b>{{ x.d.name }}</b>
            <small><GameIcon :name="ELEMENT_LABELS[x.d.element]" :size="13" /> {{ ELEMENT_LABELS[x.d.element] }} · {{ x.d.rooms_min }} a {{ x.d.rooms_max }} salas</small>
            <em v-if="x.lock">Exige: {{ x.lock }}</em>
            <span v-else-if="x.d.intro" class="dgs-intro">{{ x.d.intro }}</span>
          </span>
        </button>
      </li>
    </ul>
    <p v-if="!list.length" class="ms-note">Nenhuma Masmorra ainda. Crie uma no Mestre.</p>
    <div class="dgs-go">
      <label class="dgs-deck"><Layers :size="16" /> Baralho
        <select v-model="deck"><option v-for="n in deckNames" :key="n" :value="n">{{ n }}</option></select>
      </label>
      <button class="cb-btn primary" :disabled="!pick || !deck" @click="enter">Entrar <ArrowRight :size="16" /></button>
    </div>
  </div>
</template>

<style scoped>
.dgs-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 10px; }
.dgs-card { width: 100%; display: flex; gap: 12px; align-items: flex-start; text-align: left; padding: 14px; background: var(--panel); color: var(--ink-2); border: 1px solid var(--line); border-left: 4px solid var(--line-2); border-radius: 4px; cursor: pointer; font: inherit; }
.dgs-card:hover:not(:disabled), .dgs-card.on { border-color: var(--cb); }
.dgs-card.on { background: color-mix(in srgb, var(--cb) 10%, var(--panel)); }
.dgs-card.locked { opacity: .55; cursor: not-allowed; }
.dgs-icon { color: var(--cb); flex: none; }
.dgs-card.locked .dgs-icon { color: var(--ink-3); }
.dgs-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.dgs-body b { font: 26px/1 var(--font-display); color: var(--ink); letter-spacing: .8px; font-weight: 400; }
.dgs-body small { display: inline-flex; align-items: center; gap: 4px; font: 600 12px var(--font-ui); color: var(--ink-3); }
.dgs-body em { font: 600 12px var(--font-ui); color: #f2c230; font-style: normal; }
.dgs-intro { font: 500 13px/1.4 var(--font-ui); color: var(--ink-2); }
.dgs-go { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; justify-content: flex-end; }
.dgs-deck { display: inline-flex; align-items: center; gap: 8px; font: 600 14px var(--font-ui); color: var(--ink-2); }
.dgs-deck select { height: 34px; min-width: 200px; background: var(--panel); color: var(--ink); border: 1px solid var(--line-2); border-radius: 3px; font: 500 14px var(--font-ui); }
</style>

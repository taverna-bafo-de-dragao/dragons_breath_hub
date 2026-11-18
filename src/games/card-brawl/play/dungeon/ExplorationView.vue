<script setup lang="ts">
// Exploração da Masmorra (docs/MASMORRA.md, seção 8): o mapa com névoa (só as salas visitadas e os
// corredores que saem delas), o sprite do jogador, os itens e inimigos das salas, as portas trancadas
// na cor da chave e o HUD (PV, chaves, bônus, moedas, Fugir). Anda com WASD, setas ou o direcional.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Heart, Coins, Sparkles, LogOut, DoorOpen, Crown, Skull, Swords, KeyRound, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, X, Zap, Menu as MenuIcon } from 'lucide-vue-next'
import { wiki } from '../../data.js'
import { ELEMENT_LABELS } from '../../engine/enums'
import { PROFILES } from '../../engine/ai/personality'
import type { Cell } from '../../engine/types'
import type { DungeonData, DungeonDef } from '../../dungeon/data'
import type { DungeonMap, RoomContent } from '../../dungeon/generator'
import { indexMap, move, roomContent, visibleDoors, type RunEvent, type RunState } from '../../dungeon/run'
import SpriteAnim from '../../SpriteAnim.vue'
import GameIcon from '../../GameIcon.vue'
import PickupFx from './PickupFx.vue'
import { avatarSprite, fitAvatar, opponentAvatar } from '../avatar'

const props = defineProps<{ run: RunState; map: DungeonMap; data: DungeonData; dungeon: DungeonDef; avatar: string | null }>()
const emit = defineEmits<{ (e: 'update', run: RunState, events: RunEvent[]): void; (e: 'flee'): void; (e: 'leave'): void; (e: 'battle', room: number): void }>()

const S = window.innerWidth < 700 ? 30 : 38
const index = computed(() => indexMap(props.map))
const b = computed(() => props.map.bounds)
const px = (c: Cell) => ({ x: (c.x - b.value.minX + 1) * S, y: (c.y - b.value.minY + 1) * S })
const worldW = computed(() => (b.value.maxX - b.value.minX + 3) * S)
const worldH = computed(() => (b.value.maxY - b.value.minY + 3) * S)

// --- câmera: o jogador no centro da tela ---
const viewport = ref<HTMLElement | null>(null)
const size = ref({ w: 800, h: 600 })
const measure = () => { if (viewport.value) size.value = { w: viewport.value.clientWidth, h: viewport.value.clientHeight } }
const camera = computed(() => {
  const p = px(props.run.pos)
  return `translate(${Math.round(size.value.w / 2 - p.x - S / 2)}px, ${Math.round(size.value.h / 2 - p.y - S / 2)}px)`
})

// --- o que está à vista ---
const rooms = computed(() => props.map.rooms.filter(r => props.run.visited.includes(r.index)))
const doors = computed(() => visibleDoors(props.run, props.map).map(i => props.map.doors[i]))
const lockedColor = (d: (typeof doors.value)[number]) => (d.lock && !props.run.opened.includes(d.index) ? props.data.keys[d.lock]?.color ?? '#fff' : null)
const markers = computed(() => rooms.value.map(r => ({ r, c: roomContent(props.run, props.map, r.index) })).filter(x => x.c.kind !== 'empty'))
const sprite = (cardId: string | null) => avatarSprite(cardId) ?? ((cardId && (wiki.byId as Record<string, any>)[cardId]?.sprite) || null)
const groupAvatar = (c: RoomContent) => (c.kind === 'group' ? sprite(props.data.groups[c.group]?.avatar ?? null) : null)
const bossAvatar = (c: RoomContent) => (c.kind === 'boss' && c.opponent ? sprite(opponentAvatar(PROFILES.find(p => p.id === c.opponent) ?? null)) : null)
const player = computed(() => sprite(props.avatar))

// --- andar ---
const toast = ref<{ text: string; tone: string } | null>(null)
let toastTimer: ReturnType<typeof setTimeout> | null = null
function say(text: string, tone = ''): void {
  toast.value = { text, tone }
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = null }, 2200)
}
const encounter = ref<{ room: number; content: RoomContent } | null>(null)
const keyName = (k: string) => props.data.keys[k]?.name ?? k
function describe(e: RunEvent): void {
  switch (e.kind) {
    case 'door_locked': say(`Porta trancada: precisa de uma chave de ${keyName(e.key)}.`, 'warn'); break
    case 'door_opened': say(`A chave de ${keyName(e.key)} abriu a porta.`); break
    case 'encounter': encounter.value = { room: e.room, content: e.content }; break
    case 'pickup': {
      if (e.key) say(`Pegou uma chave de ${keyName(e.key)}.`, 'good')
      else if (!e.item) say('Pegou um item.')
      else if (e.item.effect === 'heal') say(`${e.item.name}: PV cheio!`, 'good')
      else if (e.item.effect === 'coins') say(`+${e.coins} moedas.`, 'good')
      else if (e.item.effect === 'energy') say(`${e.item.name}: +${e.item.value} de energia de ${ELEMENT_LABELS[e.element ?? 0]} na próxima batalha.`, 'good')
      else say(`${e.item.name}: +${e.item.value} ${e.item.effect === 'hp_bonus' ? 'PV' : 'EXP'} na próxima batalha.`, 'good')
      break
    }
  }
}
let lastStep = 0
function step(dir: Cell): void {
  if (encounter.value || props.run.status !== 'active') return
  const now = performance.now()
  if (now - lastStep < 95) return
  lastStep = now
  const r = move(props.run, props.map, props.data, index.value, dir)
  for (const e of r.events) describe(e)
  emit('update', r.run, r.events)
}
const KEYS: Record<string, Cell> = {
  ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 },
}
function onKey(e: KeyboardEvent): void {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
  if (e.code === 'Escape' && encounter.value) { encounter.value = null; return }
  const d = KEYS[e.code]
  if (!d) return
  e.preventDefault()
  step(d)
}
// direcional na tela: segurar anda sem parar
let hold: ReturnType<typeof setInterval> | null = null
const press = (d: Cell) => { step(d); release(); hold = setInterval(() => step(d), 130) }
const release = () => { if (hold) clearInterval(hold); hold = null }
let observer: ResizeObserver | null = null
onMounted(() => {
  measure()
  window.addEventListener('keydown', onKey)
  // a câmera acompanha qualquer mudança do tamanho da área (janela, tela cheia, zoom do HUD)
  if (viewport.value && 'ResizeObserver' in window) { observer = new ResizeObserver(measure); observer.observe(viewport.value) }
  else window.addEventListener('resize', measure)
})
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', measure); observer?.disconnect(); release(); if (toastTimer) clearTimeout(toastTimer) })

// --- HUD ---
const hpPct = computed(() => Math.max(0, Math.min(100, (props.run.hp / props.run.maxHp) * 100)))
const keyList = computed(() => Object.entries(props.run.keys).map(([k, n]) => ({ k, n, name: keyName(k), color: props.data.keys[k]?.color ?? '#fff' })))
const encounterText = computed(() => {
  const c = encounter.value?.content
  if (!c) return { title: '', text: '' }
  if (c.kind === 'group') return { title: props.data.groups[c.group]?.name ?? 'Inimigos', text: 'Um grupo de criaturas guarda esta sala.' }
  if (c.kind === 'boss') return { title: PROFILES.find(p => p.id === c.opponent)?.display_name ?? 'O chefe', text: props.dungeon.boss.line || 'O chefe desta Masmorra espera aqui.' }
  return { title: 'Um invocador', text: 'Outro invocador explora esta Masmorra.' }
})
function fight(): void {
  const room = encounter.value?.room
  encounter.value = null
  if (room !== undefined) emit('battle', room)
}
function confirmFlee(): void { if (confirm('Fugir da Masmorra? Você perde as chaves e os bônus guardados; as moedas ficam.')) emit('flee') }
</script>

<template>
  <div class="dx">
    <div ref="viewport" class="dx-view">
      <div class="dx-world" :style="{ width: worldW + 'px', height: worldH + 'px', transform: camera }">
        <svg :width="worldW" :height="worldH" class="dx-floor" aria-hidden="true">
          <g v-for="d in doors" :key="'d' + d.index">
            <rect v-for="(c, i) in d.cells" :key="i" :x="px(c).x" :y="px(c).y" :width="S" :height="S" :fill="lockedColor(d) ?? '#3b4250'" :fill-opacity="lockedColor(d) ? 0.85 : 1" />
          </g>
          <g v-for="r in rooms" :key="'r' + r.index">
            <rect v-for="(c, i) in r.cells" :key="i" :x="px(c).x + 1" :y="px(c).y + 1" :width="S - 2" :height="S - 2" :fill="r.index === map.entrance ? '#2d3a2a' : '#2a2f3a'" />
          </g>
        </svg>
        <!-- portas trancadas: o cadeado na primeira casa do corredor visível -->
        <template v-for="d in doors" :key="'lk' + d.index">
          <span v-if="lockedColor(d)" class="dx-lock" :style="{ left: px(d.cells[0]).x + 'px', top: px(d.cells[0]).y + 'px', width: S + 'px', height: S + 'px', color: lockedColor(d)! }"><KeyRound :size="S * 0.55" /></span>
        </template>
        <span class="dx-mark dx-entrance" :style="{ left: px(map.rooms[map.entrance].center).x + 'px', top: px(map.rooms[map.entrance].center).y + 'px', width: S + 'px', height: S + 'px' }"><DoorOpen :size="S * 0.6" /></span>
        <div v-for="m in markers" :key="'m' + m.r.index" class="dx-mark" :style="{ left: px(m.r.center).x + 'px', top: px(m.r.center).y + 'px', width: S + 'px', height: S + 'px' }">
          <PickupFx v-if="m.c.kind === 'item'" :id="data.items[m.c.item]?.pickup ?? 'pickups/coin-spin'" :tint="data.items[m.c.item]?.tint" :size="S" />
          <PickupFx v-else-if="m.c.kind === 'key'" :id="m.c.item ? data.items[m.c.item]?.pickup ?? 'pickups/key-glint' : 'pickups/key-glint'" :tint="data.keys[m.c.key]?.color" :size="S" />
          <template v-else-if="m.c.kind === 'group'">
            <SpriteAnim v-if="groupAvatar(m.c)" :sprite="groupAvatar(m.c)" :scale="fitAvatar(groupAvatar(m.c), S)" class="dx-foe" /><Skull v-else :size="S * 0.7" class="dx-foe-ic" />
          </template>
          <template v-else-if="m.c.kind === 'boss'">
            <SpriteAnim v-if="bossAvatar(m.c)" :sprite="bossAvatar(m.c)" :scale="fitAvatar(bossAvatar(m.c), S * 1.3)" class="dx-foe" /><Crown v-else :size="S * 0.7" class="dx-foe-ic boss" />
          </template>
          <Swords v-else-if="m.c.kind === 'summoner'" :size="S * 0.7" class="dx-foe-ic" />
        </div>
        <div class="dx-player" :style="{ left: px(run.pos).x + 'px', top: px(run.pos).y + 'px', width: S + 'px', height: S + 'px', transform: run.facing < 0 ? 'scaleX(-1)' : '' }">
          <SpriteAnim v-if="player" :sprite="player" :scale="fitAvatar(player, S * 1.2)" :fps="6" />
          <span v-else class="dx-dot"></span>
        </div>
      </div>
    </div>

    <header class="dx-hud">
      <div class="dx-title"><GameIcon :name="ELEMENT_LABELS[dungeon.element]" :size="18" /><b>{{ dungeon.name }}</b></div>
      <div class="dx-hp" :title="`PV ${run.hp} de ${run.maxHp}`"><Heart :size="16" /><span class="dx-bar"><i :style="{ width: hpPct + '%' }"></i></span><b>{{ run.hp }}/{{ run.maxHp }}</b></div>
      <span v-for="kk in keyList" :key="kk.k" class="dx-chip" :title="'Chave de ' + kk.name"><KeyRound :size="15" :color="kk.color" />{{ kk.n }}</span>
      <span v-if="run.bonus.hp" class="dx-chip" title="PV a mais na próxima batalha"><Heart :size="14" />+{{ run.bonus.hp }}</span>
      <span v-if="run.bonus.exp" class="dx-chip" title="EXP a mais na próxima batalha"><Sparkles :size="14" />+{{ run.bonus.exp }}</span>
      <span v-for="(en, i) in run.bonus.energy" :key="'e' + i" class="dx-chip" :title="'Energia de ' + ELEMENT_LABELS[en.element] + ' na próxima batalha'"><GameIcon :name="ELEMENT_LABELS[en.element]" :size="14" />+{{ en.amount }}</span>
      <span class="dx-chip" title="Moedas ganhas nesta incursão"><Coins :size="14" />{{ run.coins }}</span>
      <span class="dx-spacer"></span>
      <button class="cb-btn ghost" title="Voltar ao menu (a incursão fica salva)" @click="emit('leave')"><MenuIcon :size="15" /> Menu</button>
      <button class="cb-btn" @click="confirmFlee"><LogOut :size="15" /> Fugir</button>
    </header>

    <p v-if="toast" class="dx-toast" :class="toast.tone">{{ toast.text }}</p>

    <nav class="dx-pad" aria-label="Direcional">
      <button class="up" aria-label="Cima" @pointerdown.prevent="press({ x: 0, y: -1 })" @pointerup="release" @pointerleave="release"><ChevronUp :size="22" /></button>
      <button class="left" aria-label="Esquerda" @pointerdown.prevent="press({ x: -1, y: 0 })" @pointerup="release" @pointerleave="release"><ChevronLeft :size="22" /></button>
      <button class="right" aria-label="Direita" @pointerdown.prevent="press({ x: 1, y: 0 })" @pointerup="release" @pointerleave="release"><ChevronRight :size="22" /></button>
      <button class="down" aria-label="Baixo" @pointerdown.prevent="press({ x: 0, y: 1 })" @pointerup="release" @pointerleave="release"><ChevronDown :size="22" /></button>
    </nav>

    <div v-if="encounter" class="dx-modal" @click.self="encounter = null">
      <div class="dx-card">
        <button class="dx-x" title="Voltar" @click="encounter = null"><X :size="16" /></button>
        <div class="dx-face">
          <SpriteAnim v-if="groupAvatar(encounter.content) || bossAvatar(encounter.content)" :sprite="(groupAvatar(encounter.content) || bossAvatar(encounter.content))" :scale="fitAvatar((groupAvatar(encounter.content) || bossAvatar(encounter.content)), 96)" />
          <Zap v-else :size="48" />
        </div>
        <h2>{{ encounterText.title }}</h2>
        <p>{{ encounterText.text }}</p>
        <p class="dx-hint">Você entra com {{ run.hp }} de {{ run.maxHp }} PV<template v-if="run.bonus.hp || run.bonus.exp || run.bonus.energy.length"> e os itens guardados</template>.</p>
        <div class="dx-actions">
          <button class="cb-btn" @click="encounter = null">Recuar</button>
          <button class="cb-btn primary" @click="fight"><Swords :size="15" /> Lutar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dx { position: relative; height: 100%; overflow: hidden; background: #08090c; }
.dx-view { position: absolute; inset: 0; overflow: hidden; }
.dx-world { position: absolute; left: 0; top: 0; transition: transform .11s linear; }
.dx-floor { position: absolute; inset: 0; }
.dx-mark, .dx-lock, .dx-player { position: absolute; display: grid; place-items: center; }
.dx-player { z-index: 3; transition: left .11s linear, top .11s linear; }
.dx-player :deep(.cbw-sprite) { margin-top: -30%; }
.dx-dot { width: 60%; height: 60%; border-radius: 50%; background: var(--cb, #8be04e); }
.dx-entrance { color: #8be04e; opacity: .7; }
.dx-lock { z-index: 2; filter: drop-shadow(0 0 3px #000); }
.dx-foe :deep(.cbw-sprite) { transform: scaleX(-1); }
.dx-foe-ic { color: #c46bff; }
.dx-foe-ic.boss { color: #ff5a4f; }
.dx-hud { position: absolute; top: 0; left: 0; right: 0; z-index: 5; display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 10px var(--gutter, 16px); background: linear-gradient(180deg, rgba(8, 9, 12, .95), rgba(8, 9, 12, .6) 70%, transparent); }
.dx-title { display: inline-flex; align-items: center; gap: 6px; font: 22px/1 var(--font-display); color: var(--ink, #fff); letter-spacing: .8px; }
.dx-hp { display: inline-flex; align-items: center; gap: 6px; color: #ff6b6b; font: 600 13px var(--font-ui); }
.dx-hp b { color: var(--ink, #fff); }
.dx-bar { width: 110px; height: 10px; background: #2a2f3a; border: 1px solid #000; }
.dx-bar i { display: block; height: 100%; background: linear-gradient(90deg, #e63946, #ff6b6b); }
.dx-chip { display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 8px; background: var(--panel, #13161d); border: 1px solid var(--line, #262b36); border-radius: 3px; font: 600 13px var(--font-ui); color: var(--ink-2, #ccc); }
.dx-spacer { flex: 1; }
.dx-toast { position: absolute; left: 50%; bottom: 28px; transform: translateX(-50%); z-index: 6; margin: 0; padding: 10px 16px; background: rgba(19, 22, 29, .95); border: 1px solid var(--line-2, #343b4a); border-radius: 4px; font: 600 14px var(--font-ui); color: var(--ink, #fff); max-width: calc(100% - 32px); text-align: center; }
.dx-toast.good { border-color: #8be04e; }
.dx-toast.warn { border-color: #f2c230; color: #f2c230; }
.dx-pad { position: absolute; right: 18px; bottom: 18px; z-index: 5; display: grid; grid-template-columns: repeat(3, 44px); grid-template-rows: repeat(3, 44px); }
.dx-pad button { display: grid; place-items: center; background: rgba(19, 22, 29, .85); border: 1px solid var(--line-2, #343b4a); color: var(--ink, #fff); cursor: pointer; touch-action: none; }
.dx-pad .up { grid-area: 1 / 2; } .dx-pad .left { grid-area: 2 / 1; } .dx-pad .right { grid-area: 2 / 3; } .dx-pad .down { grid-area: 3 / 2; }
@media (hover: hover) and (pointer: fine) { .dx-pad { opacity: .55; } .dx-pad:hover { opacity: 1; } }
.dx-modal { position: absolute; inset: 0; z-index: 10; display: grid; place-items: center; background: rgba(0, 0, 0, .6); }
.dx-card { position: relative; width: min(380px, calc(100% - 32px)); display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 22px; text-align: center; background: var(--panel, #13161d); border: 2px solid #000; box-shadow: 8px 8px 0 #000; }
.dx-card h2 { margin: 0; font: 34px/1 var(--font-display); color: var(--ink, #fff); letter-spacing: 1px; }
.dx-card p { margin: 0; font: 500 14px/1.5 var(--font-ui); color: var(--ink-2, #ccc); }
.dx-hint { color: var(--ink-3, #868a9a) !important; font-size: 13px !important; }
.dx-actions { display: flex; gap: 10px; }
.dx-face { min-height: 96px; display: grid; place-items: center; color: #c46bff; }
.dx-x { position: absolute; top: 8px; right: 8px; display: grid; place-items: center; width: 28px; height: 28px; background: none; border: 1px solid var(--line-2, #343b4a); color: var(--ink-2, #ccc); cursor: pointer; }
</style>

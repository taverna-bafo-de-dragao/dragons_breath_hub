<script setup lang="ts">
// Exploração da Masmorra (docs/MASMORRA.md, seção 8): o mapa com névoa (só as salas visitadas e os
// corredores que saem delas), o sprite do jogador, os itens e inimigos das salas, as portas trancadas
// na cor da chave e o HUD (PV, chaves, bônus, moedas, Fugir). Anda com WASD, setas ou o direcional.
//
// Câmera como a do tabuleiro: segue o jogador com suavidade; a roda do mouse aproxima e afasta em
// torno do cursor (o ponto sob o mouse fica sob o mouse), a pinça faz o mesmo no toque, duplo clique
// volta ao zoom normal. Andar traz a câmera de volta para o jogador. O zoom fica salvo.
//
// Animações: o passo (pulinho do sprite), o esbarrão (porta trancada ou parede), as salas que se
// revelam, o brilho e o texto ao pegar um item, o cadeado que se abre, e os avisos e janelas.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Heart, Coins, Sparkles, LogOut, DoorOpen, Crown, Skull, Swords, KeyRound, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, X, Zap, Menu as MenuIcon, ZoomIn, ZoomOut } from 'lucide-vue-next'
import { wiki } from '../../data.js'
import { CONFIG } from '../../engine/config'
import { ELEMENT_LABELS } from '../../engine/enums'
import { PROFILES } from '../../engine/ai/personality'
import type { Cell } from '../../engine/types'
import type { DungeonData, DungeonDef } from '../../dungeon/data'
import type { DungeonMap, RoomContent } from '../../dungeon/generator'
import { indexMap, move, roomContent, visibleDoors, type RunEvent, type RunState } from '../../dungeon/run'
import SpriteAnim from '../../SpriteAnim.vue'
import GameIcon from '../../GameIcon.vue'
import PickupFx from './PickupFx.vue'
import WeatherLayer from './WeatherLayer.vue'
import { ELEMENT_BOARD_TINT, dungeonWeather, mixColor } from '../scenarioLook'
import { avatarSprite, fitAvatar, opponentAvatar } from '../avatar'

const props = defineProps<{ run: RunState; map: DungeonMap; data: DungeonData; dungeon: DungeonDef; avatar: string | null }>()
const emit = defineEmits<{ (e: 'update', run: RunState, events: RunEvent[]): void; (e: 'flee'): void; (e: 'leave'): void; (e: 'battle', room: number): void }>()

const S = window.innerWidth < 700 ? 30 : 38
/** Duração de um passo (sprite e câmera), em ms. */
const STEP_MS = 130
const index = computed(() => indexMap(props.map))
const b = computed(() => props.map.bounds)
const px = (c: Cell) => ({ x: (c.x - b.value.minX + 1) * S, y: (c.y - b.value.minY + 1) * S })
const worldW = computed(() => (b.value.maxX - b.value.minX + 3) * S)
const worldH = computed(() => (b.value.maxY - b.value.minY + 3) * S)

// --- câmera ---------------------------------------------------------------------------------------
const ZOOM_KEY = 'card-brawl/masmorra-zoom'
const ZMIN = 0.5, ZMAX = 3
const clampZ = (z: number) => Math.max(ZMIN, Math.min(ZMAX, z))
const viewport = ref<HTMLElement | null>(null)
const size = ref({ w: 800, h: 600 })
const measure = () => { if (viewport.value) size.value = { w: viewport.value.clientWidth, h: viewport.value.clientHeight } }
const zoom = ref(clampZ(Number((() => { try { return localStorage.getItem(ZOOM_KEY) } catch { return null } })()) || 1))
watch(zoom, z => { try { localStorage.setItem(ZOOM_KEY, String(z)) } catch { /* sem armazenamento */ } })
/** Desvio da câmera em relação ao jogador (zoom em torno do cursor), em px da tela. */
const pan = ref({ x: 0, y: 0 })
/** Para onde a câmera vai: o jogador no centro, mais o desvio. */
function target(): { x: number; y: number; z: number } {
  const p = px(props.run.pos)
  const z = zoom.value
  return { x: size.value.w / 2 - (p.x + S / 2) * z + pan.value.x, y: size.value.h / 2 - (p.y + S / 2) * z + pan.value.y, z }
}
const cam = ref(target())
const camera = computed(() => `translate(${cam.value.x.toFixed(2)}px, ${cam.value.y.toFixed(2)}px) scale(${cam.value.z.toFixed(4)})`)
let raf = 0
let lastFrame = 0
/** Plano B: com a aba ou o painel escondidos o navegador pausa os quadros; o timer leva a câmera ao alvo. */
let fallback: ReturnType<typeof setInterval> | null = null
function frame(now: number): void {
  raf = requestAnimationFrame(frame)
  tick(now)
}
function tick(now: number): void {
  const dt = Math.min(100, now - (lastFrame || now))
  lastFrame = now
  const t = target(), c = cam.value
  const k = Math.min(1, dt / Math.max(1, CONFIG.anim_camera_ease ?? 120))
  const next = { x: c.x + (t.x - c.x) * k, y: c.y + (t.y - c.y) * k, z: c.z + (t.z - c.z) * k }
  if (Math.abs(next.x - t.x) < 0.3 && Math.abs(next.y - t.y) < 0.3 && Math.abs(next.z - t.z) < 0.001) { next.x = t.x; next.y = t.y; next.z = t.z }
  if (next.x !== c.x || next.y !== c.y || next.z !== c.z) cam.value = next
}
/** Zoom em torno de um ponto da tela: o que está sob o ponto continua sob ele. */
function zoomAt(nextZoom: number, at?: { x: number; y: number }): void {
  const z1 = clampZ(nextZoom)
  if (z1 === zoom.value) return
  const t = target()
  const p = at ?? { x: size.value.w / 2, y: size.value.h / 2 }
  const wx = (p.x - t.x) / t.z, wy = (p.y - t.y) / t.z
  const player = px(props.run.pos)
  zoom.value = z1
  pan.value = { x: p.x - wx * z1 - (size.value.w / 2 - (player.x + S / 2) * z1), y: p.y - wy * z1 - (size.value.h / 2 - (player.y + S / 2) * z1) }
}
const localPoint = (e: { clientX: number; clientY: number }) => {
  const r = viewport.value!.getBoundingClientRect()
  return { x: e.clientX - r.left, y: e.clientY - r.top }
}
function onWheel(e: WheelEvent): void {
  e.preventDefault()
  zoomAt(zoom.value * (e.deltaY < 0 ? 1.2 : 1 / 1.2), localPoint(e))
}
const resetZoom = () => { zoom.value = 1; pan.value = { x: 0, y: 0 } }
// pinça no toque
const touches = new Map<number, { x: number; y: number }>()
let pinch: { dist: number; zoom: number } | null = null
const spread = () => { const [a, c] = [...touches.values()]; return Math.hypot(a.x - c.x, a.y - c.y) }
function onPointerDown(e: PointerEvent): void {
  if (e.pointerType !== 'touch') return
  touches.set(e.pointerId, localPoint(e))
  if (touches.size === 2) pinch = { dist: spread(), zoom: zoom.value }
}
function onPointerMove(e: PointerEvent): void {
  if (!touches.has(e.pointerId)) return
  touches.set(e.pointerId, localPoint(e))
  if (pinch && touches.size === 2) {
    const [a, c] = [...touches.values()]
    zoomAt(pinch.zoom * (spread() / Math.max(1, pinch.dist)), { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 })
  }
}
function onPointerUp(e: PointerEvent): void { touches.delete(e.pointerId); if (touches.size < 2) pinch = null }

// --- cara da Masmorra: o grid na cor do elemento, e o clima ---------------------------------------
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0')
const look = computed(() => {
  const el = ELEMENT_BOARD_TINT[props.dungeon.element] ?? ELEMENT_BOARD_TINT[0]
  return {
    tile: hex(mixColor(0x252a34, el, 0.22)),
    tileAlt: hex(mixColor(0x2a2f3a, el, 0.3)),
    entrance: hex(mixColor(0x2d3a2a, el, 0.15)),
    corridor: hex(mixColor(0x353b47, el, 0.18)),
    line: hex(el),
    glow: hex(mixColor(0x06070a, el, 0.16)),
  }
})
const weather = computed(() => dungeonWeather(props.dungeon))

// --- o que está à vista ---------------------------------------------------------------------------
const rooms = computed(() => props.map.rooms.filter(r => props.run.visited.includes(r.index)))
const doors = computed(() => visibleDoors(props.run, props.map).map(i => props.map.doors[i]))
const lockedColor = (d: (typeof doors.value)[number]) => (d.lock && !props.run.opened.includes(d.index) ? props.data.keys[d.lock]?.color ?? '#fff' : null)
const markers = computed(() => rooms.value.map(r => ({ r, c: roomContent(props.run, props.map, r.index) })).filter(x => x.c.kind !== 'empty'))
const sprite = (cardId: string | null) => avatarSprite(cardId) ?? ((cardId && (wiki.byId as Record<string, any>)[cardId]?.sprite) || null)
const groupAvatar = (c: RoomContent) => (c.kind === 'group' ? sprite(props.data.groups[c.group]?.avatar ?? null) : null)
const bossAvatar = (c: RoomContent) => (c.kind === 'boss' && c.opponent ? sprite(opponentAvatar(PROFILES.find(p => p.id === c.opponent) ?? null)) : null)
const player = computed(() => sprite(props.avatar))
/** As salas e corredores que acabaram de aparecer (animam ao entrar); os de antes já estão lá. */
const seenRooms = new Set(props.run.visited)
const seenDoors = new Set(visibleDoors(props.run, props.map))
const fresh = ref<{ rooms: Set<number>; doors: Set<number> }>({ rooms: new Set(), doors: new Set() })
watch(() => [props.run.visited.length, doors.value.length], () => {
  const r = new Set<number>(), d = new Set<number>()
  for (const i of props.run.visited) if (!seenRooms.has(i)) { seenRooms.add(i); r.add(i) }
  for (const dr of doors.value) if (!seenDoors.has(dr.index)) { seenDoors.add(dr.index); d.add(dr.index) }
  if (r.size || d.size) fresh.value = { rooms: new Set([...fresh.value.rooms, ...r]), doors: new Set([...fresh.value.doors, ...d]) }
})
/** Distância de uma casa ao ponto de entrada da sala (para revelar em onda). */
const waveDelay = (c: Cell, from: Cell) => Math.min(400, (Math.abs(c.x - from.x) + Math.abs(c.y - from.y)) * 28)

// --- efeitos passageiros: brilho de pegar, texto que sobe, cadeado que abre ---
interface Burst { id: number; at: Cell; text: string; tone: string; tint: string | null }
const bursts = ref<Burst[]>([])
const unlocking = ref<{ id: number; at: Cell; color: string }[]>([])
let fxId = 0
function burst(at: Cell, text: string, tone = 'good', tint: string | null = null): void {
  const id = ++fxId
  bursts.value = [...bursts.value, { id, at, text, tone, tint }]
  setTimeout(() => { bursts.value = bursts.value.filter(x => x.id !== id) }, 1500)
}
function unlock(at: Cell, color: string): void {
  const id = ++fxId
  unlocking.value = [...unlocking.value, { id, at, color }]
  setTimeout(() => { unlocking.value = unlocking.value.filter(x => x.id !== id) }, 700)
}

// --- andar ------------------------------------------------------------------------------------------
const toast = ref<{ text: string; tone: string; id: number } | null>(null)
let toastTimer: ReturnType<typeof setTimeout> | null = null
function say(text: string, tone = ''): void {
  toast.value = { text, tone, id: ++fxId }
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = null }, 2200)
}
const encounter = ref<{ room: number; content: RoomContent } | null>(null)
const keyName = (k: string) => props.data.keys[k]?.name ?? k
/** Pulinho do passo e esbarrão (reiniciam a cada passo). */
const hop = ref(0)
const bump = ref<{ n: number; dir: Cell }>({ n: 0, dir: { x: 0, y: 0 } })
function describe(e: RunEvent, target: Cell): void {
  switch (e.kind) {
    case 'door_locked': say(`Porta trancada: precisa de uma chave de ${keyName(e.key)}.`, 'warn'); break
    case 'door_opened': {
      say(`A chave de ${keyName(e.key)} abriu a porta.`)
      unlock(props.map.doors[e.door].cells[0], props.data.keys[e.key]?.color ?? '#fff')
      break
    }
    case 'encounter': encounter.value = { room: e.room, content: e.content }; break
    case 'pickup': {
      const at = props.map.rooms[e.room].center
      if (e.key) { say(`Pegou uma chave de ${keyName(e.key)}.`, 'good'); burst(at, `Chave de ${keyName(e.key)}`, 'good', props.data.keys[e.key]?.color ?? null) }
      else if (!e.item) say('Pegou um item.')
      else if (e.item.effect === 'heal') { say(`${e.item.name}: PV cheio!`, 'good'); burst(at, 'PV cheio', 'heal') }
      else if (e.item.effect === 'coins') { say(`+${e.coins} moedas.`, 'good'); burst(at, `+${e.coins}`, 'coin') }
      else if (e.item.effect === 'energy') { say(`${e.item.name}: +${e.item.value} de energia de ${ELEMENT_LABELS[e.element ?? 0]} na próxima batalha.`, 'good'); burst(at, `+${e.item.value} ${ELEMENT_LABELS[e.element ?? 0]}`) }
      else { say(`${e.item.name}: +${e.item.value} ${e.item.effect === 'hp_bonus' ? 'PV' : 'EXP'} na próxima batalha.`, 'good'); burst(at, `+${e.item.value} ${e.item.effect === 'hp_bonus' ? 'PV' : 'EXP'}`) }
      break
    }
  }
  void target
}
let lastStep = 0
function step(dir: Cell): void {
  if (encounter.value || props.run.status !== 'active') return
  const now = performance.now()
  if (now - lastStep < STEP_MS - 25) return
  lastStep = now
  const target = { x: props.run.pos.x + dir.x, y: props.run.pos.y + dir.y }
  const r = move(props.run, props.map, props.data, index.value, dir)
  for (const e of r.events) describe(e, target)
  if (r.run.steps > props.run.steps) {
    hop.value++
    // andar traz a câmera de volta para o jogador (aos poucos, pelo quadro da câmera)
    pan.value = { x: pan.value.x * 0.5, y: pan.value.y * 0.5 }
    if (Math.abs(pan.value.x) < 4 && Math.abs(pan.value.y) < 4) pan.value = { x: 0, y: 0 }
  } else if (!r.events.some(e => e.kind === 'encounter')) bump.value = { n: bump.value.n + 1, dir }
  emit('update', r.run, r.events)
}
const KEYS: Record<string, Cell> = {
  ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 },
}
function onKey(e: KeyboardEvent): void {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
  if (e.code === 'Escape' && encounter.value) { encounter.value = null; return }
  if (e.key === '+' || e.key === '=') { zoomAt(zoom.value * 1.2); return }
  if (e.key === '-') { zoomAt(zoom.value / 1.2); return }
  if (e.key === '0') { resetZoom(); return }
  const d = KEYS[e.code]
  if (!d) return
  e.preventDefault()
  step(d)
}
// direcional na tela: segurar anda sem parar
let hold: ReturnType<typeof setInterval> | null = null
const press = (d: Cell) => { step(d); release(); hold = setInterval(() => step(d), STEP_MS + 10) }
const release = () => { if (hold) clearInterval(hold); hold = null }
let observer: ResizeObserver | null = null
onMounted(() => {
  measure()
  cam.value = target()
  raf = requestAnimationFrame(frame)
  fallback = setInterval(() => { const now = performance.now(); if (now - lastFrame > 200) tick(now) }, 100)
  window.addEventListener('keydown', onKey)
  // a câmera acompanha qualquer mudança do tamanho da área (janela, tela cheia, zoom do HUD)
  if (viewport.value && 'ResizeObserver' in window) { observer = new ResizeObserver(measure); observer.observe(viewport.value) }
  else window.addEventListener('resize', measure)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  if (fallback) clearInterval(fallback)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', measure)
  observer?.disconnect()
  release()
  if (toastTimer) clearTimeout(toastTimer)
})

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
const cellStyle = (c: Cell, scale = 1) => ({ left: px(c).x + (S - S * scale) / 2 + 'px', top: px(c).y + (S - S * scale) / 2 + 'px', width: S * scale + 'px', height: S * scale + 'px' })
</script>

<template>
  <div class="dx" :style="{ '--dx-glow': look.glow }">
    <WeatherLayer :weather="weather" />
    <div ref="viewport" class="dx-view" @wheel="onWheel" @dblclick="resetZoom" @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="onPointerUp" @pointercancel="onPointerUp">
      <div class="dx-world" :style="{ width: worldW + 'px', height: worldH + 'px', transform: camera }">
        <svg :width="worldW" :height="worldH" class="dx-floor" aria-hidden="true">
          <g v-for="d in doors" :key="'d' + d.index" :class="{ 'dx-in': fresh.doors.has(d.index) }">
            <rect v-for="(c, i) in d.cells" :key="i" :x="px(c).x" :y="px(c).y" :width="S" :height="S" class="dx-cor"
              :fill="lockedColor(d) ?? look.corridor" :fill-opacity="lockedColor(d) ? 0.85 : 1" :style="{ animationDelay: i * 40 + 'ms' }" />
          </g>
          <g v-for="r in rooms" :key="'r' + r.index" :class="{ 'dx-in': fresh.rooms.has(r.index) }">
            <rect v-for="(c, i) in r.cells" :key="i" :x="px(c).x + 1" :y="px(c).y + 1" :width="S - 2" :height="S - 2" class="dx-tile"
              :fill="r.index === map.entrance ? look.entrance : (c.x + c.y) % 2 ? look.tile : look.tileAlt" :stroke="look.line" stroke-opacity="0.18" :style="{ animationDelay: waveDelay(c, run.pos) + 'ms' }" />
          </g>
        </svg>
        <!-- portas trancadas: o cadeado na primeira casa do corredor visível -->
        <template v-for="d in doors" :key="'lk' + d.index">
          <span v-if="lockedColor(d)" class="dx-lock" :style="{ ...cellStyle(d.cells[0]), color: lockedColor(d)! }"><KeyRound :size="S * 0.55" /></span>
        </template>
        <span v-for="u in unlocking" :key="'u' + u.id" class="dx-lock dx-unlock" :style="{ ...cellStyle(u.at), color: u.color }"><KeyRound :size="S * 0.55" /></span>
        <span class="dx-mark dx-entrance" :style="cellStyle(map.rooms[map.entrance].center)"><DoorOpen :size="S * 0.6" /></span>
        <TransitionGroup name="dx-mark">
          <div v-for="m in markers" :key="'m' + m.r.index" class="dx-mark" :class="m.c.kind" :style="cellStyle(m.r.center)">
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
        </TransitionGroup>
        <div class="dx-player" :style="{ ...cellStyle(run.pos), transitionDuration: STEP_MS + 'ms' }">
          <div :key="'b' + bump.n" class="dx-bump" :style="{ '--bx': bump.dir.x * S * 0.22 + 'px', '--by': bump.dir.y * S * 0.22 + 'px' }">
            <div :key="'h' + hop" class="dx-hop" :class="{ flip: run.facing < 0 }">
              <SpriteAnim v-if="player" :sprite="player" :scale="fitAvatar(player, S * 1.2)" :fps="6" />
              <span v-else class="dx-dot"></span>
            </div>
          </div>
          <span class="dx-shadow"></span>
        </div>
        <div v-for="x in bursts" :key="'x' + x.id" class="dx-burst" :style="cellStyle(x.at, 2)">
          <PickupFx id="pickups/collect-burst" :tint="x.tint" :size="S * 2" once />
          <b class="dx-float" :class="x.tone">{{ x.text }}</b>
        </div>
      </div>
    </div>

    <header class="dx-hud">
      <div class="dx-title"><GameIcon :name="ELEMENT_LABELS[dungeon.element]" :size="18" /><b>{{ dungeon.name }}</b></div>
      <div class="dx-hp" :title="`PV ${run.hp} de ${run.maxHp}`"><Heart :size="16" /><span class="dx-bar"><i :style="{ width: hpPct + '%' }"></i></span><b>{{ run.hp }}/{{ run.maxHp }}</b></div>
      <TransitionGroup name="dx-chip">
        <span v-for="kk in keyList" :key="'k' + kk.k" class="dx-chip" :title="'Chave de ' + kk.name"><KeyRound :size="15" :color="kk.color" />{{ kk.n }}</span>
        <span v-if="run.bonus.hp" key="bhp" class="dx-chip" title="PV a mais na próxima batalha"><Heart :size="14" />+{{ run.bonus.hp }}</span>
        <span v-if="run.bonus.exp" key="bexp" class="dx-chip" title="EXP a mais na próxima batalha"><Sparkles :size="14" />+{{ run.bonus.exp }}</span>
        <span v-for="(en, i) in run.bonus.energy" :key="'e' + i" class="dx-chip" :title="'Energia de ' + ELEMENT_LABELS[en.element] + ' na próxima batalha'"><GameIcon :name="ELEMENT_LABELS[en.element]" :size="14" />+{{ en.amount }}</span>
        <span key="coins" class="dx-chip" title="Moedas ganhas nesta incursão"><Coins :size="14" />{{ run.coins }}</span>
      </TransitionGroup>
      <span class="dx-spacer"></span>
      <span class="dx-zoom">
        <button title="Afastar (−)" @click="zoomAt(zoom / 1.2)"><ZoomOut :size="15" /></button>
        <button title="Zoom normal (0 ou duplo clique)" @click="resetZoom">{{ Math.round(zoom * 100) }}%</button>
        <button title="Aproximar (+ ou roda do mouse)" @click="zoomAt(zoom * 1.2)"><ZoomIn :size="15" /></button>
      </span>
      <button class="cb-btn ghost" title="Voltar ao mapa da campanha (a incursão fica salva)" @click="emit('leave')"><MenuIcon :size="15" /> Mapa</button>
      <button class="cb-btn" @click="confirmFlee"><LogOut :size="15" /> Fugir</button>
    </header>

    <Transition name="dx-toast">
      <p v-if="toast" :key="toast.id" class="dx-toast" :class="toast.tone">{{ toast.text }}</p>
    </Transition>

    <nav class="dx-pad" aria-label="Direcional">
      <button class="up" aria-label="Cima" @pointerdown.prevent="press({ x: 0, y: -1 })" @pointerup="release" @pointerleave="release"><ChevronUp :size="22" /></button>
      <button class="left" aria-label="Esquerda" @pointerdown.prevent="press({ x: -1, y: 0 })" @pointerup="release" @pointerleave="release"><ChevronLeft :size="22" /></button>
      <button class="right" aria-label="Direita" @pointerdown.prevent="press({ x: 1, y: 0 })" @pointerup="release" @pointerleave="release"><ChevronRight :size="22" /></button>
      <button class="down" aria-label="Baixo" @pointerdown.prevent="press({ x: 0, y: 1 })" @pointerup="release" @pointerleave="release"><ChevronDown :size="22" /></button>
    </nav>

    <Transition name="dx-pop">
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
    </Transition>
  </div>
</template>

<style scoped>
.dx { position: relative; height: 100%; overflow: hidden; background: radial-gradient(circle at 50% 45%, var(--dx-glow, #10131a), #06070a 75%); animation: dx-fade .5s ease-out; }
@keyframes dx-fade { from { opacity: 0; } to { opacity: 1; } }
.dx-view { position: absolute; inset: 0; overflow: hidden; touch-action: none; cursor: grab; }
.dx-world { position: absolute; left: 0; top: 0; transform-origin: 0 0; will-change: transform; }
.dx-floor { position: absolute; inset: 0; overflow: visible; }
/* revelar: salas em onda a partir de onde o jogador entrou, corredores casa a casa */
.dx-in .dx-tile { animation: dx-tile .45s cubic-bezier(.2, .9, .3, 1.2) both; transform-box: fill-box; transform-origin: center; }
.dx-in .dx-cor { animation: dx-cor .3s ease-out both; }
@keyframes dx-tile { from { opacity: 0; transform: scale(.4); } to { opacity: 1; transform: none; } }
@keyframes dx-cor { from { opacity: 0; } to { opacity: 1; } }
.dx-mark, .dx-lock, .dx-player, .dx-burst { position: absolute; display: grid; place-items: center; }
.dx-mark { animation: dx-float 2.4s ease-in-out infinite; }
.dx-mark.group, .dx-mark.boss, .dx-mark.summoner { animation: dx-breathe 1.8s ease-in-out infinite; }
@keyframes dx-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -3px; } }
@keyframes dx-breathe { 0%, 100% { scale: 1; } 50% { scale: 1.06; } }
.dx-mark-enter-active { transition: opacity .35s, scale .35s cubic-bezier(.2, .9, .3, 1.4); }
.dx-mark-leave-active { transition: opacity .3s, scale .3s, translate .3s; }
.dx-mark-enter-from { opacity: 0; scale: .3; }
.dx-mark-leave-to { opacity: 0; scale: 1.6; translate: 0 -10px; }
.dx-player { z-index: 3; transition-property: left, top; transition-timing-function: ease-out; place-items: end center; }
/* os pés do sprite no chão da casa, com a sombra embaixo deles */
.dx-bump { position: relative; z-index: 1; display: flex; align-items: flex-end; justify-content: center; width: 100%; height: 100%; padding-bottom: 12%; box-sizing: border-box; }
.dx-hop { animation: dx-hop .18s ease-out; }
.dx-hop.flip { transform: scaleX(-1); }
.dx-hop { display: flex; align-items: flex-end; }
@keyframes dx-hop { 0% { translate: 0 0; } 45% { translate: 0 -5px; } 100% { translate: 0 0; } }
.dx-bump { animation: dx-bump .22s ease-out; }
@keyframes dx-bump { 0%, 100% { translate: 0 0; } 40% { translate: var(--bx) var(--by); } }
.dx-shadow { position: absolute; bottom: 8%; left: 22%; width: 56%; height: 14%; border-radius: 50%; background: rgba(0, 0, 0, .5); z-index: 0; }
.dx-mark.group, .dx-mark.boss { place-items: end center; padding-bottom: 12%; box-sizing: border-box; }
.dx-mark.group::after, .dx-mark.boss::after { content: ''; position: absolute; bottom: 8%; left: 22%; width: 56%; height: 14%; border-radius: 50%; background: rgba(0, 0, 0, .5); z-index: -1; }
.dx-dot { width: 60%; height: 60%; border-radius: 50%; background: var(--cb, #8be04e); }
.dx-entrance { color: #8be04e; opacity: .7; }
.dx-lock { z-index: 2; filter: drop-shadow(0 0 3px #000); }
.dx-unlock { animation: dx-unlock .7s ease-in forwards; }
@keyframes dx-unlock { 0% { opacity: 1; scale: 1; rotate: 0deg; } 30% { scale: 1.35; rotate: -25deg; } 100% { opacity: 0; scale: .2; rotate: 60deg; translate: 0 -12px; } }
.dx-burst { z-index: 4; pointer-events: none; }
.dx-float { position: absolute; top: 0; left: 50%; translate: -50% 0; white-space: nowrap; font: 700 13px var(--font-ui); color: #8be04e; text-shadow: 0 2px 0 #000, 0 0 6px #000; animation: dx-rise 1.4s ease-out forwards; }
.dx-float.coin { color: #f2c230; }
.dx-float.heal { color: #ff6b6b; }
@keyframes dx-rise { 0% { opacity: 0; translate: -50% 6px; } 15% { opacity: 1; } 100% { opacity: 0; translate: -50% -34px; } }
.dx-foe :deep(.cbw-sprite) { transform: scaleX(-1); }
.dx-foe-ic { color: #c46bff; }
.dx-foe-ic.boss { color: #ff5a4f; }
.dx-hud { position: absolute; top: 0; left: 0; right: 0; z-index: 5; display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 10px var(--gutter, 16px); background: linear-gradient(180deg, rgba(8, 9, 12, .95), rgba(8, 9, 12, .6) 70%, transparent); animation: dx-drop .45s ease-out; }
@keyframes dx-drop { from { opacity: 0; translate: 0 -12px; } to { opacity: 1; translate: 0 0; } }
.dx-title { display: inline-flex; align-items: center; gap: 6px; font: 22px/1 var(--font-display); color: var(--ink, #fff); letter-spacing: .8px; }
.dx-hp { display: inline-flex; align-items: center; gap: 6px; color: #ff6b6b; font: 600 13px var(--font-ui); }
.dx-hp b { color: var(--ink, #fff); }
.dx-bar { width: 110px; height: 10px; background: #2a2f3a; border: 1px solid #000; overflow: hidden; }
.dx-bar i { display: block; height: 100%; background: linear-gradient(90deg, #e63946, #ff6b6b); transition: width .5s ease-out; }
.dx-chip { display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 8px; background: var(--panel, #13161d); border: 1px solid var(--line, #262b36); border-radius: 3px; font: 600 13px var(--font-ui); color: var(--ink-2, #ccc); }
.dx-chip-enter-active, .dx-chip-leave-active { transition: opacity .3s, scale .3s cubic-bezier(.2, .9, .3, 1.4); }
.dx-chip-enter-from, .dx-chip-leave-to { opacity: 0; scale: .5; }
.dx-spacer { flex: 1; }
.dx-zoom { display: inline-flex; border: 1px solid var(--line-2, #343b4a); border-radius: 3px; overflow: hidden; }
.dx-zoom button { height: 30px; min-width: 32px; padding: 0 6px; display: grid; place-items: center; background: var(--panel, #13161d); border: 0; color: var(--ink-2, #ccc); font: 600 12px var(--font-ui); cursor: pointer; }
.dx-zoom button:hover { color: var(--cb, #8be04e); }
.dx-toast { position: absolute; left: 50%; bottom: 28px; translate: -50% 0; z-index: 6; margin: 0; padding: 10px 16px; background: rgba(19, 22, 29, .95); border: 1px solid var(--line-2, #343b4a); border-radius: 4px; font: 600 14px var(--font-ui); color: var(--ink, #fff); max-width: calc(100% - 32px); text-align: center; }
.dx-toast.good { border-color: #8be04e; }
.dx-toast.warn { border-color: #f2c230; color: #f2c230; }
.dx-toast-enter-active { transition: opacity .25s, translate .25s cubic-bezier(.2, .9, .3, 1.3); }
.dx-toast-leave-active { transition: opacity .2s, translate .2s; }
.dx-toast-enter-from { opacity: 0; translate: -50% 16px; }
.dx-toast-leave-to { opacity: 0; translate: -50% -8px; }
.dx-pad { position: absolute; right: 18px; bottom: 18px; z-index: 5; display: grid; grid-template-columns: repeat(3, 44px); grid-template-rows: repeat(3, 44px); }
.dx-pad button { display: grid; place-items: center; background: rgba(19, 22, 29, .85); border: 1px solid var(--line-2, #343b4a); color: var(--ink, #fff); cursor: pointer; touch-action: none; transition: background .15s, scale .1s; }
.dx-pad button:active { background: rgba(139, 224, 78, .25); scale: .92; }
.dx-pad .up { grid-area: 1 / 2; } .dx-pad .left { grid-area: 2 / 1; } .dx-pad .right { grid-area: 2 / 3; } .dx-pad .down { grid-area: 3 / 2; }
@media (hover: hover) and (pointer: fine) { .dx-pad { opacity: .55; transition: opacity .2s; } .dx-pad:hover { opacity: 1; } }
.dx-modal { position: absolute; inset: 0; z-index: 10; display: grid; place-items: center; background: rgba(0, 0, 0, .6); }
.dx-pop-enter-active, .dx-pop-leave-active { transition: opacity .25s; }
.dx-pop-enter-active .dx-card { transition: scale .3s cubic-bezier(.2, .9, .3, 1.3), translate .3s; }
.dx-pop-leave-active .dx-card { transition: scale .2s, translate .2s; }
.dx-pop-enter-from, .dx-pop-leave-to { opacity: 0; }
.dx-pop-enter-from .dx-card { scale: .85; translate: 0 20px; }
.dx-pop-leave-to .dx-card { scale: .95; }
.dx-card { position: relative; width: min(380px, calc(100% - 32px)); display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 22px; text-align: center; background: var(--panel, #13161d); border: 2px solid #000; box-shadow: 8px 8px 0 #000; }
.dx-card h2 { margin: 0; font: 34px/1 var(--font-display); color: var(--ink, #fff); letter-spacing: 1px; }
.dx-card p { margin: 0; font: 500 14px/1.5 var(--font-ui); color: var(--ink-2, #ccc); }
.dx-hint { color: var(--ink-3, #868a9a) !important; font-size: 13px !important; }
.dx-actions { display: flex; gap: 10px; }
.dx-face { min-height: 96px; display: grid; place-items: center; color: #c46bff; }
.dx-x { position: absolute; top: 8px; right: 8px; display: grid; place-items: center; width: 28px; height: 28px; background: none; border: 1px solid var(--line-2, #343b4a); color: var(--ink-2, #ccc); cursor: pointer; }
@media (prefers-reduced-motion: reduce) {
  .dx-mark, .dx-hop, .dx-bump, .dx-in .dx-tile, .dx-in .dx-cor { animation: none !important; }
}
</style>

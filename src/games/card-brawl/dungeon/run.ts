// Uma incursão numa Masmorra (docs/MASMORRA.md, seções 1, 4 e 5): o estado salvo e as regras de
// andar pelo mapa. Funções puras sobre o mapa gerado (dungeon/generator.ts); a tela só desenha e
// chama `move`. O mapa não é salvo: volta da seed.
//
// - Anda uma casa por vez, pelas salas e corredores.
// - Uma porta trancada pede uma chave do tipo dela; a chave é gasta e a porta fica aberta.
// - Ao entrar numa sala, ela se revela. Item e chave ficam no centro da sala: pisar pega.
// - Grupo, Invocador e Chefe barram a entrada da sala até a batalha (etapa 4).
import { Rng } from '../engine/rng'
import type { Cell } from '../engine/types'
import type { DungeonData, ItemDef } from './data'
import type { DungeonMap, RoomContent } from './generator'

export const RUN_KEY = 'card-brawl/masmorra'
export const RUN_VERSION = 1

export type RunStatus = 'active' | 'won' | 'lost' | 'fled'

export interface RunState {
  v: number
  dungeon: string
  seed: number
  /** Baralho escolhido na entrada (fica até o fim, decisão D5). */
  deck: string
  hp: number
  maxHp: number
  pos: Cell
  /** Para onde o sprite olha (1 = direita, -1 = esquerda). */
  facing: 1 | -1
  /** Salas em que o jogador já entrou (o resto fica na névoa). */
  visited: number[]
  /** Portas trancadas já abertas. */
  opened: number[]
  /** Salas cujo conteúdo já foi pego ou vencido. */
  cleared: number[]
  /** Chaves guardadas, por tipo. */
  keys: Record<string, number>
  /** Itens guardados para a próxima batalha. */
  bonus: { hp: number; exp: number; energy: { element: number; amount: number }[] }
  /** Moedas ganhas nesta incursão (já creditadas ao jogador quando pegas). */
  coins: number
  steps: number
  status: RunStatus
}

export type RunEvent =
  | { kind: 'blocked' }
  | { kind: 'door_locked'; door: number; key: string }
  | { kind: 'door_opened'; door: number; key: string }
  | { kind: 'enter_room'; room: number; content: RoomContent }
  | { kind: 'encounter'; room: number; content: RoomContent }
  | { kind: 'pickup'; room: number; item: ItemDef | null; key?: string; element?: number; coins?: number }

const k = (c: Cell) => `${c.x},${c.y}`

/** O que há em cada casa do mapa: uma sala ou um corredor. */
export interface MapIndex { at: (c: Cell) => { room?: number; door?: number } | undefined }
export function indexMap(map: DungeonMap): MapIndex {
  const cells = new Map<string, { room?: number; door?: number }>()
  for (const r of map.rooms) for (const c of r.cells) cells.set(k(c), { room: r.index })
  for (const d of map.doors) for (const c of d.cells) cells.set(k(c), { door: d.index })
  return { at: c => cells.get(k(c)) }
}

export function newRun(map: DungeonMap, deck: string, maxHp: number): RunState {
  const start = map.rooms[map.entrance]?.center ?? { x: 0, y: 0 }
  return {
    v: RUN_VERSION, dungeon: map.dungeon, seed: map.seed, deck, hp: maxHp, maxHp, pos: { ...start }, facing: 1,
    visited: [map.entrance], opened: [], cleared: [], keys: {}, bonus: { hp: 0, exp: 0, energy: [] }, coins: 0, steps: 0, status: 'active',
  }
}

const isFight = (c: RoomContent) => c.kind === 'group' || c.kind === 'summoner' || c.kind === 'boss'
/** O conteúdo ainda presente na sala (o que já foi pego ou vencido sai). */
export const roomContent = (run: RunState, map: DungeonMap, room: number): RoomContent =>
  run.cleared.includes(room) ? { kind: 'empty' } : map.rooms[room].content

/** Os elementos que um Cristal pode dar (todos, menos Neutro). */
const ENERGY_ELEMENTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

/** Aplica o item pego ao estado (devolve o evento). */
function pickUp(run: RunState, map: DungeonMap, data: DungeonData, room: number): RunEvent {
  const c = map.rooms[room].content
  run.cleared.push(room)
  if (c.kind === 'key') {
    run.keys[c.key] = (run.keys[c.key] ?? 0) + 1
    return { kind: 'pickup', room, item: c.item ? data.items[c.item] ?? null : null, key: c.key }
  }
  if (c.kind !== 'item') return { kind: 'blocked' }
  const item = data.items[c.item] ?? null
  if (!item) return { kind: 'pickup', room, item: null }
  switch (item.effect) {
    case 'heal': run.hp = run.maxHp; break
    case 'coins': run.coins += item.value; return { kind: 'pickup', room, item, coins: item.value }
    case 'hp_bonus': run.bonus.hp += item.value; break
    case 'exp_bonus': run.bonus.exp += item.value; break
    case 'key': if (item.key) run.keys[item.key] = (run.keys[item.key] ?? 0) + 1; break
    case 'energy': {
      // o elemento sai da seed e da casa da sala: o mesmo cristal dá sempre o mesmo elemento
      const rng = new Rng((run.seed ^ Math.imul(room + 1, 0x9e3779b1)) >>> 0 || 1)
      const element = ENERGY_ELEMENTS[rng.randiRange(0, ENERGY_ELEMENTS.length - 1)]
      run.bonus.energy.push({ element, amount: item.value })
      return { kind: 'pickup', room, item, element }
    }
  }
  return { kind: 'pickup', room, item }
}

/** Anda uma casa. Devolve o estado novo (o recebido não muda) e o que aconteceu. */
export function move(run: RunState, map: DungeonMap, data: DungeonData, index: MapIndex, dir: Cell): { run: RunState; events: RunEvent[] } {
  const next: RunState = JSON.parse(JSON.stringify(run))
  if (dir.x) next.facing = dir.x > 0 ? 1 : -1
  if (run.status !== 'active') return { run: next, events: [{ kind: 'blocked' }] }
  const target = { x: run.pos.x + dir.x, y: run.pos.y + dir.y }
  const spot = index.at(target)
  if (!spot) return { run: next, events: [{ kind: 'blocked' }] }
  const events: RunEvent[] = []
  if (spot.door !== undefined) {
    const door = map.doors[spot.door]
    if (door.lock && !next.opened.includes(door.index)) {
      if (!((next.keys[door.lock] ?? 0) > 0)) return { run: next, events: [{ kind: 'door_locked', door: door.index, key: door.lock }] }
      next.keys[door.lock]--
      if (!next.keys[door.lock]) delete next.keys[door.lock]
      next.opened.push(door.index)
      events.push({ kind: 'door_opened', door: door.index, key: door.lock })
    }
  }
  if (spot.room !== undefined) {
    const room = spot.room
    const content = roomContent(next, map, room)
    if (isFight(content)) {
      // a sala se revela, mas os inimigos barram a entrada até a batalha
      if (!next.visited.includes(room)) next.visited.push(room)
      return { run: next, events: [...events, { kind: 'encounter', room, content }] }
    }
    if (!next.visited.includes(room)) { next.visited.push(room); events.push({ kind: 'enter_room', room, content }) }
    const r = map.rooms[room]
    if ((content.kind === 'item' || content.kind === 'key') && target.x === r.center.x && target.y === r.center.y) events.push(pickUp(next, map, data, room))
  }
  next.pos = target
  next.steps++
  return { run: next, events }
}

/** Fugir (decisão D3): perde os itens guardados (chaves e bônus); moedas já ganhas ficam. */
export function flee(run: RunState): RunState {
  return { ...JSON.parse(JSON.stringify(run)), status: 'fled', keys: {}, bonus: { hp: 0, exp: 0, energy: [] } }
}

/** Salas e corredores à vista: as salas visitadas e os corredores que saem delas. */
export function visibleDoors(run: RunState, map: DungeonMap): number[] {
  return map.doors.filter(d => run.visited.includes(d.a) || run.visited.includes(d.b)).map(d => d.index)
}

// --- salvar ------------------------------------------------------------------------------------

interface Store { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

export function saveRun(run: RunState | null, store: Store): void {
  try { if (run) store.setItem(RUN_KEY, JSON.stringify(run)); else store.removeItem(RUN_KEY) } catch { /* sem armazenamento */ }
}

/** Lê a incursão salva (null se não houver, se for de outra versão ou se estiver ilegível). */
export function loadRun(store: Store): RunState | null {
  try {
    const raw = store.getItem(RUN_KEY)
    if (!raw) return null
    const r = JSON.parse(raw)
    if (!r || r.v !== RUN_VERSION || typeof r.dungeon !== 'string' || typeof r.seed !== 'number' || !r.pos) return null
    return r as RunState
  } catch { return null }
}

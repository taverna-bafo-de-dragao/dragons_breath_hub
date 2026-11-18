// Gerador do mapa de uma Masmorra (docs/MASMORRA.md, 2.4): uma função pura (Masmorra, dados, seed)
// → mapa. A mesma seed com os mesmos dados gera sempre o mesmo mapa.
//
// 1. sorteia o número de salas;
// 2. monta uma árvore a partir da Entrada: cada sala nova sai de uma sala já posta, por um corredor
//    reto (ou com uma curva), sem encostar em nada; com chance, liga duas salas por um corredor a mais;
// 3. a sala do chefe é a mais distante da Entrada, contando corredores;
// 4. tranca portas em camadas (ordem dos tipos de chave): a chave de cada porta vai para uma sala que
//    se alcança sem passar por ela; no fim, uma simulação confere que todo o mapa é alcançável;
// 5. distribui Grupos, Invocadores e Itens pelos pesos, sem passar dos totais;
// 6. garante uma poção a cada N salas, pela distância à Entrada.
import { Rng } from '../engine/rng'
import { TargetShape } from '../engine/enums'
import type { Cell } from '../engine/types'
import { blastCells, coneCells, crossCells, squareCells } from '../engine/targeting'
import type { DungeonData, DungeonDef, EnemyGroupDef, ItemDef, RoomDef, WeightedRef } from './data'

export type RoomContent =
  | { kind: 'entrance' }
  | { kind: 'empty' }
  | { kind: 'boss'; opponent: string | null }
  | { kind: 'item'; item: string }
  | { kind: 'key'; key: string; item: string | null }
  | { kind: 'group'; group: string }
  | { kind: 'summoner' }

export interface MapRoom {
  index: number
  /** Id da Sala (o registro) de onde saiu. */
  def: string
  shape: number
  radius: number
  /** Para onde o Cone abre (as outras formas ignoram). */
  dir: Cell
  center: Cell
  cells: Cell[]
  content: RoomContent
  /** Quantos corredores até a Entrada. */
  depth: number
}

export interface MapDoor {
  index: number
  /** As duas salas que o corredor liga (a, mais perto da Entrada; b, a outra). */
  a: number
  b: number
  /** As casas do corredor, da sala a até a sala b. */
  cells: Cell[]
  /** Tipo de chave que a porta pede (null = aberta). */
  lock: string | null
  /** Corredor a mais (fora da árvore). */
  extra: boolean
}

export interface DungeonMap {
  seed: number
  dungeon: string
  rooms: MapRoom[]
  doors: MapDoor[]
  entrance: number
  boss: number
  bounds: { minX: number; minY: number; maxX: number; maxY: number }
  /** O que o gerador não conseguiu cumprir (portas que não couberam etc.). */
  notes: string[]
}

const DIRS: Cell[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }]
const key = (c: Cell) => `${c.x},${c.y}`
const add = (a: Cell, b: Cell, k = 1): Cell => ({ x: a.x + b.x * k, y: a.y + b.y * k })
const dot = (a: Cell, b: Cell) => a.x * b.x + a.y * b.y

/** As casas de uma sala com o centro na origem (a mesma geometria das áreas de efeito). */
export function roomCells(shape: number, radius: number, dir: Cell = { x: 0, y: 1 }): Cell[] {
  const o = { x: 0, y: 0 }
  switch (shape) {
    case TargetShape.SQUARE: return squareCells(o, 2 * radius + 1)
    case TargetShape.BLAST: return blastCells(o, radius)
    case TargetShape.CROSS: return crossCells(o, radius)
    // o Cone sai da casa da origem e abre para `dir`
    case TargetShape.CONE: return [o, ...coneCells(o, dir, radius)]
    default: return [o]
  }
}

function pickWeighted<T>(rng: Rng, list: T[], weight: (t: T) => number): T | null {
  const total = list.reduce((n, t) => n + Math.max(0, weight(t)), 0)
  if (!(total > 0)) return null
  let r = rng.randf() * total
  for (const t of list) { r -= Math.max(0, weight(t)); if (r < 0) return t }
  return list[list.length - 1]
}
const shuffle = <T>(rng: Rng, list: T[]): T[] => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = rng.randiRange(0, i); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/** A casa de `cells` mais adiante na direção `d` (entre as empatadas, a do meio). */
function edgeCell(cells: Cell[], d: Cell): Cell {
  const best = Math.max(...cells.map(c => dot(c, d)))
  const row = cells.filter(c => dot(c, d) === best).sort((a, b) => (a.x - b.x) || (a.y - b.y))
  return row[Math.floor(row.length / 2)]
}

/** O mapa ocupado: casas usadas e a margem de uma casa em volta de cada peça. */
class Occupancy {
  used = new Set<string>()
  has = (c: Cell) => this.used.has(key(c))
  /** Livre, e sem vizinho ocupado (a não ser os `allow`). */
  clear(cells: Cell[], allow: Set<string> = new Set()): boolean {
    for (const c of cells) {
      if (this.has(c)) return false
      for (const d of [...DIRS, { x: 1, y: 1 }, { x: 1, y: -1 }, { x: -1, y: 1 }, { x: -1, y: -1 }]) {
        const n = add(c, d)
        if (this.has(n) && !allow.has(key(n))) return false
      }
    }
    return true
  }
  mark(cells: Cell[]): void { for (const c of cells) this.used.add(key(c)) }
}

/** Gera o mapa. `data` são os registros em uso (salas, grupos, itens, chaves). */
export function generateDungeon(dungeon: DungeonDef, data: DungeonData, seed: number): DungeonMap {
  const rng = new Rng(seed || 1)
  const notes: string[] = []
  const roomPool: { def: RoomDef; weight: number }[] = dungeon.rooms.length
    ? dungeon.rooms.map(r => ({ def: data.rooms[r.id], weight: r.weight })).filter(r => r.def)
    : Object.values(data.rooms).map(def => ({ def, weight: def.weight }))
  const target = rng.randiRange(Math.min(dungeon.rooms_min, dungeon.rooms_max), Math.max(dungeon.rooms_min, dungeon.rooms_max))
  const rooms: MapRoom[] = []
  const doors: MapDoor[] = []
  const occ = new Occupancy()

  const rollRoom = () => {
    const pick = pickWeighted(rng, roomPool, r => r.weight)
    if (!pick) return null
    const def = pick.def
    const radius = rng.randiRange(Math.min(def.radius_min, def.radius_max), Math.max(def.radius_min, def.radius_max))
    return { def, radius }
  }

  // --- 2. a árvore de salas --------------------------------------------------------------------
  const first = rollRoom()
  if (!first) return { seed, dungeon: dungeon.id, rooms, doors, entrance: 0, boss: 0, bounds: { minX: 0, minY: 0, maxX: 0, maxY: 0 }, notes: ['Não há salas para sortear.'] }
  {
    const dir = DIRS[rng.randiRange(0, 3)]
    const cells = roomCells(first.def.shape, first.radius, dir)
    occ.mark(cells)
    rooms.push({ index: 0, def: first.def.id, shape: first.def.shape, radius: first.radius, dir, center: { x: 0, y: 0 }, cells, content: { kind: 'entrance' }, depth: 0 })
  }

  /** Um corredor de `len` casas saindo de `start` na direção `d`; com curva, desvia de lado no meio. */
  const corridor = (start: Cell, d: Cell, len: number): { cells: Cell[]; end: Cell; dir: Cell } => {
    const cells: Cell[] = []
    let at = start
    let dir = d
    const bendAt = len >= 3 && rng.randf() < dungeon.corridor_bend ? rng.randiRange(1, len - 2) : -1
    for (let i = 0; i < len; i++) {
      at = add(at, dir)
      cells.push(at)
      if (i === bendAt) {
        // vira para um lado, anda até 2 casas, e volta a seguir em frente
        const side = rng.randf() < 0.5 ? { x: d.y, y: d.x } : { x: -d.y, y: -d.x }
        const steps = rng.randiRange(1, 2)
        for (let s = 0; s < steps; s++) { at = add(at, side); cells.push(at) }
        dir = d
      }
    }
    return { cells, end: at, dir }
  }

  const ATTEMPTS = 60
  for (let n = 1; n < target; n++) {
    let placed = false
    for (let tries = 0; tries < ATTEMPTS && !placed; tries++) {
      const parent = rooms[rng.randiRange(0, rooms.length - 1)]
      const d = DIRS[rng.randiRange(0, 3)]
      const roll = rollRoom()
      if (!roll) break
      const exit = edgeCell(parent.cells, d)
      const len = rng.randiRange(Math.min(dungeon.corridor_min, dungeon.corridor_max), Math.max(dungeon.corridor_min, dungeon.corridor_max))
      const cor = corridor(exit, d, len)
      // a sala nova encosta a casa de trás dela no fim do corredor
      const coneDir = roll.def.shape === TargetShape.CONE ? d : DIRS[rng.randiRange(0, 3)]
      const local = roomCells(roll.def.shape, roll.radius, coneDir)
      const back = edgeCell(local, { x: -d.x, y: -d.y })
      const entry = add(cor.end, d)
      const center = { x: entry.x - back.x, y: entry.y - back.y }
      const cells = local.map(c => add(c, center))
      // o corredor só encosta na sala de origem, e só pela primeira casa
      if (!occ.clear([cor.cells[0]], new Set(parent.cells.map(key)))) continue
      if (!occ.clear(cor.cells.slice(1))) continue
      const corSet = new Set(cor.cells.map(key))
      const tmp = new Occupancy(); tmp.used = new Set(occ.used)
      tmp.mark(cor.cells)
      if (!tmp.clear(cells, new Set([key(cor.end)]))) continue
      if (cells.some(c => corSet.has(key(c)))) continue
      occ.mark(cor.cells)
      occ.mark(cells)
      const index = rooms.length
      rooms.push({ index, def: roll.def.id, shape: roll.def.shape, radius: roll.radius, dir: coneDir, center, cells, content: { kind: 'empty' }, depth: parent.depth + 1 })
      doors.push({ index: doors.length, a: parent.index, b: index, cells: cor.cells, lock: null, extra: false })
      placed = true
    }
    if (!placed) { notes.push(`Só couberam ${rooms.length} de ${target} salas.`); break }
  }

  // ligações extras: duas salas que se olham em linha reta, com espaço livre entre elas
  if (dungeon.extra_links > 0 && rooms.length > 2) {
    const linked = new Set(doors.map(dr => `${Math.min(dr.a, dr.b)}-${Math.max(dr.a, dr.b)}`))
    for (let i = 0; i < rooms.length; i++) for (let j = i + 1; j < rooms.length; j++) {
      if (linked.has(`${i}-${j}`) || rng.randf() >= dungeon.extra_links) continue
      const link = straightLink(rooms[i], rooms[j], dungeon, occ)
      if (!link) continue
      occ.mark(link)
      doors.push({ index: doors.length, a: i, b: j, cells: link, lock: null, extra: true })
      linked.add(`${i}-${j}`)
    }
  }

  // --- 3. distância à Entrada e o chefe -------------------------------------------------------------
  const adj = (i: number) => doors.filter(dr => dr.a === i || dr.b === i).map(dr => ({ door: dr, to: dr.a === i ? dr.b : dr.a }))
  const dist = new Array(rooms.length).fill(Infinity)
  dist[0] = 0
  for (const queue = [0]; queue.length;) {
    const i = queue.shift()!
    for (const e of adj(i)) if (dist[e.to] === Infinity) { dist[e.to] = dist[i] + 1; queue.push(e.to) }
  }
  rooms.forEach(r => { r.depth = dist[r.index] })
  let boss = 0
  for (const r of rooms) if (r.depth > rooms[boss].depth || (r.depth === rooms[boss].depth && r.index > boss)) boss = r.index
  if (rooms.length > 1) rooms[boss].content = { kind: 'boss', opponent: dungeon.boss.opponent }

  // --- 4. portas trancadas em camadas ---------------------------------------------------------------
  const keyTypes = Object.values(data.keys).filter(k => (dungeon.locks[k.id] ?? 0) > 0).sort((a, b) => a.order - b.order)
  const itemPool: { def: ItemDef; weight: number }[] = (dungeon.items.length
    ? dungeon.items.map(r => ({ def: data.items[r.id], weight: r.weight }))
    : Object.values(data.items).map(def => ({ def, weight: def.weight }))).filter(x => x.def)
  const free = (i: number) => rooms[i].content.kind === 'empty'
  /** Simula a incursão: pega as chaves que alcança e abre as portas. Devolve as salas alcançadas. */
  const reachable = (ignoreDoor = -1): Set<number> => {
    const seen = new Set<number>([0])
    const keys: Record<string, number> = {}
    const opened = new Set<number>()
    let progress = true
    while (progress) {
      progress = false
      for (const i of seen) { const c = rooms[i].content; if (c.kind === 'key' && !opened.has(-1 - i)) { keys[c.key] = (keys[c.key] ?? 0) + 1; opened.add(-1 - i); progress = true } }
      for (const dr of doors) {
        if (dr.index === ignoreDoor) continue
        const inA = seen.has(dr.a), inB = seen.has(dr.b)
        if (inA === inB) continue
        if (dr.lock && !opened.has(dr.index)) {
          if (!(keys[dr.lock] > 0)) continue
          keys[dr.lock]--
          opened.add(dr.index)
        }
        seen.add(inA ? dr.b : dr.a)
        progress = true
      }
    }
    return seen
  }
  for (const kt of keyTypes) {
    const want = dungeon.locks[kt.id] ?? 0
    let done = 0
    const isLast = kt === keyTypes[keyTypes.length - 1]
    for (let n = 0; n < want; n++) {
      // a porta do chefe é a primeira candidata da última camada
      const bossDoor = doors.find(dr => !dr.extra && dr.b === boss)
      const candidates = shuffle(rng, doors.filter(dr => !dr.lock && !dr.extra))
      if (isLast && bossDoor && !bossDoor.lock) candidates.sort((a, b) => (a === bossDoor ? -1 : b === bossDoor ? 1 : 0))
      let ok = false
      for (const dr of candidates) {
        dr.lock = kt.id
        // a chave vai para uma sala livre alcançável sem passar por esta porta
        const before = reachable(dr.index)
        const spots = shuffle(rng, [...before].filter(i => i !== 0 && free(i)))
        for (const spot of spots) {
          const item = pickWeighted(rng, itemPool.filter(x => x.def.effect === 'key' && x.def.key === kt.id), x => x.weight)?.def.id ?? null
          rooms[spot].content = { kind: 'key', key: kt.id, item }
          if (reachable().size === rooms.length) { ok = true; break }
          rooms[spot].content = { kind: 'empty' }
        }
        if (ok) break
        dr.lock = null
      }
      if (!ok) break
      done++
    }
    if (done < want) notes.push(`Só couberam ${done} de ${want} porta(s) de ${kt.name}.`)
  }

  // --- 5. conteúdo das salas ---------------------------------------------------------------------
  const groupPool: { def: EnemyGroupDef; weight: number }[] = (dungeon.groups.length
    ? dungeon.groups.map((r: WeightedRef) => ({ def: data.groups[r.id], weight: r.weight }))
    : Object.values(data.groups).map(def => ({ def, weight: 1 }))).filter(x => x.def)
  const loot = itemPool.filter(x => x.def.effect !== 'key')
  const left = { group: groupPool.length ? dungeon.groups_max : 0, summoner: dungeon.summoners_max, item: loot.length ? dungeon.items_max : 0 }
  for (const r of rooms) {
    if (!free(r.index)) continue
    const def = data.rooms[r.def]
    const options = (['empty', 'item', 'group', 'summoner'] as const).filter(k => k === 'empty' || left[k] > 0)
    const kind = pickWeighted(rng, options, k => def?.contents[k] ?? (k === 'empty' ? 1 : 0)) ?? 'empty'
    if (kind === 'item') { r.content = { kind: 'item', item: pickWeighted(rng, loot, x => x.weight)!.def.id }; left.item-- }
    else if (kind === 'group') { r.content = { kind: 'group', group: pickWeighted(rng, groupPool, x => x.weight)!.def.id }; left.group-- }
    else if (kind === 'summoner') { r.content = { kind: 'summoner' }; left.summoner-- }
  }

  // --- 6. uma poção a cada N salas, pela distância --------------------------------------------------
  if (dungeon.potion_every > 0) {
    const potion = pickWeighted(rng, itemPool.filter(x => x.def.effect === 'heal'), x => x.weight)?.def ?? Object.values(data.items).find(it => it.effect === 'heal') ?? null
    if (!potion) notes.push('Sem item de Cura total para garantir as poções.')
    else {
      const order = [...rooms].sort((a, b) => a.depth - b.depth || a.index - b.index)
      for (let i = 0; i < order.length; i += dungeon.potion_every) {
        const chunk = order.slice(i, i + dungeon.potion_every)
        if (chunk.length < dungeon.potion_every) break
        const healed = chunk.some(r => r.content.kind === 'item' && data.items[r.content.item]?.effect === 'heal')
        if (healed) continue
        const spot = chunk.find(r => r.content.kind === 'empty') ?? chunk.find(r => r.content.kind === 'item')
        if (spot) spot.content = { kind: 'item', item: potion.id }
      }
    }
  }

  const all = [...rooms.flatMap(r => r.cells), ...doors.flatMap(d => d.cells)]
  const bounds = {
    minX: Math.min(...all.map(c => c.x)), minY: Math.min(...all.map(c => c.y)),
    maxX: Math.max(...all.map(c => c.x)), maxY: Math.max(...all.map(c => c.y)),
  }
  return { seed, dungeon: dungeon.id, rooms, doors, entrance: 0, boss, bounds, notes }
}

/** Um corredor reto entre duas salas que se olham num eixo, se o caminho estiver livre. */
function straightLink(a: MapRoom, b: MapRoom, m: DungeonDef, occ: Occupancy): Cell[] | null {
  const inB = new Set(b.cells.map(key))
  for (const d of DIRS) {
    for (const c of a.cells) {
      const out = add(c, d)
      if (occ.has(out)) continue
      const path: Cell[] = []
      let at = out
      for (let i = 0; i < m.corridor_max + 1; i++) {
        if (inB.has(key(at))) {
          if (path.length < m.corridor_min) break
          // o caminho não encosta em nada além das duas salas
          const allow = new Set([key(c), key(at), ...a.cells.map(key), ...b.cells.map(key)])
          const tmp = new Occupancy(); tmp.used = new Set([...occ.used].filter(k => !allow.has(k)))
          for (const k of [...a.cells, ...b.cells].map(key)) tmp.used.delete(k)
          if (!tmp.clear(path)) break
          // e nenhuma casa do caminho fica ao lado de outra sala
          const near = path.every(p => DIRS.every(dd => { const n = key(add(p, dd)); return !occ.used.has(n) || allow.has(n) }))
          return near ? path : null
        }
        if (occ.has(at)) break
        path.push(at)
        at = add(at, d)
      }
    }
  }
  return null
}

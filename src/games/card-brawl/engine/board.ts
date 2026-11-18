// Grade de ocupação 16×12 (porte de scripts/core/board_state.gd).
// Cada casa guarda o id da criatura que a ocupa (0 = vazia); uma criatura grande escreve o
// seu id em todas as casas do seu corpo, com a âncora no canto superior esquerdo.
import type { Cell } from './types'

export const WIDTH = 16
export const HEIGHT = 12
export const EMPTY = 0

/** 4 direções (cima, direita, baixo, esquerda), na ordem do Godot. */
export const DIRECTIONS: readonly Cell[] = [
  { x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 },
]
/** 8 vizinhos. */
export const NEIGHBOURS: readonly Cell[] = [
  { x: -1, y: -1 }, { x: 0, y: -1 }, { x: 1, y: -1 },
  { x: -1, y: 0 }, { x: 1, y: 0 },
  { x: -1, y: 1 }, { x: 0, y: 1 }, { x: 1, y: 1 },
]

export const cell = (x: number, y: number): Cell => ({ x, y })
export const add = (a: Cell, b: Cell): Cell => ({ x: a.x + b.x, y: a.y + b.y })
export const sameCell = (a: Cell, b: Cell): boolean => a.x === b.x && a.y === b.y
export const cellKey = (c: Cell): number => c.y * 1000 + c.x
export const UNAIMED: Cell = Object.freeze({ x: -1, y: -1 }) as Cell
export const isUnaimed = (c: Cell | null | undefined): boolean => !c || (c.x === -1 && c.y === -1)

export function isInside(c: Cell): boolean {
  return c.x >= 0 && c.y >= 0 && c.x < WIDTH && c.y < HEIGHT
}

export function footprint(anchor: Cell, extent: number): Cell[] {
  const cells: Cell[] = []
  for (let dy = 0; dy < extent; dy++) for (let dx = 0; dx < extent; dx++) cells.push({ x: anchor.x + dx, y: anchor.y + dy })
  return cells
}

export const manhattan = (a: Cell, b: Cell): number => Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
export const chebyshev = (a: Cell, b: Cell): number => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))

/** Menor distância Manhattan entre dois corpos (-1 se algum estiver vazio). */
export function footprintDistance(a: Cell[], b: Cell[]): number {
  if (!a.length || !b.length) return -1
  let best = -1
  for (const ca of a) for (const cb of b) { const d = manhattan(ca, cb); if (best < 0 || d < best) best = d }
  return best
}

/** Menor distância Chebyshev entre dois corpos: o "alcance" (diagonal conta como 1). */
export function footprintReach(a: Cell[], b: Cell[]): number {
  if (!a.length || !b.length) return -1
  let best = -1
  for (const ca of a) for (const cb of b) { const d = chebyshev(ca, cb); if (best < 0 || d < best) best = d }
  return best
}

export const areAdjacent = (a: Cell[], b: Cell[]): boolean => footprintReach(a, b) === 1

export class Board {
  cells: Int32Array

  constructor(cells?: Int32Array) {
    this.cells = cells ? new Int32Array(cells) : new Int32Array(WIDTH * HEIGHT)
  }

  clear(): void { this.cells.fill(EMPTY) }

  private static index(c: Cell): number { return c.y * WIDTH + c.x }

  getOccupant(c: Cell): number {
    return isInside(c) ? this.cells[Board.index(c)] : EMPTY
  }

  isFree(c: Cell): boolean {
    return isInside(c) && this.cells[Board.index(c)] === EMPTY
  }

  getCellsOf(id: number): Cell[] {
    const found: Cell[] = []
    if (id === EMPTY) return found
    for (let i = 0; i < this.cells.length; i++) if (this.cells[i] === id) found.push({ x: i % WIDTH, y: Math.floor(i / WIDTH) })
    return found
  }

  getAnchorOf(id: number): Cell {
    const cells = this.getCellsOf(id)
    if (!cells.length) return { x: -1, y: -1 }
    let anchor = cells[0]
    for (const c of cells) if (c.y < anchor.y || (c.y === anchor.y && c.x < anchor.x)) anchor = c
    return anchor
  }

  canPlace(anchor: Cell, extent: number, ignoreId = EMPTY): boolean {
    for (const c of footprint(anchor, extent)) {
      if (!isInside(c)) return false
      const occupant = this.cells[Board.index(c)]
      if (occupant !== EMPTY && occupant !== ignoreId) return false
    }
    return true
  }

  place(id: number, anchor: Cell, extent: number): boolean {
    if (id === EMPTY || !this.canPlace(anchor, extent, id)) return false
    for (const c of footprint(anchor, extent)) this.cells[Board.index(c)] = id
    return true
  }

  remove(id: number): void {
    if (id === EMPTY) return
    for (let i = 0; i < this.cells.length; i++) if (this.cells[i] === id) this.cells[i] = EMPTY
  }

  move(id: number, anchor: Cell, extent: number): boolean {
    if (!this.canPlace(anchor, extent, id)) return false
    this.remove(id)
    return this.place(id, anchor, extent)
  }

  distanceBetween(a: number, b: number): number {
    return footprintDistance(this.getCellsOf(a), this.getCellsOf(b))
  }

  /** O corpo cabe inteiro dentro do tabuleiro (ocupado ou não): é por onde quem voa passa. */
  private fitsBoard(anchor: Cell, extent: number): boolean {
    return footprint(anchor, extent).every(isInside)
  }

  /**
   * Âncoras alcançáveis em até maxSteps passos ortogonais (BFS). Sem fly, não atravessa
   * ninguém; com fly (Voo), passa por cima, mas só para onde o corpo cabe livre.
   */
  reachableAnchors(origin: Cell, extent: number, maxSteps: number, id = EMPTY, blocked?: Set<number>, fly = false): Cell[] {
    const result: Cell[] = []
    if (maxSteps <= 0) return result
    const visited = new Map<number, number>([[cellKey(origin), 0]])
    const queue: Cell[] = [origin]
    while (queue.length) {
      const current = queue.shift()!
      const steps = visited.get(cellKey(current))!
      if (steps >= maxSteps) continue
      for (const d of DIRECTIONS) {
        const cand = add(current, d)
        const k = cellKey(cand)
        if (visited.has(k)) continue
        const free = this.canPlace(cand, extent, id)
        if (!free && !(fly && this.fitsBoard(cand, extent))) continue
        if (this.footprintBlocked(cand, extent, blocked)) continue
        visited.set(k, steps + 1)
        queue.push(cand)
        if (free) result.push(cand)
      }
    }
    return result
  }

  /** O menor caminho até target: as âncoras passo a passo, sem a de partida (null = inalcançável). */
  findPath(origin: Cell, target: Cell, extent: number, maxSteps: number, id = EMPTY, blocked?: Set<number>, fly = false): Cell[] | null {
    if (sameCell(origin, target)) return []
    if (fly && !this.canPlace(target, extent, id)) return null
    const visited = new Map<number, number>([[cellKey(origin), 0]])
    const parent = new Map<number, Cell>()
    const queue: Cell[] = [origin]
    while (queue.length) {
      const current = queue.shift()!
      const steps = visited.get(cellKey(current))!
      if (steps >= maxSteps) continue
      for (const d of DIRECTIONS) {
        const cand = add(current, d)
        const k = cellKey(cand)
        if (visited.has(k)) continue
        const free = this.canPlace(cand, extent, id)
        if (!free && !(fly && this.fitsBoard(cand, extent))) continue
        if (this.footprintBlocked(cand, extent, blocked)) continue
        visited.set(k, steps + 1)
        parent.set(k, current)
        if (sameCell(cand, target)) {
          const path: Cell[] = [cand]
          for (let at = current; !sameCell(at, origin); at = parent.get(cellKey(at))!) path.unshift(at)
          return path
        }
        queue.push(cand)
      }
    }
    return null
  }

  /** Passos do menor caminho até target (-1 = inalcançável em maxSteps). fly: ver reachableAnchors. */
  pathCost(origin: Cell, target: Cell, extent: number, maxSteps: number, id = EMPTY, blocked?: Set<number>, fly = false): number {
    if (sameCell(origin, target)) return 0
    if (fly && !this.canPlace(target, extent, id)) return -1
    const visited = new Map<number, number>([[cellKey(origin), 0]])
    const queue: Cell[] = [origin]
    while (queue.length) {
      const current = queue.shift()!
      const steps = visited.get(cellKey(current))!
      if (steps >= maxSteps) continue
      for (const d of DIRECTIONS) {
        const cand = add(current, d)
        const k = cellKey(cand)
        if (visited.has(k)) continue
        const free = this.canPlace(cand, extent, id)
        if (!free && !(fly && this.fitsBoard(cand, extent))) continue
        if (this.footprintBlocked(cand, extent, blocked)) continue
        if (sameCell(cand, target)) return steps + 1
        visited.set(k, steps + 1)
        queue.push(cand)
      }
    }
    return -1
  }

  private footprintBlocked(anchor: Cell, extent: number, blocked?: Set<number>): boolean {
    if (!blocked || !blocked.size) return false
    return footprint(anchor, extent).some(c => blocked.has(cellKey(c)))
  }

  clone(): Board { return new Board(this.cells) }
}

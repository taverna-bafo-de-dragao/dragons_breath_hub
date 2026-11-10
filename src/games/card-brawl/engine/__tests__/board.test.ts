// Porte de test/board_state_test.gd
import { beforeEach, describe, expect, it } from 'vitest'
import {
  Board, EMPTY, HEIGHT, WIDTH, areAdjacent, cellKey, chebyshev, footprint, footprintDistance, footprintReach, isInside, manhattan,
} from '../board'
import { sizeExtent } from '../cards'
import { Size } from '../enums'
import { at } from './fixture'

const sortCells = (cells: { x: number; y: number }[]) => [...cells].sort((a, b) => a.y - b.y || a.x - b.x)

describe('BoardState', () => {
  let board: Board
  beforeEach(() => { board = new Board() })

  it('tem 16 de largura e 12 de altura', () => {
    expect(WIDTH).toBe(16)
    expect(HEIGHT).toBe(12)
    expect(isInside(at(0, 0))).toBe(true)
    expect(isInside(at(15, 11))).toBe(true)
    expect(isInside(at(16, 0))).toBe(false)
    expect(isInside(at(0, 12))).toBe(false)
    expect(isInside(at(-1, 5))).toBe(false)
  })

  it('indexa as casas pela largura da linha', () => {
    for (let y = 0; y < HEIGHT; y++) board.place(y + 1, at(WIDTH - 1, y), 1)
    for (let y = 0; y < HEIGHT; y++) expect(board.getOccupant(at(WIDTH - 1, y))).toBe(y + 1)
  })

  it('distância Manhattan ignora diagonais', () => {
    expect(manhattan(at(0, 0), at(3, 4))).toBe(7)
    expect(manhattan(at(5, 5), at(5, 5))).toBe(0)
    expect(manhattan(at(2, 2), at(1, 1))).toBe(2)
  })

  it('extensão do tamanho segue o GDD (com Gigantesco 4x4)', () => {
    expect(sizeExtent(Size.MEDIUM)).toBe(1)
    expect(sizeExtent(Size.SMALL)).toBe(1)
    expect(sizeExtent(Size.LARGE)).toBe(2)
    expect(sizeExtent(Size.HUGE)).toBe(3)
    expect(sizeExtent(Size.GARGANTUAN)).toBe(4)
  })

  it('criatura Grande ocupa 2x2', () => {
    expect(board.place(7, at(4, 4), 2)).toBe(true)
    expect(sortCells(board.getCellsOf(7))).toEqual(sortCells([at(4, 4), at(5, 4), at(4, 5), at(5, 5)]))
    expect(board.getOccupant(at(5, 5))).toBe(7)
    expect(board.getOccupant(at(6, 6))).toBe(EMPTY)
  })

  it('criatura Enorme ocupa 3x3', () => {
    expect(board.place(9, at(0, 0), 3)).toBe(true)
    expect(board.getCellsOf(9)).toHaveLength(9)
    expect(board.getOccupant(at(2, 2))).toBe(9)
  })

  it('recusa sobreposição', () => {
    board.place(1, at(3, 3), 1)
    expect(board.canPlace(at(3, 3), 1)).toBe(false)
    expect(board.canPlace(at(2, 2), 2)).toBe(false)
    expect(board.canPlace(at(4, 4), 2)).toBe(true)
  })

  it('recusa corpo que sai do tabuleiro', () => {
    expect(board.canPlace(at(15, 11), 3)).toBe(false)
    expect(board.canPlace(at(13, 9), 3)).toBe(true)
    expect(board.canPlace(at(14, 9), 3)).toBe(false)
    expect(board.canPlace(at(13, 10), 3)).toBe(false)
  })

  it('mover libera as casas antigas', () => {
    board.place(4, at(1, 1), 2)
    expect(board.move(4, at(6, 6), 2)).toBe(true)
    expect(board.getOccupant(at(1, 1))).toBe(EMPTY)
    expect(board.getOccupant(at(6, 6))).toBe(4)
  })

  it('distância entre corpos e adjacência', () => {
    const a = footprint(at(4, 4), 2)
    const b = footprint(at(6, 4), 1)
    expect(footprintDistance(a, b)).toBe(1)
    expect(areAdjacent(a, b)).toBe(true)
    expect(areAdjacent(a, footprint(at(10, 10), 1))).toBe(false)
  })

  it('alcance conta diagonais, movimento não', () => {
    expect(manhattan(at(5, 5), at(6, 6))).toBe(2)
    expect(chebyshev(at(5, 5), at(6, 6))).toBe(1)
    const here = footprint(at(5, 5), 1)
    const diagonal = footprint(at(6, 6), 1)
    expect(areAdjacent(here, diagonal)).toBe(true)
    expect(footprintReach(here, diagonal)).toBe(1)
    const knight = footprint(at(7, 7), 1)
    expect(footprintReach(here, knight)).toBe(2)
    expect(areAdjacent(here, knight)).toBe(false)
    expect(board.pathCost(at(5, 5), at(6, 6), 1, 4)).toBe(2)
  })

  it('âncoras alcançáveis respeitam a VEL', () => {
    expect(sortCells(board.reachableAnchors(at(8, 8), 1, 1))).toEqual(sortCells([at(8, 7), at(9, 8), at(8, 9), at(7, 8)]))
    expect(board.reachableAnchors(at(8, 8), 1, 2)).toHaveLength(12)
  })

  it('contorna casas ocupadas', () => {
    board.place(1, at(8, 7), 1)
    board.place(2, at(9, 8), 1)
    board.place(3, at(7, 8), 1)
    expect(board.reachableAnchors(at(8, 8), 1, 1)).toEqual([at(8, 9)])
  })

  it('não entra em casas bloqueadas', () => {
    const blocked = new Set([cellKey(at(8, 7)), cellKey(at(9, 8))])
    expect(sortCells(board.reachableAnchors(at(8, 8), 1, 1, EMPTY, blocked))).toEqual(sortCells([at(8, 9), at(7, 8)]))
  })

  it('custo de caminho em passos', () => {
    expect(board.pathCost(at(0, 0), at(3, 0), 1, 5)).toBe(3)
    expect(board.pathCost(at(0, 0), at(2, 2), 1, 5)).toBe(4)
    expect(board.pathCost(at(0, 0), at(9, 9), 1, 3)).toBe(-1)
  })

  it('clone é independente', () => {
    board.place(5, at(2, 3), 2)
    const copy = board.clone()
    copy.remove(5)
    expect(board.getCellsOf(5)).toHaveLength(4)
    expect(copy.getCellsOf(5)).toHaveLength(0)
  })
})

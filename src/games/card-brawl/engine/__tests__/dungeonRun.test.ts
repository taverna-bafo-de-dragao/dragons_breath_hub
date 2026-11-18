// Incursão na Masmorra (dungeon/run.ts): andar, portas trancadas, itens, inimigos, fugir e salvar.
import { describe, expect, it } from 'vitest'
import dungeonsJson from '../../data/dungeons.json'
import type { DungeonData } from '../../dungeon/data'
import { generateDungeon, roomCells, type DungeonMap, type RoomContent } from '../../dungeon/generator'
import { RUN_KEY, flee, indexMap, loadRun, move, newRun, saveRun, visibleDoors, type RunState } from '../../dungeon/run'
import { TargetShape } from '../enums'

const DATA = JSON.parse(JSON.stringify(dungeonsJson)) as DungeonData
const R = { x: 1, y: 0 }, L = { x: -1, y: 0 }

/**
 * Mapa feito à mão: três salas quadradas de raio 1 numa linha, ligadas por corredores de 2 casas.
 * Sala 0 (Entrada) em x=0, sala 1 em x=5, sala 2 em x=10. A porta 1 (sala 1 → 2) pede bronze.
 */
function line(c1: RoomContent, c2: RoomContent, lock: string | null = null): DungeonMap {
  const room = (index: number, cx: number, content: RoomContent) => ({
    index, def: 'camara_quadrada', shape: TargetShape.SQUARE, radius: 1, dir: { x: 0, y: 1 }, center: { x: cx, y: 0 },
    cells: roomCells(TargetShape.SQUARE, 1).map(c => ({ x: c.x + cx, y: c.y })), content, depth: index,
  })
  return {
    seed: 7, dungeon: 'masmorra_exemplo', entrance: 0, boss: 2, notes: [], bounds: { minX: -1, minY: -1, maxX: 11, maxY: 1 },
    rooms: [room(0, 0, { kind: 'entrance' }), room(1, 5, c1), room(2, 10, c2)],
    doors: [
      { index: 0, a: 0, b: 1, cells: [{ x: 2, y: 0 }, { x: 3, y: 0 }], lock: null, extra: false },
      { index: 1, a: 1, b: 2, cells: [{ x: 7, y: 0 }, { x: 8, y: 0 }], lock, extra: false },
    ],
  }
}
function walk(run: RunState, map: DungeonMap, dir: { x: number; y: number }, n: number) {
  const idx = indexMap(map)
  const events = []
  for (let i = 0; i < n; i++) { const r = move(run, map, DATA, idx, dir); run = r.run; events.push(...r.events) }
  return { run, events }
}

describe('andar', () => {
  it('começa no centro da Entrada, com o PV cheio', () => {
    const run = newRun(line({ kind: 'empty' }, { kind: 'empty' }), 'Baralho Inicial', 20)
    expect(run.pos).toEqual({ x: 0, y: 0 })
    expect(run.hp).toBe(20)
    expect(run.visited).toEqual([0])
  })
  it('fora do mapa não anda', () => {
    const map = line({ kind: 'empty' }, { kind: 'empty' })
    const { run, events } = walk(newRun(map, 'd', 20), map, { x: 0, y: -1 }, 2)
    expect(run.pos).toEqual({ x: 0, y: -1 })
    expect(events.at(-1)).toEqual({ kind: 'blocked' })
  })
  it('o estado recebido não muda', () => {
    const map = line({ kind: 'empty' }, { kind: 'empty' })
    const run = newRun(map, 'd', 20)
    move(run, map, DATA, indexMap(map), R)
    expect(run.pos).toEqual({ x: 0, y: 0 })
  })
  it('entrar numa sala a revela', () => {
    const map = line({ kind: 'empty' }, { kind: 'empty' })
    const { run, events } = walk(newRun(map, 'd', 20), map, R, 4)
    expect(run.visited).toContain(1)
    expect(events.some(e => e.kind === 'enter_room' && e.room === 1)).toBe(true)
    expect(visibleDoors(run, map)).toEqual([0, 1])
  })
  it('vira o sprite para o lado em que anda', () => {
    const map = line({ kind: 'empty' }, { kind: 'empty' })
    expect(walk(newRun(map, 'd', 20), map, L, 1).run.facing).toBe(-1)
  })
})

describe('itens', () => {
  it('pisar no centro pega o item; a poção cura tudo', () => {
    const map = line({ kind: 'item', item: 'pocao' }, { kind: 'empty' })
    const start = { ...newRun(map, 'd', 20), hp: 5 }
    const { run, events } = walk(start, map, R, 5)
    expect(run.hp).toBe(20)
    expect(run.cleared).toContain(1)
    expect(events.some(e => e.kind === 'pickup' && e.item?.id === 'pocao')).toBe(true)
    // pegar de novo não acontece
    expect(walk(walk(run, map, L, 1).run, map, R, 1).events.some(e => e.kind === 'pickup')).toBe(false)
  })
  it('moedas, bônus de PV e de EXP', () => {
    for (const [item, check] of [
      ['moedas', (r: RunState) => expect(r.coins).toBe(25)],
      ['coracao', (r: RunState) => expect(r.bonus.hp).toBe(3)],
      ['orbe_exp', (r: RunState) => expect(r.bonus.exp).toBe(50)],
    ] as const) {
      const map = line({ kind: 'item', item }, { kind: 'empty' })
      check(walk(newRun(map, 'd', 20), map, R, 5).run)
    }
  })
  it('o cristal dá energia de um elemento, sempre o mesmo para a mesma seed', () => {
    const map = line({ kind: 'item', item: 'cristal' }, { kind: 'empty' })
    const a = walk(newRun(map, 'd', 20), map, R, 5).run.bonus.energy
    const b = walk(newRun(map, 'd', 20), map, R, 5).run.bonus.energy
    expect(a).toHaveLength(1)
    expect(a[0].element).toBeGreaterThanOrEqual(1)
    expect(a).toEqual(b)
  })
})

describe('portas', () => {
  it('sem a chave, a porta trancada barra', () => {
    const map = line({ kind: 'empty' }, { kind: 'empty' }, 'bronze')
    const { run, events } = walk(newRun(map, 'd', 20), map, R, 7)
    expect(run.pos).toEqual({ x: 6, y: 0 })
    expect(events.at(-1)).toEqual({ kind: 'door_locked', door: 1, key: 'bronze' })
  })
  it('com a chave, abre a porta e gasta a chave; depois fica aberta', () => {
    const map = line({ kind: 'key', key: 'bronze', item: 'chave_bronze' }, { kind: 'empty' }, 'bronze')
    let { run, events } = walk(newRun(map, 'd', 20), map, R, 5)
    expect(run.keys.bronze).toBe(1)
    ;({ run, events } = walk(run, map, R, 2))
    expect(events.some(e => e.kind === 'door_opened')).toBe(true)
    expect(run.keys.bronze).toBeUndefined()
    expect(run.opened).toEqual([1])
    ;({ run } = walk(walk(run, map, L, 2).run, map, R, 4))
    expect(run.pos).toEqual({ x: 9, y: 0 })
  })
})

describe('inimigos', () => {
  it('Grupo, Invocador e Chefe barram a entrada da sala', () => {
    for (const content of [{ kind: 'group', group: 'bando_goblin' }, { kind: 'summoner' }, { kind: 'boss', opponent: null }] as RoomContent[]) {
      const map = line(content, { kind: 'empty' })
      const { run, events } = walk(newRun(map, 'd', 20), map, R, 4)
      expect(run.pos).toEqual({ x: 3, y: 0 })
      expect(events.at(-1)).toMatchObject({ kind: 'encounter', room: 1 })
      expect(run.visited).toContain(1)
    }
  })
  it('vencido, a sala fica livre', () => {
    const map = line({ kind: 'group', group: 'bando_goblin' }, { kind: 'empty' })
    const run = { ...newRun(map, 'd', 20), cleared: [1] }
    expect(walk(run, map, R, 4).run.pos).toEqual({ x: 4, y: 0 })
  })
})

describe('fugir e salvar', () => {
  it('fugir perde as chaves e os bônus, fica com as moedas', () => {
    const run = { ...newRun(line({ kind: 'empty' }, { kind: 'empty' }), 'd', 20), keys: { bronze: 1 }, coins: 30, bonus: { hp: 2, exp: 10, energy: [{ element: 1, amount: 1 }] } }
    const out = flee(run)
    expect(out.status).toBe('fled')
    expect(out.keys).toEqual({})
    expect(out.bonus).toEqual({ hp: 0, exp: 0, energy: [] })
    expect(out.coins).toBe(30)
    expect(walk(out, line({ kind: 'empty' }, { kind: 'empty' }), R, 1).events).toEqual([{ kind: 'blocked' }])
  })
  it('salva e lê a incursão; versão errada ou ilegível vira nenhuma', () => {
    const data = new Map<string, string>()
    const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) }
    const run = newRun(generateDungeon(DATA.dungeons.masmorra_exemplo, DATA, 99), 'd', 20)
    saveRun(run, store)
    expect(loadRun(store)).toEqual(run)
    data.set(RUN_KEY, JSON.stringify({ ...run, v: 0 }))
    expect(loadRun(store)).toBeNull()
    data.set(RUN_KEY, '{oops')
    expect(loadRun(store)).toBeNull()
    saveRun(null, store)
    expect(data.has(RUN_KEY)).toBe(false)
  })
  it('num mapa gerado, a Entrada fica no mapa e dá para andar', () => {
    const map = generateDungeon(DATA.dungeons.masmorra_exemplo, DATA, 1234)
    const idx = indexMap(map)
    const run = newRun(map, 'd', 20)
    expect(idx.at(run.pos)?.room).toBe(map.entrance)
    const moved = [R, L, { x: 0, y: 1 }, { x: 0, y: -1 }].some(d => move(run, map, DATA, idx, d).run.steps === 1)
    expect(moved).toBe(true)
  })
})

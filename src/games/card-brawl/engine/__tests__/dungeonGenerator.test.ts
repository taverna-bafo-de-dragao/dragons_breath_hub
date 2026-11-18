// Gerador de mapa da Masmorra (docs/MASMORRA.md, 2.4): as garantias, conferidas em muitas seeds.
import { describe, expect, it } from 'vitest'
import dungeonsJson from '../../data/dungeons.json'
import type { DungeonData, DungeonDef } from '../../dungeon/data'
import { generateDungeon, type DungeonMap } from '../../dungeon/generator'

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))
const DATA = clone(dungeonsJson) as unknown as DungeonData
const BASE = DATA.dungeons.masmorra_exemplo
/** Uma Masmorra mais pesada: mais salas, portas de três tipos, mais conteúdo. */
const HARD: DungeonDef = { ...clone(BASE), id: 'dura', rooms_min: 12, rooms_max: 16, locks: { bronze: 2, prata: 1, ouro: 1 }, groups_max: 5, summoners_max: 2, items_max: 6, potion_every: 3, extra_links: 0.4, corridor_bend: 0.6 }
const SEEDS = Array.from({ length: 60 }, (_, i) => i * 7919 + 13)
const k = (c: { x: number; y: number }) => `${c.x},${c.y}`

/** Simulação independente da do gerador: anda, pega chaves, abre portas. */
function solve(map: DungeonMap): Set<number> {
  const seen = new Set([map.entrance])
  const keys: Record<string, number> = {}
  const took = new Set<number>()
  const opened = new Set<number>()
  for (let changed = true; changed;) {
    changed = false
    for (const i of seen) { const c = map.rooms[i].content; if (c.kind === 'key' && !took.has(i)) { took.add(i); keys[c.key] = (keys[c.key] ?? 0) + 1; changed = true } }
    for (const d of map.doors) {
      if (seen.has(d.a) === seen.has(d.b)) continue
      if (d.lock && !opened.has(d.index)) { if (!(keys[d.lock] > 0)) continue; keys[d.lock]--; opened.add(d.index) }
      seen.add(seen.has(d.a) ? d.b : d.a); changed = true
    }
  }
  return seen
}

describe.each([['exemplo', BASE], ['pesada', HARD]])('gerador (%s)', (_, dungeon) => {
  const maps = SEEDS.map(s => generateDungeon(dungeon, DATA, s))

  it('a mesma seed gera o mesmo mapa', () => {
    expect(JSON.stringify(generateDungeon(dungeon, DATA, 4242))).toBe(JSON.stringify(generateDungeon(dungeon, DATA, 4242)))
    expect(JSON.stringify(generateDungeon(dungeon, DATA, 4242))).not.toBe(JSON.stringify(generateDungeon(dungeon, DATA, 4243)))
  })
  it('o número de salas fica na faixa', () => {
    for (const m of maps) {
      expect(m.rooms.length).toBeGreaterThanOrEqual(dungeon.rooms_min)
      expect(m.rooms.length).toBeLessThanOrEqual(dungeon.rooms_max)
    }
  })
  it('nada se sobrepõe, e salas diferentes não se encostam', () => {
    for (const m of maps) {
      const owner = new Map<string, string>()
      const put = (c: { x: number; y: number }, who: string) => { expect(owner.has(k(c)), `seed ${m.seed}: ${k(c)}`).toBe(false); owner.set(k(c), who) }
      m.rooms.forEach(r => r.cells.forEach(c => put(c, 'r' + r.index)))
      m.doors.forEach(d => d.cells.forEach(c => put(c, 'd' + d.index)))
      for (const r of m.rooms) for (const c of r.cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const o = owner.get(k({ x: c.x + dx, y: c.y + dy }))
        if (o?.startsWith('r')) expect(o, `seed ${m.seed}`).toBe('r' + r.index)
      }
    }
  })
  it('cada corredor sai de uma sala e chega na outra', () => {
    for (const m of maps) for (const d of m.doors) {
      const near = (cell: { x: number; y: number }, room: number) => m.rooms[room].cells.some(c => Math.abs(c.x - cell.x) + Math.abs(c.y - cell.y) === 1)
      expect(near(d.cells[0], d.a), `seed ${m.seed} porta ${d.index}`).toBe(true)
      expect(near(d.cells[d.cells.length - 1], d.b), `seed ${m.seed} porta ${d.index}`).toBe(true)
      for (let i = 1; i < d.cells.length; i++) expect(Math.abs(d.cells[i].x - d.cells[i - 1].x) + Math.abs(d.cells[i].y - d.cells[i - 1].y)).toBe(1)
    }
  })
  it('toda Masmorra tem saída: a chave vem antes da porta e todas as salas são alcançáveis', () => {
    for (const m of maps) expect(solve(m).size, `seed ${m.seed}`).toBe(m.rooms.length)
  })
  it('cada porta trancada tem a sua chave', () => {
    for (const m of maps) {
      const locks: Record<string, number> = {}, keys: Record<string, number> = {}
      for (const d of m.doors) if (d.lock) locks[d.lock] = (locks[d.lock] ?? 0) + 1
      for (const r of m.rooms) if (r.content.kind === 'key') keys[r.content.key] = (keys[r.content.key] ?? 0) + 1
      expect(keys).toEqual(locks)
    }
  })
  it('as portas pedidas são trancadas (quando cabem)', () => {
    const want = Object.values(dungeon.locks).reduce((a, b) => a + b, 0)
    const full = maps.filter(m => m.doors.filter(d => d.lock).length === want).length
    expect(full / maps.length).toBeGreaterThan(0.9)
  })
  it('Entrada vazia, chefe na sala mais distante', () => {
    for (const m of maps) {
      expect(m.rooms[m.entrance].content.kind).toBe('entrance')
      expect(m.rooms[m.boss].content.kind).toBe('boss')
      expect(m.rooms[m.boss].depth).toBe(Math.max(...m.rooms.map(r => r.depth)))
    }
  })
  it('os totais de grupos e invocadores são respeitados', () => {
    for (const m of maps) {
      expect(m.rooms.filter(r => r.content.kind === 'group').length).toBeLessThanOrEqual(dungeon.groups_max)
      expect(m.rooms.filter(r => r.content.kind === 'summoner').length).toBeLessThanOrEqual(dungeon.summoners_max)
    }
  })
  it('itens sem contar as poções garantidas ficam no total', () => {
    for (const m of maps) {
      const loot = m.rooms.filter(r => r.content.kind === 'item' && DATA.items[(r.content as any).item].effect !== 'heal').length
      expect(loot).toBeLessThanOrEqual(dungeon.items_max)
    }
  })
  it('uma poção a cada N salas, pela distância à Entrada', () => {
    const n = dungeon.potion_every
    for (const m of maps) {
      const order = [...m.rooms].sort((a, b) => a.depth - b.depth || a.index - b.index)
      for (let i = 0; i + n <= order.length; i += n) {
        const chunk = order.slice(i, i + n)
        const ok = chunk.some(r => r.content.kind === 'item' && DATA.items[r.content.item].effect === 'heal')
          || chunk.every(r => !['empty', 'item'].includes(r.content.kind) && r.content.kind !== 'item')
        expect(ok, `seed ${m.seed}, salas ${i + 1}–${i + n}`).toBe(true)
      }
    }
  })
  it('corredores respeitam o tamanho (mais o desvio da curva)', () => {
    for (const m of maps) for (const d of m.doors.filter(d => !d.extra)) {
      expect(d.cells.length).toBeGreaterThanOrEqual(dungeon.corridor_min)
      expect(d.cells.length).toBeLessThanOrEqual(dungeon.corridor_max + 2)
    }
  })
})

describe('casos de borda', () => {
  it('sem salas para sortear devolve um mapa vazio com o aviso', () => {
    const m = generateDungeon(BASE, { ...DATA, rooms: {} }, 1)
    expect(m.rooms).toEqual([])
    expect(m.notes.join()).toMatch(/Não há salas/)
  })
  it('a tabela de salas da Masmorra limita as formas usadas', () => {
    const only = { ...clone(BASE), rooms: [{ id: 'cripta_cruz', weight: 1 }] }
    for (const s of SEEDS.slice(0, 10)) expect(new Set(generateDungeon(only, DATA, s).rooms.map(r => r.def))).toEqual(new Set(['cripta_cruz']))
  })
})

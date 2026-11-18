// Campanha da Masmorra (etapa 5): ordem, liberação, prêmio e conclusões salvas.
import { describe, expect, it } from 'vitest'
import dungeonsJson from '../../data/dungeons.json'
import type { DungeonData, DungeonDef } from '../../dungeon/data'
import { DONE_KEY, campaign, campaignOrder, loadDone, markDone, prizeFor } from '../../dungeon/campaign'

const base = (JSON.parse(JSON.stringify(dungeonsJson)) as DungeonData).dungeons.masmorra_exemplo
const dungeon = (id: string, order: number, extra: Partial<DungeonDef> = {}): DungeonDef => ({ ...JSON.parse(JSON.stringify(base)), id, name: id, order, ...extra })
const data = (...ds: DungeonDef[]): DungeonData => ({ dungeons: Object.fromEntries(ds.map(d => [d.id, d])), rooms: {}, groups: {}, items: {}, keys: {} })
const memory = () => { const m = new Map<string, string>(); return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) } }

describe('campanha', () => {
  it('a ordem segue o campo order; sem ele, conta como 0', () => {
    const d = data(dungeon('c', 3), dungeon('a', 1), { ...dungeon('z', 0), order: undefined })
    expect(campaignOrder(d).map(x => x.id)).toEqual(['z', 'a', 'c'])
  })
  it('a próxima libera quando a exigida é concluída', () => {
    const d = data(dungeon('a', 1), dungeon('b', 2, { requires: { dungeon: 'a', level: 1 } }))
    expect(campaign(d, {}, 1).map(s => s.state)).toEqual(['available', 'locked'])
    expect(campaign(d, {}, 1)[1].lock).toBe('Concluir a')
    expect(campaign(d, { a: 1 }, 1).map(s => s.state)).toEqual(['done', 'available'])
  })
  it('o nível de conta também tranca', () => {
    const d = data(dungeon('a', 1, { requires: { dungeon: null, level: 5 } }))
    expect(campaign(d, {}, 4)[0]).toMatchObject({ state: 'locked', lock: 'Nível de conta 5' })
    expect(campaign(d, {}, 5)[0].state).toBe('available')
  })
  it('o prêmio: moedas sempre, carta só na primeira conclusão', () => {
    const d = dungeon('a', 1, { reward: { coins: 100, card: 'goblin_archer', collection: null } })
    expect(prizeFor(d, 0)).toEqual({ coins: 100, card: true })
    expect(prizeFor(d, 2)).toEqual({ coins: 100, card: false })
    expect(prizeFor(dungeon('b', 1, { reward: { coins: 0, card: null, collection: null } }), 0).card).toBe(false)
  })
  it('as conclusões são salvas e somadas; a lista antiga de ids é lida', () => {
    const s = memory()
    expect(loadDone(s)).toEqual({})
    markDone(s, 'a'); markDone(s, 'a'); markDone(s, 'b')
    expect(loadDone(s)).toEqual({ a: 2, b: 1 })
    s.m.set(DONE_KEY, JSON.stringify(['x', 'y']))
    expect(loadDone(s)).toEqual({ x: 1, y: 1 })
    s.m.set(DONE_KEY, '{oops')
    expect(loadDone(s)).toEqual({})
  })
})

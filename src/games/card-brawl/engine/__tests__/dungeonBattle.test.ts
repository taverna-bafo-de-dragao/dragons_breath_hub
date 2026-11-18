// Batalhas da Masmorra (etapa 4): os ajustes de começo de partida, o baralho de 10 cartas dos
// Grupos, as regras de recompensa e o que a batalha devolve para a incursão.
import { beforeEach, describe, expect, it } from 'vitest'
import dungeonsJson from '../../data/dungeons.json'
import { MatchManager } from '../manager'
import { MatchPhase, TargetShape } from '../enums'
import { Rng } from '../rng'
import { CONFIG } from '../config'
import { buildDeck } from '../ai/deckBuilder'
import { PROFILES } from '../ai/personality'
import { MemoryStore, PlayerProgress } from '../economy/progress'
import { settleMatch } from '../economy/rewards'
import { CARDS, started, starterDeck } from './fixture'
import type { DungeonData } from '../../dungeon/data'
import { roomCells, type DungeonMap, type RoomContent } from '../../dungeon/generator'
import { newRun } from '../../dungeon/run'
import { afterBattle, battleSetup } from '../../play/dungeon/battle'

const DATA = JSON.parse(JSON.stringify(dungeonsJson)) as DungeonData
const DUNGEON = DATA.dungeons.masmorra_exemplo
const player = { deck: starterDeck(), deckName: 'Inicial', name: 'Viajante', skill: null }
const mapWith = (content: RoomContent): DungeonMap => ({
  seed: 5, dungeon: DUNGEON.id, entrance: 0, boss: 1, notes: [], bounds: { minX: -1, minY: -1, maxX: 6, maxY: 1 }, doors: [],
  rooms: [0, 1].map(i => ({ index: i, def: 'camara_quadrada', shape: TargetShape.SQUARE, radius: 1, dir: { x: 0, y: 1 }, center: { x: i * 5, y: 0 },
    cells: roomCells(TargetShape.SQUARE, 1).map(c => ({ x: c.x + i * 5, y: c.y })), content: i === 0 ? { kind: 'entrance' } as RoomContent : content, depth: i })),
})

describe('ajustes do começo da partida', () => {
  it('PV inicial, PV a mais e energia a mais', () => {
    const m = new MatchManager(CARDS, 99)
    m.startMatch(starterDeck(), starterDeck(), ['A', 'B'], [], { seats: [{ hp: 7, maxHp: 20, bonusHp: 3, energy: [{ element: 1, amount: 2 }] }, { hp: 10, maxHp: 10 }] })
    const a = m.state.getPlayer(0), b = m.state.getPlayer(1)
    expect(a.hp).toBe(10)
    expect(a.maxHp).toBe(20)
    expect(m.state.getElementalEnergy(0, 1)).toBeGreaterThanOrEqual(2)
    expect(b.hp).toBe(10)
    expect(b.maxHp).toBe(10)
  })
  it('o cenário da Masmorra já começa em jogo', () => {
    const m = new MatchManager(CARDS, 99)
    m.startMatch(starterDeck(), starterDeck(), ['A', 'B'], [], { scenario: { card: 'scenario_ancient_ruins', owner: 1 } })
    expect(m.state.scenario?.card.id).toBe('scenario_ancient_ruins')
  })
  it('sem ajustes, a partida é a de sempre', () => {
    const m = new MatchManager(CARDS, 99)
    m.startMatch(starterDeck(), starterDeck(), ['A', 'B'])
    expect(m.state.getPlayer(0).hp).toBe(CONFIG.starting_hp)
    expect(m.state.scenario).toBeNull()
  })
  it('a energia a mais sobrevive à cópia do estado (a IA simula com cópias)', () => {
    const m = new MatchManager(CARDS, 99)
    m.startMatch(starterDeck(), starterDeck(), ['A', 'B'], [], { seats: [{ energy: [{ element: 3, amount: 4 }] }, null] })
    expect(m.state.clone().getPlayer(0).bonusEnergy[3]).toBe(4)
  })
})

describe('baralho e recompensa', () => {
  it('a IA monta um baralho do tamanho pedido', () => {
    const deck = buildDeck(PROFILES[0], CARDS, new Rng(3), starterDeck(), 10)
    expect(deck).toHaveLength(10)
  })
  let progress: PlayerProgress
  beforeEach(() => { CONFIG.starting_level = 1; progress = new PlayerProgress(CARDS, starterDeck(), new MemoryStore()); progress.load() })
  const won = () => { const m = started(); m.state.phase = MatchPhase.ENDED; m.state.winner = 0; m.state.turnNumber = 10; return m.state }
  it('Grupo que não dá carta não deixa espólio', () => {
    expect(settleMatch(progress, won(), 0, starterDeck(), new Rng(1), { spoils: false }).spoils).toBe('')
    expect(settleMatch(progress, won(), 0, starterDeck(), new Rng(1)).spoils).not.toBe('')
  })
  it('EXP: multiplicador e bônus', () => {
    const base = settleMatch(new PlayerProgress(CARDS, starterDeck(), new MemoryStore()), won(), 0, [], new Rng(1)).accountExp
    const r = settleMatch(progress, won(), 0, [], new Rng(1), { expMultiplier: 0.5, expBonus: 50 })
    expect(r.accountExp).toBe(Math.round(base * 0.5) + 50)
  })
})

describe('montar a batalha da sala', () => {
  it('Grupo: 10 cartas, PV e nome do grupo, regras dele', () => {
    const run = { ...newRun(mapWith({ kind: 'group', group: 'bando_goblin' }), 'Inicial', 20), hp: 12, bonus: { hp: 2, exp: 30, energy: [] } }
    const s = battleSetup(run, mapWith({ kind: 'group', group: 'bando_goblin' }), DATA, DUNGEON, 1, player)!
    expect(s.decks[1]).toHaveLength(10)
    expect(s.names[1]).toBe('Bando Goblin')
    const g = DATA.groups.bando_goblin
    expect(s.extras?.seats?.[1]).toEqual({ hp: g.hp, maxHp: g.hp })
    expect(s.extras?.seats?.[0]).toMatchObject({ hp: 12, maxHp: 20, bonusHp: 2 })
    expect(s.rewardRules).toEqual({ spoils: g.gives_card, expMultiplier: g.exp_multiplier, expBonus: 30 })
    expect(s.avatars?.[1]).toBe(g.avatar)
  })
  it('Chefe: o oponente da Masmorra', () => {
    const map = mapWith({ kind: 'boss', opponent: PROFILES[0].id })
    const s = battleSetup(newRun(map, 'Inicial', 20), map, DATA, DUNGEON, 1, player)!
    expect(s.profileId).toBe(PROFILES[0].id)
    expect(s.rewardRules?.spoils).toBe(true)
  })
  it('sala sem inimigos não monta batalha', () => {
    const map = mapWith({ kind: 'empty' })
    expect(battleSetup(newRun(map, 'Inicial', 20), map, DATA, DUNGEON, 1, player)).toBeNull()
  })
})

describe('depois da batalha', () => {
  const rewards = (won: boolean, levels: number[] = []) => ({ won, levels } as any)
  const map = mapWith({ kind: 'group', group: 'bando_goblin' })
  const run = () => ({ ...newRun(map, 'Inicial', 20), keys: { bronze: 1 }, bonus: { hp: 2, exp: 30, energy: [{ element: 1, amount: 1 }] } })
  it('vitória: fica o PV que sobrou, a sala fica livre e os itens guardados são gastos', () => {
    const out = afterBattle(run(), map, 1, 6, rewards(true))
    expect(out.run.hp).toBe(6)
    expect(out.run.cleared).toContain(1)
    expect(out.run.bonus).toEqual({ hp: 0, exp: 0, energy: [] })
    expect(out.run.status).toBe('active')
    expect(out.run.keys).toEqual({ bronze: 1 })
  })
  it('subir de nível cura todo o PV', () => {
    expect(afterBattle(run(), map, 1, 6, rewards(true, [3])).run.hp).toBe(20)
  })
  it('PV a mais da batalha não passa do máximo da incursão', () => {
    expect(afterBattle(run(), map, 1, 25, rewards(true)).run.hp).toBe(20)
  })
  it('chegar a 0 PV encerra a incursão em derrota', () => {
    const out = afterBattle(run(), map, 1, 0, rewards(false))
    expect(out.run.status).toBe('lost')
    expect(out.run.keys).toEqual({})
  })
  it('vencer o chefe conclui a incursão', () => {
    const bossMap = mapWith({ kind: 'boss', opponent: null })
    expect(afterBattle(run(), bossMap, 1, 4, rewards(true)).run.status).toBe('won')
  })
})

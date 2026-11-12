// RULE_CHANGES #19: cenários concedem energia aos dois invocadores, só um fica em jogo, e o efeito
// Ambiente põe objetos e regiões no tabuleiro.
import { beforeEach, describe, expect, it } from 'vitest'
import { Action, Ev } from '../actions'
import { cellKey } from '../board'
import { breakdown } from '../cost'
import { Element, StatusId, TargetShape } from '../enums'
import type { MatchManager } from '../manager'
import type { CardEffectData, EnvironmentData, ScenarioCardData } from '../types'
import { StatusEffect } from '../statuses'
import { CARDS, at, card, copyCard, empty, fx, giveCard, grantExp, place } from './fixture'

let m: MatchManager
beforeEach(() => { m = empty(0) })

/** Um cenário de teste: Floresta com as mudanças pedidas, registrado na partida. */
function scenario(id: string, changes: Partial<ScenarioCardData> = {}): ScenarioCardData {
  const c = copyCard(card<ScenarioCardData>('scenario_forest'), { id, special_effect: null, ...changes })
  CARDS.add(c)
  return c
}
function play(player: number, c: ScenarioCardData) {
  giveCard(m, player, c.id)
  grantExp(m, player, 40)
  m.state.activePlayer = player
  m.state.getPlayer(player).hasDrawnThisTurn = true
  const r = m.submit(Action.playCard(player, c.id, at(0, 0)))
  expect(r.ok, r.reason).toBe(true)
  return r
}
const env = (e: Partial<EnvironmentData>): EnvironmentData => ({ objects: [], regions: [], ...e })

describe('#19 energia do cenário', () => {
  it('concede energia do elemento aos dois invocadores (padrão 1)', () => {
    play(0, scenario('t_sc_energy', { element: Element.FIRE }))
    expect(m.state.getElementalEnergy(0, Element.FIRE)).toBe(1)
    expect(m.state.getElementalEnergy(1, Element.FIRE)).toBe(1)
  })
  it('elementos extras e quantidade definida', () => {
    play(0, scenario('t_sc_energy2', { element: Element.FIRE, extra_elements: [Element.ICE], elemental_energy: { [Element.ICE]: 3 } }))
    expect(m.state.getElementalEnergy(1, Element.FIRE)).toBe(1)
    expect(m.state.getElementalEnergy(1, Element.ICE)).toBe(3)
  })
  it('CardCost: +1 por elemento extra e por ponto acima de 1', () => {
    const base = breakdown(scenario('t_sc_cost0', { element: Element.FIRE }))
    const more = breakdown(scenario('t_sc_cost1', { element: Element.FIRE, extra_elements: [Element.ICE], elemental_energy: { [Element.FIRE]: 3 } }))
    expect(more.elements).toBe(1)
    expect(more.energy).toBe(2)
    expect(more.raw - base.raw).toBe(3)
  })
})

describe('#19 um cenário por vez', () => {
  it('o novo cenário destrói o atual, mesmo o do outro invocador, e não expira', () => {
    const a = scenario('t_sc_a', { element: Element.FIRE }), b = scenario('t_sc_b', { element: Element.WATER })
    play(0, a)
    play(1, b)
    expect(m.state.scenario?.card.id).toBe('t_sc_b')
    expect(m.state.getPlayer(0).scenarios).toEqual([])
    expect(m.state.getPlayer(0).graveyard).toContain('t_sc_a')
    expect(m.state.getElementalEnergy(0, Element.FIRE)).toBe(0)
    expect(m.state.getElementalEnergy(0, Element.WATER)).toBe(1)
    for (let i = 0; i < 12; i++) m.submit(Action.endTurn(m.state.activePlayer))
    expect(m.state.scenario?.card.id).toBe('t_sc_b')
  })
})

describe('#19 Ambiente: objetos', () => {
  const rocks = () => scenario('t_sc_rocks', { environment: env({ objects: [{ name: 'Rocha', count: 3, size: 1, hp: 4, color: '#777777' }, { name: 'Pedregulho', count: 1, size: 2, hp: 6 }] }) })

  it('surgem na quantidade pedida, em casas vazias, sem dono e sem agir', () => {
    const blocker = place(m, 'goblin_fighter', 0, at(4, 6))
    play(0, rocks())
    const objs = m.state.getObjects()
    expect(objs).toHaveLength(4)
    expect(objs.filter(o => o.getExtent() === 2)).toHaveLength(1)
    for (const o of objs) {
      expect(o.ownerIndex).toBe(-1)
      expect(o.canMove() || o.canAttack()).toBe(false)
      for (const f of o.getFootprint()) expect(m.state.board.getOccupant(f)).toBe(o.instanceId)
    }
    expect(m.state.board.getOccupant(at(4, 6))).toBe(blocker.instanceId)
    expect(m.state.getCreatures(0).every(c => !c.isObject)).toBe(true)
  })
  it('podem ser atacados; destruídos, saem sem dano ao invocador', () => {
    play(0, rocks())
    const o = m.state.getObjects()[0]
    const hp = { 0: m.state.getPlayer(0).hp, 1: m.state.getPlayer(1).hp }
    const attacker = place(m, 'goblin_fighter', 0, at(o.anchor.x + (o.anchor.x > 0 ? -1 : 1), o.anchor.y))
    attacker.atkBonus = 20
    const r = m.submit(Action.attack(0, attacker.instanceId, o.instanceId))
    expect(r.ok, r.reason).toBe(true)
    expect(m.state.getCreature(o.instanceId)).toBeNull()
    expect(r.events.some(e => e.type === Ev.CREATURE_DIED && e.data.object)).toBe(true)
    expect(m.state.getPlayer(0).hp).toBe(hp[0])
    expect(m.state.getPlayer(1).hp).toBe(hp[1])
  })
  it('somem quando outro cenário entra', () => {
    play(0, rocks())
    play(1, scenario('t_sc_plain'))
    expect(m.state.getObjects()).toHaveLength(0)
  })
  it('não ficam com condições', () => {
    play(0, rocks())
    const o = m.state.getObjects()[0]
    o.addStatus(new StatusEffect(StatusId.BURN, 2))
    expect(o.statuses).toHaveLength(0)
  })
})

describe('#19 Ambiente: regiões', () => {
  const buff = fx('StatModifierEffect', { atk_delta: 2, def_delta: 0, vel_delta: 0, range_delta: 0 })
  const burn = fx('DamageEffect', { amount: 1, element: Element.FIRE })
  const region = (effects: CardEffectData[], shape: number = TargetShape.ALL) => scenario('t_sc_region' + effects.length + shape, {
    environment: env({ regions: [{ count: 1, min_radius: 1, max_radius: 2, shape, color: '#ff0000', effects }] }),
  })

  it('cabe inteira no tabuleiro, no tamanho sorteado', () => {
    play(0, region([buff], TargetShape.BLAST))
    const r = m.state.regions[0]
    expect(r.cells.length).toBeGreaterThan(1)
    expect(new Set(r.cells).size).toBe(r.cells.length)
  })
  it('atributos valem só enquanto a criatura está dentro', () => {
    const c = place(m, 'goblin_fighter', 0, at(4, 9))
    const before = c.getAtk()
    play(0, region([buff]))
    expect(c.getAtk()).toBe(before + 2)
    m.state.regions = []
    m.refreshAuras()
    expect(c.getAtk()).toBe(before)
  })
  it('dano: ao entrar e no começo de cada turno do dono, enquanto ficar', () => {
    const c = place(m, 'lizardfolk_gladiator', 1, at(4, 2))
    const def = c.currentDef
    play(0, region([burn]))
    expect(c.currentDef).toBe(def - 1)
    m.submit(Action.endTurn(0))
    expect(m.state.activePlayer).toBe(1)
    expect(c.currentDef).toBe(def - 2)
  })
  it('quem passa a estar na região (andou, ou ela surgiu embaixo) conta como entrada', () => {
    play(0, scenario('t_sc_corner', { environment: env({ regions: [{ count: 1, min_radius: 1, max_radius: 1, shape: TargetShape.SINGLE, effects: [burn] }] }) }))
    const c = place(m, 'lizardfolk_gladiator', 0, at(0, 9))
    m.state.regions[0].cells = [cellKey(c.anchor)]
    const def = c.currentDef
    m.submit(Action.endTurn(0))
    expect(c.currentDef).toBe(def - 1)
    m.submit(Action.endTurn(1))
    expect(c.currentDef).toBe(def - 2)
  })
})

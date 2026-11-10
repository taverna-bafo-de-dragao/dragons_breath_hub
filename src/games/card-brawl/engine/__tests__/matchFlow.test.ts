// Porte de test/match_flow_test.gd
import { describe, expect, it } from 'vitest'
import { Action, Ev, hasEvent } from '../actions'
import { STARTING_HAND } from '../player'
import { MatchManager } from '../manager'
import type { CreatureCardData } from '../types'
import { CARDS, at, card, copyCard, empty, place, placeCard, playTurn, started, startedUndealt, starterDeck } from './fixture'

describe('fluxo da partida', () => {
  it('a mão inicial tem cinco cartas', () => {
    const m = started()
    for (const i of [0, 1]) {
      expect(m.state.getPlayer(i).hand).toHaveLength(5)
      expect(m.state.getPlayer(i).deck).toHaveLength(15)
    }
  })

  it('a partida começa com as mãos vazias', () => {
    const m = startedUndealt()
    for (const i of [0, 1]) {
      expect(m.state.getPlayer(i).hand).toHaveLength(0)
      expect(m.state.getPlayer(i).deck).toHaveLength(20)
    }
  })

  it('a mão inicial é comprada carta a carta', () => {
    const m = startedUndealt()
    const i = m.state.activePlayer
    for (let expected = 1; expected <= STARTING_HAND; expected++) {
      expect(m.submit(Action.draw(i)).ok).toBe(true)
      expect(m.state.getPlayer(i).hand).toHaveLength(expected)
    }
    expect(m.isDealingOpeningHand(i)).toBe(false)
  })

  it('as compras da mão inicial não dão EXP', () => {
    const m = startedUndealt()
    const i = m.state.activePlayer
    for (let n = 0; n < STARTING_HAND; n++) m.submit(Action.draw(i))
    expect(m.state.getPlayer(i).expMax).toBe(0)
    expect(m.state.getPlayer(i).expCurrent).toBe(0)
  })

  it('não passa a vez antes de completar a mão inicial', () => {
    const m = startedUndealt()
    const r = m.submit(Action.endTurn(m.state.activePlayer))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('must_draw_opening_hand')
  })

  it('a compra depois da mão inicial é a que paga', () => {
    const m = startedUndealt()
    const i = m.state.activePlayer
    for (let n = 0; n < STARTING_HAND; n++) m.submit(Action.draw(i))
    expect(m.submit(Action.draw(i)).ok).toBe(true)
    const p = m.state.getPlayer(i)
    expect(p.hand).toHaveLength(STARTING_HAND + 1)
    expect(p.expMax).toBe(1)
    expect(p.expCurrent).toBe(1)
    expect(m.submit(Action.draw(i)).reason).toBe('already_drew_this_turn')
  })

  it('iniciativa rola um d20 por jogador', () => {
    const m = started()
    for (const i of [0, 1]) {
      expect(m.state.getPlayer(i).initiativeRoll).toBeGreaterThanOrEqual(1)
      expect(m.state.getPlayer(i).initiativeRoll).toBeLessThanOrEqual(20)
    }
  })

  it('a maior iniciativa começa', () => {
    const m = started()
    const a = m.state.getPlayer(0).initiativeRoll
    const b = m.state.getPlayer(1).initiativeRoll
    expect(a).not.toBe(b)
    expect(m.state.activePlayer).toBe(a > b ? 0 : 1)
  })

  it('a mesma semente reproduz o começo da partida', () => {
    const first = started(777)
    const second = started(777)
    expect(second.state.activePlayer).toBe(first.state.activePlayer)
    expect(second.state.getPlayer(0).initiativeRoll).toBe(first.state.getPlayer(0).initiativeRoll)
    expect(second.state.getPlayer(0).hand).toEqual(first.state.getPlayer(0).hand)
  })

  it('a mesma semente e as mesmas ações reproduzem a partida inteira', () => {
    const run = () => {
      const m = new MatchManager(CARDS, 4242)
      m.startMatch(starterDeck(), starterDeck())
      for (let turn = 0; turn < 12; turn++) {
        const i = m.state.activePlayer
        while (m.isDealingOpeningHand(i)) m.submit(Action.draw(i))
        m.submit(Action.draw(i))
        const p = m.state.getPlayer(i)
        for (const id of [...p.hand]) {
          const deploy = m.getDeploymentCells(i)
          m.submit(Action.playCard(i, id, deploy[0] ?? at(0, 0)))
        }
        while (p.excessCards() > 0) m.submit(Action.discard(i, p.hand[0]))
        m.submit(Action.endTurn(i))
      }
      return JSON.stringify({ players: m.state.players, board: Array.from(m.state.board.cells), turn: m.state.turnNumber })
    }
    expect(run()).toBe(run())
  })

  it('a vez passa para o outro jogador', () => {
    const m = started()
    const first = m.state.activePlayer
    playTurn(m, first)
    expect(m.state.activePlayer).toBe(1 - first)
    expect(m.state.turnNumber).toBe(2)
  })

  it('a partida acaba quando um invocador chega a 0 de vida', () => {
    const m = empty(0)
    const events = m.damageSummoner(1, 20)
    expect(m.state.getPlayer(1).hp).toBe(0)
    expect(m.state.isOver()).toBe(true)
    expect(m.state.winner).toBe(0)
    expect(events.some(e => e.type === Ev.MATCH_ENDED)).toBe(true)
  })

  it('uma sequência de mortes de criaturas pode acabar a partida', () => {
    const m = empty(0)
    const attacker = place(m, 'halfling_assassin', 0, at(5, 8))
    const plain = copyCard(card<CreatureCardData>('halfling_ranger'), { special_effect: null })
    const victim = placeCard(m, plain, 1, at(6, 8))
    victim.currentDef = 1
    const toll = victim.card.lvl
    m.state.getPlayer(1).hp = toll + 1
    const r = m.submit(Action.attack(0, attacker.instanceId, victim.instanceId))
    expect(hasEvent(r, Ev.CREATURE_DIED)).toBe(true)
    expect(m.state.getPlayer(1).hp).toBe(1)
    expect(m.state.isOver()).toBe(false)
    m.damageSummoner(1, 1)
    expect(m.state.isOver()).toBe(true)
  })

  it('recusa ações depois do fim da partida', () => {
    const m = empty(0)
    m.damageSummoner(1, 20)
    const r = m.submit(Action.draw(0))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('match_over')
  })

  it('recusa comprar de baralho vazio', () => {
    const m = empty(0)
    m.state.getPlayer(0).deck = []
    const r = m.submit(Action.draw(0))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('deck_empty')
  })

  it('ações são objetos simples que sobrevivem a JSON', () => {
    const a = { ...Action.attack(1, 7, 9), cell: at(3, 4) }
    const restored = JSON.parse(JSON.stringify(a))
    expect(restored).toEqual(a)
  })

  it('o estado da partida clona inteiro e independente', () => {
    const m = started()
    place(m, 'goblin_fighter', 0, at(4, 10))
    const copy = m.state.clone()
    expect(copy.players).toHaveLength(2)
    expect(copy.creatures.size).toBe(1)
    copy.getCreatures()[0].currentDef = 0
    expect(m.state.getCreatures()).toHaveLength(1)
  })
})

// Porte de test/economy_test.gd: EXP, compra obrigatória, custos, mão máxima.
import { describe, expect, it } from 'vitest'
import { Action } from '../actions'
import { ClassEffect } from '../enums'
import { MAX_HAND_SIZE } from '../player'
import { expCost } from '../cards'
import type { CreatureCardData } from '../types'
import { CARDS, at, card, copyCard, deployCell, empty, giveCard, grantExp, place, playTurn, starterDeck, started } from './fixture'
import { CATALOG, buyPacks } from '../economy/shop'
import { MemoryStore, PlayerProgress } from '../economy/progress'
import { Rng } from '../rng'

describe('economia da partida', () => {
  it('os jogadores começam com 20 de vida e sem EXP', () => {
    const m = started()
    for (const i of [0, 1]) {
      const p = m.state.getPlayer(i)
      expect(p.hp).toBe(20)
      expect(p.expMax).toBe(0)
      expect(p.expCurrent).toBe(0)
    }
  })

  it('a primeira compra dá a primeira EXP', () => {
    const m = started()
    const i = m.state.activePlayer
    m.submit(Action.draw(i))
    expect(m.state.getPlayer(i).expMax).toBe(1)
    expect(m.state.getPlayer(i).expCurrent).toBe(1)
  })

  it('a EXP do jogador ativo é restaurada no início do turno', () => {
    const p = started().state.getActivePlayer()
    expect(p.expCurrent).toBe(p.expMax)
  })

  it('comprar sobe o teto de EXP em 1 e dá 1 para gastar', () => {
    const m = started()
    const i = m.state.activePlayer
    const max = m.state.getPlayer(i).expMax
    const cur = m.state.getPlayer(i).expCurrent
    expect(m.submit(Action.draw(i)).ok).toBe(true)
    expect(m.state.getPlayer(i).expMax).toBe(max + 1)
    expect(m.state.getPlayer(i).expCurrent).toBe(cur + 1)
    expect(m.state.getPlayer(i).expCurrent).toBe(m.state.getPlayer(i).expMax)
  })

  it('o teto cresce um por turno', () => {
    const m = started()
    const i = m.state.activePlayer
    playTurn(m, i)
    playTurn(m, 1 - i)
    const p = m.state.getPlayer(i)
    expect(p.expMax).toBe(1)
    expect(p.expCurrent).toBe(1)
    m.submit(Action.draw(i))
    expect(p.expMax).toBe(2)
    expect(p.expCurrent).toBe(2)
  })

  it('a carta comprada já pode ser paga no mesmo turno', () => {
    const m = empty(0)
    const p = m.state.getPlayer(0)
    p.deck = ['goblin_fighter']
    p.expCurrent = 0
    p.expMax = 0
    m.submit(Action.draw(0))
    expect(p.expCurrent).toBe(1)
    expect(m.submit(Action.playCard(0, 'goblin_fighter', deployCell(0))).ok).toBe(true)
  })

  it('invocar sem EXP suficiente é recusado', () => {
    const m = empty(0)
    giveCard(m, 0, 'lizardfolk_gladiator')
    const price = expCost(card('lizardfolk_gladiator'))
    expect(price).toBeGreaterThan(1)
    grantExp(m, 0, price - 1)
    const r = m.submit(Action.playCard(0, 'lizardfolk_gladiator', deployCell(0, 0, 2)))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('not_enough_exp')
    expect(m.state.getPlayer(0).hand).toHaveLength(1)
  })

  it('invocar gasta EXP igual ao Nível', () => {
    const m = empty(0)
    giveCard(m, 0, 'goblin_archer')
    grantExp(m, 0, 5)
    const lvl = card('goblin_archer').lvl
    expect(m.submit(Action.playCard(0, 'goblin_archer', deployCell(0))).ok).toBe(true)
    expect(m.state.getPlayer(0).expCurrent).toBe(5 - lvl)
    expect(m.state.getPlayer(0).hand).toHaveLength(0)
    expect(m.state.getCreatures(0)).toHaveLength(1)
  })

  it('invocar fora da zona de deploy é recusado', () => {
    const m = empty(0)
    giveCard(m, 0, 'goblin_fighter')
    grantExp(m, 0, 5)
    const r = m.submit(Action.playCard(0, 'goblin_fighter', at(8, 6)))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('outside_deployment_zone')
  })

  it('magias não custam EXP, mas pedem Energia Elemental', () => {
    const m = empty(0)
    giveCard(m, 0, 'spell_ice_ray_of_frost')
    grantExp(m, 0, 0)
    const rejected = m.submit(Action.playCard(0, 'spell_ice_ray_of_frost', at(8, 8)))
    expect(rejected.ok).toBe(false)
    expect(rejected.reason).toBe('not_enough_elemental_energy')
    place(m, 'lizardfolk_scout', 0, at(4, 10))
    expect(m.submit(Action.playCard(0, 'spell_ice_ray_of_frost', at(8, 8))).ok).toBe(false)
  })

  it('Manipulação dá desconto na invocação', () => {
    const m = empty(0)
    const c = copyCard(card<CreatureCardData>('goblin_archer'), { lvl: 3 })
    expect(m.getSummonCost(0, c)).toBe(3)
    const conjurer = place(m, 'goblin_occultist', 0, at(2, 10))
    conjurer.card = copyCard(conjurer.card, { class_effects: [ClassEffect.MANIPULATION] })
    expect(m.getSummonCost(0, c)).toBe(2)
  })

  it('não passa a vez antes de comprar', () => {
    const m = started()
    const i = m.state.activePlayer
    const refused = m.submit(Action.endTurn(i))
    expect(refused.ok).toBe(false)
    expect(refused.reason).toBe('must_draw_first')
    expect(m.state.activePlayer).toBe(i)
    m.submit(Action.draw(i))
    expect(m.submit(Action.endTurn(i)).ok).toBe(true)
    expect(m.state.activePlayer).toBe(1 - i)
  })

  it('comprar tem que ser a primeira ação do turno', () => {
    const m = started()
    const i = m.state.activePlayer
    const id = m.state.getPlayer(i).hand[0]
    expect(m.submit(Action.playCard(i, id, deployCell(i))).reason).toBe('must_draw_first')
    expect(m.submit(Action.move(i, 1, at(1, 1))).reason).toBe('must_draw_first')
    expect(m.submit(Action.attack(i, 1, 2)).reason).toBe('must_draw_first')
    m.submit(Action.draw(i))
    expect(m.submit(Action.move(i, 1, at(1, 1))).reason).toBe('creature_not_found')
  })

  it('só uma compra por turno', () => {
    const m = started()
    const i = m.state.activePlayer
    expect(m.submit(Action.draw(i)).ok).toBe(true)
    const second = m.submit(Action.draw(i))
    expect(second.ok).toBe(false)
    expect(second.reason).toBe('already_drew_this_turn')
    expect(m.state.getPlayer(i).expMax).toBe(1)
    expect(m.state.getPlayer(i).hand).toHaveLength(6)
  })

  it('a obrigação de comprar volta a cada turno', () => {
    const m = started()
    const i = m.state.activePlayer
    m.submit(Action.draw(i))
    m.submit(Action.endTurn(i))
    expect(m.state.getPlayer(1 - i).hasDrawnThisTurn).toBe(false)
    expect(m.submit(Action.endTurn(1 - i)).reason).toBe('must_draw_first')
    m.submit(Action.draw(1 - i))
    m.submit(Action.endTurn(1 - i))
    expect(m.submit(Action.draw(i)).ok).toBe(true)
  })

  it('baralho vazio tira a obrigação de comprar', () => {
    const m = started()
    const i = m.state.activePlayer
    m.state.getPlayer(i).deck = []
    expect(m.submit(Action.move(i, 1, at(1, 1))).reason).toBe('creature_not_found')
    expect(m.submit(Action.endTurn(i)).ok).toBe(true)
    expect(m.state.activePlayer).toBe(1 - i)
  })

  it('compra grátis de efeito não cumpre a obrigação', () => {
    const m = started()
    const i = m.state.activePlayer
    const max = m.state.getPlayer(i).expMax
    m.drawCard(i, false)
    m.drawCard(i, false)
    expect(m.state.getPlayer(i).expMax).toBe(max)
    expect(m.state.getPlayer(i).hasDrawnThisTurn).toBe(false)
    expect(m.submit(Action.endTurn(i)).reason).toBe('must_draw_first')
  })

  it('a sétima carta tem que ser descartada antes de passar', () => {
    const m = started()
    const i = m.state.activePlayer
    playTurn(m, i)
    playTurn(m, 1 - i)
    m.submit(Action.draw(i))
    const p = m.state.getPlayer(i)
    expect(p.hand).toHaveLength(7)
    expect(p.excessCards()).toBe(1)
    const refused = m.submit(Action.endTurn(i))
    expect(refused.ok).toBe(false)
    expect(refused.reason).toBe('must_discard')
    const dumped = p.hand[0]
    expect(m.submit(Action.discard(i, dumped)).ok).toBe(true)
    expect(p.hand).toHaveLength(MAX_HAND_SIZE)
    expect(p.graveyard).toContain(dumped)
    expect(m.submit(Action.endTurn(i)).ok).toBe(true)
    expect(m.state.activePlayer).toBe(1 - i)
  })

  it('mão dentro do limite passa livre', () => {
    const m = started()
    const i = m.state.activePlayer
    m.submit(Action.draw(i))
    expect(m.state.getPlayer(i).hand).toHaveLength(6)
    expect(m.state.getPlayer(i).excessCards()).toBe(0)
    expect(m.submit(Action.endTurn(i)).ok).toBe(true)
  })

  it('descartar carta que não está na mão é recusado', () => {
    const m = started()
    const i = m.state.activePlayer
    m.submit(Action.draw(i))
    const r = m.submit(Action.discard(i, 'carta_inexistente'))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('card_not_in_hand')
  })

  it('ações do jogador errado são recusadas', () => {
    const r = empty(0).submit(Action.draw(1))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('not_your_turn')
  })
})

describe('comprar vários pacotes', () => {
  it('x5 cobra 5 pacotes, junta as cartas e só compra se der para pagar todos', () => {
    const pack = CATALOG.find(p => p.required_account_level === 1)!
    const progress = new PlayerProgress(CARDS, starterDeck(), new MemoryStore())
    progress.load()
    progress.coins = pack.price * 5
    const r = buyPacks(progress, pack, 5, new Rng(7))
    expect(r.ok).toBe(true)
    expect(r.packs).toBe(5)
    expect(r.cards).toHaveLength(pack.card_count * 5)
    expect(progress.coins).toBe(0)
    progress.coins = pack.price * 9
    const tooMany = buyPacks(progress, pack, 10, new Rng(7))
    expect(tooMany.ok).toBe(false)
    expect(tooMany.reason).toBe('not_enough_coins')
    expect(progress.coins).toBe(pack.price * 9)
  })
})

describe('nível inicial (Mestre › Configurações)', () => {
  it('perfil novo começa no nível inicial configurado (limitado ao máximo)', async () => {
    const { CONFIG } = await import('../config')
    const progress = new PlayerProgress(CARDS, starterDeck(), new MemoryStore())
    expect(progress.accountLevel()).toBe(Math.max(1, Math.min(CONFIG.starting_level, CONFIG.max_account_level)))
  })
  it('com outro nível inicial, o perfil novo já começa nele', async () => {
    const { CONFIG } = await import('../config')
    const before = CONFIG.starting_level
    CONFIG.starting_level = 5
    try {
      const progress = new PlayerProgress(CARDS, starterDeck(), new MemoryStore())
      expect(progress.accountLevel()).toBe(5)
    } finally {
      CONFIG.starting_level = before
    }
  })
})

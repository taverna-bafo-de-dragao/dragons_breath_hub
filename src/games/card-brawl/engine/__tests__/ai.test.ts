// Porte de test/opponent_ai_test.gd, opponent_profile_test.gd e dos testes de mira da IA
// de effect_pipeline_test.gd.
import { describe, expect, it } from 'vitest'
import { ActionType, CardType, MatchPhase, StatusId, TargetShape, TargetSide, TriggerType } from '../enums'
import { UNAIMED } from '../board'
import { cardType, isInCollection } from '../cards'
import { Action } from '../actions'
import { MatchManager } from '../manager'
import { MAX_HAND_SIZE, STARTING_HP } from '../player'
import { Rng } from '../rng'
import { StatusEffect } from '../statuses'
import * as Status from '../statuses'
import * as Evaluator from '../ai/evaluator'
import * as Generator from '../ai/generator'
import { OpponentAI, STALE_TURNS, TYPE_PREFERENCE_SCALE, boardSignature } from '../ai/opponent'
import { BALANCED, PERSONALITIES, PROFILES, cardPool, type Personality } from '../ai/personality'
import { DECK_SIZE, MAX_COPIES, buildDeck, score } from '../ai/deckBuilder'
import { evaluateScore } from '../economy/score'
import type { CreatureCardData } from '../types'
import type { MatchState } from '../state'
import {
  CARDS, at, copyCard, definition, fx, giveCard, grantExp, legacyCard, pattern, place, placeWithEffects,
  skipOpeningDraw, started,
} from './fixture'

const aggro = PERSONALITIES.aggro
const control = PERSONALITIES.control
const evaluate = (st: MatchState, seat: number, p: Personality) => Evaluator.evaluate(st, seat, p, CARDS)
const plain = (m: MatchManager, owner: number, cell: { x: number; y: number }) => placeWithEffects(m, 'goblin_fighter', owner, cell, [])
const ai = (p: Personality) => new OpponentAI(CARDS, 1, p, 777)
const moveTo = (m: MatchManager, c: { instanceId: number; anchor: { x: number; y: number }; getExtent(): number }, cell: { x: number; y: number }) => {
  c.anchor = { ...cell }
  m.state.board.move(c.instanceId, c.anchor, c.getExtent())
}

function opponentTurn(): MatchManager {
  const m = started()
  skipOpeningDraw(m, 1)
  m.state.activePlayer = 1
  return m
}

describe('tabuleiro virtual', () => {
  it('simular uma ação não mexe na partida real', () => {
    const m = started()
    const me = m.state.activePlayer
    skipOpeningDraw(m, me)
    const attacker = place(m, 'goblin_fighter', me, at(3, 5))
    const victim = place(m, 'goblin_fighter', 1 - me, at(4, 5))
    victim.card = copyCard(victim.card, { def: 40 })
    victim.currentDef = 40
    const sim = MatchManager.simulated(m)
    const r = sim.submit(Action.attack(me, attacker.instanceId, victim.instanceId))
    expect(r.ok).toBe(true)
    expect(sim.state.getCreature(victim.instanceId)!.currentDef).toBeLessThan(40)
    expect(victim.currentDef).toBe(40)
  })
})

describe('avaliação', () => {
  it('derrubar o invocador inimigo vale mais', () => {
    const m = started()
    const healthy = evaluate(m.state, 1, aggro)
    m.state.getPlayer(0).hp = 5
    expect(evaluate(m.state, 1, aggro)).toBeGreaterThan(healthy)
  })

  it('o berserker liga muito mais para a vida do outro que para a sua', () => {
    const base = started()
    const theyBleed = base.state.clone(); theyBleed.getPlayer(0).hp = 10
    const iBleed = base.state.clone(); iBleed.getPlayer(1).hp = 10
    const hurting = evaluate(theyBleed, 1, aggro) - evaluate(base.state, 1, aggro)
    const hurt = evaluate(base.state, 1, aggro) - evaluate(iBleed, 1, aggro)
    expect(hurting).toBeGreaterThan(hurt * 5)
  })

  it('o estrategista prefere guardar a própria vida', () => {
    const base = started()
    const theyBleed = base.state.clone(); theyBleed.getPlayer(0).hp = 10
    const iBleed = base.state.clone(); iBleed.getPlayer(1).hp = 10
    const gain = evaluate(theyBleed, 1, control) - evaluate(base.state, 1, control)
    const loss = evaluate(base.state, 1, control) - evaluate(iBleed, 1, control)
    expect(loss).toBeGreaterThan(gain)
  })

  it('material conta a favor do dono e contra o inimigo', () => {
    const m = started()
    const none = evaluate(m.state, 1, control)
    plain(m, 1, at(3, 2))
    const mine = evaluate(m.state, 1, control)
    expect(mine).toBeGreaterThan(none)
    plain(m, 0, at(3, 9))
    expect(evaluate(m.state, 1, control)).toBeLessThan(mine)
  })

  it('criatura paralisada não vale nada', () => {
    const m = started()
    const c = place(m, 'goblin_fighter', 1, at(3, 2))
    const whole = Evaluator.creatureValue(c)
    c.addStatus(new StatusEffect(StatusId.PARALYZED, 2))
    expect(Evaluator.creatureValue(c)).toBe(0)
    expect(whole).toBeGreaterThan(0)
  })

  it('criatura congelada vale metade', () => {
    const m = started()
    const c = place(m, 'goblin_fighter', 1, at(3, 2))
    c.addStatus(new StatusEffect(StatusId.FROZEN, 2))
    expect(Status.blocksMove(c.statuses)).toBe(true)
    expect(Status.blocksAttack(c.statuses)).toBe(false)
    expect(Evaluator.controlFactor(c)).toBe(Evaluator.SOFT_CC_FACTOR)
  })

  it('criatura que o veneno vai matar já não conta', () => {
    const m = started()
    const c = place(m, 'goblin_fighter', 0, at(3, 9))
    c.addStatus(new StatusEffect(StatusId.BURN, 3))
    c.currentDef = Math.max(1, Status.damagePerTurn(c.statuses))
    expect(Evaluator.isDoomed(c)).toBe(true)
    expect(Evaluator.creatureValue(c)).toBe(0)
  })

  it('partida decidida pesa mais que tudo no tabuleiro', () => {
    const m = started()
    for (let i = 0; i < 4; i++) place(m, 'goblin_fighter', 0, at(2 + i, 9))
    m.state.phase = MatchPhase.ENDED
    m.state.winner = 1
    expect(evaluate(m.state, 1, control)).toBeGreaterThan(100)
    expect(evaluate(m.state, 0, control)).toBeLessThan(-100)
  })
})

describe('geração de jogadas', () => {
  it('oferece um ataque a cada inimigo ao alcance', () => {
    const m = opponentTurn()
    const mine = place(m, 'goblin_fighter', 1, at(5, 5))
    const near = place(m, 'goblin_fighter', 0, at(6, 5))
    place(m, 'goblin_fighter', 0, at(12, 9))
    const actions = Generator.attacks(m, 1)
    expect(actions.length).toBe(1)
    expect(actions[0].targetCreatureId).toBe(near.instanceId)
    expect(actions[0].creatureId).toBe(mine.instanceId)
  })

  it('oferece o ataque direto quando a borda está ao alcance', () => {
    const m = opponentTurn()
    const row = MatchManager.summonerRow(0)
    // o invocador fica além da última fileira: corpo a corpo só o alcança parado nela
    const c = place(m, 'goblin_fighter', 1, at(5, row))
    expect(Generator.attacks(m, 1).filter(a => a.targetPlayerIndex >= 0).length).toBe(1)
    moveTo(m, c, at(5, row - 1))
    for (const a of Generator.attacks(m, 1)) expect(a.targetPlayerIndex).toBeLessThan(0)
  })

  it('cartas que não dá para pagar saem antes de qualquer simulação', () => {
    const m = started()
    m.state.activePlayer = 1
    const p = m.state.getPlayer(1)
    p.hand.length = 0
    p.expCurrent = 0
    giveCard(m, 1, 'goblin_fighter')
    expect(Generator.cardPlays(m, 1)).toEqual([])
    grantExp(m, 1, 20)
    expect(Generator.cardPlays(m, 1).length).toBeGreaterThan(0)
  })

  it('movimentos para o meio do nada são podados', () => {
    const m = opponentTurn()
    const c = place(m, 'goblin_fighter', 1, at(5, 5))
    c.summonedThisTurn = false
    const reachable = m.getLegalMoves(c.instanceId)
    expect(reachable.length).toBeGreaterThan(0)
    expect(Generator.moves(m, 1).length).toBeLessThan(reachable.length)
  })

  it('casas de invocação espalhadas, não uma fileira', () => {
    const m = started()
    m.state.activePlayer = 1
    grantExp(m, 1, 30)
    m.state.getPlayer(1).hand.length = 0
    giveCard(m, 1, 'goblin_fighter')
    const plays = Generator.cardPlays(m, 1)
    expect(new Set(plays.map(a => a.cell.x)).size).toBeGreaterThan(3)
    expect(new Set(plays.map(a => a.cell.y)).size).toBeGreaterThan(1)
  })
})

describe('mira da IA', () => {
  const crier = (shape: number, radius = 3): CreatureCardData => copyCard(legacyCard('goblin_fighter'), {
    id: 'test_crier',
    special_effect: definition(pattern(shape, { radius, side: TargetSide.ENEMY, max_targets: -1 }), [fx('DamageEffect', { amount: 1 })], TriggerType.BATTLECRY),
  })

  it('aponta o Grito de Guerra para o inimigo mais próximo', () => {
    const m = started()
    place(m, 'lizardfolk_spearman', 1, at(9, 2))
    const near = place(m, 'lizardfolk_spearman', 1, at(5, 6))
    expect(Generator.battlecryAim(m.state, 0, crier(TargetShape.LINE), at(5, 9))).toEqual(near.anchor)
  })

  it('deixa sem mira uma carta que não mira', () => {
    const m = started()
    expect(Generator.battlecryAim(m.state, 0, crier(TargetShape.PERSONAL), at(5, 9))).toEqual(UNAIMED)
  })

  it('num tabuleiro vazio, mira a fileira do invocador inimigo', () => {
    const m = started()
    const aim = Generator.battlecryAim(m.state, 0, crier(TargetShape.LINE), at(5, 9))
    expect(aim).not.toEqual(UNAIMED)
    expect(aim.y).toBe(MatchManager.summonerRow(1))
  })
})

describe('ritmo e prioridades', () => {
  it('andar na direção do inimigo vale alguma coisa', () => {
    const m = started()
    const c = place(m, 'goblin_fighter', 1, at(5, 2))
    const back = evaluate(m.state, 1, aggro)
    moveTo(m, c, at(5, 6))
    expect(evaluate(m.state, 1, aggro)).toBeGreaterThan(back)
  })

  it('sem os dois botões de avanço, fica parado', () => {
    const still = { ...BALANCED, move_threshold: 0, race_threshold: 0 }
    const m = started()
    const c = place(m, 'goblin_fighter', 1, at(5, 2))
    const back = Evaluator.advance(m.state, 1, still)
    moveTo(m, c, at(5, 8))
    expect(Evaluator.advance(m.state, 1, still)).toBe(back)
    expect(back).toBe(0)
  })

  it('o corredor valoriza o mesmo terreno mais que o estrategista', () => {
    const m = started()
    place(m, 'goblin_fighter', 1, at(5, 8))
    expect(Evaluator.advance(m.state, 1, aggro)).toBeGreaterThan(Evaluator.advance(m.state, 1, control))
  })

  it('anda em vez de passar quando não há contato', () => {
    const m = opponentTurn()
    m.state.getPlayer(1).hand.length = 0
    m.state.getPlayer(1).expCurrent = 0
    const c = place(m, 'goblin_fighter', 1, at(5, 2))
    c.summonedThisTurn = false
    place(m, 'goblin_fighter', 0, at(5, 9))
    const action = ai(aggro).chooseAction(m.state)
    expect(action?.type).toBe(ActionType.MOVE)
    expect(action!.cell.y).toBeGreaterThan(c.anchor.y)
  })

  it('criaturas amontoadas valem menos que espalhadas', () => {
    const bunched = started()
    for (const x of [4, 5, 6]) place(bunched, 'goblin_fighter', 1, at(x, 3))
    const spread = started()
    for (const x of [1, 7, 13]) place(spread, 'goblin_fighter', 1, at(x, 3))
    expect(evaluate(spread.state, 1, control)).toBeGreaterThan(evaluate(bunched.state, 1, control))
  })

  it('a penalidade do amontoado cresce mais rápido que o grupo', () => {
    const m = started()
    place(m, 'goblin_fighter', 1, at(4, 3))
    const alone = Evaluator.dispersion(m.state, 1, control)
    place(m, 'goblin_fighter', 1, at(5, 3))
    const pair = Evaluator.dispersion(m.state, 1, control)
    place(m, 'goblin_fighter', 1, at(6, 3))
    const trio = Evaluator.dispersion(m.state, 1, control)
    expect(alone).toBe(0)
    expect(pair).toBeLessThan(alone)
    expect(trio - pair).toBeLessThan(pair - alone)
  })

  it('sem o botão de dispersão, não liga para o amontoado', () => {
    const m = started()
    place(m, 'goblin_fighter', 1, at(4, 3))
    place(m, 'goblin_fighter', 1, at(5, 3))
    expect(Evaluator.dispersion(m.state, 1, { ...BALANCED, spread_threshold: 0 })).toBe(0)
  })

  it('só o próprio amontoado conta contra', () => {
    const m = started()
    place(m, 'goblin_fighter', 0, at(4, 9))
    place(m, 'goblin_fighter', 0, at(5, 9))
    expect(Evaluator.dispersion(m.state, 1, control)).toBe(0)
  })

  it('a prioridade por tipo chega ao baralho', () => {
    const spell = CARDS.all().find(c => cardType(c) === CardType.SPELL)!
    expect(score(spell, { ...BALANCED, priority_spell: 3 })).toBeGreaterThan(score(spell, { ...BALANCED, priority_spell: 0.2 }))
  })

  // o Mestre subiu a escala para 0.5 (prioridade máxima 4 vale até +1,5 no peso); acima disso a
  // preferência por tipo passaria a decidir sozinha
  it('a prioridade por tipo é um empurrão, não um veredito', () => {
    expect((4 - 1) * TYPE_PREFERENCE_SCALE).toBeLessThanOrEqual(1.5)
  })
})

describe('decisões', () => {
  it('pega a morte que está na frente', () => {
    const m = opponentTurn()
    const attacker = plain(m, 1, at(5, 5))
    const victim = plain(m, 0, at(6, 5))
    victim.currentDef = 1
    const action = ai(aggro).chooseAction(m.state)
    expect(action?.type).toBe(ActionType.ATTACK)
    expect(action!.targetCreatureId).toBe(victim.instanceId)
    expect(action!.creatureId).toBe(attacker.instanceId)
  })

  it('o berserker vai no invocador antes da criatura', () => {
    const m = opponentTurn()
    const row = MatchManager.summonerRow(0)
    plain(m, 1, at(5, row))
    plain(m, 0, at(6, row))
    expect(ai(aggro).chooseAction(m.state)?.targetPlayerIndex).toBe(0)
  })

  it('nunca propõe uma ação que o motor recusaria', () => {
    const m = opponentTurn()
    grantExp(m, 1, 20)
    place(m, 'goblin_fighter', 1, at(5, 3))
    place(m, 'goblin_fighter', 0, at(6, 3))
    const brain = ai(control)
    for (let step = 0; step < 8; step++) {
      const action = brain.chooseAction(m.state)
      if (!action) break
      const r = m.submit(action)
      expect(r.reason).toBe('')
      expect(r.ok).toBe(true)
    }
  })

  it('passa em vez de mexer por nada', () => {
    const m = opponentTurn()
    m.state.getPlayer(1).hand.length = 0
    m.state.getPlayer(1).expCurrent = 0
    expect(ai(aggro).chooseAction(m.state)).toBeNull()
  })

  it('não joga pelo lugar que não é o seu', () => {
    const m = started()
    m.state.activePlayer = 0
    expect(ai(aggro).chooseAction(m.state)).toBeNull()
  })

  it('o mesmo tabuleiro sempre dá a mesma jogada', () => {
    const m = opponentTurn()
    place(m, 'goblin_fighter', 1, at(5, 5))
    place(m, 'goblin_fighter', 0, at(6, 5))
    const first = ai(aggro).chooseAction(m.state)
    expect(first).not.toBeNull()
    expect(ai(aggro).chooseAction(m.state)).toEqual(first)
  })

  it('descarta a carta que menos vai usar', () => {
    const m = started()
    m.state.activePlayer = 1
    const p = m.state.getPlayer(1)
    p.hand.length = 0
    p.expCurrent = 0
    for (let i = 0; i < MAX_HAND_SIZE + 1; i++) giveCard(m, 1, 'goblin_fighter')
    const out = ai(aggro).chooseDiscard(m.state)
    expect(out).not.toBe('')
    expect(p.hand).toContain(out)
  })

  it('nada é descartado com a mão dentro do limite', () => {
    const m = started()
    m.state.activePlayer = 1
    expect(ai(aggro).chooseDiscard(m.state)).toBe('')
  })

  it('partidas IA contra IA terminam, sem ação recusada (inclusive as que travavam)', () => {
    // Kaltris x Sylph e Noctis x Sépsis passavam a vez para sempre antes da quebra de impasse.
    for (const [a, b] of [[8, 20], [14, 17], [0, 5]]) {
      const m = new MatchManager(CARDS, 99 + a)
      m.startMatch(buildDeck(PROFILES[a], CARDS, new Rng(1 + a)), buildDeck(PROFILES[b], CARDS, new Rng(2 + b)))
      const brains = [new OpponentAI(CARDS, 0, PROFILES[a].personality, 1), new OpponentAI(CARDS, 1, PROFILES[b].personality, 2)]
      let steps = 0
      while (!m.state.isOver() && steps < 3000) {
        const r = m.submit(brains[m.state.activePlayer].nextAction(m.state)!)
        expect(r.reason).toBe('')
        steps++
      }
      expect(m.state.isOver(), `${PROFILES[a].id} x ${PROFILES[b].id}`).toBe(true)
    }
  }, 120_000)

  it('num impasse, avança mesmo quando a posição parada parece melhor', () => {
    const m = opponentTurn()
    m.state.getPlayer(1).hand.length = 0
    m.state.getPlayer(1).expCurrent = 0
    const c = plain(m, 1, at(5, 2))
    c.summonedThisTurn = false
    plain(m, 0, at(5, 9))
    const calm = { ...BALANCED, move_threshold: 0, race_threshold: 0, weight_tactics: 0 }
    const brain = ai(calm)
    expect(brain.chooseAction(m.state)).toBeNull()
    brain.staleTurns = STALE_TURNS
    const action = brain.chooseAction(m.state)
    expect(action?.type).toBe(ActionType.MOVE)
    expect(action!.cell.y).toBeGreaterThan(c.anchor.y)
  })

  it('o impasse só conta turnos em que nada mudou', () => {
    const m = opponentTurn()
    m.state.getPlayer(1).deck.length = 0
    const brain = ai(aggro)
    const sig = boardSignature(m.state)
    brain.nextAction(m.state)
    m.state.turnNumber += 2
    brain.nextAction(m.state)
    expect(brain.staleTurns).toBe(1)
    m.state.getPlayer(0).hp -= 3
    m.state.turnNumber += 2
    brain.nextAction(m.state)
    expect(brain.staleTurns).toBe(0)
    expect(boardSignature(m.state)).not.toBe(sig)
  })
})

describe('perfis de oponente', () => {
  it('o elenco tem os 29 perfis', () => {
    expect(PROFILES.length).toBe(29)
    for (const p of PROFILES) expect(p.personality).toBeTruthy()
  })

  it('um perfil só oferece as coleções que nomeia', () => {
    for (const p of PROFILES) {
      const pool = cardPool(p, CARDS)
      expect(pool.length, p.id).toBeGreaterThan(0)
      for (const c of pool) expect(p.collections.some(col => isInCollection(c, col)), `${p.id}: ${c.id}`).toBe(true)
    }
  })

  it('perfil sem coleções pode usar tudo', () => {
    expect(cardPool(null, CARDS).length).toBe(CARDS.all().length)
  })

  it('todo oponente monta um baralho legal com as próprias cartas', () => {
    for (const p of PROFILES) {
      const deck = buildDeck(p, CARDS, new Rng(9))
      expect(deck.length, p.id).toBe(DECK_SIZE)
      const pool = new Set(cardPool(p, CARDS).map(c => c.id))
      for (const id of deck) expect(pool.has(id), `${p.id}: ${id}`).toBe(true)
      const creatures = deck.filter(id => cardType(CARDS.get(id)!) === CardType.CREATURE).length
      expect(creatures, p.id).toBeGreaterThanOrEqual(DECK_SIZE / 2)
    }
  })

  it('no máximo três cópias quando a coleção é grande o bastante', () => {
    const big = PROFILES.reduce((a, b) => (cardPool(a, CARDS).length >= cardPool(b, CARDS).length ? a : b))
    const counts = new Map<string, number>()
    for (const id of buildDeck(big, CARDS, new Rng(3))) counts.set(id, (counts.get(id) ?? 0) + 1)
    for (const n of counts.values()) expect(n).toBeLessThanOrEqual(MAX_COPIES)
  })

  it('a mesma semente remonta o mesmo baralho; sementes diferentes, outro', () => {
    const p = PROFILES[0]
    expect(buildDeck(p, CARDS, new Rng(5))).toEqual(buildDeck(p, CARDS, new Rng(5)))
    expect(buildDeck(p, CARDS, new Rng(5))).not.toEqual(buildDeck(p, CARDS, new Rng(6)))
  })

  it('o estrategista quer magias mais que o berserker', () => {
    const spell = CARDS.all().find(c => cardType(c) === CardType.SPELL)!
    expect(score(spell, control)).toBeGreaterThan(score(spell, aggro))
  })

  it('a vida inicial é a referência da avaliação', () => {
    expect(STARTING_HP).toBeGreaterThan(0)
  })
})

describe('placar da partida', () => {
  it('vitória: base + rapidez + economia + vida × 100; moedas = total ÷ 5', () => {
    const m = started()
    m.state.phase = MatchPhase.ENDED
    m.state.winner = 0
    m.state.turnNumber = 12
    m.state.getPlayer(0).cardsPlayed = 7
    m.state.getPlayer(0).hp = 9
    const s = evaluateScore(m.state, 0)
    expect(s.total).toBe(150 + 28 + 13 + 900)
    expect(s.coins).toBe(Math.floor(s.total / 5))
    expect(s.accountExp).toBe(s.total)
    expect(s.flawless).toBe(false)
  })

  it('derrota fica com um quarto, e vida negativa não desconta', () => {
    const m = started()
    m.state.phase = MatchPhase.ENDED
    m.state.winner = 1
    m.state.turnNumber = 50
    m.state.getPlayer(0).cardsPlayed = 25
    m.state.getPlayer(0).hp = -4
    const s = evaluateScore(m.state, 0)
    expect(s.hp).toBe(0)
    expect(s.total).toBe(Math.floor(150 * 0.25))
  })

  it('vitória sem perder vida é limpa', () => {
    const m = started()
    m.state.phase = MatchPhase.ENDED
    m.state.winner = 0
    expect(evaluateScore(m.state, 0).flawless).toBe(true)
  })
})

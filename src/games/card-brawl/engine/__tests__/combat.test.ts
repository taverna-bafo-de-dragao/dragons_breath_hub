// Porte de test/combat_test.gd: dano permanente, sem retaliação, alcance, Defensor, ameaça...
import { beforeEach, describe, expect, it } from 'vitest'
import { Action, Ev, hasEvent } from '../actions'
import { EMPTY, cellKey, footprint } from '../board'
import { ClassEffect, StatusId, TargetShape, TargetSide } from '../enums'
import { MatchState } from '../state'
import { StatusEffect } from '../statuses'
import { creaturesIn, eligibleAims } from '../targeting'
import { applyEffect } from '../effects'
import { moves } from '../ai/generator'
import type { MatchManager } from '../manager'
import type { TargetPatternData } from '../types'
import { at, context, empty, fx, place, placeWithEffects } from './fixture'

describe('combate', () => {
  let m: MatchManager
  beforeEach(() => { m = empty(0) })

  it('o ataque tira ATK da DEF de forma permanente', () => {
    const attacker = place(m, 'goblin_fighter', 0, at(5, 8))
    const defender = place(m, 'lizardfolk_spearman', 1, at(6, 8))
    const printed = defender.card.def
    expect(printed).toBeGreaterThan(attacker.getAtk())
    expect(m.submit(Action.attack(0, attacker.instanceId, defender.instanceId)).ok).toBe(true)
    expect(defender.currentDef).toBe(printed - attacker.getAtk())
    expect(defender.card.def).toBe(printed)
  })

  it('o defensor não revida', () => {
    const attacker = place(m, 'goblin_fighter', 0, at(5, 8))
    const defender = place(m, 'lizardfolk_spearman', 1, at(6, 8))
    const before = attacker.currentDef
    m.submit(Action.attack(0, attacker.instanceId, defender.instanceId))
    expect(attacker.currentDef).toBe(before)
  })

  it('uma criatura só age uma vez por turno', () => {
    const attacker = place(m, 'goblin_fighter', 0, at(5, 8))
    const defender = place(m, 'lizardfolk_gladiator', 1, at(6, 8))
    expect(m.submit(Action.attack(0, attacker.instanceId, defender.instanceId)).ok).toBe(true)
    const second = m.submit(Action.attack(0, attacker.instanceId, defender.instanceId))
    expect(second.ok).toBe(false)
    expect(second.reason).toBe('creature_cannot_act')
  })

  it('a morte custa ao dono vida igual ao Nível', () => {
    const attacker = place(m, 'halfling_assassin', 0, at(5, 8))
    const victim = place(m, 'lizardfolk_spearman', 1, at(6, 8))
    victim.currentDef = 1
    const before = m.state.getPlayer(1).hp
    const r = m.submit(Action.attack(0, attacker.instanceId, victim.instanceId))
    expect(r.ok).toBe(true)
    expect(hasEvent(r, Ev.CREATURE_DIED)).toBe(true)
    expect(m.state.getPlayer(1).hp).toBe(before - victim.card.lvl)
    expect(m.state.getCreature(victim.instanceId)).toBeNull()
  })

  it('a criatura morta sai do tabuleiro e vai para o cemitério', () => {
    const attacker = place(m, 'halfling_assassin', 0, at(5, 8))
    const victim = place(m, 'lizardfolk_spearman', 1, at(6, 8))
    victim.currentDef = 1
    const cell = { ...victim.anchor }
    m.submit(Action.attack(0, attacker.instanceId, victim.instanceId))
    expect(m.state.board.getOccupant(cell)).toBe(EMPTY)
    expect(m.state.getPlayer(1).graveyard).toContain('lizardfolk_spearman')
  })

  it('corpo a corpo alcança as diagonais', () => {
    const attacker = place(m, 'goblin_fighter', 0, at(5, 8))
    const defender = place(m, 'lizardfolk_spearman', 1, at(6, 9))
    expect(attacker.getAttackRange()).toBe(1)
    expect(m.submit(Action.attack(0, attacker.instanceId, defender.instanceId)).ok).toBe(true)
  })

  it('corpo a corpo fora de alcance é recusado', () => {
    const attacker = place(m, 'goblin_fighter', 0, at(2, 8))
    const defender = place(m, 'lizardfolk_spearman', 1, at(9, 8))
    const r = m.submit(Action.attack(0, attacker.instanceId, defender.instanceId))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('out_of_range')
  })

  it('Alcance deixa um especialista atacar de longe', () => {
    const archer = place(m, 'goblin_archer', 0, at(5, 8))
    const target = place(m, 'lizardfolk_spearman', 1, at(8, 8))
    expect(archer.getAttackRange()).toBe(3)
    expect(m.submit(Action.attack(0, archer.instanceId, target.instanceId)).ok).toBe(true)
  })

  it('o Defensor tem que ser atacado primeiro', () => {
    placeWithEffects(m, 'lizardfolk_gladiator', 1, at(4, 9), [ClassEffect.DEFENDER])
    const other = placeWithEffects(m, 'lizardfolk_spearman', 1, at(6, 9), [])
    const attacker = place(m, 'goblin_fighter', 0, at(5, 9))
    const r = m.submit(Action.attack(0, attacker.instanceId, other.instanceId))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('must_attack_defender')
  })

  it('Furtividade não pode ser alvo até causar dano', () => {
    const rogue = placeWithEffects(m, 'halfling_rogue', 0, at(5, 8), [ClassEffect.STEALTH])
    const enemy = place(m, 'lizardfolk_spearman', 1, at(6, 8))
    expect(rogue.canBeAttacked()).toBe(false)
    m.state.activePlayer = 1
    const blocked = m.submit(Action.attack(1, enemy.instanceId, rogue.instanceId))
    expect(blocked.ok).toBe(false)
    expect(blocked.reason).toBe('target_not_targetable')
    m.state.activePlayer = 0
    m.submit(Action.attack(0, rogue.instanceId, enemy.instanceId))
    expect(rogue.canBeAttacked()).toBe(true)
  })

  it('esconder-se para uma lâmina, não um efeito', () => {
    const rogue = placeWithEffects(m, 'halfling_rogue', 0, at(5, 8), [ClassEffect.STEALTH])
    expect(rogue.canBeAttacked()).toBe(false)
    expect(rogue.canBeAffected()).toBe(true)
  })

  it('Invisível sai da lista de ataque mas continua no mundo', () => {
    const hidden = place(m, 'lizardfolk_spearman', 0, at(5, 8))
    hidden.statuses.push(new StatusEffect(StatusId.INVISIBLE, 3))
    expect(hidden.canBeAttacked()).toBe(false)
    expect(hidden.canBeAffected()).toBe(true)
  })

  it('um efeito alcança uma criatura que nenhum ataque alcançaria', () => {
    const hidden = place(m, 'lizardfolk_spearman', 1, at(6, 8))
    hidden.statuses.push(new StatusEffect(StatusId.INVISIBLE, 3))
    const pattern: TargetPatternData = { $class: 'TargetPattern', shape: TargetShape.ALL, side: TargetSide.ENEMY, filter: 0, max_targets: -1, radius: 1, can_target_summoner: false }
    expect(creaturesIn(m.state, [at(6, 8)], pattern, 0)).toContain(hidden)
  })

  describe('o invocador fica além da última fileira', () => {
    it('corpo a corpo só o atinge parado na última fileira', () => {
      const melee = place(m, 'lizardfolk_spearman', 0, at(5, 1))
      expect(melee.getAttackRange()).toBe(1)
      expect(m.canReachSummoner(melee, 1)).toBe(false)
      melee.anchor = at(5, 0)
      expect(m.canReachSummoner(melee, 1)).toBe(true)
    })
    it('à distância o atinge quando o alcance passa da última fileira', () => {
      const archer = placeWithEffects(m, 'goblin_archer', 0, at(5, 2), [ClassEffect.REACH])
      const range = archer.getAttackRange()
      expect(range).toBeGreaterThan(1)
      // distância até a última fileira (y = 0) + 1 casa até o invocador
      expect(m.canReachSummoner(archer, 1)).toBe(2 + 1 <= range)
      archer.anchor = at(5, range - 1)
      expect(m.canReachSummoner(archer, 1)).toBe(true)
      archer.anchor = at(5, range)
      expect(m.canReachSummoner(archer, 1)).toBe(false)
    })
  })

  describe('escondidas só são alcançadas por área', () => {
    const single = (side: number = TargetSide.ENEMY): TargetPatternData => ({ $class: 'TargetPattern', shape: TargetShape.SINGLE, side, filter: 0, max_targets: 1, radius: 3, can_target_summoner: false })
    const blast: TargetPatternData = { $class: 'TargetPattern', shape: TargetShape.BLAST, side: TargetSide.ENEMY, filter: 0, max_targets: -1, radius: 1, can_target_summoner: false }
    const hiddenBy = (kind: 'furtividade' | 'invisivel') => {
      const c = kind === 'furtividade' ? placeWithEffects(m, 'halfling_rogue', 1, at(6, 4), [ClassEffect.STEALTH]) : place(m, 'lizardfolk_spearman', 1, at(6, 4))
      if (kind === 'invisivel') c.statuses.push(new StatusEffect(StatusId.INVISIBLE, 3))
      return c
    }
    for (const kind of ['furtividade', 'invisivel'] as const) {
      it(`${kind}: alvo único do inimigo não a escolhe; área a atinge`, () => {
        const hidden = hiddenBy(kind)
        expect(hidden.canBeTargetedBy(0)).toBe(false)
        expect(creaturesIn(m.state, [at(6, 4)], single(), 0)).not.toContain(hidden)
        expect(creaturesIn(m.state, [at(6, 4)], blast, 0)).toContain(hidden)
      })
      it(`${kind}: o próprio dono ainda a escolhe com alvo único`, () => {
        const hidden = hiddenBy(kind)
        expect(hidden.canBeTargetedBy(1)).toBe(true)
        expect(creaturesIn(m.state, [at(6, 4)], single(TargetSide.ALLY), 1)).toContain(hidden)
      })
      it(`${kind}: a mira de alvo único não oferece a casa dela`, () => {
        hiddenBy(kind)
        const visible = place(m, 'lizardfolk_spearman', 1, at(8, 4))
        const aims = eligibleAims(m.state, single(), context(m, 0, at(7, 4)))
        expect(aims).toContainEqual(visible.anchor)
        expect(aims).not.toContainEqual(at(6, 4))
      })
    }
    it('Invisível: ataque direto é recusado', () => {
      const hidden = hiddenBy('invisivel')
      const attacker = place(m, 'lizardfolk_spearman', 0, at(6, 5))
      const r = m.submit(Action.attack(0, attacker.instanceId, hidden.instanceId))
      expect(r.ok).toBe(false)
      expect(r.reason).toBe('target_not_targetable')
    })
  })

  const heldPair = (moverId = 'lizardfolk_spearman') => {
    const guard = placeWithEffects(m, 'lizardfolk_spearman', 1, at(8, 8), [ClassEffect.THREATENING])
    const mover = place(m, moverId, 0, at(8, 9))
    mover.summonedThisTurn = false
    return [guard, mover] as const
  }

  // Ameaçador (RULE_CHANGES #24): entrar e sair são livres, mas entrar custa um ataque automático;
  // a área não aceita invocação do outro lado
  it('entrar na área é livre, mas leva o ataque automático do Ameaçador', () => {
    const guard = placeWithEffects(m, 'lizardfolk_spearman', 1, at(8, 8), [ClassEffect.THREATENING])
    const mover = place(m, 'lizardfolk_spearman', 0, at(8, 10))
    mover.summonedThisTurn = false
    const before = mover.currentDef
    const r = m.submit(Action.move(0, mover.instanceId, at(8, 9)))
    expect(r.ok).toBe(true)
    const hit = r.events.find(e => e.type === Ev.CREATURE_ATTACKED && e.data.free)
    expect(hit?.data.attacker_id).toBe(guard.instanceId)
    expect(mover.isAlive() ? mover.currentDef : 0).toBeLessThan(before)
    expect(guard.actsUsed).toBe(0)
  })

  it('sair direto da área é livre, sem ataque', () => {
    const [, mover] = heldPair()
    const r = m.submit(Action.move(0, mover.instanceId, at(8, 11)))
    expect(r.ok).toBe(true)
    expect(r.events.some(e => e.type === Ev.CREATURE_ATTACKED)).toBe(false)
  })

  it('andar dentro da área também ativa o Ameaçador', () => {
    const [guard, mover] = heldPair()
    const r = m.submit(Action.move(0, mover.instanceId, at(7, 9)))
    expect(r.ok).toBe(true)
    expect(r.events.some(e => e.type === Ev.CREATURE_ATTACKED && e.data.free && e.data.attacker_id === guard.instanceId)).toBe(true)
  })

  it('passar pela área (sem parar nela) ativa o Ameaçador', () => {
    // corredor de uma casa: o único caminho de (3,9) até (3,11)... cercado para obrigar a passar ao lado do guarda
    const guard = placeWithEffects(m, 'lizardfolk_spearman', 1, at(4, 10), [ClassEffect.THREATENING])
    for (const x of [1, 2]) place(m, 'lizardfolk_spearman', 0, at(x, 10))
    const mover = place(m, 'lizardfolk_spearman', 0, at(3, 8))
    mover.summonedThisTurn = false
    const path = m.movePath(mover, at(3, 11))!
    expect(path.some(a => MatchState.threatens(guard, footprint(a, 1)))).toBe(true)
    expect(MatchState.threatens(guard, footprint(at(3, 11), 1))).toBe(true)
    const far = place(m, 'lizardfolk_spearman', 0, at(12, 8))
    far.summonedThisTurn = false
    expect(m.threatsAlong(far, m.movePath(far, at(12, 11))!)).toEqual([])
  })

  it('o caminho contorna a área quando dá', () => {
    const guard = placeWithEffects(m, 'lizardfolk_spearman', 1, at(5, 9), [ClassEffect.THREATENING])
    const mover = place(m, 'lizardfolk_spearman', 0, at(3, 10))
    mover.summonedThisTurn = false
    mover.velBonus = 10
    const direct = m.state.board.pathCost(mover.anchor, at(7, 10), 1, mover.getMoveBudget(), mover.instanceId)
    const path = m.movePath(mover, at(7, 10))!
    expect(path.length).toBeGreaterThan(direct)
    expect(path.some(a => MatchState.threatens(guard, footprint(a, 1)))).toBe(false)
    const r = m.submit(Action.move(0, mover.instanceId, at(7, 10)))
    expect(r.ok).toBe(true)
    expect(r.events.some(e => e.type === Ev.CREATURE_ATTACKED)).toBe(false)
  })


  it('Disparada entra sem levar o ataque', () => {
    placeWithEffects(m, 'lizardfolk_spearman', 1, at(8, 8), [ClassEffect.THREATENING])
    const mover = place(m, 'lizardfolk_scout', 0, at(8, 10))
    mover.summonedThisTurn = false
    expect(mover.hasClassEffect(ClassEffect.DASH)).toBe(true)
    const r = m.submit(Action.move(0, mover.instanceId, at(8, 9)))
    expect(r.ok).toBe(true)
    expect(r.events.some(e => e.type === Ev.CREATURE_ATTACKED)).toBe(false)
  })

  it('empurrado para dentro da área, leva o ataque automático', () => {
    const guard = placeWithEffects(m, 'lizardfolk_spearman', 1, at(8, 6), [ClassEffect.THREATENING])
    const victim = place(m, 'lizardfolk_spearman', 0, at(8, 9))
    const before = victim.currentDef
    const ctx = context(m, 1)
    ctx.originCell = at(8, 11)
    ctx.targets = [victim]
    const events = applyEffect(fx('PushPullEffect', { distance: 2, pull: false }), ctx)
    expect(victim.anchor).toEqual(at(8, 7))
    expect(events.some(e => e.type === Ev.CREATURE_ATTACKED && e.data.free && e.data.attacker_id === guard.instanceId)).toBe(true)
    expect(victim.isAlive() ? victim.currentDef : 0).toBeLessThan(before)
  })

  it('não se invoca na área de um Ameaçador inimigo', () => {
    placeWithEffects(m, 'lizardfolk_spearman', 1, at(8, 9), [ClassEffect.THREATENING])
    expect(m.inEnemyThreat(0, at(8, 10))).toBe(true)
    expect(m.getDeploymentCells(0)).not.toContainEqual(at(8, 10))
    expect(m.getDeploymentCells(0)).toContainEqual(at(2, 10))
    expect(m.summonCreature(0, m.cards.get('lizardfolk_spearman') as any, at(8, 10))).toEqual([])
    // o dono do Ameaçador invoca ao lado dele normalmente
    expect(m.inEnemyThreat(1, at(8, 10))).toBe(false)
  })

  it('a IA evita entrar na área, a não ser para atacar e sobreviver ao golpe', () => {
    const guard = placeWithEffects(m, 'lizardfolk_spearman', 0, at(8, 5), [ClassEffect.THREATENING])
    const ai = place(m, 'lizardfolk_spearman', 1, at(8, 2))
    ai.summonedThisTurn = false
    m.state.activePlayer = 1
    const area = new Set(MatchState.threatArea(guard).map(cellKey))
    // de onde a lança alcança o guarda, entrar é aceito só se sobrevive ao golpe
    ai.currentDef = 1
    for (const a of moves(m, 1)) expect(area.has(cellKey(a.cell))).toBe(false)
  })

  it('quem ninguém ameaça anda como sempre', () => {
    const free = place(m, 'lizardfolk_spearman', 0, at(2, 9))
    free.summonedThisTurn = false
    expect(m.submit(Action.move(0, free.instanceId, at(2, 11))).ok).toBe(true)
  })

  it('a área ainda é informada para o tabuleiro pintar', () => {
    const [, mover] = heldPair()
    const threatened = m.state.getThreatCellsFor(mover.ownerIndex)
    expect(threatened.has(cellKey(at(8, 9)))).toBe(true)
    expect(threatened.has(cellKey(at(7, 7)))).toBe(true)
    expect(threatened.has(cellKey(at(8, 6)))).toBe(false)
  })

  it('uma criatura morta fica fora do alcance de tudo', () => {
    const corpse = place(m, 'lizardfolk_spearman', 1, at(6, 8))
    corpse.currentDef = 0
    expect(corpse.canBeAttacked()).toBe(false)
    expect(corpse.canBeAffected()).toBe(false)
  })

  it('mover custa VEL e é limitado por ela', () => {
    const scout = place(m, 'lizardfolk_scout', 0, at(8, 10))
    const vel = scout.getVel()
    expect(vel).toBeGreaterThan(0)
    const tooFar = m.submit(Action.move(0, scout.instanceId, at(8, 10 - vel - 1)))
    expect(tooFar.ok).toBe(false)
    expect(tooFar.reason).toBe('unreachable')
    expect(m.submit(Action.move(0, scout.instanceId, at(8, 10 - vel))).ok).toBe(true)
    expect(scout.anchor).toEqual(at(8, 10 - vel))
    expect(scout.cellsMovedThisTurn).toBe(vel)
  })

  it('Investida soma ATK por casa andada', () => {
    const beast = placeWithEffects(m, 'bestial_lizardfolk', 0, at(8, 10), [ClassEffect.CHARGE])
    const base = beast.getAtk()
    m.submit(Action.move(0, beast.instanceId, at(8, 8)))
    expect(beast.cellsMovedThisTurn).toBe(2)
    expect(beast.getAtk()).toBe(base + 2)
  })

  it('o enjoo de invocação impede agir ao chegar', () => {
    const c = place(m, 'goblin_fighter', 0, at(5, 10), false)
    expect(c.canMove()).toBe(false)
    expect(c.canAttack()).toBe(false)
    c.beginTurn()
    expect(c.canMove()).toBe(true)
  })

  it('um Defensor fora de alcance não obriga', () => {
    const attacker = place(m, 'goblin_fighter', 0, at(4, 8))
    const prey = place(m, 'goblin_fighter', 1, at(5, 8))
    placeWithEffects(m, 'goblin_fighter', 1, at(12, 2), [ClassEffect.DEFENDER])
    expect(m.submit(Action.attack(0, attacker.instanceId, prey.instanceId)).ok).toBe(true)
  })

  it('um Defensor ao alcance ainda obriga', () => {
    const attacker = place(m, 'goblin_fighter', 0, at(4, 8))
    const prey = placeWithEffects(m, 'goblin_fighter', 1, at(5, 8), [])
    placeWithEffects(m, 'goblin_fighter', 1, at(3, 8), [ClassEffect.DEFENDER])
    const r = m.submit(Action.attack(0, attacker.instanceId, prey.instanceId))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('must_attack_defender')
  })

  it('o Defensor ao alcance pode ser atacado', () => {
    const attacker = place(m, 'goblin_fighter', 0, at(4, 8))
    const guard = placeWithEffects(m, 'goblin_fighter', 1, at(5, 8), [ClassEffect.DEFENDER])
    expect(m.submit(Action.attack(0, attacker.instanceId, guard.instanceId)).ok).toBe(true)
  })

  it('Disparada dá um segundo movimento', () => {
    const runner = placeWithEffects(m, 'goblin_fighter', 0, at(4, 8), [ClassEffect.DASH])
    expect(runner.remainingMoves()).toBe(2)
    expect(m.submit(Action.move(0, runner.instanceId, at(5, 8))).ok).toBe(true)
    expect(m.submit(Action.move(0, runner.instanceId, at(6, 8))).ok).toBe(true)
    expect(runner.remainingMoves()).toBe(0)
    const third = m.submit(Action.move(0, runner.instanceId, at(7, 8)))
    expect(third.ok).toBe(false)
    expect(third.reason).toBe('creature_cannot_move')
  })

  it('Ataque Rápido dá um segundo ataque', () => {
    const striker = placeWithEffects(m, 'goblin_fighter', 0, at(4, 8), [ClassEffect.QUICK_ATTACK])
    const prey = place(m, 'lizardfolk_gladiator', 1, at(5, 8))
    prey.currentDef = 99
    expect(striker.remainingActs()).toBe(2)
    expect(m.submit(Action.attack(0, striker.instanceId, prey.instanceId)).ok).toBe(true)
    expect(m.submit(Action.attack(0, striker.instanceId, prey.instanceId)).ok).toBe(true)
    expect(striker.remainingActs()).toBe(0)
    const third = m.submit(Action.attack(0, striker.instanceId, prey.instanceId))
    expect(third.ok).toBe(false)
    expect(third.reason).toBe('creature_cannot_act')
  })
})

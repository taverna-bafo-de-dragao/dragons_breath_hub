// Porte de test/combat_test.gd: dano permanente, sem retaliação, alcance, Defensor, ameaça...
import { beforeEach, describe, expect, it } from 'vitest'
import { Action, Ev, hasEvent } from '../actions'
import { EMPTY, cellKey, footprint } from '../board'
import { ClassEffect, StatusId, TargetShape, TargetSide } from '../enums'
import { MatchState } from '../state'
import { StatusEffect } from '../statuses'
import { creaturesIn, eligibleAims } from '../targeting'
import { applyEffect } from '../effects'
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

  // Ameaçador (RULE_CHANGES #24): ninguém entra nem sai da área por conta própria
  it('entrar na área é recusado', () => {
    placeWithEffects(m, 'lizardfolk_spearman', 1, at(8, 8), [ClassEffect.THREATENING])
    const mover = place(m, 'lizardfolk_spearman', 0, at(8, 10))
    mover.summonedThisTurn = false
    const r = m.submit(Action.move(0, mover.instanceId, at(8, 9)))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('blocked_by_threat')
    expect(mover.anchor).toEqual(at(8, 10))
  })

  it('o caminho não atravessa a área', () => {
    placeWithEffects(m, 'lizardfolk_spearman', 1, at(5, 9), [ClassEffect.THREATENING])
    const mover = place(m, 'lizardfolk_spearman', 0, at(5, 11))
    mover.summonedThisTurn = false
    // a reta passa pelas casas em volta do guarda; o caminho tem que contornar
    for (const a of m.getLegalMoves(mover.instanceId)) expect(m.state.threatBlockFor(mover).has(cellKey(a))).toBe(false)
    expect(m.getLegalMoves(mover.instanceId)).not.toContainEqual(at(5, 10))
  })

  it('sair da área é recusado', () => {
    const [, mover] = heldPair()
    const r = m.submit(Action.move(0, mover.instanceId, at(8, 11)))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('held_by_threat')
    expect(mover.anchor).toEqual(at(8, 9))
  })

  it('invocada direto na área, leva o ataque automático', () => {
    const guard = placeWithEffects(m, 'lizardfolk_spearman', 1, at(8, 8), [ClassEffect.THREATENING])
    const events = m.summonCreature(0, m.cards.get('lizardfolk_spearman') as any, at(8, 9))
    expect(events.some(e => e.type === Ev.CREATURE_ATTACKED && e.data.free && e.data.attacker_id === guard.instanceId)).toBe(true)
  })

  it('invocada fora da área, nada acontece', () => {
    placeWithEffects(m, 'lizardfolk_spearman', 1, at(8, 6), [ClassEffect.THREATENING])
    const events = m.summonCreature(0, m.cards.get('lizardfolk_spearman') as any, at(8, 10))
    expect(events.some(e => e.type === Ev.CREATURE_ATTACKED)).toBe(false)
  })

  it('quem ignora a ameaça entra, mas leva o ataque automático do Ameaçador', () => {
    const guard = placeWithEffects(m, 'lizardfolk_spearman', 1, at(8, 8), [ClassEffect.THREATENING])
    const mover = place(m, 'lizardfolk_scout', 0, at(8, 10))
    mover.summonedThisTurn = false
    expect(mover.hasClassEffect(ClassEffect.DASH)).toBe(true)
    const before = mover.currentDef
    const r = m.submit(Action.move(0, mover.instanceId, at(8, 9)))
    expect(r.ok).toBe(true)
    const hit = r.events.find(e => e.type === Ev.CREATURE_ATTACKED && e.data.free)
    expect(hit?.data.attacker_id).toBe(guard.instanceId)
    expect(mover.isAlive() ? mover.currentDef : 0).toBeLessThan(before)
    // o ataque automático não gasta a ação do guarda
    expect(guard.actsUsed).toBe(0)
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

  it('andar dentro da área é permitido', () => {
    const [, mover] = heldPair()
    expect(m.submit(Action.move(0, mover.instanceId, at(7, 9))).ok).toBe(true)
    expect(mover.anchor).toEqual(at(7, 9))
  })

  it('quem já está na área só anda dentro dela', () => {
    const [guard, mover] = heldPair()
    const legal = m.getLegalMoves(mover.instanceId)
    expect(legal).toContainEqual(at(7, 9))
    expect(legal).not.toContainEqual(at(8, 11))
    for (const a of legal) expect(MatchState.threatens(guard, footprint(a, 1))).toBe(true)
  })

  it('Disparada sai livre', () => {
    const [, mover] = heldPair('lizardfolk_scout')
    expect(mover.hasClassEffect(ClassEffect.DASH)).toBe(true)
    expect(m.submit(Action.move(0, mover.instanceId, at(8, 11))).ok).toBe(true)
  })

  it('Furtividade sai livre', () => {
    const [, mover] = heldPair()
    mover.grantedEffects.push(ClassEffect.STEALTH)
    expect(m.submit(Action.move(0, mover.instanceId, at(8, 11))).ok).toBe(true)
  })

  it('Invisível sai livre', () => {
    const [, mover] = heldPair()
    mover.statuses.push(new StatusEffect(StatusId.INVISIBLE, 3))
    expect(m.submit(Action.move(0, mover.instanceId, at(8, 11))).ok).toBe(true)
  })

  it('um aliado do ameaçador não fica preso', () => {
    placeWithEffects(m, 'lizardfolk_spearman', 0, at(8, 8), [ClassEffect.THREATENING])
    const friend = place(m, 'lizardfolk_spearman', 0, at(8, 9))
    friend.summonedThisTurn = false
    expect(m.submit(Action.move(0, friend.instanceId, at(8, 11))).ok).toBe(true)
  })

  it('dentro da área de um guarda, a área do outro continua fechada', () => {
    const first = placeWithEffects(m, 'lizardfolk_spearman', 1, at(5, 8), [ClassEffect.THREATENING])
    const second = placeWithEffects(m, 'lizardfolk_spearman', 1, at(9, 8), [ClassEffect.THREATENING])
    const mover = place(m, 'lizardfolk_spearman', 0, at(6, 9))
    mover.summonedThisTurn = false
    expect(MatchState.threatens(first, mover.getFootprint())).toBe(true)
    for (const a of m.getLegalMoves(mover.instanceId)) expect(MatchState.threatens(second, footprint(a, 1))).toBe(false)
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

// Porte de test/continuous_effect_test.gd: auras (efeitos contínuos) de cenários e criaturas.
import { describe, expect, it } from 'vitest'
import { Action } from '../actions'
import { applyEffect } from '../effects'
import { ClassEffect, Element, StatusId, TargetFilter, TargetShape, TargetSide, TriggerType } from '../enums'
import { StatusEffect } from '../statuses'
import { EffectContext, resolveTargets } from '../targeting'
import type { CreatureInstance } from '../creature'
import type { MatchManager } from '../manager'
import type { CreatureCardData } from '../types'
import {
  at, card, copyCard, definition, fx, giveCard, grantExp, legacyCard, pattern, place, placeCard, placeWithEffects, skipOpeningDraw, started,
} from './fixture'

const EARTH_CREATURE = 'goblin_archer'

function forestMatch(): MatchManager {
  const m = started()
  skipOpeningDraw(m, 0)
  m.state.activePlayer = 0
  grantExp(m, 0, 40)
  giveCard(m, 0, 'scenario_forest')
  return m
}

function revealMatch(): MatchManager {
  const m = started()
  skipOpeningDraw(m, 0)
  m.state.activePlayer = 0
  return m
}

/** Criatura cuja aura concede (ou revoga) um efeito de classe a todos os aliados. */
function granter(granted: number, revoke = false): CreatureCardData {
  return copyCard(legacyCard('goblin_fighter'), {
    id: 'test_granter',
    special_effect: definition(pattern(TargetShape.ALL, { side: TargetSide.ALLY, max_targets: -1 }),
      [fx('ClassEffectGrant', { class_effect: granted, revoke })], TriggerType.BATTLECRY, { continuous: true }),
  })
}

describe('cenário Floresta (aura de elemento)', () => {
  it('é escrito como efeito contínuo, filtrando Terra', () => {
    const def = card('scenario_forest').special_effect!
    expect(def.continuous).toBe(true)
    expect(def.pattern!.filter).toBe(TargetFilter.BY_ELEMENT)
    expect(def.pattern!.filter_value).toBe(Element.EARTH)
  })

  it('levanta quem já está em campo', () => {
    const m = forestMatch()
    const standing = place(m, EARTH_CREATURE, 0, at(4, 9))
    const printed = standing.card.atk
    expect(standing.getAtk()).toBe(printed)
    expect(m.submit(Action.playCard(0, 'scenario_forest', at(4, 8))).ok).toBe(true)
    expect(standing.getAtk()).toBe(printed + 1)
    expect(standing.getMaxDef()).toBe(standing.card.def + 1)
  })

  it('levanta quem é invocado depois', () => {
    const m = forestMatch()
    m.submit(Action.playCard(0, 'scenario_forest', at(4, 8)))
    giveCard(m, 0, EARTH_CREATURE)
    const printed = card<CreatureCardData>(EARTH_CREATURE).atk
    expect(m.submit(Action.playCard(0, EARTH_CREATURE, at(6, 11))).ok).toBe(true)
    const newcomer = m.state.getCreatureAt(at(6, 11))!
    expect(newcomer.getAtk()).toBe(printed + 1)
  })

  it('o bônus não acumula', () => {
    const m = forestMatch()
    const standing = place(m, EARTH_CREATURE, 0, at(4, 9))
    const printed = standing.card.atk
    m.submit(Action.playCard(0, 'scenario_forest', at(4, 8)))
    for (let i = 0; i < 5; i++) { m.triggers.fire(TriggerType.BATTLECRY); m.refreshAuras() }
    expect(standing.getAtk()).toBe(printed + 1)
  })

  it('só levanta o elemento que nomeia', () => {
    const m = forestMatch()
    const earth = place(m, EARTH_CREATURE, 0, at(4, 9))
    const other = place(m, 'lizardfolk_scout', 0, at(8, 9))
    const otherPrinted = other.card.atk
    m.submit(Action.playCard(0, 'scenario_forest', at(4, 8)))
    expect(earth.getAtk()).toBe(earth.card.atk + 1)
    expect(other.getAtk()).toBe(otherPrinted)
  })

  it('alcança os dois lados da mesa', () => {
    const m = forestMatch()
    const mine = place(m, EARTH_CREATURE, 0, at(4, 9))
    const theirs = place(m, EARTH_CREATURE, 1, at(4, 2))
    m.submit(Action.playCard(0, 'scenario_forest', at(4, 8)))
    expect(mine.getAtk()).toBe(mine.card.atk + 1)
    expect(theirs.getAtk()).toBe(theirs.card.atk + 1)
  })

  it('um efeito contínuo não dispara como evento', () => {
    const m = forestMatch()
    place(m, EARTH_CREATURE, 0, at(4, 9))
    m.submit(Action.playCard(0, 'scenario_forest', at(4, 8)))
    expect(m.triggers.fire(TriggerType.BATTLECRY)).toEqual([])
  })

  it('a vida acompanha o teto subindo e descendo', () => {
    const m = forestMatch()
    const c = place(m, EARTH_CREATURE, 0, at(4, 9))
    const printed = c.card.def
    m.submit(Action.playCard(0, 'scenario_forest', at(4, 8)))
    expect(c.currentDef).toBe(printed + 1)
    m.state.getPlayer(0).scenarios = []
    m.refreshAuras()
    expect(c.getMaxDef()).toBe(printed)
    expect(c.currentDef).toBe(printed)
    expect(c.isAlive()).toBe(true)
  })
})

describe('aura que concede efeito de classe', () => {
  it('alcança o aliado e muda as regras', () => {
    const m = revealMatch()
    const ally = place(m, 'lizardfolk_spearman', 0, at(6, 9))
    const range = ally.getAttackRange()
    expect(ally.hasClassEffect(ClassEffect.REACH)).toBe(false)
    placeCard(m, granter(ClassEffect.REACH), 0, at(5, 9))
    m.refreshAuras()
    expect(ally.hasClassEffect(ClassEffect.REACH)).toBe(true)
    expect(ally.getAttackRange()).toBeGreaterThan(range)
  })

  it('é retirada quando a fonte sai', () => {
    const m = revealMatch()
    const ally = place(m, 'lizardfolk_spearman', 0, at(6, 9))
    const source = placeCard(m, granter(ClassEffect.REACH), 0, at(5, 9))
    m.refreshAuras()
    expect(ally.hasClassEffect(ClassEffect.REACH)).toBe(true)
    m.destroyCreature(source)
    m.refreshAuras()
    expect(ally.hasClassEffect(ClassEffect.REACH)).toBe(false)
  })

  it('não acumula consigo mesma', () => {
    const m = revealMatch()
    const ally = place(m, 'lizardfolk_spearman', 0, at(6, 9))
    placeCard(m, granter(ClassEffect.REACH), 0, at(5, 9))
    for (let i = 0; i < 5; i++) m.refreshAuras()
    expect(ally.auraGranted).toHaveLength(1)
  })

  it('revogação contínua tira um efeito', () => {
    const m = revealMatch()
    const ally = placeWithEffects(m, 'lizardfolk_spearman', 0, at(6, 9), [ClassEffect.DEFENDER])
    expect(ally.hasClassEffect(ClassEffect.DEFENDER)).toBe(true)
    placeCard(m, granter(ClassEffect.DEFENDER, true), 0, at(5, 9))
    m.refreshAuras()
    expect(ally.hasClassEffect(ClassEffect.DEFENDER)).toBe(false)
  })

  it('Proteção concedida chega com uma carga, e só uma', () => {
    const m = revealMatch()
    const ally = place(m, 'lizardfolk_spearman', 0, at(6, 9))
    ally.protectionCharges = 0
    placeCard(m, granter(ClassEffect.PROTECTION), 0, at(5, 9))
    m.refreshAuras()
    expect(ally.protectionCharges).toBe(1)
    ally.takeDamage(1)
    expect(ally.protectionCharges).toBe(0)
    m.refreshAuras()
    expect(ally.protectionCharges).toBe(0)
  })
})

describe('revelar escondidos', () => {
  it('o Herói Lagarto (congelado) tem os dois jeitos de se esconder', () => {
    const c = legacyCard('lizardfolk_hero')
    expect(c.class_effects).toContain(ClassEffect.STEALTH)
    expect(c.special_effect!.effects[0]!.status_id).toBe(StatusId.INVISIBLE)
  })

  // O Godot testava isto numa aura do Herói Paladino que nunca chegou aos dados (e o paladino foi
  // refeito no rebalanceamento D&D). A mecânica continua valendo; a carta agora é montada aqui.
  const revealer = (): CreatureCardData => copyCard(legacyCard('paladin_hero'), {
    id: 'test_revealer',
    special_effect: definition(pattern(TargetShape.PERSONAL, { side: TargetSide.ENEMY, max_targets: -1, radius: 1 }), [
      fx('ApplyStatusEffect', { status_id: StatusId.INVISIBLE, remove_instead: true }),
      fx('ClassEffectGrant', { class_effect: ClassEffect.STEALTH, revoke: true }),
      fx('ApplyStatusEffect', { status_id: StatusId.ILLUMINATED, duration: 1 }),
    ], TriggerType.BATTLECRY, { continuous: true }),
  })
  const resolveAura = (m: MatchManager, source: CreatureInstance) => {
    const def = source.card.special_effect!
    const ctx = new EffectContext(m, m.state)
    ctx.sourcePlayer = source.ownerIndex
    ctx.sourceCreature = source
    ctx.originCell = { ...source.anchor }
    ctx.aimCell = { ...source.anchor }
    resolveTargets(m.state, def.pattern, ctx)
    for (const e of def.effects) if (e) applyEffect(e, ctx)
  }

  it('a aura alcança quem se esconde dos dois jeitos', () => {
    const m = revealMatch()
    const source = placeCard(m, revealer(), 0, at(4, 8))
    const lizard = place(m, 'lizardfolk_hero', 1, at(5, 8))
    lizard.statuses.push(new StatusEffect(StatusId.INVISIBLE, 3))
    expect(lizard.canBeAttacked()).toBe(false)
    resolveAura(m, source)
    expect(lizard.hasStatus(StatusId.INVISIBLE)).toBe(false)
    expect(lizard.hasClassEffect(ClassEffect.STEALTH)).toBe(false)
    expect(lizard.hasStatus(StatusId.ILLUMINATED)).toBe(true)
    expect(lizard.canBeAttacked()).toBe(true)
  })

  it('a aura deixa o próprio lado em paz', () => {
    const m = revealMatch()
    const source = placeCard(m, revealer(), 0, at(4, 8))
    const friend = placeWithEffects(m, 'halfling_rogue', 0, at(5, 8), [ClassEffect.STEALTH])
    resolveAura(m, source)
    expect(friend.hasClassEffect(ClassEffect.STEALTH)).toBe(true)
  })
})

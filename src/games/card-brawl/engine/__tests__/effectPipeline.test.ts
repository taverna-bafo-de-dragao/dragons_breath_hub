// Porte de test/effect_pipeline_test.gd: formas de alvo, filtros, gatilhos, mira e condições.
// (Os três testes do ActionGenerator da IA vão junto com o porte da IA, na fase 4.)
import { beforeEach, describe, expect, it } from 'vitest'
import { Action } from '../actions'
import { EMPTY, isInside } from '../board'
import { applyEffect } from '../effects'
import { Alignment, ClassEffect, StatusId, TRIGGER_TYPE_LABELS, TargetFilter, TargetShape, TargetSide, TriggerType } from '../enums'
import { StatusEffect, damagePerTurn } from '../statuses'
import {
  blastCells, cellsFor, cellsForAims, coneCells, creaturesIn, crossCells, lineCells, needsAim, personalCells, resolveTargets,
} from '../targeting'
import type { MatchManager } from '../manager'
import type { CreatureCardData, SpellCardData } from '../types'
import {
  CARDS, at, card, context, copyCard, definition, empty, fx, giveCard, legacyCard, pattern, place, placeCard, placeWithEffects, placeWithElement,
} from './fixture'

describe('pipeline de efeitos', () => {
  let m: MatchManager
  beforeEach(() => { m = empty(0) })

  describe('geometria', () => {
    it('Pessoal é uma Explosão em volta de quem solta (sem as diagonais)', () => {
      const cells = personalCells(at(5, 5))
      expect(cells).toHaveLength(4)
      expect(cells).not.toContainEqual(at(5, 5))
      expect(cells).toContainEqual(at(5, 4))
      expect(cells).toContainEqual(at(6, 5))
      expect(cells).not.toContainEqual(at(4, 4))
      expect(cells).not.toContainEqual(at(6, 6))
    })
    it('Linha vai reto', () => {
      expect(lineCells(at(5, 5), at(1, 0), 3)).toEqual([at(6, 5), at(7, 5), at(8, 5)])
    })
    it('Cone abre com a distância', () => {
      const cells = coneCells(at(5, 5), at(0, -1), 3)
      expect(cells).toHaveLength(9)
      for (const c of [at(5, 4), at(3, 2), at(7, 2)]) expect(cells).toContainEqual(c)
    })
    it('Cruz tem quatro braços e o centro', () => {
      const cells = crossCells(at(8, 8), 3)
      expect(cells).toHaveLength(13)
      for (const c of [at(8, 8), at(11, 8), at(8, 5)]) expect(cells).toContainEqual(c)
    })
    it('Explosão é um disco Manhattan', () => {
      const cells = blastCells(at(8, 8), 2)
      expect(cells).toHaveLength(13)
      expect(cells).not.toContainEqual(at(10, 10))
    })
    it('a geometria é cortada no tabuleiro', () => {
      for (const c of cellsFor(pattern(TargetShape.BLAST, { radius: 3 }), at(0, 0), at(0, 0))) expect(isInside(c)).toBe(true)
    })
  })

  describe('seleção', () => {
    it('o lado separa aliados de inimigos', () => {
      place(m, 'goblin_fighter', 0, at(8, 8))
      const enemy = place(m, 'goblin_fighter', 1, at(9, 8))
      const found = creaturesIn(m.state, blastCells(at(8, 8), 3), pattern(TargetShape.BLAST, { radius: 3, side: TargetSide.ENEMY, max_targets: -1 }), 0)
      expect(found.map(c => c.instanceId)).toEqual([enemy.instanceId])
    })
    it('o filtro de elemento estreita pelo elemento', () => {
      const wanted = place(m, 'goblin_fanatic', 1, at(8, 8))
      const other = place(m, 'lizardfolk_spearman', 1, at(9, 8))
      expect(wanted.getElement()).not.toBe(other.getElement())
      const p = pattern(TargetShape.SINGLE, { side: TargetSide.ENEMY, filter: TargetFilter.BY_ELEMENT, filter_value: wanted.getElement(), max_targets: -1 })
      const found = creaturesIn(m.state, blastCells(at(8, 8), 3), p, 0)
      expect(found).toHaveLength(1)
      expect(found[0].getElement()).toBe(wanted.getElement())
    })
    it('max_targets limita a seleção', () => {
      for (let i = 0; i < 3; i++) place(m, 'goblin_fighter', 1, at(6 + i, 8))
      expect(creaturesIn(m.state, blastCells(at(7, 8), 3), pattern(TargetShape.SINGLE, { side: TargetSide.ENEMY, max_targets: 2 }), 0)).toHaveLength(2)
    })
    it('Alvo Único pega uma criatura por mira', () => {
      const a = place(m, 'goblin_fighter', 0, at(2, 8))
      const b = place(m, 'goblin_fighter', 0, at(9, 3))
      const c = place(m, 'goblin_fighter', 0, at(14, 10))
      const p = pattern(TargetShape.SINGLE, { side: TargetSide.ALLY, max_targets: 3 })
      expect(creaturesIn(m.state, cellsForAims(p, at(0, 0), [a.anchor, b.anchor, c.anchor]), p, 0)).toHaveLength(3)
      expect(creaturesIn(m.state, cellsForAims(p, at(0, 0), [a.anchor]), p, 0)).toHaveLength(1)
    })
    it('uma área ignora miras extras', () => {
      const p = pattern(TargetShape.BLAST, { radius: 1 })
      expect(cellsForAims(p, at(0, 0), [at(5, 5), at(12, 2)])).toEqual(cellsForAims(p, at(0, 0), [at(5, 5)]))
    })
  })

  describe('efeitos aplicados', () => {
    it('dano atinge todos na explosão', () => {
      const a = place(m, 'lizardfolk_gladiator', 1, at(8, 8))
      const b = place(m, 'lizardfolk_gladiator', 1, at(10, 8))
      const defA = a.currentDef, defB = b.currentDef
      const ctx = context(m, 0, at(9, 8))
      resolveTargets(m.state, pattern(TargetShape.BLAST, { radius: 3, side: TargetSide.ENEMY, max_targets: -1 }), ctx)
      applyEffect(fx('DamageEffect', { amount: 2 }), ctx)
      expect(a.currentDef).toBe(defA - 2)
      expect(b.currentDef).toBe(defB - 2)
    })
    it('empurrar desliza o alvo e para na borda', () => {
      const target = place(m, 'goblin_fighter', 1, at(8, 2))
      const ctx = context(m, 0, at(8, 5))
      ctx.targets = [target]
      applyEffect(fx('PushPullEffect', { distance: 3 }), ctx)
      expect(target.anchor).toEqual(at(8, 0))
      expect(m.state.board.getOccupant(at(8, 0))).toBe(target.instanceId)
      expect(m.state.board.getOccupant(at(8, 2))).toBe(EMPTY)
    })
    it('modificador de atributo nunca mexe na carta impressa', () => {
      const c = place(m, 'goblin_fighter', 0, at(8, 8))
      const printed = c.card.atk
      const ctx = context(m, 0)
      ctx.targets = [c]
      applyEffect(fx('StatModifierEffect', { atk_delta: 2 }), ctx)
      expect(c.getAtk()).toBe(printed + 2)
      expect(c.card.atk).toBe(printed)
    })
  })

  describe('condições', () => {
    it('Lento reduz VEL e expira', () => {
      const c = place(m, 'lizardfolk_scout', 0, at(8, 10))
      const vel = c.getVel()
      c.addStatus(new StatusEffect(StatusId.SLOWED, 1))
      expect(c.getVel()).toBe(vel - 1)
      m.submit(Action.endTurn(0))
      expect(c.hasStatus(StatusId.SLOWED)).toBe(false)
      expect(c.getVel()).toBe(vel)
    })
    it('Contido prende qualquer VEL', () => {
      const c = place(m, 'lizardfolk_scout', 0, at(8, 10))
      c.addStatus(new StatusEffect(StatusId.RESTRAINED, 2))
      expect(c.getVel()).toBe(0)
      expect(c.canMove()).toBe(false)
    })
    it('Cego impede ataque mas não movimento', () => {
      const c = place(m, 'goblin_fighter', 0, at(8, 10))
      c.addStatus(new StatusEffect(StatusId.BLINDED, 2))
      expect(c.canAttack()).toBe(false)
      expect(c.canMove()).toBe(true)
    })
    it('dano contínuo cai no início do turno do dono', () => {
      const c = place(m, 'lizardfolk_gladiator', 0, at(8, 10))
      const before = c.currentDef
      c.addStatus(new StatusEffect(StatusId.BURN, 3))
      m.submit(Action.endTurn(0))
      m.submit(Action.endTurn(1))
      const perTurn = damagePerTurn(c.statuses)
      expect(perTurn).toBeGreaterThan(0)
      expect(c.currentDef).toBe(before - perTurn)
    })
    it('aplicar condição respeita a Imunidade', () => {
      const c = place(m, 'goblin_fighter', 1, at(8, 8))
      c.card = copyCard(c.card, { class_effects: [ClassEffect.IMMUNITY], immune_to: [StatusId.FROZEN] })
      const ctx = context(m, 0)
      ctx.targets = [c]
      applyEffect(fx('ApplyStatusEffect', { status_id: StatusId.FROZEN }), ctx)
      applyEffect(fx('ApplyStatusEffect', { status_id: StatusId.SLOWED }), ctx)
      expect(c.hasStatus(StatusId.FROZEN)).toBe(false)
      expect(c.hasStatus(StatusId.SLOWED)).toBe(true)
    })
    it('Ameaçador marca as casas em volta', () => {
      placeWithEffects(m, 'lizardfolk_spearman', 1, at(8, 8), [ClassEffect.THREATENING])
      const t = m.state.getThreatCellsFor(0)
      const has = (x: number, y: number) => t.has(y * 1000 + x)
      expect(has(8, 7)).toBe(true)
      expect(has(7, 8)).toBe(true)
      expect(has(7, 7)).toBe(true)
      expect(has(8, 6)).toBe(false)
    })
  })

  it('conjurar magia não gasta EXP e acerta a área', () => {
    const spell = card<SpellCardData>('spell_fire_fireball')
    for (let i = 0; i < spell.elemental_energy_cost; i++) placeWithElement(m, spell.element, 0, at(2 + i, 10))
    const victim = place(m, 'lizardfolk_gladiator', 1, at(8, 8))
    const before = victim.currentDef
    const damage = Number(spell.special_effect!.effects[0]!.amount)
    giveCard(m, 0, 'spell_fire_fireball')
    m.state.getPlayer(0).expCurrent = 0
    expect(m.submit(Action.playCard(0, 'spell_fire_fireball', at(8, 8))).ok).toBe(true)
    expect(m.state.getPlayer(0).expCurrent).toBe(0)
    expect(victim.currentDef).toBe(before - damage)
    expect(m.state.getPlayer(0).graveyard).toContain('spell_fire_fireball')
  })

  describe('mira', () => {
    const crier = (shape: number, radius = 3): CreatureCardData => copyCard(legacyCard('goblin_fighter'), {
      id: 'test_crier',
      // dano sem elemento: o teste é sobre a mira, não sobre o combo elemental (que empurra/puxa)
      special_effect: definition(pattern(shape, { radius, side: TargetSide.ENEMY, max_targets: -1 }), [fx('DamageEffect', { amount: 1, element: 0 })], TriggerType.BATTLECRY),
    })
    const reactor = (trigger: number): CreatureCardData => {
      const c = crier(TargetShape.LINE, 3)
      return { ...c, id: 'test_reactor', special_effect: { ...c.special_effect!, trigger } }
    }

    it('quais formas precisam ser apontadas', () => {
      for (const s of [TargetShape.SINGLE, TargetShape.LINE, TargetShape.CONE, TargetShape.CROSS, TargetShape.BLAST, TargetShape.SQUARE]) expect(needsAim(pattern(s))).toBe(true)
      for (const s of [TargetShape.SELF, TargetShape.PERSONAL, TargetShape.ALL]) expect(needsAim(pattern(s))).toBe(false)
    })
    it('Linha sem mira aponta para o norte', () => {
      const north = place(m, 'lizardfolk_spearman', 1, at(5, 7))
      const east = place(m, 'lizardfolk_spearman', 1, at(7, 9))
      const n = north.currentDef, e = east.currentDef
      m.summonCreature(0, crier(TargetShape.LINE), at(5, 9))
      expect(north.currentDef).toBeLessThan(n)
      expect(east.currentDef).toBe(e)
    })
    it('Grito de Guerra mirado em Linha varre na direção da mira', () => {
      const victim = place(m, 'lizardfolk_spearman', 1, at(5, 6))
      const before = victim.currentDef
      m.summonCreature(0, crier(TargetShape.LINE), at(5, 9), at(5, 5))
      expect(victim.currentDef).toBeLessThan(before)
    })
    it('a Linha começa na criatura, não na mira', () => {
      const between = place(m, 'lizardfolk_spearman', 1, at(5, 7))
      const beyond = place(m, 'lizardfolk_spearman', 1, at(5, 3))
      const b1 = between.currentDef, b2 = beyond.currentDef
      m.summonCreature(0, crier(TargetShape.LINE, 3), at(5, 9), at(5, 5))
      expect(between.currentDef).toBeLessThan(b1)
      expect(beyond.currentDef).toBe(b2)
    })
    it('Grito de Guerra mirado em Explosão cai onde foi apontado, dentro do alcance', () => {
      const near = place(m, 'lizardfolk_spearman', 1, at(6, 7))
      const before = near.currentDef
      m.summonCreature(0, crier(TargetShape.BLAST, 1), at(5, 9), at(6, 8))
      expect(near.currentDef).toBeLessThan(before)
    })
    it('mira além do alcance é puxada para o alcance (RULE_CHANGES #16)', () => {
      const far = place(m, 'lizardfolk_spearman', 1, at(9, 3))
      const before = far.currentDef
      m.summonCreature(0, crier(TargetShape.BLAST, 1), at(5, 9), at(9, 3))
      expect(far.currentDef).toBe(before)
    })
    it('Grito de Guerra voltado a si não precisa de mira', () => {
      const neighbour = place(m, 'lizardfolk_spearman', 1, at(5, 8))
      const before = neighbour.currentDef
      m.summonCreature(0, crier(TargetShape.PERSONAL, 1), at(5, 9))
      expect(neighbour.currentDef).toBeLessThan(before)
    })
    it('efeito carregado varre a partir de quem carrega, não da mira', () => {
      const carrier = place(m, 'goblin_fighter', 0, at(5, 9))
      const between = place(m, 'lizardfolk_spearman', 1, at(5, 7))
      const before = between.currentDef
      m.triggers.resolveDefinition(crier(TargetShape.LINE).special_effect, carrier, 0, carrier.card, { aim_cell: [5, 5] })
      expect(between.currentDef).toBeLessThan(before)
    })
    it('a mira desvia um efeito carregado do padrão', () => {
      const carrier = place(m, 'goblin_fighter', 0, at(5, 9))
      const north = place(m, 'lizardfolk_spearman', 1, at(5, 7))
      const east = place(m, 'lizardfolk_spearman', 1, at(7, 9))
      const n = north.currentDef, e = east.currentDef
      m.triggers.resolveDefinition(crier(TargetShape.LINE).special_effect, carrier, 0, carrier.card, { aim_cell: [9, 9] })
      expect(east.currentDef).toBeLessThan(e)
      expect(north.currentDef).toBe(n)
    })

    describe('o Pastor e a ovelha (fixtures congeladas)', () => {
      it('os dois são Leais', () => {
        const shepherd = legacyCard('gentle_shepard')
        expect(shepherd.special_effect!.pattern!.filter).toBe(TargetFilter.BY_ALIGNMENT)
        expect(shepherd.special_effect!.pattern!.filter_value).toBe(Alignment.LAWFUL)
        expect(legacyCard('pasturing_sheep').alignment).toBe(Alignment.LAWFUL)
      })
      it('o Pastor protege a ovelha mirada', () => {
        const sheep = place(m, 'pasturing_sheep', 0, at(6, 9))
        expect(sheep.hasClassEffect(ClassEffect.PROTECTION)).toBe(false)
        m.summonCreature(0, legacyCard('gentle_shepard'), at(5, 9), sheep.anchor)
        expect(sheep.hasClassEffect(ClassEffect.PROTECTION)).toBe(true)
        expect(sheep.protectionCharges).toBe(1)
      })
      it('passa por cima de um aliado de outro alinhamento', () => {
        const outsider = place(m, 'pasturing_sheep', 0, at(6, 9))
        outsider.card = copyCard(outsider.card, { alignment: Alignment.CHAOTIC })
        m.summonCreature(0, legacyCard('gentle_shepard'), at(5, 9), outsider.anchor)
        expect(outsider.hasClassEffect(ClassEffect.PROTECTION)).toBe(false)
      })
      it('não protege o rebanho inimigo', () => {
        const theirs = place(m, 'pasturing_sheep', 1, at(6, 9))
        m.summonCreature(0, legacyCard('gentle_shepard'), at(5, 9), theirs.anchor)
        expect(theirs.hasClassEffect(ClassEffect.PROTECTION)).toBe(false)
      })
      it('o Pastor sem mira não protege ninguém', () => {
        const sheep = place(m, 'pasturing_sheep', 0, at(6, 9))
        m.summonCreature(0, legacyCard('gentle_shepard'), at(5, 9))
        expect(sheep.hasClassEffect(ClassEffect.PROTECTION)).toBe(false)
      })
      it('a Proteção sobrevive ao Pastor', () => {
        const sheep = place(m, 'pasturing_sheep', 0, at(6, 9))
        m.summonCreature(0, legacyCard('gentle_shepard'), at(5, 9), sheep.anchor)
        const shepherd = m.state.getCreatureAt(at(5, 9))
        expect(shepherd).not.toBeNull()
        m.destroyCreature(shepherd)
        m.refreshAuras()
        expect(sheep.hasClassEffect(ClassEffect.PROTECTION)).toBe(true)
      })
    })

    describe('reações apontam para quem provocou', () => {
      it('Evasão aponta para quem atacou', () => {
        const defender = placeCard(m, reactor(TriggerType.EVASION), 1, at(5, 5))
        const attacker = place(m, 'goblin_fighter', 0, at(6, 5))
        const bystander = place(m, 'lizardfolk_spearman', 0, at(5, 3))
        const a = attacker.currentDef, b = bystander.currentDef
        m.submit(Action.attack(0, attacker.instanceId, defender.instanceId))
        expect(attacker.currentDef).toBeLessThan(a)
        expect(bystander.currentDef).toBe(b)
      })
      it('Disciplina aponta para quem é golpeado', () => {
        const attacker = placeCard(m, reactor(TriggerType.DISCIPLINE), 0, at(5, 9))
        const defender = place(m, 'lizardfolk_gladiator', 1, at(6, 9))
        const bystander = place(m, 'lizardfolk_gladiator', 1, at(5, 7))
        const d = defender.currentDef, b = bystander.currentDef
        m.submit(Action.attack(0, attacker.instanceId, defender.instanceId))
        expect(d - defender.currentDef).toBeGreaterThan(b - bystander.currentDef)
      })
      it('Emboscada aponta para quem acabou de chegar', () => {
        const watcher = placeCard(m, reactor(TriggerType.AMBUSH), 1, at(5, 5))
        const decoy = place(m, 'lizardfolk_spearman', 0, at(5, 7))
        const before = decoy.currentDef
        m.summonCreature(0, legacyCard('goblin_fighter'), at(8, 5))
        const arrival = m.state.getCreatureAt(at(8, 5))!
        expect(arrival).not.toBeNull()
        expect(arrival.currentDef).toBeLessThan(arrival.getMaxDef())
        expect(decoy.currentDef).toBe(before)
        expect(watcher.ownerIndex).toBe(1)
      })
      it('Sanguinário aponta para onde a vítima caiu', () => {
        const killer = placeCard(m, reactor(TriggerType.BLOODTHIRSTY), 0, at(5, 9))
        const victim = place(m, 'lizardfolk_spearman', 1, at(6, 9))
        victim.currentDef = 1
        const behind = place(m, 'lizardfolk_gladiator', 1, at(7, 9))
        const before = behind.currentDef
        m.submit(Action.attack(0, killer.instanceId, victim.instanceId))
        expect(victim.isAlive()).toBe(false)
        expect(behind.currentDef).toBeLessThan(before)
      })
      it('Determinação aponta para a origem do dano', () => {
        const hurt = placeCard(m, reactor(TriggerType.DETERMINATION), 1, at(5, 5))
        const caster = place(m, 'goblin_fighter', 0, at(5, 8))
        const before = caster.currentDef
        const ctx = context(m, 0, caster.anchor)
        ctx.targets = [hurt]
        applyEffect(fx('DamageEffect', { amount: 1 }), ctx)
        expect(caster.currentDef).toBeLessThan(before)
      })
    })
  })

  it('nenhum efeito mirado num ativador sem contrapartida', () => {
    const unaimable: number[] = [TriggerType.FOCUS, TriggerType.SLEIGHT, TriggerType.REDEMPTION, TriggerType.QUEST]
    const offenders = CARDS.all()
      .filter(c => c.special_effect && !c.special_effect.continuous && unaimable.includes(c.special_effect.trigger) && needsAim(c.special_effect.pattern))
      .map(c => `${c.id} (${TRIGGER_TYPE_LABELS[c.special_effect!.trigger]})`)
    expect(offenders).toEqual([])
  })
})

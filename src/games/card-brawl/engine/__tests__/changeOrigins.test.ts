// A origem de cada mudança numa criatura (o que o inspetor mostra abaixo da carta impressa).
import { describe, expect, it } from 'vitest'
import { applyEffect } from '../effects'
import { ClassEffect, StatusId, TargetShape, TargetSide, TriggerType } from '../enums'
import { creatureChanges } from '../../play/creatureChanges'
import { at, card, CARDS, context, copyCard, definition, fx, legacyCard, pattern, place, placeCard, skipOpeningDraw, started } from './fixture'

function match() {
  const m = started()
  skipOpeningDraw(m, 0)
  m.state.activePlayer = 0
  return m
}

describe('origem das mudanças', () => {
  it('bônus de atributo guarda a criatura e a carta, e soma da mesma origem', () => {
    const m = match()
    const target = place(m, 'goblin_archer', 0, at(4, 9))
    const giver = place(m, 'goblin_fighter', 0, at(5, 9))
    const ctx = context(m, 0)
    ctx.sourceCreature = giver
    ctx.sourceCard = giver.card
    ctx.targets = [target]
    applyEffect(fx('StatModifierEffect', { atk_delta: 1 }), ctx)
    applyEffect(fx('StatModifierEffect', { atk_delta: 2, vel_delta: -1 }), ctx)
    expect(target.changes).toHaveLength(1)
    expect(target.changes[0]).toMatchObject({ kind: 'stat', atk: 3, vel: -1, source: { creatureId: giver.instanceId, cardId: giver.card.id, player: 0 } })
  })

  it('bônus que se anula some da lista', () => {
    const m = match()
    const target = place(m, 'goblin_archer', 0, at(4, 9))
    const ctx = context(m, 1)
    ctx.targets = [target]
    applyEffect(fx('StatModifierEffect', { atk_delta: 2 }), ctx)
    applyEffect(fx('StatModifierEffect', { atk_delta: -2 }), ctx)
    expect(target.changes).toHaveLength(0)
  })

  it('condição guarda a carta que a aplicou', () => {
    const m = match()
    const target = place(m, 'goblin_archer', 1, at(4, 2))
    const spell = card('scenario_forest')
    const ctx = context(m, 0)
    ctx.sourceCard = spell
    ctx.targets = [target]
    applyEffect(fx('ApplyStatusEffect', { status_id: StatusId.STUNNED, duration: 1, stacks: 1 }), ctx)
    const s = target.statuses.find(x => x.id === StatusId.STUNNED)!
    expect(s.sourceCardId).toBe(spell.id)
    expect(s.sourcePlayer).toBe(0)
    expect(s.clone().sourceCardId).toBe(spell.id)
  })

  it('efeito de classe ganho guarda a origem e substitui o anterior do mesmo efeito', () => {
    const m = match()
    const target = place(m, 'goblin_archer', 0, at(4, 9))
    const ctx = context(m, 0)
    ctx.targets = [target]
    applyEffect(fx('ClassEffectGrant', { class_effect: ClassEffect.REACH }), ctx)
    applyEffect(fx('ClassEffectGrant', { class_effect: ClassEffect.REACH, revoke: true }), ctx)
    expect(target.changes.filter(c => c.effect === ClassEffect.REACH).map(c => c.kind)).toEqual(['revoke'])
  })

  it('aura grava a criatura que a emite e some quando ela sai', () => {
    const m = match()
    const ally = place(m, 'lizardfolk_spearman', 0, at(6, 9))
    const source = placeCard(m, copyCard(legacyCard('goblin_fighter'), {
      id: 'test_granter',
      special_effect: definition(pattern(TargetShape.ALL, { side: TargetSide.ALLY, max_targets: -1 }),
        [fx('ClassEffectGrant', { class_effect: ClassEffect.REACH })], TriggerType.BATTLECRY, { continuous: true }),
    }), 0, at(5, 9))
    m.refreshAuras()
    const aura = ally.auraChanges.find(c => c.effect === ClassEffect.REACH)
    expect(aura?.source).toMatchObject({ creatureId: source.instanceId, cardId: 'test_granter', player: 0 })
    expect(ally.changes.some(c => c.effect === ClassEffect.REACH)).toBe(false)
    m.destroyCreature(source)
    m.refreshAuras()
    expect(ally.auraChanges).toHaveLength(0)
  })

  it('o clone copia as mudanças sem compartilhar', () => {
    const m = match()
    const target = place(m, 'goblin_archer', 0, at(4, 9))
    target.noteChange({ kind: 'stat', atk: 1, source: { creatureId: 7, cardId: 'x', player: 0 } })
    const copy = target.clone()
    copy.changes[0].atk = 5
    expect(target.changes[0].atk).toBe(1)
  })

  it('os blocos do inspetor mostram a origem: a criatura, a carta ou ela mesma', () => {
    const m = match()
    const target = place(m, 'goblin_archer', 0, at(4, 9))
    const giver = place(m, 'goblin_fighter', 1, at(4, 3))
    const ctx = context(m, 1)
    ctx.sourceCreature = giver
    ctx.sourceCard = giver.card
    ctx.targets = [target]
    applyEffect(fx('StatModifierEffect', { atk_delta: -1 }), ctx)
    const blocks = creatureChanges(target, m.state, 0, id => CARDS.get(id))
    const stat = blocks.find(b => b.tag === 'Atributo')!
    expect(stat.tone).toBe('down')
    expect(stat.source).toMatchObject({ kind: 'creature', cardId: giver.card.id, mine: false })
    // a penalidade aparece uma vez só (no bloco do efeito), sem linha de atributo repetida
    expect(blocks.filter(b => b.icon === 'ATK corpo a corpo')).toHaveLength(1)
    expect(blocks.some(b => b.text.includes('Impress'))).toBe(false)
  })

  it('cada atributo alterado vira um bloco próprio; os que não mudaram não aparecem', () => {
    const m = match()
    const target = place(m, 'goblin_archer', 0, at(4, 9))
    const ctx = context(m, 0)
    ctx.targets = [target]
    applyEffect(fx('StatModifierEffect', { atk_delta: 2, vel_delta: -1 }), ctx)
    const effects = creatureChanges(target, m.state, 0, id => CARDS.get(id)).filter(b => b.tag === 'Atributo')
    expect(effects.map(b => [b.title, b.tone])).toEqual([['ATK +2', 'up'], ['VEL −1', 'down']])
    expect(new Set(effects.map(b => b.key)).size).toBe(2)
  })

  it('o atributo mostra a diferença real, somando as origens (ATK 2 → 5: ATK +3)', () => {
    const m = match()
    const target = place(m, 'goblin_archer', 0, at(4, 9))
    const giver = place(m, 'goblin_fighter', 0, at(5, 9))
    const a = context(m, 0)
    a.targets = [target]
    applyEffect(fx('StatModifierEffect', { atk_delta: 1 }), a)
    const b = context(m, 0)
    b.sourceCreature = giver
    b.sourceCard = giver.card
    b.targets = [target]
    applyEffect(fx('StatModifierEffect', { atk_delta: 2 }), b)
    const atk = creatureChanges(target, m.state, 0, id => CARDS.get(id)).filter(x => x.icon === 'ATK corpo a corpo')
    expect(atk).toHaveLength(1)
    expect(atk[0].title).toBe(`ATK +${target.getAtk() - target.card.atk}`)
    expect(atk[0].title).toBe('ATK +3')
    expect(atk[0].source).toMatchObject({ cardId: giver.card.id })
  })

  it('penalidade de DEF aparece uma vez; o dano sofrido tem a linha própria', () => {
    const m = match()
    const target = place(m, 'goblin_fighter', 0, at(4, 9))
    const ctx = context(m, 1)
    ctx.targets = [target]
    applyEffect(fx('StatModifierEffect', { def_delta: -2 }), ctx)
    let blocks = creatureChanges(target, m.state, 0, id => CARDS.get(id))
    expect(blocks.filter(b => b.icon === 'DEF').map(b => b.title)).toEqual(['DEF −2'])
    target.currentDef = target.getMaxDef() - 1
    blocks = creatureChanges(target, m.state, 0, id => CARDS.get(id))
    expect(blocks.filter(b => b.tag === 'Dano').map(b => b.text)).toEqual(target.currentDef < target.getMaxDef() ? ['1 de dano.'] : [])
  })
})

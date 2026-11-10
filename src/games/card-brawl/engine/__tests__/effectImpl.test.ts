// Porte de test/effect_impl_test.gd: cada efeito aplicado direto num contexto.
import { beforeEach, describe, expect, it } from 'vitest'
import { applyEffect } from '../effects'
import { ClassEffect } from '../enums'
import { cardType } from '../cards'
import type { MatchManager } from '../manager'
import type { EffectContext } from '../targeting'
import { CARDS, at, context, copyCard, fx, place, ref, skipOpeningDraw, started } from './fixture'

describe('efeitos', () => {
  let m: MatchManager
  let ctx: EffectContext
  beforeEach(() => {
    m = started()
    skipOpeningDraw(m, 0)
    m.state.activePlayer = 0
    ctx = context(m, 0, at(4, 9))
  })

  const expensiveCreature = () => CARDS.all().find(c => c.$class === 'CreatureCard' && c.lvl >= 5)!
  const aSpell = () => CARDS.all().find(c => cardType(c) === 1)!

  describe('Ressuscitar', () => {
    it('traz de volta a última criatura do cemitério', () => {
      const p = m.state.getPlayer(0)
      p.graveyard.push('goblin_fighter')
      const before = m.state.getCreatures(0).length
      expect(applyEffect(fx('ResurrectEffect', { max_lvl: 0 }), ctx).length).toBeGreaterThan(0)
      expect(m.state.getCreatures(0)).toHaveLength(before + 1)
      expect(p.graveyard).not.toContain('goblin_fighter')
    })
    it('não levanta nada acima do teto', () => {
      const p = m.state.getPlayer(0)
      const dear = expensiveCreature()
      p.graveyard.push(dear.id)
      expect(applyEffect(fx('ResurrectEffect', { max_lvl: 2 }), ctx)).toEqual([])
      expect(p.graveyard).toContain(dear.id)
    })
    it('ignora o que não é criatura', () => {
      m.state.getPlayer(0).graveyard.push(aSpell().id)
      expect(applyEffect(fx('ResurrectEffect'), ctx)).toEqual([])
    })
  })

  describe('Polimorfia', () => {
    it('a criatura mantém o lugar e troca de carta', () => {
      const c = place(m, 'goblin_fighter', 0, at(4, 9))
      const id = c.instanceId
      ctx.targets = [c]
      expect(applyEffect(fx('PolymorphEffect', { into: ref('goblin_archer') }), ctx).length).toBeGreaterThan(0)
      expect(c.instanceId).toBe(id)
      expect(m.state.getCreature(id)).toBe(c)
      expect(c.anchor).toEqual(at(4, 9))
      expect(c.card.id).toBe('goblin_archer')
    })
    it('o corpo novo chega inteiro', () => {
      const c = place(m, 'goblin_fighter', 0, at(4, 9))
      c.currentDef = 1
      ctx.targets = [c]
      applyEffect(fx('PolymorphEffect', { into: ref('goblin_archer'), heals_on_change: true }), ctx)
      expect(c.currentDef).toBe(c.getMaxDef())
    })
    it('o corpo antigo não leva bônus nem equipamento', () => {
      const c = place(m, 'goblin_fighter', 0, at(4, 9))
      c.atkBonus = 5
      ctx.targets = [c]
      applyEffect(fx('PolymorphEffect', { into: ref('goblin_archer') }), ctx)
      expect(c.atkBonus).toBe(0)
      expect(c.equipment).toEqual([])
    })
  })

  describe('Adicionar carta', () => {
    it('põe a carta nomeada na mão, sem tirar do baralho', () => {
      const p = m.state.getPlayer(0)
      const hand = p.hand.length, deck = p.deck.length
      applyEffect(fx('AddCardEffect', { card: ref('goblin_fighter'), count: 2 }), ctx)
      expect(p.hand).toHaveLength(hand + 2)
      expect(p.hand).toContain('goblin_fighter')
      expect(p.deck).toHaveLength(deck)
    })
    it('pode ir para a mão do oponente', () => {
      const mine = m.state.getPlayer(0).hand.length
      const theirs = m.state.getPlayer(1).hand.length
      applyEffect(fx('AddCardEffect', { card: ref('goblin_fighter'), target_opponent: true }), ctx)
      expect(m.state.getPlayer(1).hand).toHaveLength(theirs + 1)
      expect(m.state.getPlayer(0).hand).toHaveLength(mine)
    })
  })

  describe('Revelar', () => {
    it('nomeia as cartas e não move nada', () => {
      const them = m.state.getPlayer(1)
      them.hand = ['goblin_fighter', 'goblin_archer']
      const events = applyEffect(fx('RevealEffect', { count: 2 }), ctx)
      expect(events).toHaveLength(1)
      expect(events[0].data.cards).toHaveLength(2)
      expect(them.hand).toHaveLength(2)
    })
    it('no baralho lê a ponta que vai ser comprada', () => {
      const them = m.state.getPlayer(1)
      const next = them.deck[them.deck.length - 1]
      expect(applyEffect(fx('RevealEffect', { from_deck: true }), ctx)[0].data.cards[0]).toBe(next)
    })
    it('mão vazia não diz nada', () => {
      m.state.getPlayer(1).hand = []
      expect(applyEffect(fx('RevealEffect'), ctx)).toEqual([])
    })
  })

  describe('Embaralhar', () => {
    it('mantém todas as cartas', () => {
      const p = m.state.getPlayer(0)
      const before = [...p.deck].sort()
      applyEffect(fx('ShuffleEffect'), ctx)
      expect([...p.deck].sort()).toEqual(before)
    })
    it('devolver a mão deixa ela do mesmo tamanho e não mexe na EXP', () => {
      const p = m.state.getPlayer(0)
      const hand = p.hand.length, total = p.hand.length + p.deck.length, ceiling = p.expMax
      applyEffect(fx('ShuffleEffect', { hand_into_deck: true }), ctx)
      expect(p.hand).toHaveLength(hand)
      expect(p.hand.length + p.deck.length).toBe(total)
      expect(p.expMax).toBe(ceiling)
    })
  })

  describe('Trocar', () => {
    it('duas criaturas trocam de lugar', () => {
      const mine = place(m, 'goblin_fighter', 0, at(4, 9))
      const theirs = place(m, 'goblin_fighter', 1, at(9, 4))
      ctx.sourceCreature = mine
      ctx.targets = [theirs]
      expect(applyEffect(fx('SwapEffect'), ctx).length).toBeGreaterThan(0)
      expect(mine.anchor).toEqual(at(9, 4))
      expect(theirs.anchor).toEqual(at(4, 9))
      expect(m.state.getCreatureAt(at(9, 4))).toBe(mine)
      expect(m.state.getCreatureAt(at(4, 9))).toBe(theirs)
    })
    it('criaturas vizinhas também trocam', () => {
      const first = place(m, 'goblin_fighter', 0, at(4, 9))
      const second = place(m, 'goblin_fighter', 0, at(5, 9))
      ctx.sourceCreature = first
      ctx.targets = [second]
      applyEffect(fx('SwapEffect'), ctx)
      expect(first.anchor).toEqual(at(5, 9))
      expect(second.anchor).toEqual(at(4, 9))
    })
    it('trocar com ninguém não muda nada', () => {
      const alone = place(m, 'goblin_fighter', 0, at(4, 9))
      ctx.sourceCreature = alone
      ctx.targets = []
      expect(applyEffect(fx('SwapEffect'), ctx)).toEqual([])
      expect(alone.anchor).toEqual(at(4, 9))
    })
  })

  describe('Descartar', () => {
    it('tira cartas da mão do oponente', () => {
      const them = m.state.getPlayer(1)
      const before = them.hand.length
      expect(applyEffect(fx('DiscardEffect', { count: 2 }), ctx)).toHaveLength(2)
      expect(them.hand).toHaveLength(before - 2)
      expect(them.graveyard).toHaveLength(2)
    })
    it('para na mão vazia em vez de falhar', () => {
      const them = m.state.getPlayer(1)
      them.hand = ['goblin_fighter']
      expect(applyEffect(fx('DiscardEffect', { count: 5 }), ctx)).toHaveLength(1)
      expect(them.hand).toEqual([])
    })
    it('a escolha aleatória é reproduzível', () => {
      const picks = [started(), started()].map(mm => applyEffect(fx('DiscardEffect'), context(mm, 0))[0].data.card_id)
      expect(picks[0]).toBe(picks[1])
    })
  })

  describe('Conceder efeito de classe', () => {
    it('o efeito concedido aparece na criatura e muda as regras', () => {
      const c = place(m, 'goblin_fighter', 0, at(4, 9))
      const range = c.getAttackRange()
      expect(c.hasClassEffect(ClassEffect.REACH)).toBe(false)
      ctx.targets = [c]
      expect(applyEffect(fx('ClassEffectGrant', { class_effect: ClassEffect.REACH }), ctx).length).toBeGreaterThan(0)
      expect(c.hasClassEffect(ClassEffect.REACH)).toBe(true)
      expect(c.getClassEffects()).toContain(ClassEffect.REACH)
      expect(c.getAttackRange()).toBeGreaterThan(range)
    })
    it('revogar tira um efeito impresso sem mexer na carta', () => {
      const c = place(m, 'goblin_fighter', 0, at(4, 9))
      c.card = copyCard(c.card, { class_effects: [ClassEffect.DEFENDER] })
      expect(c.hasClassEffect(ClassEffect.DEFENDER)).toBe(true)
      ctx.targets = [c]
      expect(applyEffect(fx('ClassEffectGrant', { class_effect: ClassEffect.DEFENDER, revoke: true }), ctx).length).toBeGreaterThan(0)
      expect(c.hasClassEffect(ClassEffect.DEFENDER)).toBe(false)
      expect(c.card.class_effects).toContain(ClassEffect.DEFENDER)
    })
    it('conceder o mesmo duas vezes não faz nada na segunda', () => {
      const c = place(m, 'goblin_fighter', 0, at(4, 9))
      ctx.targets = [c]
      applyEffect(fx('ClassEffectGrant', { class_effect: ClassEffect.FURY }), ctx)
      expect(applyEffect(fx('ClassEffectGrant', { class_effect: ClassEffect.FURY }), ctx)).toEqual([])
      expect(c.grantedEffects).toHaveLength(1)
    })
    it('só chega na criatura mirada', () => {
      const mine = place(m, 'goblin_fighter', 0, at(4, 9))
      const twin = place(m, 'goblin_fighter', 0, at(5, 9))
      ctx.targets = [mine]
      applyEffect(fx('ClassEffectGrant', { class_effect: ClassEffect.STEALTH }), ctx)
      expect(mine.hasClassEffect(ClassEffect.STEALTH)).toBe(true)
      expect(twin.hasClassEffect(ClassEffect.STEALTH)).toBe(false)
    })
    it('conceder Proteção entrega a carga também', () => {
      const c = place(m, 'goblin_fighter', 0, at(4, 9))
      c.protectionCharges = 0
      ctx.targets = [c]
      applyEffect(fx('ClassEffectGrant', { class_effect: ClassEffect.PROTECTION }), ctx)
      expect(c.protectionCharges).toBe(1)
    })
    it('revogar o que a criatura nunca teve não faz nada', () => {
      const c = place(m, 'goblin_fighter', 0, at(4, 9))
      ctx.targets = [c]
      expect(applyEffect(fx('ClassEffectGrant', { class_effect: ClassEffect.IMMUNITY, revoke: true }), ctx)).toEqual([])
    })
    it('o clone leva os efeitos concedidos', () => {
      const c = place(m, 'goblin_fighter', 0, at(4, 9))
      ctx.targets = [c]
      applyEffect(fx('ClassEffectGrant', { class_effect: ClassEffect.DASH }), ctx)
      expect(c.clone().hasClassEffect(ClassEffect.DASH)).toBe(true)
    })
  })
})

// Porte de test/card_cost_test.gd (a fórmula; a religação do editor Godot não existe na Web).
import { describe, expect, it } from 'vitest'
import {
  MAX_LEVEL, MAX_TARGET_BONUS, MIN_LEVEL, breakdown, levelFor, velForSize,
} from '../cost'
import { ClassEffect, SIZE_LABELS, Size, TargetFilter, TargetShape, TargetSide, TriggerType } from '../enums'
import type { CardEffectData, CreatureCardData, EffectDefinitionData, EquipmentCardData, TargetPatternData } from '../types'
import { CARDS } from './fixture'

const blank = (changes: Partial<CreatureCardData> = {}): CreatureCardData => ({
  $class: 'CreatureCard', id: 'blank', display_name: '', description: '', art: null, lvl: 1, special_effect: null,
  collections: [], rarity: 0, splash_art: null, atk: 0, def: 0, vel: 3, size: Size.MEDIUM, creature_class: 0,
  alignment: 0, creature_type: 0, element: 0, class_effects: [], immune_to: [], sprite_frame_count: 4, sprite_frame_size: [16, 16],
  ...changes,
})
const bare = (): EquipmentCardData => ({
  $class: 'EquipmentCard', id: 'bare', display_name: '', description: '', art: null, lvl: 1, special_effect: null,
  collections: [], rarity: 0, splash_art: null, element: 0, atk_bonus: 0, def_bonus: 0, vel_bonus: 0, range_bonus: 0,
  restrict_to_class: false, required_class: 0,
})
const pattern = (shape: number = TargetShape.SINGLE, changes: Partial<TargetPatternData> = {}): TargetPatternData => ({
  $class: 'TargetPattern', shape, side: TargetSide.ANY, filter: TargetFilter.ANY, max_targets: 1, radius: 1, can_target_summoner: false, ...changes,
})
const definition = (p: TargetPatternData, effects: CardEffectData[] = [], trigger: number = TriggerType.BATTLECRY): EffectDefinitionData => ({
  $class: 'EffectDefinition', display_name: '', trigger, pattern: p, effects, continuous: false,
})
const damage = (amount = 1): CardEffectData => ({ $class: 'DamageEffect', kind: 0, amount, element: 9 })
const heal = (): CardEffectData => ({ $class: 'HealEffect', kind: 1, amount: 1, use_source_lvl: false })
const draw = (): CardEffectData => ({ $class: 'DrawEffect', kind: 7, count: 1, target_opponent: false })
const raw = (c: Parameters<typeof breakdown>[0]) => breakdown(c).raw

describe('CardCost', () => {
  it('VEL vem só do tamanho', () => {
    expect(velForSize(Size.MEDIUM)).toBe(3)
    expect(velForSize(Size.SMALL)).toBe(3)
    expect(velForSize(Size.LARGE)).toBe(2)
    expect(velForSize(Size.HUGE)).toBe(1)
    expect(velForSize(Size.GARGANTUAN)).toBe(0)
  })

  it('toda criatura da coleção tem a VEL do seu tamanho', () => {
    for (const c of CARDS.all()) {
      if (c.$class !== 'CreatureCard') continue
      expect(c.vel, `${c.id} é ${SIZE_LABELS[c.size]}`).toBe(velForSize(c.size))
    }
  })

  it('o corpo é um sexto de ATK + DEF, para baixo', () => {
    expect(raw(blank({ atk: 4, def: 8 }))).toBe(2)
    expect(raw(blank({ atk: 5, def: 6 }))).toBe(1)
  })

  it('o custo bruto é sempre inteiro', () => {
    for (const c of CARDS.all()) expect(Number.isInteger(raw(c)), c.id).toBe(true)
  })

  it('o tamanho sozinho não muda o preço de uma criatura', () => {
    for (const size of Object.values(Size)) expect(raw(blank({ size }))).toBe(0)
  })

  it('os efeitos de uma criatura custam metade, para cima', () => {
    const pool = [ClassEffect.REACH, ClassEffect.FURY, ClassEffect.DASH]
    const expected: Record<number, number> = { 1: 1, 2: 1, 3: 2 }
    for (const n of [1, 2, 3]) expect(raw(blank({ class_effects: pool.slice(0, n) }))).toBe(expected[n])
  })

  it('o mesmo efeito custa cheio fora de uma criatura', () => {
    const p = pattern(TargetShape.SINGLE, { max_targets: 3 })
    const eq = { ...bare(), special_effect: definition(p, [damage(), heal()]) }
    const cr = blank({ special_effect: definition(p, [damage(), heal()]) })
    expect(raw(eq)).toBe(6)
    expect(raw(cr)).toBe(3)
  })

  it('ter qualquer efeito impresso vale um', () => {
    const before = raw(blank())
    expect(raw(blank({ special_effect: definition(pattern(TargetShape.SINGLE, { max_targets: 0 })) }))).toBe(before + 1)
  })

  it('o ativador não muda o preço', () => {
    const prices = new Set(Object.values(TriggerType).map(t => raw(blank({ special_effect: definition(pattern(), [], t) }))))
    expect(prices.size).toBe(1)
  })

  it('cada alvo vale um ponto até o teto', () => {
    const expected: Record<number, number> = { 0: 0, 1: 1, 3: 3, 4: 3, 9: 3 }
    for (const [max, value] of Object.entries(expected)) {
      expect(breakdown(blank({ special_effect: definition(pattern(TargetShape.SINGLE, { max_targets: Number(max) })) })).targets).toBe(value)
    }
  })

  it('sem limite de alvos paga o teto', () => {
    expect(breakdown(blank({ special_effect: definition(pattern(TargetShape.ALL, { max_targets: -1 })) })).targets).toBe(MAX_TARGET_BONUS)
  })

  it('escolher um lado tira um ponto; qualquer lado não', () => {
    for (const side of [TargetSide.ALLY, TargetSide.ENEMY]) {
      expect(breakdown(blank({ special_effect: definition(pattern(TargetShape.SINGLE, { side })) })).side).toBe(-1)
    }
    expect(breakdown(blank({ special_effect: definition(pattern(TargetShape.SINGLE, { side: TargetSide.ANY })) })).side).toBe(0)
  })

  it('forma voltada a si conta como lado declarado', () => {
    for (const shape of [TargetShape.SELF, TargetShape.PERSONAL]) {
      expect(breakdown(blank({ special_effect: definition(pattern(shape, { side: TargetSide.ANY })) })).side).toBe(-1)
    }
  })

  it('qualquer filtro tira dois', () => {
    expect(breakdown(blank({ special_effect: definition(pattern(TargetShape.SINGLE, { filter: TargetFilter.BY_ELEMENT })) })).filter).toBe(-2)
  })

  it('alcançar o invocador vale um', () => {
    expect(breakdown(blank({ special_effect: definition(pattern(TargetShape.SINGLE, { can_target_summoner: true })) })).summoner).toBe(1)
  })

  it('cada efeito da lista vale um ponto; os parâmetros não mudam o preço', () => {
    expect(breakdown(blank({ special_effect: definition(pattern(), [damage()]) })).effects).toBe(1)
    expect(breakdown(blank({ special_effect: definition(pattern(), [damage(), heal(), draw()]) })).effects).toBe(3)
    expect(raw(blank({ special_effect: definition(pattern(), [damage(6)]) }))).toBe(raw(blank({ special_effect: definition(pattern(), [damage()]) })))
  })

  it('o Nível nunca sai da faixa imprimível', () => {
    expect(levelFor(blank({ size: Size.SMALL }))).toBe(MIN_LEVEL)
    expect(levelFor(blank({ atk: 60, def: 60 }))).toBe(MAX_LEVEL)
  })

  it('a fórmula ignora o Nível impresso', () => {
    expect(levelFor(blank({ atk: 4, def: 8, lvl: 12 }))).toBe(2)
  })

  it('toda carta da coleção tem o Nível que a fórmula dá', () => {
    const wrong = CARDS.all().filter(c => c.lvl !== levelFor(c)).map(c => `${c.id} ${c.lvl}≠${levelFor(c)}`)
    expect(wrong, wrong.slice(0, 8).join(', ')).toEqual([])
  })
})

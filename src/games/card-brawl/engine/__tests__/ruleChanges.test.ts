// Correções de regra da versão Web em relação ao Godot. Uma seção por item de RULE_CHANGES.md.
import { beforeEach, describe, expect, it } from 'vitest'
import { Action, Ev, hasEvent } from '../actions'
import { applyEffect } from '../effects'
import { ClassEffect, Collection, CreatureClass, Element, StatusId, TargetFilter, TargetShape, TargetSide, TriggerType } from '../enums'
import { breakdown } from '../cost'
import { collectionsOf, hasClass } from '../cards'
import { aimCandidates, matchesFilter, summonerCell } from '../targeting'
import { NO_OVERRIDE } from '../creature'
import { QuestCondition } from '../types'
import { StatusEffect } from '../statuses'
import { CONFIG } from '../config'
import type { MatchManager } from '../manager'
import type { AbilityCardData, CreatureCardData, QuestCardData, SpellCardData } from '../types'
import {
  CARDS, at, card, context, copyCard, definition, empty, fx, giveCard, grantExp, legacyCard, pattern, place, placeCard, placeWithElement,
} from './fixture'

let m: MatchManager
beforeEach(() => { m = empty(0) })

const statusFrom = (id: number, source: { instanceId: number; ownerIndex: number }, duration = 2) => {
  const s = new StatusEffect(id, duration)
  s.sourceCreatureId = source.instanceId
  s.sourcePlayer = source.ownerIndex
  return s
}

describe('#1 a mira informada é respeitada', () => {
  it('uma magia mirada por uma pessoa não pede a mira de novo', () => {
    m.triggers.interactiveSeats = [0]
    const spell = card<SpellCardData>('spell_fire_fireball')
    for (let i = 0; i < spell.elemental_energy_cost; i++) placeWithElement(m, spell.element, 0, at(2 + i, 10))
    const victim = place(m, 'lizardfolk_gladiator', 1, at(8, 8))
    const before = victim.currentDef
    giveCard(m, 0, 'spell_fire_fireball')
    expect(m.submit(Action.playCard(0, 'spell_fire_fireball', at(8, 8))).ok).toBe(true)
    expect(m.triggers.isAwaitingChoice()).toBe(false)
    expect(victim.currentDef).toBeLessThan(before)
  })
  it('sem mira, uma pessoa ainda é perguntada', () => {
    m.triggers.interactiveSeats = [0]
    place(m, 'lizardfolk_spearman', 1, at(5, 7))
    const crier = copyCard(legacyCard('goblin_fighter'), {
      id: 'test_crier', special_effect: definition(pattern(TargetShape.LINE, { radius: 3, side: TargetSide.ENEMY, max_targets: -1 }), [fx('DamageEffect')]),
    })
    m.summonCreature(0, crier, at(5, 9))
    expect(m.triggers.isAwaitingChoice()).toBe(true)
    expect(m.pendingTargetChoice()!.owner).toBe(0)
  })
})

describe('#2 Banir expulsa de verdade', () => {
  it('sem perda de vida e sem Sacrifício', () => {
    const target = place(m, 'lizardfolk_spearman', 1, at(6, 8))
    const hp = m.state.getPlayer(1).hp
    const ctx = context(m, 0)
    ctx.targets = [target]
    // Banir é o 3º nível do combo de Luz (#17): o alvo já tem os dois primeiros
    target.statuses.push(new StatusEffect(StatusId.DAZZLED, 2), new StatusEffect(StatusId.PUNISHED, 2))
    const events = applyEffect(fx('ApplyStatusEffect', { status_id: StatusId.BANISHED, duration: 1 }), ctx)
    expect(m.state.getCreature(target.instanceId)).toBeNull()
    expect(m.state.getPlayer(1).hp).toBe(hp)
    expect(events.find(e => e.type === Ev.CREATURE_DIED)?.data.banished).toBe(true)
    expect(m.state.getPlayer(1).graveyard).not.toContain('lizardfolk_spearman')
  })
})

describe('#3 "Ataques causam dano de X" tem duração', () => {
  it('vindo de magia/habilidade, acaba depois de 2 turnos do dono', () => {
    const c = place(m, 'goblin_fighter', 0, at(4, 9))
    const ctx = context(m, 0)
    ctx.targets = [c]
    applyEffect(fx('ElementalAttackEffect', { element: Element.POISON }), ctx)
    expect(c.getAttackElement()).toBe(Element.POISON)
    m.submit(Action.endTurn(0)); m.submit(Action.endTurn(1))
    expect(c.getAttackElement()).toBe(Element.POISON)
    m.submit(Action.endTurn(0))
    expect(c.attackElement).toBe(NO_OVERRIDE)
  })
  it('vindo de equipamento, dura enquanto ele estiver na criatura', () => {
    const c = place(m, 'halfling_rogue', 0, at(4, 9))
    const dagger = card('equip_dagger_of_venom')
    c.equipment.push(dagger as never)
    const ctx = context(m, 0, c.anchor)
    ctx.sourceCard = dagger
    ctx.targets = [c]
    applyEffect(fx('ElementalAttackEffect', { element: Element.POISON }), ctx)
    for (let i = 0; i < 4; i++) { m.submit(Action.endTurn(0)); m.submit(Action.endTurn(1)) }
    expect(c.getAttackElement()).toBe(Element.POISON)
    c.dropEquipment()
    expect(c.attackElement).toBe(NO_OVERRIDE)
  })
})

describe('#4 habilidades persistentes funcionam', () => {
  const focusAbility = (): AbilityCardData => ({
    ...structuredClone(card<AbilityCardData>(CARDS.all().find(c => c.$class === 'AbilityCard')!.id)),
    id: 'test_focus_ability', is_persistent: true,
    special_effect: definition(pattern(TargetShape.SELF, { side: TargetSide.ALLY }), [fx('StatModifierEffect', { atk_delta: 1 })], TriggerType.FOCUS),
  })
  it('uma habilidade de Concentração dispara no início de cada turno do dono', () => {
    const c = place(m, 'goblin_fighter', 0, at(4, 9))
    c.abilities.push(focusAbility())
    const atk = c.getAtk()
    m.submit(Action.endTurn(0)); m.submit(Action.endTurn(1))
    expect(c.getAtk()).toBe(atk + 1)
  })
  it('Ativar só usa efeitos manuais', () => {
    const c = place(m, 'goblin_fighter', 0, at(4, 9))
    c.abilities.push(focusAbility())
    const r = m.submit(Action.activate(0, c.instanceId))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('no_activatable_effect')
  })
})

describe('#5 Encantado, Amedrontado, Medo e Voo', () => {
  it('Encantado não ataca quem o encantou', () => {
    const attacker = place(m, 'goblin_fighter', 0, at(5, 8))
    const charmer = place(m, 'lizardfolk_spearman', 1, at(6, 8))
    attacker.addStatus(statusFrom(StatusId.CHARMED, charmer))
    const r = m.submit(Action.attack(0, attacker.instanceId, charmer.instanceId))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('charmed')
  })
  it('Encantado ataca os outros normalmente', () => {
    const attacker = place(m, 'goblin_fighter', 0, at(5, 8))
    const charmer = place(m, 'lizardfolk_spearman', 1, at(9, 2))
    const other = place(m, 'lizardfolk_spearman', 1, at(6, 8))
    attacker.addStatus(statusFrom(StatusId.CHARMED, charmer))
    expect(m.submit(Action.attack(0, attacker.instanceId, other.instanceId)).ok).toBe(true)
  })
  it('Amedrontado não chega mais perto da origem, mas pode se afastar', () => {
    const scared = place(m, 'lizardfolk_spearman', 0, at(8, 9))
    const source = place(m, 'lizardfolk_spearman', 1, at(8, 5))
    scared.addStatus(statusFrom(StatusId.FRIGHTENED, source))
    const closer = m.submit(Action.move(0, scared.instanceId, at(8, 8)))
    expect(closer.ok).toBe(false)
    expect(closer.reason).toBe('frightened')
    expect(m.getLegalMoves(scared.instanceId)).not.toContainEqual(at(8, 8))
    expect(m.submit(Action.move(0, scared.instanceId, at(8, 10))).ok).toBe(true)
  })
  it('Voo passa por cima de quem está no caminho', () => {
    const flyer = place(m, 'lizardfolk_spearman', 0, at(8, 10))
    place(m, 'lizardfolk_spearman', 0, at(8, 9))
    place(m, 'lizardfolk_spearman', 0, at(7, 10))
    place(m, 'lizardfolk_spearman', 0, at(9, 10))
    place(m, 'lizardfolk_spearman', 0, at(8, 11))
    expect(m.submit(Action.move(0, flyer.instanceId, at(8, 8))).ok).toBe(false)
    flyer.addStatus(new StatusEffect(StatusId.FLYING, 2))
    expect(m.submit(Action.move(0, flyer.instanceId, at(8, 8))).ok).toBe(true)
  })
  it('Voo não pousa em casa ocupada', () => {
    const flyer = place(m, 'lizardfolk_spearman', 0, at(8, 10))
    place(m, 'lizardfolk_spearman', 0, at(8, 9))
    flyer.addStatus(new StatusEffect(StatusId.FLYING, 2))
    expect(m.submit(Action.move(0, flyer.instanceId, at(8, 9))).ok).toBe(false)
  })
})

describe('#6 Controle Mental troca o controlador', () => {
  it('a criatura passa para quem controla e volta quando a condição acaba', () => {
    const mine = place(m, 'goblin_fighter', 0, at(4, 9))
    const victim = place(m, 'lizardfolk_spearman', 1, at(6, 3))
    const ctx = context(m, 0)
    ctx.sourceCreature = mine
    ctx.targets = [victim]
    // Controle Mental é o 3º nível do combo Psíquico (#17): o alvo já tem os dois primeiros
    victim.statuses.push(new StatusEffect(StatusId.SILENCED, 2), new StatusEffect(StatusId.FEARED, 2))
    applyEffect(fx('ApplyStatusEffect', { status_id: StatusId.MIND_CONTROLLED, duration: 1 }), ctx)
    expect(victim.ownerIndex).toBe(0)
    expect(m.state.getPlayer(0).creatures).toContain(victim.instanceId)
    expect(m.state.getPlayer(1).creatures).not.toContain(victim.instanceId)
    m.submit(Action.endTurn(0))
    expect(victim.ownerIndex).toBe(1)
    expect(m.state.getPlayer(1).creatures).toContain(victim.instanceId)
  })
  it('remover a condição devolve a criatura', () => {
    const mine = place(m, 'goblin_fighter', 0, at(4, 9))
    const victim = place(m, 'lizardfolk_spearman', 1, at(6, 3))
    const ctx = context(m, 0)
    ctx.sourceCreature = mine
    ctx.targets = [victim]
    applyEffect(fx('ApplyStatusEffect', { status_id: StatusId.MIND_CONTROLLED, duration: 3 }), ctx)
    applyEffect(fx('ApplyStatusEffect', { status_id: StatusId.MIND_CONTROLLED, remove_instead: true }), ctx)
    expect(victim.ownerIndex).toBe(1)
  })
})

describe('#7 Perfurado só pesa ao se mover', () => {
  it('a VEL da criatura não muda, mas ela anda uma casa a menos', () => {
    const c = place(m, 'lizardfolk_scout', 0, at(8, 10))
    const vel = c.getVel()
    c.addStatus(new StatusEffect(StatusId.PIERCED, 2))
    expect(c.getVel()).toBe(vel)
    expect(c.getMoveBudget()).toBe(vel - 1)
    expect(m.submit(Action.move(0, c.instanceId, at(8, 10 - vel))).reason).toBe('unreachable')
    expect(m.submit(Action.move(0, c.instanceId, at(8, 10 - vel + 1))).ok).toBe(true)
  })
})

describe('#8 missões respeitam o elemento exigido', () => {
  it('só contam criaturas do elemento', () => {
    const base = CARDS.all().find(c => c.$class === 'QuestCard' && (c as QuestCardData).condition === QuestCondition.CREATURES_SUMMONED)! as QuestCardData
    const quest: QuestCardData = { ...structuredClone(base), id: 'test_fire_muster', restrict_to_element: true, required_element: Element.FIRE, required_count: 1, special_effect: null }
    CARDS.add(quest)
    m.state.getPlayer(0).quests.push({ card_id: quest.id, progress: 0 })
    const water = copyCard(card<CreatureCardData>('goblin_fighter'), { id: 'test_water', element: Element.WATER })
    const fire = copyCard(card<CreatureCardData>('goblin_fighter'), { id: 'test_fire', element: Element.FIRE })
    m.summonCreature(0, water, at(1, 10))
    expect(m.state.getPlayer(0).quests[0].progress).toBe(0)
    m.summonCreature(0, fire, at(2, 10))
    expect(m.state.getPlayer(0).quests).toHaveLength(0)
    expect(m.state.getPlayer(0).graveyard).toContain(quest.id)
  })
})

describe('#9 o clone leva tudo', () => {
  it('elemento alterado, elemento de ataque e dono original', () => {
    const c = place(m, 'goblin_fighter', 0, at(4, 9))
    c.elementOverride = Element.ICE
    c.attackElement = Element.FIRE
    c.attackElementTurns = 2
    c.originalOwner = 1
    const copy = c.clone()
    expect(copy.getElement()).toBe(Element.ICE)
    expect(copy.getAttackElement()).toBe(Element.FIRE)
    expect(copy.attackElementTurns).toBe(2)
    expect(copy.originalOwner).toBe(1)
  })
})

describe('#10 a cura do invocador respeita a Vitalidade', () => {
  it('com Vitalidade, cura até a vida máxima elevada', () => {
    m.applySummonerSkill(0, { id: 'vitality', modifier: 5 })
    const p = m.state.getPlayer(0)
    expect(p.hp).toBe(25)
    m.damageSummoner(0, 10)
    m.healSummoner(0, 20)
    expect(p.hp).toBe(25)
  })
})

describe('regressões', () => {
  it('Ritual paga com vida e o resto do fluxo continua igual', () => {
    const c = copyCard(card<CreatureCardData>('goblin_fighter'), { id: 'test_ritual', class_effects: [ClassEffect.RITUAL], lvl: 2 })
    CARDS.add(c)
    giveCard(m, 0, c.id)
    grantExp(m, 0, 0)
    const r = m.submit(Action.playCard(0, c.id, at(3, 10), { payWithHp: true }))
    expect(r.ok).toBe(true)
    expect(hasEvent(r, Ev.SUMMONER_DAMAGED)).toBe(true)
    expect(m.state.getPlayer(0).hp).toBe(18)
  })
  it('a fixture congelada e a carta atual são coisas distintas', () => {
    expect(legacyCard('goblin_fighter')).not.toBe(card('goblin_fighter'))
    expect(placeCard).toBeTypeOf('function')
  })
})

describe('#15 área sempre pergunta a direção e aparece', () => {
  it('Sopro de Fogo (Cone, Grito de Guerra) longe dos inimigos: pergunta as 4 direções e solta o cone', () => {
    m.triggers.interactiveSeats = [0]
    const dragon = card<CreatureCardData>('young_red_dragon')
    m.summonCreature(0, dragon, at(7, 9))
    expect(m.triggers.isAwaitingChoice()).toBe(true)
    const choice = m.pendingTargetChoice()!
    expect(choice.cells).toHaveLength(4)
    expect(choice.pattern?.shape).toBe(TargetShape.CONE)
    const result = m.submit(Action.chooseTarget(0, choice.cells.find(c => c.y < choice.origin.y)!))
    expect(result.ok).toBe(true)
    const area = result.events.find(e => e.type === Ev.EFFECT_RESOLVED && e.data.card_id === 'young_red_dragon')
    expect(area).toBeDefined()
    expect((area!.data.cells as number[][]).length).toBeGreaterThan(3)
  })
  it('o cone escolhido atinge quem está nele', () => {
    m.triggers.interactiveSeats = [0]
    const victim = place(m, 'lizardfolk_gladiator', 1, at(7, 6))
    const before = victim.currentDef
    m.summonCreature(0, card<CreatureCardData>('young_red_dragon'), at(7, 9))
    const choice = m.pendingTargetChoice()!
    m.submit(Action.chooseTarget(0, choice.cells.find(c => c.y < choice.origin.y)!))
    expect(victim.currentDef).toBeLessThan(before)
  })
  it('com vários alvos, o efeito lista a casa de cada um (a animação toca em todos)', () => {
    m.triggers.interactiveSeats = [0]
    const a = place(m, 'lizardfolk_gladiator', 1, at(7, 7))
    const b = place(m, 'lizardfolk_gladiator', 1, at(7, 6))
    m.summonCreature(0, card<CreatureCardData>('young_red_dragon'), at(7, 9))
    const choice = m.pendingTargetChoice()!
    const r = m.submit(Action.chooseTarget(0, choice.cells.find(c => c.y < choice.origin.y)!))
    const resolved = r.events.find(e => e.type === Ev.EFFECT_RESOLVED && e.data.card_id === 'young_red_dragon')!
    const cells = (resolved.data.cells as number[][]).map(([x, y]) => `${x},${y}`)
    expect(resolved.data.hit).toBe(true)
    expect(cells).toEqual(expect.arrayContaining([`${a.anchor.x},${a.anchor.y}`, `${b.anchor.x},${b.anchor.y}`]))
  })
  it('o efeito vem antes do dano que ele causa (a animação toca antes do token sofrer)', () => {
    m.triggers.interactiveSeats = [0]
    const victim = place(m, 'lizardfolk_gladiator', 1, at(7, 6))
    m.summonCreature(0, card<CreatureCardData>('young_red_dragon'), at(7, 9))
    const choice = m.pendingTargetChoice()!
    const r = m.submit(Action.chooseTarget(0, choice.cells.find(c => c.y < choice.origin.y)!))
    const resolved = r.events.findIndex(e => e.type === Ev.EFFECT_RESOLVED && e.data.card_id === 'young_red_dragon')
    const damaged = r.events.findIndex(e => (e.type === Ev.CREATURE_DAMAGED || e.type === Ev.STATUS_APPLIED) && e.data.creature_id === victim.instanceId)
    expect(resolved).toBeGreaterThanOrEqual(0)
    expect(damaged).toBeGreaterThan(resolved)
  })
  it('alvo único continua pedindo uma criatura', () => {
    m.triggers.interactiveSeats = [0]
    const crier = copyCard(legacyCard('goblin_fighter'), {
      id: 'test_single', special_effect: definition(pattern(TargetShape.SINGLE, { radius: 2, side: TargetSide.ENEMY, max_targets: 1 }), [fx('DamageEffect')]),
    })
    m.summonCreature(0, crier, at(5, 9))
    expect(m.triggers.isAwaitingChoice()).toBe(false)
  })
})

describe('#17 combo elemental', () => {
  const fire: number[] = [StatusId.IGNITED, StatusId.BURN, StatusId.COMBUSTION]
  const levels = (c: { hasStatus(id: number): boolean }) => fire.filter(id => c.hasStatus(id)).length
  const hit = (target: ReturnType<typeof place>, effects: ReturnType<typeof fx>[]) => {
    const ctx = context(m, 0)
    ctx.targets = [target]
    for (const e of effects) for (const ev of applyEffect(e, ctx)) void ev
  }
  it('dois níveis de Fogo + dano de Fogo = Combustão', () => {
    const t = place(m, 'lizardfolk_gladiator', 1, at(6, 3))
    t.statuses.push(new StatusEffect(StatusId.IGNITED, 2), new StatusEffect(StatusId.BURN, 2))
    hit(t, [fx('DamageEffect', { amount: 1, element: Element.FIRE })])
    expect(t.hasStatus(StatusId.COMBUSTION)).toBe(true)
    expect(t.getStatus(StatusId.COMBUSTION)!.duration).toBe(CONFIG.combo_damage_duration)
  })
  it('condição de elemento sobe um nível com a duração do efeito, até o teto de 3', () => {
    const t = place(m, 'lizardfolk_gladiator', 1, at(6, 3))
    for (let i = 0; i < 5; i++) hit(t, [fx('ApplyStatusEffect', { status_id: StatusId.BURN, duration: 3 })])
    expect(levels(t)).toBe(3)
    expect(t.statuses.filter(s => fire.includes(s.id)).every(s => s.stacks === 1 && s.duration === 3)).toBe(true)
  })
  it('dano + condição do mesmo elemento no mesmo efeito sobem um nível só', () => {
    const t = place(m, 'lizardfolk_gladiator', 1, at(6, 3))
    const ctx = context(m, 0)
    ctx.targets = [t]
    ctx.comboElements.add(Element.FIRE)
    applyEffect(fx('DamageEffect', { amount: 1, element: Element.FIRE }), ctx)
    applyEffect(fx('ApplyStatusEffect', { status_id: StatusId.IGNITED, duration: 2 }), ctx)
    expect(levels(t)).toBe(1)
  })
  it('um nível de baixo acaba: os de cima descem um degrau, com o tempo que tinham', () => {
    const t = place(m, 'lizardfolk_gladiator', 1, at(6, 3))
    t.statuses.push(new StatusEffect(StatusId.IGNITED, 1), new StatusEffect(StatusId.BURN, 3))
    m.state.activePlayer = 1
    m.submit(Action.endTurn(1))
    expect(t.hasStatus(StatusId.IGNITED)).toBe(true)
    expect(t.hasStatus(StatusId.BURN)).toBe(false)
    expect(t.getStatus(StatusId.IGNITED)!.duration).toBe(2)
  })
})

describe('#18 energia por tamanho, várias classes e elementos', () => {
  it('Elemental de Fogo (Grande) concede 2 de Fogo', () => {
    placeCard(m, card<CreatureCardData>('fire_elemental'), 0, at(4, 8))
    expect(m.state.getElementalEnergy(0, Element.FIRE)).toBe(2)
  })
  it('energia por elemento sob medida: 3 Fogo e 1 Trevas', () => {
    const c = copyCard(card<CreatureCardData>('fire_elemental'), { id: 'test_dual', extra_elements: [Element.DARK], elemental_energy: { [Element.FIRE]: 3, [Element.DARK]: 1 } })
    placeCard(m, c, 0, at(4, 8))
    expect(m.state.getElementalEnergy(0, Element.FIRE)).toBe(3)
    expect(m.state.getElementalEnergy(0, Element.DARK)).toBe(1)
  })
  it('Arcano vale para qualquer magia elemental, mas não o contrário', () => {
    const arcane = copyCard(legacyCard('goblin_fighter'), { id: 'test_arcane', element: Element.ARCANE })
    placeCard(m, arcane, 0, at(4, 8))
    expect(m.state.getSpellEnergy(0, Element.FIRE)).toBe(1)
    expect(m.state.getSpellEnergy(0, Element.WATER)).toBe(1)
    const fire = copyCard(legacyCard('goblin_fighter'), { id: 'test_fire', element: Element.FIRE })
    placeCard(m, fire, 0, at(6, 8))
    expect(m.state.getSpellEnergy(0, Element.ARCANE)).toBe(1)
  })
  it('CardCost: +1 por classe adicional, +1 por elemento adicional, +1 por ponto acima do padrão', () => {
    const base = card<CreatureCardData>('fire_elemental')
    const before = breakdown(base).raw
    const extra = copyCard(base, { id: 'test_cost', extra_classes: [CreatureClass.CONJURER], extra_elements: [Element.DARK], elemental_energy: { [Element.FIRE]: 3 } })
    const b = breakdown(extra)
    expect([b.classes, b.elements, b.energy]).toEqual([1, 1, 1])
    expect(b.raw).toBe(before + 3)
  })
  it('equipamento de classe e filtro por classe aceitam a classe adicional', () => {
    const c = copyCard(legacyCard('goblin_fighter'), { id: 'test_multi', creature_class: CreatureClass.MARTIAL, extra_classes: [CreatureClass.CONJURER] })
    expect(hasClass(c, CreatureClass.CONJURER)).toBe(true)
    expect(collectionsOf(c).has(Collection.CONJURER)).toBe(true)
    const placed = placeCard(m, c, 0, at(4, 8))
    expect(matchesFilter(placed, pattern(TargetShape.SINGLE, { filter: TargetFilter.BY_CLASS, filter_value: CreatureClass.CONJURER }))).toBe(true)
  })
})

describe('efeitos de classe que agem viram evento (animação padrão do efeito)', () => {
  it('Proteção que absorve um golpe', () => {
    const c = copyCard(card<CreatureCardData>('lizardfolk_gladiator'), { id: 'test_protecao', class_effects: [ClassEffect.PROTECTION] })
    CARDS.add(c)
    const target = place(m, c.id, 1, at(4, 4))
    const events = m.dealMagicDamage(target, 3, 0, 0)
    expect(events.some(e => e.type === Ev.CLASS_EFFECT_TRIGGERED && e.data.effect === ClassEffect.PROTECTION && e.data.creature_id === target.instanceId)).toBe(true)
    // a carga acabou: o próximo golpe passa e não há outro evento de Proteção
    const next = m.dealMagicDamage(target, 1, 0, 0)
    expect(next.some(e => e.type === Ev.CLASS_EFFECT_TRIGGERED)).toBe(false)
  })
  it('Restaurar ao entrar em campo', () => {
    const c = copyCard(card<CreatureCardData>('goblin_fighter'), { id: 'test_restaurar', class_effects: [ClassEffect.RESTORE] })
    CARDS.add(c)
    const events = m.summonCreature(0, c, at(3, 10))
    const i = events.findIndex(e => e.type === Ev.CLASS_EFFECT_TRIGGERED && e.data.effect === ClassEffect.RESTORE)
    expect(i).toBeGreaterThan(events.findIndex(e => e.type === Ev.CREATURE_SUMMONED))
  })
})

describe('animação do dano ao invocador', () => {
  it('o dano ao invocador de uma criatura morta leva a criatura, o elemento e a casa', () => {
    const c = place(m, 'lizardfolk_gladiator', 1, at(4, 3))
    const events = m.destroyCreature(c, null)
    const hit = events.find(e => e.type === Ev.SUMMONER_DAMAGED)!
    expect(hit.data.death_of).toBe(c.instanceId)
    expect(hit.data.element).toBe(c.getElement())
    expect(hit.data.cell).toEqual([4, 3])
    expect(events.findIndex(e => e.type === Ev.CREATURE_DIED)).toBeLessThan(events.indexOf(hit))
  })
})

describe('#20 zona de invocação até a criatura mais longe', () => {
  const H = 12, rows = () => CONFIG.deployment_rows
  it('sem criatura além das fileiras de invocação, valem só elas', () => {
    expect(m.deploymentFrontRow(0)).toBe(H - rows())
    expect(m.deploymentFrontRow(1)).toBe(rows() - 1)
    expect(m.isInDeploymentZone(0, at(3, H - rows() - 1))).toBe(false)
  })
  it('a zona vai até a fileira da criatura mais avançada, e a invocação ali é aceita', () => {
    place(m, 'goblin_fighter', 0, at(2, 3))
    place(m, 'goblin_fighter', 0, at(9, 6))
    expect(m.deploymentFrontRow(0)).toBe(3)
    expect(m.isInDeploymentZone(0, at(14, 3))).toBe(true)
    expect(m.isInDeploymentZone(0, at(14, 2))).toBe(false)
    giveCard(m, 0, 'goblin_archer')
    grantExp(m, 0, 5)
    expect(m.submit(Action.playCard(0, 'goblin_archer', at(14, 3))).ok).toBe(true)
  })
  it('vale para o jogador de cima, conta o corpo inteiro de criaturas grandes e não muda a zona do outro', () => {
    const big = CARDS.all().find(c => c.$class === 'CreatureCard' && (c as CreatureCardData).size === 1) as CreatureCardData
    placeCard(m, big, 1, at(5, 7))
    // 2x2 em (5,7): ocupa as fileiras 7 e 8
    expect(m.deploymentFrontRow(1)).toBe(8)
    expect(m.isInDeploymentZone(1, at(0, 8))).toBe(true)
    expect(m.isInDeploymentZone(1, at(0, 9))).toBe(false)
    expect(m.deploymentFrontRow(0)).toBe(H - rows())
  })
  it('criatura morta não estende a zona', () => {
    const c = place(m, 'goblin_fighter', 0, at(2, 3))
    c.currentDef = 0
    expect(m.deploymentFrontRow(0)).toBe(H - rows())
  })
})

describe('#21 Alcance e Raio separados', () => {
  const blastSpell = (range: number | undefined, radius = 1): SpellCardData => {
    const base = CARDS.all().find(c => c.$class === 'SpellCard' && (c as SpellCardData).special_effect) as SpellCardData
    return copyCard(base, {
      id: `range_test_${range}_${radius}`, elemental_energy_cost: 0,
      special_effect: definition(pattern(TargetShape.BLAST, { side: TargetSide.ENEMY, radius, max_targets: -1, ...(range ? { range } : {}) }), [fx('DamageEffect', { amount: 1 })], TriggerType.NONE),
    } as any)
  }
  const cast = (card: SpellCardData, cell: { x: number; y: number }) => {
    CARDS.add(card)
    giveCard(m, 0, card.id)
    return m.submit(Action.playCard(0, card.id, cell))
  }
  it('magia com Alcance: mira até tantas casas do invocador; fora disso é recusada', () => {
    // jogador 0 fica embaixo: a fileira 11 está a 1 casa, a fileira 8 a 4
    expect(cast(blastSpell(4), at(5, 8)).ok).toBe(true)
    const r = cast(blastSpell(4), at(5, 7))
    expect(r.ok).toBe(false)
    expect(r.reason).toBe('spell_out_of_range')
    expect(m.state.getPlayer(0).hand).toContain('range_test_4_1')
  })
  it('criatura: o Alcance é até onde mira a partir do corpo; sem ele, vale o Raio', () => {
    const far = (p: ReturnType<typeof pattern>) => Math.max(...aimCandidates(p, at(8, 6)).map(c => Math.max(Math.abs(c.x - 8), Math.abs(c.y - 6))))
    expect(far(pattern(TargetShape.BLAST, { radius: 1, range: 3 }))).toBe(3)
    expect(far(pattern(TargetShape.BLAST, { radius: 2 }))).toBe(2)
  })
  it('Alcance -1: sem limite, para magia e para criatura', () => {
    expect(cast(blastSpell(-1), at(5, 0)).ok).toBe(true)
    const cands = aimCandidates(pattern(TargetShape.BLAST, { radius: 1, range: -1 }), at(8, 6))
    expect(cands).toHaveLength(16 * 12)
  })
  it('magia sem Alcance mira em qualquer casa, como antes', () => {
    expect(cast(blastSpell(undefined), at(5, 0)).ok).toBe(true)
  })
  it('o Raio só muda a área: Alcance grande com Raio 1 atinge só a vizinhança da mira', () => {
    const near = place(m, 'goblin_fighter', 1, at(5, 2))
    const far = place(m, 'goblin_fighter', 1, at(5, 5))
    const hpNear = near.currentDef, hpFar = far.currentDef
    expect(cast(blastSpell(12, 1), at(5, 3)).ok).toBe(true)
    expect(near.currentDef).toBeLessThan(hpNear)
    expect(far.currentDef).toBe(hpFar)
  })
})

describe('Alvo Único com mais de um alvo: várias casas escolhidas', () => {
  const crier = (max: number) => copyCard(legacyCard('goblin_fighter'), {
    id: `test_multi_${max}`, special_effect: definition(pattern(TargetShape.SINGLE, { radius: 6, side: TargetSide.ENEMY, max_targets: max }), [fx('DamageEffect', { amount: 1 })]),
  })
  it('a mira pedida aceita várias casas e atinge cada criatura escolhida', () => {
    m.triggers.interactiveSeats = [0]
    const a = place(m, 'lizardfolk_spearman', 1, at(4, 7))
    const b = place(m, 'lizardfolk_spearman', 1, at(6, 7))
    const c = place(m, 'lizardfolk_spearman', 1, at(8, 7))
    const hp = [a, b, c].map(x => x.currentDef)
    m.summonCreature(0, crier(2), at(6, 9))
    expect(m.triggers.isAwaitingChoice()).toBe(true)
    expect(m.submit(Action.chooseTarget(0, at(4, 7), [at(4, 7), at(8, 7)])).ok).toBe(true)
    expect(a.currentDef).toBeLessThan(hp[0])
    expect(b.currentDef).toBe(hp[1])
    expect(c.currentDef).toBeLessThan(hp[2])
  })
  it('não passa do limite de alvos nem aceita casa que não foi oferecida', () => {
    m.triggers.interactiveSeats = [0]
    const a = place(m, 'lizardfolk_spearman', 1, at(4, 7))
    const b = place(m, 'lizardfolk_spearman', 1, at(6, 7))
    const hp = [a.currentDef, b.currentDef]
    m.summonCreature(0, crier(1), at(6, 9))
    expect(m.submit(Action.chooseTarget(0, at(4, 7), [at(4, 7), at(6, 7), at(0, 0)])).ok).toBe(true)
    expect(a.currentDef).toBeLessThan(hp[0])
    expect(b.currentDef).toBe(hp[1])
  })
  it('magia de Alvo Único com vários alvos (Mísseis Mágicos): uma casa por alvo', () => {
    const spell = card<SpellCardData>('spell_arcane_magic_missile')
    for (let i = 0; i < spell.elemental_energy_cost; i++) placeWithElement(m, spell.element, 0, at(2 + i, 10))
    const a = place(m, 'lizardfolk_spearman', 1, at(4, 6))
    const b = place(m, 'lizardfolk_spearman', 1, at(9, 6))
    const hp = [a.currentDef, b.currentDef]
    giveCard(m, 0, spell.id)
    expect(m.submit(Action.playCard(0, spell.id, at(4, 6), { cells: [at(4, 6), at(9, 6)] })).ok).toBe(true)
    expect(a.currentDef).toBeLessThan(hp[0])
    expect(b.currentDef).toBeLessThan(hp[1])
  })
})

describe('Cumulativo: o mesmo alvo pode ser escolhido de novo', () => {
  const missiles = (cumulative: boolean) => {
    const base = card<SpellCardData>('spell_arcane_magic_missile')
    return copyCard(base, {
      id: `test_missiles_${cumulative}`, elemental_energy_cost: 0,
      special_effect: { ...base.special_effect!, cumulative, pattern: { ...base.special_effect!.pattern!, can_target_summoner: false, max_targets: 4 }, effects: [fx('DamageEffect', { amount: 1 })] },
    } as any)
  }
  const cast = (c: SpellCardData, cells: { x: number; y: number }[]) => {
    CARDS.add(c)
    giveCard(m, 0, c.id)
    return m.submit(Action.playCard(0, c.id, cells[0], { cells }))
  }
  it('cada escolha aplica o efeito de novo: 3 mísseis no mesmo alvo, 1 no outro', () => {
    const a = place(m, 'lizardfolk_gladiator', 1, at(4, 6))
    const b = place(m, 'lizardfolk_gladiator', 1, at(9, 6))
    const hp = [a.currentDef, b.currentDef]
    const r = cast(missiles(true), [at(4, 6), at(4, 6), at(4, 6), at(9, 6)])
    expect(r.ok).toBe(true)
    expect(hp[0] - a.currentDef).toBe(3)
    expect(hp[1] - b.currentDef).toBe(1)
    const resolved = r.events.find(e => e.type === Ev.EFFECT_RESOLVED)!
    expect(resolved.data.hits).toHaveLength(4)
  })
  it('sem Cumulativo, repetir o alvo vale uma vez só', () => {
    const a = place(m, 'lizardfolk_gladiator', 1, at(4, 6))
    const hp = a.currentDef
    expect(cast(missiles(false), [at(4, 6), at(4, 6), at(4, 6)]).ok).toBe(true)
    expect(hp - a.currentDef).toBe(1)
  })
  it('não passa do limite de alvos', () => {
    const a = place(m, 'lizardfolk_gladiator', 1, at(4, 6))
    const hp = a.currentDef
    cast(missiles(true), Array.from({ length: 6 }, () => at(4, 6)))
    expect(hp - a.currentDef).toBe(4)
  })
})

describe('Cumulativo: golpe em quem já morreu', () => {
  it('não gera dano numa criatura morta por um golpe anterior', () => {
    const base = card<SpellCardData>('spell_arcane_magic_missile')
    const spell = copyCard(base, { id: 'test_missiles_dead', elemental_energy_cost: 0, special_effect: { ...base.special_effect!, cumulative: true, pattern: { ...base.special_effect!.pattern!, can_target_summoner: false } } } as any)
    CARDS.add(spell)
    const weak = place(m, 'goblin_fighter', 1, at(4, 6))
    weak.currentDef = 1
    giveCard(m, 0, spell.id)
    const r = m.submit(Action.playCard(0, spell.id, at(4, 6), { cells: [at(4, 6), at(4, 6), at(4, 6)] }))
    expect(r.ok).toBe(true)
    expect(r.events.filter(e => e.type === Ev.CREATURE_DAMAGED && e.data.creature_id === weak.instanceId)).toHaveLength(1)
  })
})

describe('Animação de Área centrada na mira', () => {
  it('o efeito mirado manda a casa mirada junto da área (mesmo cortada pela borda)', () => {
    const base = CARDS.all().find(c => c.$class === 'SpellCard' && (c as SpellCardData).special_effect) as SpellCardData
    const spell = copyCard(base, {
      id: 'test_blast_edge', elemental_energy_cost: 0,
      special_effect: definition(pattern(TargetShape.BLAST, { side: TargetSide.ENEMY, radius: 2, max_targets: -1 }), [fx('DamageEffect', { amount: 1 })], TriggerType.NONE),
    } as any)
    CARDS.add(spell)
    giveCard(m, 0, spell.id)
    const r = m.submit(Action.playCard(0, spell.id, at(0, 5)))
    const resolved = r.events.find(e => e.type === Ev.EFFECT_RESOLVED)!
    expect(resolved.data.aim).toEqual([0, 5])
    expect(Math.min(...(resolved.data.area as number[][]).map(c => c[0]))).toBe(0)
  })
})

describe('Efeito que atinge o invocador', () => {
  it('o EFFECT_RESOLVED diz quais invocadores foram atingidos (a animação toca no avatar deles)', () => {
    const spell = card<SpellCardData>('spell_arcane_magic_missile')
    for (let i = 0; i < spell.elemental_energy_cost; i++) placeWithElement(m, spell.element, 0, at(2 + i, 10))
    place(m, 'lizardfolk_gladiator', 1, at(4, 6))
    giveCard(m, 0, spell.id)
    const r = m.submit(Action.playCard(0, spell.id, at(4, 6), { cells: [at(4, 6), summonerCell(1)] }))
    const resolved = r.events.find(e => e.type === Ev.EFFECT_RESOLVED)!
    expect(resolved.data.players).toEqual([1])
  })
  const missiles = () => {
    const spell = card<SpellCardData>('spell_arcane_magic_missile')
    for (let i = 0; i < spell.elemental_energy_cost; i++) placeWithElement(m, spell.element, 0, at(2 + i, 10))
    giveCard(m, 0, spell.id)
    return spell
  }
  it('o invocador só é atingido quando é escolhido como alvo', () => {
    const spell = missiles()
    place(m, 'lizardfolk_gladiator', 1, at(4, 6))
    const hp = m.state.getPlayer(1).hp
    expect(m.submit(Action.playCard(0, spell.id, at(4, 6))).ok).toBe(true)
    expect(m.state.getPlayer(1).hp).toBe(hp)
  })
  it('Cumulativo: o invocador escolhido 3 vezes leva 3 golpes', () => {
    const spell = missiles()
    const hp = m.state.getPlayer(1).hp
    const dmg = (spell.special_effect!.effects[0] as any).amount as number
    expect(m.submit(Action.playCard(0, spell.id, summonerCell(1), { cells: [summonerCell(1), summonerCell(1), summonerCell(1)] })).ok).toBe(true)
    expect(hp - m.state.getPlayer(1).hp).toBe(3 * dmg)
  })
  it('efeito de criatura: o invocador ao alcance aparece entre as miras', () => {
    m.triggers.interactiveSeats = [0]
    const crier = copyCard(legacyCard('goblin_fighter'), {
      id: 'test_summoner_aim', special_effect: definition(pattern(TargetShape.SINGLE, { radius: 3, side: TargetSide.ENEMY, max_targets: 1, can_target_summoner: true }), [fx('DamageEffect', { amount: 1 })]),
    })
    m.summonCreature(0, crier, at(5, 1))
    const choice = m.pendingTargetChoice()!
    expect(choice.cells.some(c => c.y === -1)).toBe(true)
    const hp = m.state.getPlayer(1).hp
    expect(m.submit(Action.chooseTarget(0, summonerCell(1, 0))).ok).toBe(true)
    expect(m.state.getPlayer(1).hp).toBe(hp - 1)
  })
})

describe('#22 Contínuo com ativador', () => {
  it('Concentração: a habilidade contínua compra no início do turno do dono', () => {
    const c = place(m, 'goblin_fighter', 0, at(4, 10))
    c.abilities.push(card('skill_conjurer_arcane_recovery'))
    const p0 = m.state.getPlayer(0), p1 = m.state.getPlayer(1)
    p0.deck = ['goblin_archer', 'goblin_archer', 'goblin_archer']
    p1.deck = ['goblin_archer', 'goblin_archer']
    p0.hasDrawnThisTurn = true
    m.submit(Action.endTurn(0))
    m.submit(Action.draw(1))
    const before = p0.hand.length
    expect(m.submit(Action.endTurn(1)).ok).toBe(true)
    expect(p0.hand.length).toBe(before + 1)
  })
  it('a parte de aura continua contínua (não roda de novo no ativador)', () => {
    const def = card('skill_conjurer_font_of_magic').special_effect!
    expect(def.continuous).toBe(true)
    expect(def.effects.every(e => e?.$class === 'ClassEffectGrant')).toBe(true)
  })
})

describe('#23 Contínuo só de aura anuncia no ativador', () => {
  /** Uma criatura de Trevas cuja aura (Contínuo, Grito de Guerra) dá +2 ATK e Proteção aos aliados. */
  const auraCard = () => copyCard(legacyCard('goblin_fighter'), {
    id: 'test_aura_crier', element: Element.DARK,
    special_effect: definition(pattern(TargetShape.ALL, { side: TargetSide.ALLY, max_targets: -1 }), [
      fx('StatModifierEffect', { atk_delta: 2 }), fx('ClassEffectGrant', { class_effect: ClassEffect.PROTECTION }),
    ], TriggerType.BATTLECRY, { continuous: true }),
  })
  it('ao entrar, o efeito é anunciado nos alvos da aura, sem aplicar de novo', () => {
    const ally = place(m, 'goblin_archer', 0, at(3, 10))
    const atk = ally.getAtk()
    const events = m.summonCreature(0, auraCard(), at(6, 10))
    const announce = events.find(e => e.type === Ev.EFFECT_RESOLVED && e.data.card_id === 'test_aura_crier')
    expect(announce?.data.aura).toBe(true)
    expect(announce?.data.cells).toContainEqual([ally.anchor.x, ally.anchor.y])
    m.refreshAuras()
    expect(ally.getAtk()).toBe(atk + 2)
    m.refreshAuras()
    expect(ally.getAtk()).toBe(atk + 2)
  })
  it('só quem emite a aura guarda o elemento e as casas que ela atinge (o token brilha, as casas aparecem)', () => {
    const ally = place(m, 'goblin_archer', 0, at(3, 10))
    m.summonCreature(0, auraCard(), at(6, 10))
    m.refreshAuras()
    const source = m.state.getCreatures(0).find(c => c.card.id === 'test_aura_crier')!
    expect(source.auraSource?.element).toBe(Element.DARK)
    expect(source.auraSource?.cells).toContain(ally.anchor.y * 1000 + ally.anchor.x)
    expect(source.clone().auraSource).toEqual(source.auraSource)
    expect(ally.auraSource).toBeNull()
  })
  it('aura em área marca as casas da área', () => {
    const local = copyCard(auraCard(), { id: 'test_local_aura', special_effect: definition(pattern(TargetShape.PERSONAL, { side: TargetSide.ALLY, max_targets: -1, radius: 1 }), [
      fx('StatModifierEffect', { atk_delta: 1 }),
    ], TriggerType.BATTLECRY, { continuous: true }) })
    m.summonCreature(0, local, at(6, 10))
    m.refreshAuras()
    const source = m.state.getCreatures(0).find(c => c.card.id === 'test_local_aura')!
    expect(source.auraSource?.cells.length).toBe(4)
  })
  it('efeito Contínuo com parte que não é aura segue o #22 (roda no ativador, sem anúncio extra)', () => {
    const mixed = copyCard(auraCard(), { id: 'test_mixed', special_effect: definition(pattern(TargetShape.ALL, { side: TargetSide.ALLY, max_targets: -1 }), [
      fx('StatModifierEffect', { atk_delta: 1 }), fx('HealEffect', { amount: 1 }),
    ], TriggerType.BATTLECRY, { continuous: true }) })
    const events = m.summonCreature(0, mixed, at(6, 10))
    expect(events.filter(e => e.type === Ev.EFFECT_RESOLVED && e.data.card_id === 'test_mixed').every(e => !e.data.aura)).toBe(true)
  })
})

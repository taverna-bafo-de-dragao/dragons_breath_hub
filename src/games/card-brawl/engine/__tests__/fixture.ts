// Auxiliares dos testes do motor (porte de test/support/match_fixture.gd e legacy_cards.gd).
// As criaturas congeladas de antes do rebalanceamento D&D (data/fixtures.json) têm prioridade
// em place(): as regras são testadas sobre os mesmos corpos de sempre, não sobre o balanceamento.
import cardsJson from '../../data/cards.json'
import fixturesJson from '../../data/fixtures.json'
import metaJson from '../../data/meta.json'
import { CardRegistry, sizeExtent } from '../cards'
import { CreatureInstance } from '../creature'
import { MatchManager } from '../manager'
import { ClassEffect, EffectKind, Element, MatchPhase, StatusId, TargetSide, TriggerType } from '../enums'
import { HEIGHT } from '../board'
import { Action } from '../actions'
import { STARTING_HAND } from '../player'
import { EffectContext } from '../targeting'
import type { CardData, CardEffectData, Cell, CreatureCardData, EffectDefinitionData, TargetPatternData } from '../types'

export const CARDS = new CardRegistry(cardsJson as unknown as Record<string, CardData>)
const LEGACY = fixturesJson as unknown as Record<string, CreatureCardData>

export const legacyCard = (id: string): CreatureCardData => LEGACY[id]
export const hasLegacy = (id: string): boolean => id in LEGACY

/** Carta real da coleção. */
export function card<T extends CardData = CardData>(id: string): T {
  const c = CARDS.get(id)
  if (!c) throw new Error(`carta desconhecida: ${id}`)
  return c as T
}

/** Cópia rasa e editável de uma carta (o equivalente a .duplicate()). */
export const copyCard = <T extends CardData>(c: T, changes: Partial<T> = {}): T => ({ ...structuredClone(c), ...changes })

export const starterDeck = (): string[] => [...(metaJson as { starter_deck: { card_ids: string[] } }).starter_deck.card_ids]

export function startedUndealt(seed = 12345): MatchManager {
  const m = new MatchManager(CARDS, seed)
  m.startMatch(starterDeck(), starterDeck(), ['A', 'B'])
  return m
}

export function dealOpeningHands(m: MatchManager): void {
  for (const p of m.state.players) {
    for (let i = 0; i < STARTING_HAND; i++) if (!p.draw()) break
    p.openingDrawsRemaining = 0
  }
}

export function started(seed = 12345): MatchManager {
  const m = startedUndealt(seed)
  dealOpeningHands(m)
  return m
}

/** Partida em andamento, mãos e baralhos vazios: só acontece o que o teste pedir. */
export function empty(active = 0): MatchManager {
  const m = new MatchManager(CARDS, 1)
  m.state.phase = MatchPhase.PLAYING
  m.state.activePlayer = active
  m.state.turnNumber = 1
  for (const p of m.state.players) p.refreshExp()
  return m
}

export function playTurn(m: MatchManager, player: number): void {
  m.submit(Action.draw(player))
  m.submit(Action.endTurn(player))
}

export function skipOpeningDraw(m: MatchManager, player: number): void {
  m.state.getPlayer(player).hasDrawnThisTurn = true
}

export function placeCard(m: MatchManager, c: CreatureCardData, owner: number, cell: Cell, ready = true): CreatureInstance {
  const creature = new CreatureInstance(m.state.nextInstanceId(), c, owner)
  creature.anchor = { ...cell }
  if (!m.state.board.place(creature.instanceId, cell, sizeExtent(c.size))) throw new Error(`não cabe ${c.id} em ${cell.x},${cell.y}`)
  m.state.creatures.set(creature.instanceId, creature)
  m.state.getPlayer(owner).creatures.push(creature.instanceId)
  if (ready) creature.beginTurn()
  return creature
}

export function place(m: MatchManager, id: string, owner: number, cell: Cell, ready = true): CreatureInstance {
  const c = hasLegacy(id) ? legacyCard(id) : card<CreatureCardData>(id)
  return placeCard(m, c, owner, cell, ready)
}

/** Uma criatura qualquer com o elemento pedido (a coleção pode não ter um). */
export function placeWithElement(m: MatchManager, element: number, owner: number, cell: Cell, ready = true): CreatureInstance {
  const base = CARDS.all().find(c => c.$class === 'CreatureCard') as CreatureCardData
  return placeCard(m, copyCard(base, { element, id: `elem_${element}_${cell.x}_${cell.y}` }), owner, cell, ready)
}

export function placeWithEffects(m: MatchManager, id: string, owner: number, cell: Cell, effects: number[], ready = true): CreatureInstance {
  const base = hasLegacy(id) ? legacyCard(id) : card<CreatureCardData>(id)
  return placeCard(m, copyCard(base, { class_effects: effects }), owner, cell, ready)
}

export function giveCard(m: MatchManager, player: number, id: string): void {
  m.state.getPlayer(player).hand.push(id)
}

export function grantExp(m: MatchManager, player: number, amount: number): void {
  const p = m.state.getPlayer(player)
  p.expMax = Math.max(p.expMax, amount)
  p.expCurrent = amount
}

/** Âncora válida de invocação, rente à borda do jogador. */
export function deployCell(player: number, offset = 0, extent = 1): Cell {
  return player === 0 ? { x: offset, y: HEIGHT - extent } : { x: offset, y: 0 }
}

export const at = (x: number, y: number): Cell => ({ x, y })

/** Valores padrão de cada efeito, os mesmos do Godot (o equivalente a XEffect.new()). */
const FX_DEFAULTS: Record<string, Record<string, unknown>> = {
  DamageEffect: { kind: EffectKind.MAGIC_DAMAGE, amount: 1, element: Element.ARCANE },
  HealEffect: { kind: EffectKind.MAGIC_HEAL, amount: 1, use_source_lvl: false },
  ApplyStatusEffect: { kind: EffectKind.APPLY_STATUS, status_id: StatusId.SLOWED, duration: 2, stacks: 1, element: Element.NONE, remove_instead: false },
  StatModifierEffect: { kind: EffectKind.FORTIFY, atk_delta: 0, def_delta: 0, vel_delta: 0, range_delta: 0, def_delta_heals: true },
  ClassEffectGrant: { kind: EffectKind.GRANT_CLASS_EFFECT, class_effect: ClassEffect.DEFENDER, revoke: false },
  DestroyEffect: { kind: EffectKind.DESTROY, banish: false },
  DrawEffect: { kind: EffectKind.DRAW, count: 1, target_opponent: false },
  DiscardEffect: { kind: EffectKind.DISCARD, count: 1, target_opponent: true, at_random: true },
  AddCardEffect: { kind: EffectKind.ADD_CARD, card: null, count: 1, target_opponent: false },
  RevealEffect: { kind: EffectKind.REVEAL, count: 1, from_deck: false, target_opponent: true },
  ShuffleEffect: { kind: EffectKind.SHUFFLE, target_opponent: false, hand_into_deck: false },
  SwapEffect: { kind: EffectKind.SWAP, with_source: true },
  PolymorphEffect: { kind: EffectKind.POLYMORPH, into: null, heals_on_change: true, keeps_modifiers: false },
  PushPullEffect: { kind: EffectKind.PUSH, distance: 1, pull: false },
  ResurrectEffect: { kind: EffectKind.RESURRECT, count: 1, max_lvl: 3, search_radius: 3, from_opponent: false },
  SummonEffect: { kind: EffectKind.SUMMON, creature: null, count: 1, search_radius: 3 },
  ElementChangeEffect: { kind: EffectKind.CHANGE_ELEMENT, element: Element.NONE },
  ElementalAttackEffect: { kind: EffectKind.ELEMENTAL_ATTACK, element: Element.POISON },
}

export function fx(cls: string, changes: Record<string, unknown> = {}): CardEffectData {
  return { $class: cls, ...(FX_DEFAULTS[cls] ?? {}), ...changes } as CardEffectData
}

export const ref = (id: string) => ({ $ref: id })

export function pattern(shape: number, changes: Partial<TargetPatternData> = {}): TargetPatternData {
  return { $class: 'TargetPattern', shape, side: TargetSide.ANY, filter: 0, max_targets: 1, radius: 1, can_target_summoner: false, ...changes }
}

export function definition(p: TargetPatternData | null, effects: CardEffectData[], trigger: number = TriggerType.BATTLECRY, changes: Partial<EffectDefinitionData> = {}): EffectDefinitionData {
  return { $class: 'EffectDefinition', display_name: '', trigger, pattern: p, effects, continuous: false, ...changes }
}

/** Contexto avulso de efeito, como EffectContext.new(manager, state) nos testes do Godot. */
export function context(m: MatchManager, sourcePlayer = 0, origin: Cell = { x: 0, y: 0 }): EffectContext {
  const ctx = new EffectContext(m, m.state)
  ctx.sourcePlayer = sourcePlayer
  ctx.originCell = { ...origin }
  ctx.aimCell = { ...origin }
  return ctx
}

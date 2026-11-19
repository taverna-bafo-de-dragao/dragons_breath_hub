// Os efeitos de carta (porte de scripts/effects/impl/*.gd).
// Cada efeito é um registro em EFFECTS, chaveado pela classe do Godot ($class no JSON), com
// apply(dados, ctx) → eventos e describe(dados) → o mesmo texto PT-BR que a carta mostra hoje.
import { CardType, ClassEffect, ELEMENT_LABELS, EffectKind, StatusId } from './enums'
import { Ev, event, type MatchEvent } from './actions'
import { cardType, isCreature } from './cards'
import { classEffectLabel } from './classEffects'
import * as Status from './statuses'
import { StatusEffect, statusLabel } from './statuses'
import { blastCells, directionTo, type EffectContext } from './targeting'
import type { CardData, CardEffectData, CardRef, Cell, CreatureCardData, EffectDefinitionData } from './types'
import type { ChangeSource, CreatureInstance } from './creature'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fx = CardEffectData & Record<string, any>

interface EffectImpl {
  apply(fx: Fx, ctx: EffectContext): MatchEvent[]
  describe(fx: Fx, lookup: (id: string) => CardData | null): string
}

const signed = (n: number) => (n >= 0 ? '+' : '') + n
const elementLabel = (e: number) => ELEMENT_LABELS[e] ?? '?'

/** Carta citada por um efeito ({"$ref": id}) → dados, pelo registro da partida. */
function refCard(ctx: EffectContext, ref: CardRef | null | undefined): CardData | null {
  return ref ? ctx.manager.cards.get(ref.$ref) : null
}

function bonusFrom(ctx: EffectContext, effect: number): number {
  let n = 0
  for (const c of ctx.state.getCreatures(ctx.sourcePlayer)) if (c.hasClassEffect(effect)) n++
  return n
}

/** As criaturas do lado de quem lançou que somaram um bônus de classe (Amplificador, Fé). */
function classFxFrom(ctx: EffectContext, effect: number): MatchEvent[] {
  return ctx.state.getCreatures(ctx.sourcePlayer).filter(c => c.hasClassEffect(effect)).map(c => ctx.manager.classFx(c, effect))
}

function freeCell(ctx: EffectContext, extent: number, searchRadius: number): Cell {
  for (let r = 0; r <= searchRadius; r++) for (const c of blastCells(ctx.originCell, r)) {
    if (ctx.state.board.canPlace(c, extent)) return c
  }
  return { x: -1, y: -1 }
}

/** A origem de uma mudança feita por um efeito: a criatura, a carta e o invocador do contexto. */
const sourceOf = (ctx: EffectContext): ChangeSource => ({ creatureId: ctx.sourceCreature?.instanceId ?? 0, cardId: ctx.sourceCard?.id ?? '', player: ctx.sourcePlayer })

export const EFFECTS: Record<string, EffectImpl> = {
  DamageEffect: {
    apply(fx, ctx) {
      const events: MatchEvent[] = []
      const bonus = bonusFrom(ctx, ClassEffect.AMPLIFIER)
      const sourceId = ctx.sourceCard?.id ?? ''
      if (bonus && (ctx.targets.length || ctx.targetPlayers.length)) events.push(...classFxFrom(ctx, ClassEffect.AMPLIFIER))
      for (const t of ctx.targets) {
        const total = fx.amount + bonus + Status.incomingMagicBonus(t.statuses)
        events.push(...ctx.manager.dealMagicDamage(t, total, fx.element, ctx.sourcePlayer, sourceId, ctx.originCell, !ctx.comboElements.has(fx.element), ctx.sourceCreature?.instanceId ?? 0))
      }
      for (const p of ctx.targetPlayers) events.push(...ctx.manager.damageSummoner(p, fx.amount + bonus))
      return events
    },
    describe: fx => `Causa ${fx.amount} de dano mágico (${elementLabel(fx.element)})`,
  },

  HealEffect: {
    apply(fx, ctx) {
      const events: MatchEvent[] = []
      let amount = fx.amount
      if (fx.use_source_lvl && ctx.sourceCreature) amount = ctx.sourceCreature.getLvl()
      const total = amount + bonusFrom(ctx, ClassEffect.FAITH)
      if (total > amount && (ctx.targets.length || ctx.targetPlayers.length)) events.push(...classFxFrom(ctx, ClassEffect.FAITH))
      for (const t of ctx.targets) {
        const healed = t.heal(total)
        if (healed > 0) events.push(event(Ev.CREATURE_HEALED, { creature_id: t.instanceId, amount: healed, current_def: t.currentDef }))
      }
      for (const p of ctx.targetPlayers) events.push(...ctx.manager.healSummoner(p, total))
      return events
    },
    describe: fx => (fx.use_source_lvl ? 'Restaura pontos de vida igual ao nível' : `Restaura ${fx.amount} de vida`),
  },

  ApplyStatusEffect: {
    apply(fx, ctx) {
      const events: MatchEvent[] = []
      for (const t of ctx.targets) {
        if (fx.remove_instead) {
          if (t.removeStatus(fx.status_id)) {
            events.push(event(Ev.STATUS_REMOVED, { creature_id: t.instanceId, status: fx.status_id, label: statusLabel(fx.status_id) }))
            events.push(...ctx.manager.onStatusRemoved(t, fx.status_id))
            ctx.manager.settleCombo(t, fx.status_id)
          }
          continue
        }
        if (t.isImmuneTo(fx.status_id)) continue
        // condição de elemento: sobe o combo um nível (com a duração deste efeito), até o teto de 3
        const comboElement = ctx.manager.comboElementOf(fx.status_id, t)
        if (comboElement !== null) {
          events.push(...ctx.manager.advanceElementCombo(t, comboElement, fx.duration, ctx.sourceCreature?.instanceId ?? 0, ctx.sourcePlayer, ctx.originCell, 'combo', ctx.sourceCard?.id ?? ''))
          continue
        }
        const s = new StatusEffect(fx.status_id, fx.duration, fx.stacks, fx.element)
        s.sourceCreatureId = ctx.sourceCreature?.instanceId ?? 0
        s.sourcePlayer = ctx.sourcePlayer
        s.sourceCardId = ctx.sourceCard?.id ?? ''
        t.addStatus(s)
        events.push(event(Ev.STATUS_APPLIED, { creature_id: t.instanceId, status: fx.status_id, label: statusLabel(fx.status_id), duration: fx.duration, stacks: fx.stacks }))
        events.push(...ctx.manager.applyStatusSideEffects(t, fx.status_id, ctx.originCell))
      }
      return events
    },
    describe(fx) {
      const label = statusLabel(fx.status_id)
      if (fx.remove_instead) return `Remove ${label}`
      if (fx.duration < 0) return `Aplica ${label} permanentemente`
      return `Aplica ${label} por ${fx.duration} turno(s)`
    },
  },

  StatModifierEffect: {
    apply(fx, ctx) {
      const events: MatchEvent[] = []
      for (const t of ctx.targets) {
        t.atkBonus += fx.atk_delta
        t.velBonus += fx.vel_delta
        t.rangeBonus += fx.range_delta
        t.noteChange({ kind: 'stat', atk: fx.atk_delta, def: fx.def_delta, vel: fx.vel_delta, range: fx.range_delta, source: sourceOf(ctx) })
        if (fx.def_delta !== 0) {
          t.defBonus += fx.def_delta
          if (fx.def_delta > 0 && fx.def_delta_heals !== false) t.currentDef += fx.def_delta
          else if (fx.def_delta < 0) t.currentDef += fx.def_delta
        }
        events.push(event(Ev.EFFECT_RESOLVED, { effect: 'stat_modifier', creature_id: t.instanceId, atk: fx.atk_delta, def: fx.def_delta, vel: fx.vel_delta, range: fx.range_delta }))
        if (fx.def_delta < 0 && !t.isAlive()) events.push(...ctx.manager.destroyCreature(t, ctx.sourceCreature))
      }
      return events
    },
    describe(fx) {
      const parts: string[] = []
      if (fx.atk_delta) parts.push(`ATK ${signed(fx.atk_delta)}`)
      if (fx.def_delta) parts.push(`DEF ${signed(fx.def_delta)}`)
      if (fx.vel_delta) parts.push(`VEL ${signed(fx.vel_delta)}`)
      if (fx.range_delta) parts.push(`Alcance ${signed(fx.range_delta)}`)
      return parts.length ? parts.join(' ') : 'Sem modificação'
    },
  },

  ClassEffectGrant: {
    apply(fx, ctx) {
      const events: MatchEvent[] = []
      const e: number = fx.class_effect
      for (const t of ctx.targets) {
        if (!t.isAlive()) continue
        if (fx.revoke) {
          if (!t.hasClassEffect(e)) continue
          t.grantedEffects = t.grantedEffects.filter(x => x !== e)
          if (!t.revokedEffects.includes(e)) t.revokedEffects.push(e)
        } else {
          if (t.hasClassEffect(e)) continue
          t.revokedEffects = t.revokedEffects.filter(x => x !== e)
          if (!t.grantedEffects.includes(e)) t.grantedEffects.push(e)
        }
        t.noteChange({ kind: fx.revoke ? 'revoke' : 'grant', effect: e, source: sourceOf(ctx) })
        if (!fx.revoke && e === ClassEffect.PROTECTION) t.protectionCharges = Math.max(t.protectionCharges, 1)
        events.push(event(Ev.EFFECT_RESOLVED, { effect: fx.revoke ? 'class_effect_revoked' : 'class_effect_granted', creature_id: t.instanceId, class_effect: e }))
      }
      return events
    },
    describe: fx => (fx.revoke ? `Remove ${classEffectLabel(fx.class_effect)} do alvo` : `Concede ${classEffectLabel(fx.class_effect)} ao alvo`),
  },

  DestroyEffect: {
    apply(fx, ctx) {
      const events: MatchEvent[] = []
      for (const t of [...ctx.targets]) {
        if (Status.cannotDie(t.statuses)) continue
        events.push(...(fx.banish ? ctx.manager.banishCreature(t) : ctx.manager.destroyCreature(t, ctx.sourceCreature)))
      }
      return events
    },
    describe: fx => (fx.banish ? 'Bane a criatura' : 'Destrói a criatura'),
  },

  DrawEffect: {
    apply(fx, ctx) {
      const who = fx.target_opponent ? ctx.opponentIndex() : ctx.sourcePlayer
      const events: MatchEvent[] = []
      for (let i = 0; i < fx.count; i++) events.push(...ctx.manager.drawCard(who, false))
      return events
    },
    describe: fx => `Compra ${fx.count} carta(s)`,
  },

  DiscardEffect: {
    apply(fx, ctx) {
      const events: MatchEvent[] = []
      const who = fx.target_opponent ? ctx.opponentIndex() : ctx.sourcePlayer
      const player = ctx.state.getPlayer(who)
      for (let i = 0; i < fx.count; i++) {
        if (!player.hand.length) break
        const at = fx.at_random ? ctx.manager.rng.randiRange(0, player.hand.length - 1) : 0
        const [id] = player.hand.splice(at, 1)
        player.graveyard.push(id)
        events.push(event(Ev.CARD_DISCARDED, { player: who, card_id: id, forced: true }))
      }
      return events
    },
    describe: fx => `Faz ${fx.target_opponent ? 'o oponente' : 'você'} descartar ${fx.count} carta(s)`,
  },

  AddCardEffect: {
    apply(fx, ctx) {
      const card = refCard(ctx, fx.card)
      if (!card) return []
      const who = fx.target_opponent ? ctx.opponentIndex() : ctx.sourcePlayer
      const player = ctx.state.getPlayer(who)
      for (let i = 0; i < fx.count; i++) player.hand.push(card.id)
      return [event(Ev.CARD_ADDED, { player: who, card_id: card.id, count: fx.count })]
    },
    describe: (fx, lookup) => `Adiciona ${fx.count} ${(fx.card && lookup(fx.card.$ref)?.display_name) || 'carta'} ${fx.target_opponent ? 'à mão do oponente' : 'à sua mão'}`,
  },

  ElementChangeEffect: {
    apply(fx, ctx) {
      return ctx.targets.map(t => {
        t.elementOverride = fx.element
        t.noteChange({ kind: 'element', element: fx.element, source: sourceOf(ctx) })
        return event(Ev.STATUS_APPLIED, { creature_id: t.instanceId, status: StatusId.NONE, label: EFFECTS.ElementChangeEffect.describe(fx, () => null) })
      })
    },
    describe: fx => `Torna-se do elemento ${elementLabel(fx.element)}`,
  },

  ElementalAttackEffect: {
    apply(fx, ctx) {
      // Correção de regra (RULE_CHANGES #3): no Godot nunca acabava. Vindo de um equipamento,
      // dura enquanto ele estiver na criatura (turnos 0 = sem prazo); senão, 2 turnos do dono.
      const fromEquipment = ctx.sourceCard?.$class === 'EquipmentCard'
      return ctx.targets.map(t => {
        t.attackElement = fx.element
        t.attackElementTurns = fromEquipment ? 0 : Number(fx.duration ?? 2)
        t.attackElementFrom = fromEquipment ? ctx.sourceCard!.id : ''
        t.noteChange({ kind: 'attack_element', element: fx.element, source: sourceOf(ctx) })
        return event(Ev.STATUS_APPLIED, { creature_id: t.instanceId, status: StatusId.NONE, label: EFFECTS.ElementalAttackEffect.describe(fx, () => null) })
      })
    },
    describe: fx => `Ataques causam dano de ${elementLabel(fx.element)}`,
  },

  PolymorphEffect: {
    apply(fx, ctx) {
      const into = refCard(ctx, fx.into)
      if (!isCreature(into)) return []
      const events: MatchEvent[] = []
      const extent = ctx.manager.extentOf(into)
      for (const t of ctx.targets) {
        if (!t.isAlive() || !ctx.state.board.canPlace(t.anchor, extent, t.instanceId)) continue
        const was = t.card
        t.card = into
        ctx.state.board.move(t.instanceId, t.anchor, extent)
        if (!fx.keeps_modifiers) {
          t.atkBonus = 0; t.defBonus = 0; t.velBonus = 0; t.rangeBonus = 0
          t.changes = t.changes.filter(x => x.kind !== 'stat')
          t.dropEquipment()
        }
        t.currentDef = fx.heals_on_change !== false ? t.getMaxDef() : Math.min(t.currentDef, t.getMaxDef())
        events.push(event(Ev.CREATURE_TRANSFORMED, { creature_id: t.instanceId, from_card_id: was.id, into_card_id: into.id, cell: [t.anchor.x, t.anchor.y] }))
      }
      return events
    },
    describe: (fx, lookup) => `Transforma o alvo em ${(fx.into && lookup(fx.into.$ref)?.display_name) || 'outra criatura'}`,
  },

  PushPullEffect: {
    apply(fx, ctx) {
      const events: MatchEvent[] = []
      const board = ctx.state.board
      for (const t of ctx.targets) {
        const away = directionTo(ctx.originCell, t.anchor)
        const step = fx.pull ? { x: -away.x, y: -away.y } : away
        if (step.x === 0 && step.y === 0) continue
        const from = { ...t.anchor }
        let current = { ...t.anchor }
        const extent = t.getExtent()
        let travelled = 0
        for (let i = 0; i < fx.distance; i++) {
          const cand = { x: current.x + step.x, y: current.y + step.y }
          if (!board.canPlace(cand, extent, t.instanceId)) break
          current = cand
          travelled++
        }
        if (!travelled) continue
        const fromFp = t.getFootprint()
        board.move(t.instanceId, current, extent)
        t.anchor = current
        events.push(event(Ev.CREATURE_MOVED, { creature_id: t.instanceId, from: [from.x, from.y], to: [current.x, current.y], steps: travelled, forced: true }))
        // Ameaçador (#24): empurrado ou puxado para dentro da área, leva o ataque automático
        events.push(...ctx.manager.threatEntryAttacks(t, fromFp))
      }
      return events
    },
    describe: fx => `${fx.pull ? 'Puxa' : 'Empurra'} ${fx.distance} casa(s)`,
  },

  ResurrectEffect: {
    apply(fx, ctx) {
      const events: MatchEvent[] = []
      const owner = ctx.state.getPlayer(fx.from_opponent ? ctx.opponentIndex() : ctx.sourcePlayer)
      for (let i = 0; i < fx.count; i++) {
        let index = -1
        for (let g = owner.graveyard.length - 1; g >= 0; g--) {
          const c = ctx.manager.cards.get(owner.graveyard[g])
          if (!c || cardType(c) !== CardType.CREATURE) continue
          if (fx.max_lvl > 0 && c.lvl > fx.max_lvl) continue
          index = g
          break
        }
        if (index < 0) break
        const card = ctx.manager.cards.get(owner.graveyard[index]) as CreatureCardData
        const cell = freeCell(ctx, ctx.manager.extentOf(card), fx.search_radius)
        if (cell.x < 0) break
        owner.graveyard.splice(index, 1)
        events.push(...ctx.manager.summonCreature(ctx.sourcePlayer, card, cell))
      }
      return events
    },
    describe: fx => (fx.max_lvl > 0 ? `Ressuscita ${fx.count} criatura(s) de Nível ${fx.max_lvl} ou inferior` : `Ressuscita ${fx.count} criatura(s)`),
  },

  RevealEffect: {
    apply(fx, ctx) {
      const who = fx.target_opponent ? ctx.opponentIndex() : ctx.sourcePlayer
      const player = ctx.state.getPlayer(who)
      const source = fx.from_deck ? player.deck : player.hand
      if (!source.length) return []
      const shown: string[] = []
      for (let i = 0; i < Math.min(fx.count, source.length); i++) shown.push(source[fx.from_deck ? source.length - 1 - i : i])
      return [event(Ev.CARDS_REVEALED, { player: who, cards: shown, from_deck: fx.from_deck })]
    },
    describe: fx => `Revela ${fx.count} carta(s) ${fx.from_deck ? 'do topo do baralho' : 'da mão'} ${fx.target_opponent ? 'do oponente' : 'sua'}`,
  },

  ShuffleEffect: {
    apply(fx, ctx) {
      const who = fx.target_opponent ? ctx.opponentIndex() : ctx.sourcePlayer
      const player = ctx.state.getPlayer(who)
      let returned = 0
      if (fx.hand_into_deck) {
        returned = player.hand.length
        player.deck.push(...player.hand)
        player.hand = []
      }
      ctx.manager.rng.shuffle(player.deck)
      for (let i = 0; i < returned && player.deck.length; i++) player.hand.push(player.deck.pop()!)
      return [event(Ev.DECK_SHUFFLED, { player: who, deck: player.deck.length, returned })]
    },
    describe: fx => (fx.hand_into_deck ? `Devolve a mão ao baralho ${fx.target_opponent ? 'do oponente' : 'seu'} e embaralha` : `Embaralha o baralho ${fx.target_opponent ? 'do oponente' : 'seu'}`),
  },

  SummonEffect: {
    apply(fx, ctx) {
      const card = refCard(ctx, fx.creature)
      if (!isCreature(card)) return []
      const events: MatchEvent[] = []
      for (let i = 0; i < fx.count; i++) {
        const cell = freeCell(ctx, ctx.manager.extentOf(card), fx.search_radius)
        if (cell.x < 0) break
        events.push(...ctx.manager.summonCreature(ctx.sourcePlayer, card, cell))
      }
      return events
    },
    describe: (fx, lookup) => `Invoca ${fx.count} ${(fx.creature && lookup(fx.creature.$ref)?.display_name) || 'criatura'}`,
  },

  SwapEffect: {
    apply(fx, ctx) {
      let first: CreatureInstance | null = null
      let second: CreatureInstance | null = null
      if (fx.with_source !== false) {
        first = ctx.sourceCreature
        second = ctx.targets.find(t => t !== first && t.isAlive()) ?? null
      } else {
        const alive = ctx.targets.filter(t => t.isAlive())
        first = alive[0] ?? null
        second = alive[1] ?? null
      }
      if (!first || !second || first === second) return []
      const here = { ...first.anchor }, there = { ...second.anchor }
      const board = ctx.state.board
      const firstFp = first.getFootprint(), secondFp = second.getFootprint()
      board.remove(first.instanceId)
      board.remove(second.instanceId)
      if (!board.canPlace(there, first.getExtent()) || !board.canPlace(here, second.getExtent())) {
        board.place(first.instanceId, here, first.getExtent())
        board.place(second.instanceId, there, second.getExtent())
        return []
      }
      board.place(first.instanceId, there, first.getExtent())
      board.place(second.instanceId, here, second.getExtent())
      first.anchor = there
      second.anchor = here
      return [
        event(Ev.CREATURE_SWAPPED, { first_id: first.instanceId, second_id: second.instanceId, first_cell: [there.x, there.y], second_cell: [here.x, here.y] }),
        event(Ev.CREATURE_MOVED, { creature_id: first.instanceId, to: [there.x, there.y], forced: true }),
        event(Ev.CREATURE_MOVED, { creature_id: second.instanceId, to: [here.x, here.y], forced: true }),
        // Ameaçador (#24): trocado para dentro da área, leva o ataque automático
        ...ctx.manager.threatEntryAttacks(first, firstFp),
        ...ctx.manager.threatEntryAttacks(second, secondFp),
      ]
    },
    describe: fx => (fx.with_source !== false ? 'Troca de lugar com o alvo' : 'Troca dois alvos de lugar'),
  },
}

export function applyEffect(fx: CardEffectData, ctx: EffectContext): MatchEvent[] {
  const impl = EFFECTS[fx.$class]
  return impl ? impl.apply(fx as Fx, ctx) : []
}

export function describeEffect(fx: CardEffectData, lookup: (id: string) => CardData | null = () => null): string {
  const impl = EFFECTS[fx.$class]
  return impl ? impl.describe(fx as Fx, lookup) : '?'
}

/** Nome do efeito especial: o display_name, ou os efeitos descritos e juntados. */
export function describeDefinition(def: EffectDefinitionData, lookup: (id: string) => CardData | null = () => null): string {
  if (def.display_name) return def.display_name
  return def.effects.filter((e): e is CardEffectData => !!e).map(e => describeEffect(e, lookup)).join(', ')
}

export const isAuraEffect = (fx: CardEffectData | null) => fx?.$class === 'StatModifierEffect' || fx?.$class === 'ClassEffectGrant'
export { EffectKind }

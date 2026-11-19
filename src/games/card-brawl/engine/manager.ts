// O motor de regras (porte de scripts/core/match_manager.gd).
// Toda mudança de estado passa por submit(ação) → {ok, reason, events}. Determinístico: a mesma
// semente e as mesmas ações produzem a mesma partida.
import { CONFIG, CONFIG_DEFAULTS } from './config'
import { ActionType, CardType, ClassEffect, Element, MatchPhase, Size, StatusId, TargetShape, TriggerType, ELEMENT_STATUS_LADDER } from './enums'
import { Ev, event, failure, hasEffectAim, success, type ActionResult, type MatchAction, type MatchEvent } from './actions'
import { HEIGHT, WIDTH, UNAIMED, cellKey, footprint, footprintReach, isInside, isUnaimed, sameCell } from './board'
import {
  CardRegistry, abilityFits, cardType, equipmentFits, expCost, isCreature, isQuest, isSpell, printedClassEffects, sizeExtent,
} from './cards'
import { CreatureInstance, NO_OVERRIDE, NO_SOURCE, type ChangeSource } from './creature'
import { MatchState, type RegionInstance } from './state'
import { type PlayerState } from './player'
import { Rng } from './rng'
import * as Status from './statuses'
import { STATUS_TABLE, StatusEffect, statusLabel } from './statuses'
import { EffectContext, allCells, blastCells, coneCells, crossCells, directionTo, lineCells, personalCells, resolveTargets, spellAimInRange, squareCells } from './targeting'
import { TriggerBus, type TriggerOpts } from './triggers'
import { applyEffect, isAuraEffect } from './effects'
import { QuestCondition } from './types'
import type {
  AbilityCardData, CardData, CardEffectData, Cell, CreatureCardData, EquipmentCardData, QuestCardData, ScenarioCardData, SpellCardData,
} from './types'

export const DEPLOYMENT_ROWS = CONFIG_DEFAULTS.deployment_rows
export const DISCARD_EXP_REWARD = CONFIG_DEFAULTS.discard_exp_reward

export interface SummonerSkill { id: string; modifier: number; element?: number }

/** Ajustes de um lugar no começo da partida (modo Masmorra). */
export interface SeatExtras {
  /** PV com que entra (o que sobrou da batalha anterior). */
  hp?: number
  maxHp?: number
  /** PV a mais nesta partida (Coração). */
  bonusHp?: number
  /** Energia elemental a mais nesta partida (Cristal). */
  energy?: { element: number; amount: number }[]
}
/** Ajustes da partida inteira (modo Masmorra): por lugar, e um cenário que já começa em jogo. */
export interface MatchExtras {
  seats?: (SeatExtras | null)[]
  scenario?: { card: string; owner: number } | null
}

const cellArr = (c: Cell) => [c.x, c.y]

export class MatchManager {
  state = new MatchState()
  rng: Rng
  triggers: TriggerBus
  private dying = new Set<number>()
  /** Quem quiser acompanhar a partida (interface, registro de ações). */
  listeners: ((e: MatchEvent) => void)[] = []

  constructor(public cards: CardRegistry, seed = 0) {
    this.rng = new Rng(seed)
    this.triggers = new TriggerBus(this, this.state)
  }

  /** Cópia independente para a IA testar lances (com o próprio gerador aleatório). */
  static simulated(source: MatchManager, seed = 0): MatchManager {
    return MatchManager.fromState(source.cards, source.state, seed)
  }

  /** Cópia de um estado com gerador próprio (a IA não enxerga a ordem real do baralho). */
  static fromState(cards: CardRegistry, state: MatchState, seed = 0): MatchManager {
    const sim = new MatchManager(cards, seed)
    sim.state = state.clone()
    sim.triggers = new TriggerBus(sim, sim.state)
    return sim
  }

  extentOf(card: CreatureCardData): number { return sizeExtent(card.size) }

  private publish(events: MatchEvent[]): void {
    for (const e of events) for (const l of this.listeners) l(e)
  }

  // --- início da partida ---------------------------------------------------------------

  startMatch(deckA: string[], deckB: string[], names: string[] = [], skills: (SummonerSkill | null)[] = [], extras: MatchExtras | null = null): ActionResult {
    const events: MatchEvent[] = []
    this.setupPlayer(0, deckA, names[0] ?? 'Invocador 1')
    this.setupPlayer(1, deckB, names[1] ?? 'Invocador 2')
    skills.forEach((s, seat) => { if (s) this.applySummonerSkill(seat, s) })
    if (extras) events.push(...this.applyExtras(extras))
    const first = this.rollInitiative()
    this.state.phase = MatchPhase.PLAYING
    this.state.activePlayer = first
    this.state.turnNumber = 0
    events.push(event(Ev.MATCH_STARTED, {
      first_player: first, rolls: [this.state.players[0].initiativeRoll, this.state.players[1].initiativeRoll], seed: this.rng.seedValue,
    }))
    const opening = this.beginTurn(first)
    events.push(...opening)
    this.publish(events)
    return success(events)
  }

  private setupPlayer(index: number, deck: string[], name: string): void {
    const p = this.state.getPlayer(index)
    p.displayName = name
    p.hp = CONFIG.starting_hp
    p.maxHp = CONFIG.starting_hp
    p.expMax = CONFIG.starting_exp_max
    p.expCurrent = 0
    p.openingDrawsRemaining = CONFIG.starting_hand
    const shuffled = [...deck]
    this.rng.shuffle(shuffled)
    p.deck = shuffled
  }

  applySummonerSkill(seat: number, skill: SummonerSkill): void {
    const p = this.state.getPlayer(seat)
    if (!p || skill.modifier <= 0) return
    switch (skill.id) {
      case 'vitality': p.hp += skill.modifier; p.maxHp = Math.max(p.maxHp, p.hp); break
      case 'agility': p.initiativeBonus = skill.modifier; break
      case 'intelligence': p.expMax += skill.modifier; break
      case 'elemental_focus': p.focusElement = skill.element ?? Element.FIRE; p.focusEnergy = skill.modifier; break
    }
  }

  /**
   * Ajustes de começo de partida do modo Masmorra (docs/MASMORRA.md, seção 9): PV inicial (o que
   * sobrou da batalha anterior), PV e energia a mais (itens guardados) e um cenário já em jogo.
   */
  private applyExtras(extras: MatchExtras): MatchEvent[] {
    extras.seats?.forEach((x, seat) => {
      const p = this.state.getPlayer(seat)
      if (!x || !p) return
      if (x.maxHp !== undefined && x.maxHp > 0) p.maxHp = x.maxHp
      if (x.hp !== undefined && x.hp > 0) p.hp = Math.min(x.hp, p.maxHp)
      if (x.bonusHp) { p.hp += x.bonusHp; p.maxHp = Math.max(p.maxHp, p.hp) }
      for (const e of x.energy ?? []) p.bonusEnergy[e.element] = (p.bonusEnergy[e.element] ?? 0) + e.amount
    })
    const sc = extras.scenario
    const card = sc ? this.cards.get(sc.card) : null
    if (!sc || !card || cardType(card) !== CardType.SCENARIO) return []
    const owner = this.state.getPlayer(sc.owner) ? sc.owner : 1
    this.state.getPlayer(owner).scenarios.push({ card_id: card.id, turns_left: -1 })
    this.state.scenario = { card: card as ScenarioCardData, owner }
    return [event(Ev.EFFECT_RESOLVED, { effect: 'scenario_changed', card_id: card.id, owner }), ...this.placeEnvironment(card as ScenarioCardData, owner)]
  }

  private rollInitiative(): number {
    this.state.phase = MatchPhase.INITIATIVE
    let a = 0, b = 0
    while (a === b) {
      a = this.rng.rollD20() + this.state.players[0].initiativeBonus
      b = this.rng.rollD20() + this.state.players[1].initiativeBonus
    }
    this.state.players[0].initiativeRoll = a
    this.state.players[1].initiativeRoll = b
    return a > b ? 0 : 1
  }

  // --- ações ----------------------------------------------------------------------------

  submit(action: MatchAction): ActionResult {
    if (this.state.isOver()) return failure('match_over')
    if (this.state.phase !== MatchPhase.PLAYING) return failure('match_not_started')
    if (action.type === ActionType.CHOOSE_TARGET) {
      const r = this.handleChooseTarget(action)
      if (r.ok) { this.refreshAuras(); r.events.push(...this.regionEntries()); this.publish(r.events) }
      return r
    }
    if (this.triggers.isAwaitingChoice()) return failure('awaiting_target')
    if (action.playerIndex !== this.state.activePlayer) return failure('not_your_turn')
    const order = this.checkDrawOrder(action)
    if (order) return failure(order)
    if (action.type === ActionType.END_TURN && this.state.getPlayer(action.playerIndex).excessCards() > 0) return failure('must_discard')
    let result: ActionResult
    switch (action.type) {
      case ActionType.PLAY_CARD: result = this.handlePlayCard(action); break
      case ActionType.MOVE: result = this.handleMove(action); break
      case ActionType.ATTACK: result = this.handleAttack(action); break
      case ActionType.ACTIVATE: result = this.handleActivate(action); break
      case ActionType.DRAW: result = this.handleDraw(action); break
      case ActionType.DISCARD: result = this.handleDiscard(action); break
      case ActionType.END_TURN: result = this.handleEndTurn(action); break
      default: result = failure('invalid_action')
    }
    if (result.ok) {
      this.refreshAuras()
      // quem entrou numa região do Ambiente sofre os efeitos dela (e o que mudou recalcula as auras)
      const entries = this.regionEntries()
      if (entries.length) { result.events.push(...entries); this.refreshAuras() }
      this.publish(result.events)
    }
    return result
  }

  /** Mão inicial compra a compra; depois, a primeira ação de cada turno é comprar. */
  private checkDrawOrder(action: MatchAction): string {
    const p = this.state.getPlayer(action.playerIndex)
    if (!p.deck.length) return ''
    if (this.isDealingOpeningHand(action.playerIndex)) return action.type === ActionType.DRAW ? '' : 'must_draw_opening_hand'
    if (action.type === ActionType.DRAW) return p.hasDrawnThisTurn ? 'already_drew_this_turn' : ''
    return p.hasDrawnThisTurn ? '' : 'must_draw_first'
  }

  isDealingOpeningHand(i: number): boolean { return this.state.getPlayer(i).openingDrawsRemaining > 0 }

  // --- turno ----------------------------------------------------------------------------

  private beginTurn(index: number): MatchEvent[] {
    const events: MatchEvent[] = []
    const p = this.state.getPlayer(index)
    this.state.activePlayer = index
    this.state.turnNumber += 1
    p.refreshExp()
    p.hasDrawnThisTurn = false
    events.push(event(Ev.EXP_CHANGED, { player: index, current: p.expCurrent, max: p.expMax }))
    for (const c of this.state.getCreatures(index)) {
      c.beginTurn()
      events.push(...this.applyTurnStartConditions(c))
    }
    // regiões do Ambiente: quem continua dentro sofre os efeitos de novo no começo do turno do dono
    for (const c of this.state.getCreatures(index)) {
      if (!c.isAlive()) continue
      for (const region of this.state.regions) if (c.regions.has(region.id)) events.push(...this.applyRegion(region, c))
    }
    events.push(...this.collectDeaths())
    events.push(event(Ev.TURN_STARTED, { player: index, turn: this.state.turnNumber }))
    events.push(...this.triggers.fire(TriggerType.FOCUS, { owner_index: index }))
    events.push(...this.advanceQuests(index, QuestCondition.TURNS_SURVIVED, 1))
    return events
  }

  private applyTurnStartConditions(c: CreatureInstance): MatchEvent[] {
    const events: MatchEvent[] = []
    this.noteStatusLoss(c, Status.atkLossPerTurn, 'atk')
    this.noteStatusLoss(c, Status.defLossPerTurn, 'def')
    this.noteStatusLoss(c, Status.velLossPerTurn, 'vel')
    c.atkBonus -= Status.atkLossPerTurn(c.statuses)
    c.defBonus -= Status.defLossPerTurn(c.statuses)
    c.velBonus -= Status.velLossPerTurn(c.statuses)
    const damage = Status.damagePerTurn(c.statuses)
    if (damage > 0) {
      const dealt = c.takeDamage(damage)
      events.push(...this.absorbFx(c))
      if (dealt > 0) events.push(event(Ev.CREATURE_DAMAGED, { creature_id: c.instanceId, amount: dealt, current_def: c.currentDef, source: 'condition' }))
      if (!c.isAlive()) events.push(...this.destroyCreature(c, null))
    }
    return events
  }

  private handleEndTurn(action: MatchAction): ActionResult {
    const events: MatchEvent[] = []
    const index = action.playerIndex
    events.push(...this.triggers.fire(TriggerType.REDEMPTION, { owner_index: index }))
    for (const c of this.state.getCreatures(index)) {
      for (const expired of c.tickStatuses()) {
        events.push(event(Ev.STATUS_REMOVED, { creature_id: c.instanceId, status: expired, label: statusLabel(expired), reason: 'expired' }))
        events.push(...this.onStatusRemoved(c, expired))
        this.settleCombo(c, expired)
      }
      // "Ataques causam dano de X" agora tem duração (RULE_CHANGES #3).
      if (c.attackElement !== NO_OVERRIDE && c.attackElementTurns > 0) {
        c.attackElementTurns -= 1
        if (c.attackElementTurns === 0) {
          c.attackElement = NO_OVERRIDE
          events.push(event(Ev.EFFECT_RESOLVED, { effect: 'attack_element_expired', creature_id: c.instanceId }))
        }
      }
    }
    events.push(...this.tickScenarios(index))
    events.push(event(Ev.TURN_ENDED, { player: index }))
    if (!this.state.isOver()) events.push(...this.beginTurn(1 - index))
    return success(events)
  }

  /** RULE_CHANGES #19: o cenário fica até outro substituí-lo; a duração não conta mais. */
  private tickScenarios(index: number): MatchEvent[] {
    const events: MatchEvent[] = []
    if (this.state.scenario) return events
    const p = this.state.getPlayer(index)
    for (let i = p.scenarios.length - 1; i >= 0; i--) {
      const entry = p.scenarios[i]
      if (entry.turns_left < 0) continue
      const left = entry.turns_left - 1
      if (left <= 0) {
        p.graveyard.push(entry.card_id)
        p.scenarios.splice(i, 1)
        events.push(event(Ev.EFFECT_RESOLVED, { effect: 'scenario_expired', card_id: entry.card_id, owner: index }))
      } else entry.turns_left = left
    }
    return events
  }

  // --- compra e descarte ----------------------------------------------------------------

  private handleDraw(action: MatchAction): ActionResult {
    if (!this.state.getPlayer(action.playerIndex).deck.length) return failure('deck_empty')
    return success(this.drawCard(action.playerIndex, !this.isDealingOpeningHand(action.playerIndex)))
  }

  private handleDiscard(action: MatchAction): ActionResult {
    const p = this.state.getPlayer(action.playerIndex)
    const forced = p.excessCards() > 0
    if (!p.discard(action.cardId)) return failure('card_not_in_hand')
    const events = [event(Ev.CARD_DISCARDED, { player: action.playerIndex, card_id: action.cardId, hand_size: p.hand.length, forced })]
    if (!forced) {
      p.gainBonusExp(CONFIG.discard_exp_reward)
      events.push(event(Ev.EXP_CHANGED, { player: action.playerIndex, current: p.expCurrent, max: p.expMax }))
    }
    return success(events)
  }

  /** Compra uma carta. raisesExpMax = a compra do turno (sobe o teto de EXP). */
  drawCard(index: number, raisesExpMax: boolean): MatchEvent[] {
    const events: MatchEvent[] = []
    const p = this.state.getPlayer(index)
    const opening = this.isDealingOpeningHand(index)
    const id = p.draw()
    if (!id) return events
    if (opening) p.openingDrawsRemaining -= 1
    if (raisesExpMax) {
      let gain = 1
      for (const c of this.state.getCreatures(index)) if (c.hasClassEffect(ClassEffect.INSPIRATION)) gain++
      events.push(...this.classFxOf(index, ClassEffect.INSPIRATION))
      p.raiseExpMax(gain)
      p.gainExp(gain)
      p.hasDrawnThisTurn = true
      events.push(event(Ev.EXP_CHANGED, { player: index, current: p.expCurrent, max: p.expMax }))
    }
    events.push(event(Ev.CARD_DRAWN, { player: index, card_id: id, opening_hand: opening }))
    const card = this.cards.get(id)
    if (card?.special_effect && card.special_effect.trigger === TriggerType.TRICK) {
      events.push(...this.triggers.resolveDefinition(card.special_effect, null, index, card))
    }
    events.push(...this.triggers.fire(TriggerType.SLEIGHT, { owner_index: index }))
    events.push(...this.advanceQuests(index, QuestCondition.CARDS_DRAWN, 1))
    return events
  }

  // --- jogar cartas ---------------------------------------------------------------------

  private handlePlayCard(action: MatchAction): ActionResult {
    const p = this.state.getPlayer(action.playerIndex)
    if (!p.hand.includes(action.cardId)) return failure('card_not_in_hand')
    const card = this.cards.get(action.cardId)
    if (!card) return failure('card_not_found')
    let r: ActionResult
    switch (cardType(card)) {
      case CardType.CREATURE: r = this.playCreature(action, p, card as CreatureCardData); break
      case CardType.SPELL: r = this.playSpell(action, p, card as SpellCardData); break
      case CardType.ABILITY: r = this.playAbility(action, p, card as AbilityCardData); break
      case CardType.EQUIPMENT: r = this.playEquipment(action, p, card as EquipmentCardData); break
      case CardType.SCENARIO: r = this.playScenario(p, card as ScenarioCardData); break
      case CardType.QUEST: r = this.playQuest(p, card as QuestCardData); break
      default: r = failure('unsupported_card_type')
    }
    if (r.ok) p.cardsPlayed += 1
    return r
  }

  private playCreature(action: MatchAction, p: PlayerState, card: CreatureCardData): ActionResult {
    const extent = this.extentOf(card)
    if (!isInside(action.cell)) return failure('out_of_bounds')
    if (!this.isInDeploymentZone(p.index, action.cell, extent)) return failure('outside_deployment_zone')
    if (this.inEnemyThreat(p.index, action.cell, extent)) return failure('threatened_cell')
    if (!this.state.board.canPlace(action.cell, extent)) return failure('cell_occupied')
    const cost = this.getSummonCost(p.index, card)
    const events: MatchEvent[] = []
    if (action.payWithHp) {
      if (!this.canPayWithHp(card)) return failure('card_has_no_ritual')
      if (p.hp <= cost) return failure('not_enough_hp')
      p.hp -= cost
      events.push(event(Ev.SUMMONER_DAMAGED, { player: p.index, amount: cost, hp: p.hp }))
    } else {
      if (!p.canAfford(cost)) return failure('not_enough_exp')
      p.spendExp(cost)
    }
    p.removeFromHand(card.id)
    events.push(event(Ev.CARD_PLAYED, { player: p.index, card_id: card.id, cost, cell: cellArr(action.cell) }))
    // Manipulação baixou o custo: as criaturas que baixaram mostram o efeito
    if (cost < expCost(card)) events.push(...this.classFxOf(p.index, ClassEffect.MANIPULATION))
    events.push(event(Ev.EXP_CHANGED, { player: p.index, current: p.expCurrent, max: p.expMax }))
    const summoned = this.summonCreature(p.index, card, action.cell, action.effectCell, action.aimDirection)
    // Ritual: pagou com vida — o efeito aparece logo depois da invocação
    const born = action.payWithHp ? summoned.findIndex(e => e.type === Ev.CREATURE_SUMMONED) : -1
    const creature = born >= 0 ? this.state.getCreature(summoned[born].data.creature_id) : null
    if (creature) summoned.splice(born + 1, 0, this.classFx(creature, ClassEffect.RITUAL))
    events.push(...summoned)
    return success(events)
  }

  private playSpell(action: MatchAction, p: PlayerState, card: SpellCardData): ActionResult {
    const required = this.getSpellCost(p.index, card)
    if (this.state.getSpellEnergy(p.index, card.element) < required) return failure('not_enough_elemental_energy')
    // Alcance (RULE_CHANGES #21): a mira não passa de tantas casas do invocador
    const pattern = card.special_effect?.pattern ?? null
    if (MatchManager.aimCells(action).some(([x, y]) => !spellAimInRange(pattern, p.index, { x, y }))) return failure('spell_out_of_range')
    p.removeFromHand(card.id)
    p.graveyard.push(card.id)
    p.spellsCast += 1
    const aims = MatchManager.aimCells(action)
    const events: MatchEvent[] = [event(Ev.CARD_PLAYED, { player: p.index, card_id: card.id, cost: 0, elemental_energy: required, cell: cellArr(action.cell), cells: aims })]
    if (required < card.elemental_energy_cost) events.push(...this.classFxOf(p.index, ClassEffect.CATALYST))
    if (card.special_effect) {
      events.push(...this.triggers.resolveDefinition(card.special_effect, null, p.index, card, {
        aim_cell: action.cell, aim_cells: aims, aim_direction: cellArr(action.aimDirection),
      }))
    }
    events.push(...this.advanceQuests(p.index, QuestCondition.SPELLS_CAST, 1, card.element))
    events.push(...this.collectDeaths())
    return success(events)
  }

  private playAbility(action: MatchAction, p: PlayerState, card: AbilityCardData): ActionResult {
    const target = this.state.getCreature(action.creatureId)
    if (!target || !target.isAlive()) return failure('creature_not_found')
    if (target.ownerIndex !== p.index) return failure('not_your_creature')
    if (!abilityFits(card, target.card)) return failure('wrong_creature_class')
    const cost = expCost(card)
    if (!p.canAfford(cost)) return failure('not_enough_exp')
    p.spendExp(cost)
    p.removeFromHand(card.id)
    const events: MatchEvent[] = [event(Ev.CARD_PLAYED, { player: p.index, card_id: card.id, cost, creature_id: target.instanceId })]
    if (card.is_persistent) target.abilities.push(card)
    else p.graveyard.push(card.id)
    if (card.special_effect) events.push(...this.triggers.resolveDefinition(card.special_effect, target, p.index, card, this.effectOpts(action, target)))
    events.push(...this.collectDeaths())
    return success(events)
  }

  /**
   * Mira de equipamentos e habilidades. Só vai mira se o jogador mirou: sem ela, uma pessoa é
   * perguntada e os demais usam o padrão da forma (RULE_CHANGES #1). O Godot mandava a casa da
   * própria criatura, que agora contaria como mira escolhida.
   */
  private effectOpts(action: MatchAction, _source: CreatureInstance): TriggerOpts {
    const opts: TriggerOpts = { aim_direction: cellArr(action.aimDirection) }
    if (hasEffectAim(action)) opts.aim_cell = cellArr(action.effectCell)
    return opts
  }

  private playEquipment(action: MatchAction, p: PlayerState, card: EquipmentCardData): ActionResult {
    if (!this.hasEquippableCreature(p.index)) return failure('no_creature_to_equip')
    const target = this.state.getCreature(action.creatureId)
    if (!target || !target.isAlive()) return failure('creature_not_found')
    if (target.ownerIndex !== p.index) return failure('not_your_creature')
    if (!equipmentFits(card, target.card)) return failure('wrong_creature_class')
    const cost = expCost(card)
    if (!p.canAfford(cost)) return failure('not_enough_exp')
    p.spendExp(cost)
    p.removeFromHand(card.id)
    target.equipment.push(card)
    if (card.def_bonus > 0) target.currentDef += card.def_bonus
    const events: MatchEvent[] = [event(Ev.CARD_PLAYED, { player: p.index, card_id: card.id, cost, creature_id: target.instanceId })]
    if (card.special_effect && card.special_effect.trigger === TriggerType.BATTLECRY) {
      events.push(...this.triggers.resolveDefinition(card.special_effect, target, p.index, card, this.effectOpts(action, target)))
    }
    events.push(...this.collectDeaths())
    return success(events)
  }

  /**
   * Cenário (RULE_CHANGES #19): só um em jogo. O novo destrói o atual (de qualquer invocador), com
   * os objetos e as regiões dele, concede energia aos dois invocadores e monta o Ambiente.
   */
  private playScenario(p: PlayerState, card: ScenarioCardData): ActionResult {
    const cost = expCost(card)
    if (!p.canAfford(cost)) return failure('not_enough_exp')
    p.spendExp(cost)
    p.removeFromHand(card.id)
    const events: MatchEvent[] = [event(Ev.CARD_PLAYED, { player: p.index, card_id: card.id, cost })]
    events.push(...this.clearScenario())
    p.scenarios.push({ card_id: card.id, turns_left: -1 })
    this.state.scenario = { card, owner: p.index }
    events.push(event(Ev.EFFECT_RESOLVED, { effect: 'scenario_changed', card_id: card.id, owner: p.index }))
    events.push(...this.placeEnvironment(card, p.index))
    events.push(...this.collectDeaths())
    return success(events)
  }

  /** Tira o cenário em jogo: vai para o cemitério do dono; os objetos e as regiões dele somem. */
  private clearScenario(): MatchEvent[] {
    const events: MatchEvent[] = []
    for (const pl of this.state.players) {
      for (const e of pl.scenarios) {
        pl.graveyard.push(e.card_id)
        events.push(event(Ev.EFFECT_RESOLVED, { effect: 'scenario_expired', card_id: e.card_id, owner: pl.index }))
      }
      pl.scenarios = []
    }
    for (const o of this.state.getObjects()) events.push(...this.removeObject(o, true))
    this.state.regions = []
    for (const c of this.state.creatures.values()) c.regions.clear()
    this.state.scenario = null
    return events
  }

  // --- Ambiente: objetos e regiões (RULE_CHANGES #19) -------------------------------------

  /** Monta o Ambiente do cenário: objetos em casas vazias e regiões onde couberem, ao acaso (rng da partida). */
  private placeEnvironment(card: ScenarioCardData, owner: number): MatchEvent[] {
    const events: MatchEvent[] = []
    const env = card.environment
    if (!env) return events
    for (const [i, def] of (env.objects ?? []).entries()) {
      const objCard = this.objectCard(card, i)
      const extent = sizeExtent(objCard.size)
      for (let n = 0; n < Math.max(0, def.count); n++) {
        const spots: { x: number; y: number }[] = []
        for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) if (this.state.board.canPlace({ x, y }, extent)) spots.push({ x, y })
        if (!spots.length) break
        const at = spots[this.rng.randiRange(0, spots.length - 1)]
        const o = new CreatureInstance(this.state.nextInstanceId(), objCard, -1)
        o.isObject = true
        o.summonedThisTurn = false
        o.anchor = { ...at }
        this.state.board.place(o.instanceId, at, extent)
        this.state.creatures.set(o.instanceId, o)
        events.push(event(Ev.CREATURE_SUMMONED, { creature_id: o.instanceId, card_id: objCard.id, player: -1, cell: cellArr(at), extent, object: true }))
      }
    }
    let regionId = 1
    for (const def of env.regions ?? []) {
      for (let n = 0; n < Math.max(0, def.count); n++) {
        const lo = Math.max(0, Math.min(def.min_radius, def.max_radius)), hi = Math.max(def.min_radius, def.max_radius)
        const radius = this.rng.randiRange(lo, hi)
        const cells = this.regionCells(def.shape, radius)
        if (!cells) continue
        const region: RegionInstance = { id: regionId++, cells: cells.map(cellKey), color: def.color ?? null, effects: def.effects ?? [], cardId: card.id, owner }
        this.state.regions.push(region)
        events.push(event(Ev.EFFECT_RESOLVED, { effect: 'region_placed', region: region.id, cells: cells.map(cellArr), color: region.color, card_id: card.id, owner }))
      }
    }
    return events
  }

  /** Casas de uma região: um lugar (e direção) ao acaso onde o formato caiba inteiro no tabuleiro. */
  private regionCells(shape: number, radius: number): Cell[] | null {
    const r = Math.max(1, radius)
    const dirs = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }]
    const options: Cell[][] = []
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
      const c = { x, y }
      const shapes: Cell[][] = []
      switch (shape) {
        case TargetShape.ALL: if (x === 0 && y === 0) shapes.push(allCells()); break
        case TargetShape.SELF: case TargetShape.SINGLE: shapes.push([c]); break
        case TargetShape.PERSONAL: shapes.push(personalCells(c, r)); break
        case TargetShape.LINE: for (const d of dirs) shapes.push(lineCells(c, d, r)); break
        case TargetShape.CONE: for (const d of dirs) shapes.push(coneCells(c, d, r)); break
        case TargetShape.CROSS: shapes.push(crossCells(c, r)); break
        case TargetShape.SQUARE: shapes.push(squareCells(c, r)); break
        default: shapes.push(blastCells(c, r))
      }
      // só o que cabe inteiro (sem cortar na borda)
      for (const cells of shapes) if (cells.length && cells.every(isInside)) options.push(cells)
    }
    return options.length ? options[this.rng.randiRange(0, options.length - 1)] : null
  }

  /** A carta de um objeto do Ambiente (montada a partir do cenário e registrada na partida). */
  private objectCard(card: ScenarioCardData, index: number): CreatureCardData {
    const id = `${card.id}~obj${index}`
    const def = card.environment!.objects[index]
    const existing = this.cards.get(id) as CreatureCardData | null
    const built: CreatureCardData = {
      $class: 'CreatureCard', id, display_name: def.name || 'Objeto', description: '', art: def.sprite ?? null, lvl: 0,
      special_effect: null, collections: [], rarity: 0, splash_art: null,
      atk: 0, def: Math.max(1, def.hp), vel: 0, size: def.size >= 2 ? Size.LARGE : Size.MEDIUM,
      creature_class: 0, alignment: 0, creature_type: 0, element: card.element, class_effects: [], immune_to: [],
      sprite_frame_count: 1, sprite_frame_size: [16, 16],
      object: { color: def.color ?? null, icon: def.icon ?? null, icon_path: def.icon_path ?? null, scenario: card.id },
    }
    if (!existing || JSON.stringify(existing) !== JSON.stringify(built)) this.cards.add(built)
    return built
  }

  /** Objeto sai do jogo (destruído ou o cenário acabou): sem cemitério, gatilhos nem dano ao invocador. */
  private removeObject(o: CreatureInstance, banished = false): MatchEvent[] {
    if (!this.state.creatures.has(o.instanceId)) return []
    this.state.board.remove(o.instanceId)
    this.state.creatures.delete(o.instanceId)
    return [event(Ev.CREATURE_DIED, { creature_id: o.instanceId, card_id: o.card.id, player: -1, lvl: 0, object: true, banished })]
  }

  /**
   * Quem entrou numa região desde a última conta sofre os efeitos únicos dela (dano, cura,
   * condições). Os de atributo e efeito de classe valem como aura (refreshAuras).
   */
  private regionEntries(): MatchEvent[] {
    const events: MatchEvent[] = []
    if (!this.state.regions.length) return events
    for (const c of this.state.getCreatures()) {
      if (c.isObject || !c.isAlive()) continue
      const inside = this.regionsOf(c)
      for (const id of [...c.regions]) if (!inside.has(id)) c.regions.delete(id)
      for (const region of this.state.regions) {
        if (!inside.has(region.id) || c.regions.has(region.id)) continue
        c.regions.add(region.id)
        events.push(...this.applyRegion(region, c))
      }
    }
    if (events.length) events.push(...this.collectDeaths())
    return events
  }

  /** Regiões em que alguma casa do corpo da criatura está. */
  regionsOf(c: CreatureInstance): Set<number> {
    const keys = new Set(c.getFootprint().map(cellKey))
    const out = new Set<number>()
    for (const r of this.state.regions) if (r.cells.some(k => keys.has(k))) out.add(r.id)
    return out
  }

  /** Os efeitos únicos de uma região numa criatura (os de aura ficam para refreshAuras). */
  private applyRegion(region: RegionInstance, c: CreatureInstance): MatchEvent[] {
    const once = region.effects.filter((fx): fx is CardEffectData => !!fx && !isAuraEffect(fx))
    if (!once.length || !c.isAlive()) return []
    const ctx = new EffectContext(this, this.state)
    ctx.sourcePlayer = region.owner
    ctx.sourceCard = this.cards.get(region.cardId)
    ctx.originCell = { ...c.anchor }
    ctx.aimCell = { ...c.anchor }
    ctx.targets = [c]
    const events: MatchEvent[] = [event(Ev.EFFECT_RESOLVED, { effect: 'region_effect', region: region.id, creature_id: c.instanceId, card_id: region.cardId, owner: region.owner, cells: [cellArr(c.anchor)] })]
    for (const fx of once) events.push(...applyEffect(fx, ctx))
    return events
  }

  private playQuest(p: PlayerState, card: QuestCardData): ActionResult {
    const cost = expCost(card)
    if (!p.canAfford(cost)) return failure('not_enough_exp')
    p.spendExp(cost)
    p.removeFromHand(card.id)
    p.quests.push({ card_id: card.id, progress: 0 })
    return success([event(Ev.CARD_PLAYED, { player: p.index, card_id: card.id, cost })])
  }

  /** Põe uma criatura em campo e dispara Grito de Guerra (dela) e Emboscada (do oponente). */
  summonCreature(index: number, card: CreatureCardData, cell: Cell, aim: Cell = UNAIMED, facing: Cell = { x: 0, y: 0 }): MatchEvent[] {
    const events: MatchEvent[] = []
    const extent = this.extentOf(card)
    if (!this.state.board.canPlace(cell, extent)) return events
    // Ameaçador (#24): ninguém é invocado na área de um Ameaçador inimigo
    if (this.inEnemyThreat(index, cell, extent)) return events
    const c = new CreatureInstance(this.state.nextInstanceId(), card, index)
    c.anchor = { ...cell }
    this.state.board.place(c.instanceId, cell, extent)
    this.state.creatures.set(c.instanceId, c)
    const p = this.state.getPlayer(index)
    p.creatures.push(c.instanceId)
    p.creaturesSummoned += 1
    events.push(event(Ev.CREATURE_SUMMONED, { creature_id: c.instanceId, card_id: card.id, player: index, cell: cellArr(cell), extent }))
    if (c.hasClassEffect(ClassEffect.RESTORE)) events.push(this.classFx(c, ClassEffect.RESTORE), ...this.healSummoner(index, c.getLvl()))
    const battlecry: TriggerOpts = { only_creature_id: c.instanceId }
    if (!isUnaimed(aim)) battlecry.aim_cell = cellArr(aim)
    if (facing.x !== 0 || facing.y !== 0) battlecry.aim_direction = cellArr(facing)
    events.push(...this.triggers.fire(TriggerType.BATTLECRY, battlecry))
    events.push(...this.triggers.fire(TriggerType.AMBUSH, { owner_index: 1 - index, exclude_creature_id: c.instanceId, aim_cell: cellArr(cell) }))
    events.push(...this.advanceQuests(index, QuestCondition.CREATURES_SUMMONED, 1, c.getElement()))
    events.push(...this.collectDeaths())
    return events
  }

  /** Evento de um efeito de classe que agiu (a animação padrão dele toca no token). */
  classFx(c: CreatureInstance, effect: number): MatchEvent {
    return event(Ev.CLASS_EFFECT_TRIGGERED, { creature_id: c.instanceId, effect })
  }
  /** Proteção: o golpe que acabou de ser absorvido. */
  private absorbFx(c: CreatureInstance): MatchEvent[] {
    return c.absorbedLast ? [this.classFx(c, ClassEffect.PROTECTION)] : []
  }
  /** As criaturas do jogador com um efeito de classe, como eventos (Manipulação, Catalisador…). */
  private classFxOf(index: number, effect: number): MatchEvent[] {
    return this.state.getCreatures(index).filter(c => c.hasClassEffect(effect)).map(c => this.classFx(c, effect))
  }

  getSummonCost(index: number, card: CreatureCardData): number {
    let discount = 0
    for (const c of this.state.getCreatures(index)) if (c.hasClassEffect(ClassEffect.MANIPULATION)) discount++
    return Math.max(0, expCost(card) - discount)
  }

  getSpellCost(index: number, card: SpellCardData): number {
    let discount = 0
    for (const c of this.state.getCreatures(index)) if (c.hasClassEffect(ClassEffect.CATALYST)) discount++
    return Math.max(0, card.elemental_energy_cost - discount)
  }

  getPlayCost(index: number, card: CardData): number {
    if (isCreature(card)) return this.getSummonCost(index, card)
    if (isSpell(card)) return this.getSpellCost(index, card)
    return expCost(card)
  }

  canPayWithHp(card: CardData): boolean {
    return isCreature(card) && printedClassEffects(card).includes(ClassEffect.RITUAL)
  }

  hasEquippableCreature(index: number): boolean {
    return this.state.getCreatures(index).some(c => c.isAlive())
  }

  canPlay(index: number, card: CardData | null): boolean {
    if (!card || !this.canPayFor(index, card)) return false
    if (cardType(card) === CardType.EQUIPMENT) return this.hasEquippableCreature(index)
    return true
  }

  canPayFor(index: number, card: CardData): boolean {
    if (isSpell(card)) return this.state.getSpellEnergy(index, card.element) >= this.getSpellCost(index, card)
    return this.state.getPlayer(index).canAfford(this.getPlayCost(index, card))
  }

  /** O corpo em `anchor` toca a área de um Ameaçador inimigo de `index` (não pode ser invocado ali, #24). */
  inEnemyThreat(index: number, anchor: Cell, extent = 1): boolean {
    const blocked = this.state.summonBlockFor(index)
    return blocked.size > 0 && footprint(anchor, extent).some(c => blocked.has(cellKey(c)))
  }

  getDeploymentCells(index: number, extent = 1): Cell[] {
    const out: Cell[] = []
    const blocked = this.state.summonBlockFor(index)
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
      const c = { x, y }
      if (this.isInDeploymentZone(index, c, extent) && this.state.board.canPlace(c, extent) && !footprint(c, extent).some(f => blocked.has(cellKey(f)))) out.push(c)
    }
    return out
  }

  // --- auras ----------------------------------------------------------------------------

  /** Recalcula os efeitos contínuos (cenários, criaturas, equipamentos) depois de cada ação. */
  refreshAuras(): void {
    const previousDef = new Map<number, number>()
    const hadProtection = new Map<number, boolean>()
    for (const c of this.state.creatures.values()) {
      previousDef.set(c.instanceId, c.auraDef)
      hadProtection.set(c.instanceId, c.hasClassEffect(ClassEffect.PROTECTION))
      c.auraAtk = 0; c.auraDef = 0; c.auraVel = 0; c.auraRange = 0
      c.auraGranted = []; c.auraRevoked = []; c.auraSource = null; c.auraChanges = []
    }
    for (const p of this.state.players) for (const e of p.scenarios) this.applyAura(this.cards.get(e.card_id), p.index, null)
    // regiões do Ambiente: atributos e efeitos de classe valem para quem está dentro
    for (const region of this.state.regions) {
      const inside = this.state.getCreatures().filter(c => !c.isObject && this.regionsOf(c).has(region.id))
      for (const fx of region.effects) if (fx && isAuraEffect(fx)) this.applyAuraEffect(fx, inside, { creatureId: 0, cardId: region.cardId, player: region.owner })
    }
    for (const c of this.state.getCreatures()) {
      for (const card of this.auraCardsOf(c)) this.applyAura(card, c.ownerIndex, c)
    }
    for (const c of this.state.creatures.values()) {
      if (hadProtection.get(c.instanceId)) continue
      if (c.hasClassEffect(ClassEffect.PROTECTION)) c.protectionCharges = Math.max(c.protectionCharges, 1)
    }
    for (const c of this.state.creatures.values()) {
      const gained = c.auraDef - (previousDef.get(c.instanceId) ?? 0)
      if (gained > 0) c.currentDef += gained
      c.currentDef = Math.min(c.currentDef, c.getMaxDef())
    }
  }

  /** Cartas de uma criatura que podem irradiar aura: a própria, equipamentos e habilidades persistentes. */
  protected auraCardsOf(c: CreatureInstance): CardData[] {
    return [c.card, ...c.equipment, ...c.abilities]
  }

  private applyAura(card: CardData | null, owner: number, source: CreatureInstance | null): void {
    const def = card?.special_effect
    if (!def || !def.continuous) return
    const ctx = new EffectContext(this, this.state)
    ctx.trigger = def.trigger
    ctx.sourcePlayer = owner
    ctx.sourceCreature = source
    ctx.sourceCard = card
    ctx.originCell = source ? { ...source.anchor } : { x: Math.floor(WIDTH / 2), y: Math.floor(HEIGHT / 2) }
    ctx.aimCell = { ...ctx.originCell }
    resolveTargets(this.state, def.pattern, ctx)
    const auras = def.effects.filter(fx => fx && isAuraEffect(fx))
    for (const fx of auras) this.applyAuraEffect(fx!, ctx.targets, { creatureId: source?.instanceId ?? 0, cardId: card!.id, player: owner })
    // a criatura que emite a aura guarda o elemento da carta e as casas atingidas: no tabuleiro, ela
    // brilha nessa cor e as casas aparecem (Todo o tabuleiro: as casas de quem a aura alcança)
    if (source && auras.length) {
      const cells = new Set(source.auraSource?.cells ?? [])
      if (def.pattern?.shape === TargetShape.ALL || !ctx.targetCells.length) for (const t of ctx.targets) for (const c of t.getFootprint()) cells.add(cellKey(c))
      else for (const c of ctx.targetCells) cells.add(cellKey(c))
      source.auraSource = { element: source.auraSource?.element ?? Number((card as { element?: number }).element ?? 0), cells: [...cells] }
    }
  }

  /** Um efeito de aura (atributo ou efeito de classe) nas criaturas. */
  private applyAuraEffect(fx: CardEffectData, targets: CreatureInstance[], source: ChangeSource = NO_SOURCE): void {
    if (fx.$class === 'StatModifierEffect') {
      for (const t of targets) {
        t.auraAtk += Number(fx.atk_delta ?? 0)
        t.auraDef += Number(fx.def_delta ?? 0)
        t.auraVel += Number(fx.vel_delta ?? 0)
        t.auraRange += Number(fx.range_delta ?? 0)
        t.noteChange({ kind: 'stat', atk: Number(fx.atk_delta ?? 0), def: Number(fx.def_delta ?? 0), vel: Number(fx.vel_delta ?? 0), range: Number(fx.range_delta ?? 0), source }, t.auraChanges)
      }
    } else {
      const e = Number(fx.class_effect)
      for (const t of targets) {
        const list = fx.revoke ? t.auraRevoked : t.auraGranted
        if (!list.includes(e)) list.push(e)
        t.noteChange({ kind: fx.revoke ? 'revoke' : 'grant', effect: e, source }, t.auraChanges)
      }
    }
  }

  /** Perda de atributo causada por condições (por turno, movimento ou golpe), anotada por condição com a origem dela. */
  private noteStatusLoss(c: CreatureInstance, loss: (list: StatusEffect[]) => number, stat: 'atk' | 'def' | 'vel'): void {
    for (const s of c.statuses) {
      const n = loss([s])
      if (n) c.noteChange({ kind: 'stat', [stat]: -n, status: s.id, source: { creatureId: s.sourceCreatureId, cardId: s.sourceCardId, player: s.sourcePlayer } })
    }
  }

  // --- invocador e zonas ----------------------------------------------------------------

  static summonerRow(index: number): number { return index === 0 ? HEIGHT - 1 : 0 }

  static summonerEdge(index: number): Cell[] {
    const row = MatchManager.summonerRow(index)
    return Array.from({ length: WIDTH }, (_, x) => ({ x, y: row }))
  }

  /**
   * O invocador fica fora do tabuleiro, uma casa além da última fileira (a primeira do lado dele).
   * Corpo a corpo (alcance 1) só o atinge parado nessa fileira; à distância, quando o alcance
   * passa dela. RULE_CHANGES #14.
   */
  canReachSummoner(attacker: CreatureInstance | null, target: number): boolean {
    if (!attacker || target === attacker.ownerIndex) return false
    const d = footprintReach(attacker.getFootprint(), MatchManager.summonerEdge(target))
    return d >= 0 && d + 1 <= attacker.getAttackRange()
  }

  /**
   * A fileira mais avançada (em direção ao inimigo) em que o jogador pode invocar: as fileiras de
   * invocação do lado dele (deployment_rows) e, além delas, até a casa da criatura dele que estiver
   * mais longe. RULE_CHANGES #20.
   */
  deploymentFrontRow(index: number): number {
    let front = index === 0 ? HEIGHT - CONFIG.deployment_rows : CONFIG.deployment_rows - 1
    for (const c of this.state.getCreatures(index)) {
      for (const cell of c.getFootprint()) front = index === 0 ? Math.min(front, cell.y) : Math.max(front, cell.y)
    }
    return front
  }

  /** Jogador 0 invoca de baixo até a fileira da frente; jogador 1, de cima até ela. */
  isInDeploymentZone(index: number, anchor: Cell, extent = 1): boolean {
    const front = this.deploymentFrontRow(index)
    for (const c of footprint(anchor, extent)) {
      if (!isInside(c)) return false
      if (index === 0 ? c.y < front : c.y > front) return false
    }
    return true
  }

  // --- movimento ------------------------------------------------------------------------

  private handleMove(action: MatchAction): ActionResult {
    const c = this.state.getCreature(action.creatureId)
    if (!c || !c.isAlive()) return failure('creature_not_found')
    if (c.ownerIndex !== action.playerIndex) return failure('not_your_creature')
    if (!c.canMove()) return failure('creature_cannot_move')
    if (!isInside(action.cell)) return failure('out_of_bounds')
    const extent = c.getExtent()
    const path = this.movePath(c, action.cell)
    if (!path) return failure('unreachable')
    const steps = path.length
    if (!this.respectsFear(c, action.cell)) return failure('frightened')
    const from = { ...c.anchor }
    // Ameaçador (#24): quem anda pela área (passa, para ou anda dentro dela) leva o ataque automático
    const threats = this.threatsAlong(c, path)
    if (!this.state.board.move(c.instanceId, action.cell, extent)) return failure('cell_occupied')
    c.anchor = { ...action.cell }
    c.movesUsed += 1
    c.cellsMovedThisTurn += steps
    const events = [event(Ev.CREATURE_MOVED, { creature_id: c.instanceId, from: cellArr(from), to: cellArr(action.cell), steps, forced: false })]
    this.noteStatusLoss(c, Status.velLossPerMove, 'vel')
    this.noteStatusLoss(c, Status.defLossPerMove, 'def')
    c.velBonus -= Status.velLossPerMove(c.statuses)
    c.defBonus -= Status.defLossPerMove(c.statuses)
    if (!c.isAlive()) events.push(...this.destroyCreature(c, null))
    else events.push(...this.threatAttacks(c, threats))
    return success(events)
  }

  /**
   * O caminho de um movimento (as âncoras passo a passo). Quem leva o golpe do Ameaçador (#24) prefere
   * um caminho que contorne as áreas de ameaça inimigas, quando há um dentro do alcance; senão, o menor.
   */
  movePath(c: CreatureInstance, dest: Cell): Cell[] | null {
    const extent = c.getExtent(), budget = c.getMoveBudget(), fly = this.ignoresBlockers(c)
    if (!MatchState.ignoresThreat(c)) {
      const areas = this.state.summonBlockFor(c.ownerIndex)
      // a área em volta do destino (e da partida) não conta: o destino pode estar nela de propósito
      for (const f of [...footprint(dest, extent), ...c.getFootprint()]) areas.delete(cellKey(f))
      if (areas.size) {
        const around = this.state.board.findPath(c.anchor, dest, extent, budget, c.instanceId, areas, fly)
        if (around) return around
      }
    }
    return this.state.board.findPath(c.anchor, dest, extent, budget, c.instanceId, undefined, fly)
  }

  /** Ameaçadores inimigos cuja área o caminho toca (a casa de partida não conta). Disparada, Furtividade e Invisível: nenhum. */
  threatsAlong(c: CreatureInstance, path: Cell[]): CreatureInstance[] {
    if (c.isObject || MatchState.ignoresThreat(c) || !path.length) return []
    const extent = c.getExtent()
    return this.state.getCreatures().filter(t => t.ownerIndex !== c.ownerIndex && !t.isObject && t.isAlive() && t.hasClassEffect(ClassEffect.THREATENING)
      && path.some(a => MatchState.threatens(t, footprint(a, extent))))
  }

  /** O ataque automático de cada Ameaçador da lista (até a criatura cair). */
  private threatAttacks(mover: CreatureInstance, threats: CreatureInstance[]): MatchEvent[] {
    const events: MatchEvent[] = []
    for (const t of threats) {
      if (!mover.isAlive() || !mover.canBeAttacked() || !t.isAlive() || Status.blocksAbilities(t.statuses)) continue
      events.push(this.classFx(t, ClassEffect.THREATENING), ...this.freeAttack(t, mover))
    }
    return events
  }

  getLegalMoves(creatureId: number): Cell[] {
    const c = this.state.getCreature(creatureId)
    if (!c || !c.canMove()) return []
    const extent = c.getExtent()
    return this.state.board.reachableAnchors(c.anchor, extent, c.getMoveBudget(), c.instanceId, undefined, this.ignoresBlockers(c))
      .filter(a => this.respectsFear(c, a))
  }

  /**
   * Amedrontado/Medo: não pode chegar mais perto de quem causou o medo (RULE_CHANGES #5).
   * Se a origem já saiu de campo, o medo não prende mais nada.
   */
  respectsFear(c: CreatureInstance, anchor: Cell): boolean {
    for (const s of c.statuses) {
      if (!STATUS_TABLE[s.id]?.cannot_approach_source) continue
      const source = this.state.getCreature(s.sourceCreatureId)
      if (!source || !source.isAlive()) continue
      const now = footprintReach(c.getFootprint(), source.getFootprint())
      const then = footprintReach(footprint(anchor, c.getExtent()), source.getFootprint())
      if (then < now) return false
    }
    return true
  }

  /** Voo: atravessa criaturas no caminho (RULE_CHANGES #5). */
  ignoresBlockers(c: CreatureInstance): boolean {
    return c.statuses.some(s => STATUS_TABLE[s.id]?.ignores_blockers)
  }

  /** Encantado: não ataca nem mira efeitos em quem o encantou (RULE_CHANGES #5). */
  isCharmedBy(c: CreatureInstance, target: CreatureInstance): boolean {
    return c.statuses.some(s => STATUS_TABLE[s.id]?.avoids_source && s.sourceCreatureId === target.instanceId)
  }

  // --- ataque ---------------------------------------------------------------------------

  private handleAttack(action: MatchAction): ActionResult {
    const attacker = this.state.getCreature(action.creatureId)
    if (!attacker || !attacker.isAlive()) return failure('creature_not_found')
    if (attacker.ownerIndex !== action.playerIndex) return failure('not_your_creature')
    if (!attacker.canAttack()) return failure('creature_cannot_act')
    if (action.targetPlayerIndex >= 0) return this.attackSummoner(attacker, action.targetPlayerIndex)
    return this.attackCreature(attacker, action.targetCreatureId)
  }

  private static aimCells(action: MatchAction): number[][] {
    const src = action.cells.length ? action.cells : [action.cell]
    return src.map(cellArr)
  }

  /** Defensores do dono que estão ao alcance deste atacante (só esses obrigam). */
  reachableDefenders(attacker: CreatureInstance, owner: number): CreatureInstance[] {
    const reach = attacker.getAttackRange()
    return this.state.getDefenders(owner).filter(g => {
      const d = footprintReach(attacker.getFootprint(), g.getFootprint())
      return d >= 0 && d <= reach
    })
  }

  private attackCreature(attacker: CreatureInstance, targetId: number): ActionResult {
    const defender = this.state.getCreature(targetId)
    if (!defender || !defender.isAlive()) return failure('creature_not_found')
    if (defender.ownerIndex === attacker.ownerIndex) return failure('cannot_attack_ally')
    if (!defender.canBeAttacked()) return failure('target_not_targetable')
    if (this.isCharmedBy(attacker, defender)) return failure('charmed')
    if (!defender.isObject && this.reachableDefenders(attacker, defender.ownerIndex).length && !defender.hasClassEffect(ClassEffect.DEFENDER)) return failure('must_attack_defender')
    const distance = footprintReach(attacker.getFootprint(), defender.getFootprint())
    if (distance < 0 || distance > attacker.getAttackRange()) return failure('out_of_range')

    const events: MatchEvent[] = []
    const damage = attacker.getAtk()
    events.push(event(Ev.CREATURE_ATTACKED, {
      attacker_id: attacker.instanceId, defender_id: defender.instanceId, damage, distance,
      attacker_card_id: attacker.card.id, cell: cellArr(defender.anchor),
    }))
    events.push(...this.triggers.fire(TriggerType.EVASION, MatchManager.reactionAim(defender.instanceId, attacker.anchor)))
    const lethal = Status.diesWhenAttacked(defender.statuses)
    const before = defender.currentDef
    const dealt = defender.takeDamage(damage)
    events.push(...this.absorbFx(defender))
    if (dealt > 0) {
      attacker.hasDealtDamage = true
      this.state.getPlayer(attacker.ownerIndex).damageDealt += dealt
      events.push(event(Ev.CREATURE_DAMAGED, { creature_id: defender.instanceId, amount: dealt, current_def: defender.currentDef, source: 'attack', source_card_id: attacker.card.id }))
      events.push(...this.triggers.fire(TriggerType.DETERMINATION, MatchManager.reactionAim(defender.instanceId, attacker.anchor)))
      events.push(...this.applyElementalAffinity(attacker, defender))
    }
    events.push(...this.applyAttackReactions(attacker, defender))
    events.push(...this.triggers.fire(TriggerType.DISCIPLINE, MatchManager.reactionAim(attacker.instanceId, defender.anchor)))
    if (attacker.hasClassEffect(ClassEffect.CRUSH) && dealt > 0 && !defender.isObject) {
      const excess = dealt - before
      if (excess > 0) events.push(this.classFx(attacker, ClassEffect.CRUSH), ...this.damageSummoner(defender.ownerIndex, excess, attacker.instanceId))
    }
    if (lethal || !defender.isAlive()) events.push(...this.destroyCreature(defender, attacker))
    attacker.actsUsed += 1
    events.push(...this.advanceQuests(attacker.ownerIndex, QuestCondition.DAMAGE_DEALT, dealt, attacker.getAttackElement()))
    events.push(...this.collectDeaths())
    return success(events)
  }

  static reactionAim(creatureId: number, cell: Cell): TriggerOpts {
    return { only_creature_id: creatureId, aim_cell: cellArr(cell) }
  }

  /** O que uma condição faz ao chegar: tirar equipamento, empurrar/puxar, destruir. */
  applyStatusSideEffects(c: CreatureInstance, id: number, sourceCell: Cell): MatchEvent[] {
    const events: MatchEvent[] = []
    const row = STATUS_TABLE[id] ?? {}
    if (row.strips_equipment && c.equipment.length) c.dropEquipment()
    const shove = Status.displacementOnApply(id)
    if (shove !== 0) events.push(...this.shoveCreature(c, sourceCell, shove))
    // Correção de regra (RULE_CHANGES #2): Banir expulsa de verdade, sem cobrar vida nem
    // disparar Sacrifício; no Godot ele caía no mesmo caminho de Destruir.
    if (row.banishes_on_apply) events.push(...this.banishCreature(c))
    else if (row.destroys_on_apply) events.push(...this.destroyCreature(c, null))
    if (row.changes_controller) {
      const status = c.getStatus(id)
      if (status && status.sourcePlayer >= 0) events.push(...this.setController(c, status.sourcePlayer))
    }
    return events
  }

  /**
   * Passa a criatura para outro invocador (Controle Mental, RULE_CHANGES #6). Lembra o dono de
   * verdade para devolver quando a condição acabar; a criatura chega cansada no novo lado.
   */
  setController(c: CreatureInstance, controller: number): MatchEvent[] {
    if (c.ownerIndex === controller || !this.state.creatures.has(c.instanceId)) return []
    const from = c.ownerIndex
    if (c.originalOwner < 0) c.originalOwner = from
    if (controller === c.originalOwner) c.originalOwner = -1
    this.state.getPlayer(from).creatures = this.state.getPlayer(from).creatures.filter(id => id !== c.instanceId)
    this.state.getPlayer(controller).creatures.push(c.instanceId)
    c.ownerIndex = controller
    c.movesUsed = Math.max(c.movesUsed, 99)
    c.actsUsed = Math.max(c.actsUsed, 99)
    return [event(Ev.EFFECT_RESOLVED, { effect: 'controller_changed', creature_id: c.instanceId, from, to: controller })]
  }

  /** Uma condição saiu (expirou ou foi removida): desfaz o que ela tinha mudado. */
  onStatusRemoved(c: CreatureInstance, id: number): MatchEvent[] {
    if (STATUS_TABLE[id]?.changes_controller && c.originalOwner >= 0) return this.setController(c, c.originalOwner)
    return []
  }

  private shoveCreature(c: CreatureInstance, origin: Cell, cells: number): MatchEvent[] {
    const away = directionTo(origin, c.anchor)
    const step = cells > 0 ? away : { x: -away.x, y: -away.y }
    if (step.x === 0 && step.y === 0) return []
    const from = { ...c.anchor }
    let current = { ...from }
    const extent = c.getExtent()
    for (let i = 0; i < Math.abs(cells); i++) {
      const cand = { x: current.x + step.x, y: current.y + step.y }
      if (!this.state.board.canPlace(cand, extent, c.instanceId)) break
      current = cand
    }
    if (sameCell(current, from)) return []
    const fromFp = c.getFootprint()
    this.state.board.remove(c.instanceId)
    this.state.board.place(c.instanceId, current, extent)
    c.anchor = current
    return [event(Ev.CREATURE_MOVED, { creature_id: c.instanceId, from: cellArr(from), to: cellArr(current), steps: Math.abs(cells), forced: true }), ...this.threatEntryAttacks(c, fromFp)]
  }

  /**
   * Ameaçador (RULE_CHANGES #24): quem entra na área de um Ameaçador inimigo (andando, empurrado,
   * puxado ou trocado de lugar) leva um ataque automático dele; Disparada, Furtividade e Invisível não. O ataque
   * não gasta a ação do Ameaçador e não depende do alcance (a área é a casa ao lado).
   */
  threatEntryAttacks(mover: CreatureInstance, from: Cell[]): MatchEvent[] {
    const events: MatchEvent[] = []
    if (mover.isObject || !mover.isAlive() || MatchState.ignoresThreat(mover)) return events
    return this.threatAttacks(mover, this.state.threatsEntered(mover, from, mover.getFootprint()))
  }

  /** Um golpe fora da vez (ataque automático): dano, reações e morte, sem gastar a ação nem pedir alcance. */
  private freeAttack(attacker: CreatureInstance, defender: CreatureInstance): MatchEvent[] {
    const events: MatchEvent[] = []
    const damage = attacker.getAtk()
    events.push(event(Ev.CREATURE_ATTACKED, {
      attacker_id: attacker.instanceId, defender_id: defender.instanceId, damage, distance: 1,
      attacker_card_id: attacker.card.id, cell: cellArr(defender.anchor), free: true,
    }))
    const lethal = Status.diesWhenAttacked(defender.statuses)
    const dealt = defender.takeDamage(damage)
    events.push(...this.absorbFx(defender))
    if (dealt > 0) {
      attacker.hasDealtDamage = true
      this.state.getPlayer(attacker.ownerIndex).damageDealt += dealt
      events.push(event(Ev.CREATURE_DAMAGED, { creature_id: defender.instanceId, amount: dealt, current_def: defender.currentDef, source: 'attack', source_card_id: attacker.card.id }))
      events.push(...this.triggers.fire(TriggerType.DETERMINATION, MatchManager.reactionAim(defender.instanceId, attacker.anchor)))
      events.push(...this.applyElementalAffinity(attacker, defender))
    }
    events.push(...this.applyAttackReactions(attacker, defender))
    if (lethal || !defender.isAlive()) events.push(...this.destroyCreature(defender, attacker))
    events.push(...this.collectDeaths())
    return events
  }

  private applyAttackReactions(attacker: CreatureInstance, defender: CreatureInstance): MatchEvent[] {
    const events: MatchEvent[] = []
    const burn = Status.magicDamageWhenAttacked(defender.statuses)
    if (burn > 0) {
      const dealt = defender.takeDamage(burn)
      events.push(...this.absorbFx(defender))
      if (dealt > 0) events.push(event(Ev.CREATURE_DAMAGED, { creature_id: defender.instanceId, amount: dealt, current_def: defender.currentDef, source: 'condition' }))
    }
    this.noteStatusLoss(defender, Status.atkLossWhenAttacked, 'atk')
    this.noteStatusLoss(defender, Status.defLossWhenAttacked, 'def')
    this.noteStatusLoss(attacker, Status.atkLossPerAttack, 'atk')
    defender.atkBonus -= Status.atkLossWhenAttacked(defender.statuses)
    defender.defBonus -= Status.defLossWhenAttacked(defender.statuses)
    attacker.atkBonus -= Status.atkLossPerAttack(attacker.statuses)
    if (!defender.isAlive()) events.push(...this.destroyCreature(defender, attacker))
    return events
  }

  /** Afinidade Elemental: um degrau da escada de condições do elemento do ataque, por golpe. */
  private applyElementalAffinity(attacker: CreatureInstance, defender: CreatureInstance): MatchEvent[] {
    const events: MatchEvent[] = []
    const lent = attacker.attackElement !== NO_OVERRIDE
    if (!attacker.hasClassEffect(ClassEffect.ELEMENTAL_AFFINITY) && !lent) return events
    if (!defender.isAlive()) return events
    if (!lent) events.push(this.classFx(attacker, ClassEffect.ELEMENTAL_AFFINITY))
    events.push(...this.advanceElementCombo(defender, attacker.getAttackElement(), CONFIG.combo_damage_duration, attacker.instanceId, attacker.ownerIndex, attacker.anchor, 'elemental_affinity'))
    return events
  }

  // --- combo elemental (RULE_CHANGES #17) ------------------------------------------------------
  // Cada elemento tem uma escada de 3 condições (Fogo: Incendiar → Queimadura → Combustão). Todo
  // dano ou condição do elemento sobe um nível, com a duração da sua origem; no teto (3), só renova
  // o último. Quando um nível acaba antes dos de cima, os de cima descem um degrau.

  /** O elemento cujo combo a condição sobe (a escada onde ela está), ou null. Condição que está em
   *  duas escadas (Afogar/Maremoto: Água e Arcano) vai para a que a criatura já tem. */
  comboElementOf(statusId: number, target?: CreatureInstance): number | null {
    const ladders = Object.entries(ELEMENT_STATUS_LADDER).filter(([, l]) => l.includes(statusId)).map(([e]) => Number(e))
    if (!ladders.length) return null
    if (target) for (const e of ladders) if (this.comboLevel(target, e) > 0) return e
    return ladders[0]
  }

  /** Quantos níveis do combo do elemento a criatura tem (0 a 3). */
  comboLevel(c: CreatureInstance, element: number): number {
    const ladder = ELEMENT_STATUS_LADDER[element] ?? []
    let level = 0
    while (level < ladder.length && c.hasStatus(ladder[level])) level++
    return level
  }

  /** Sobe o combo do elemento um nível (com `duration` turnos), até o teto da escada. */
  advanceElementCombo(target: CreatureInstance, element: number, duration: number, sourceCreatureId: number, sourcePlayer: number, origin: Cell, source = 'combo', sourceCardId = ''): MatchEvent[] {
    // objetos não têm condições (nem combo)
    if (target.isObject) return []
    const ladder = ELEMENT_STATUS_LADDER[element]
    if (!ladder || !target.isAlive()) return []
    const level = this.comboLevel(target, element)
    if (level >= ladder.length) {
      // no teto: o último nível só renova a duração (nunca passa de 3)
      const top = target.getStatus(ladder[ladder.length - 1])
      if (top && !top.isPermanent()) top.duration = duration < 0 ? -1 : Math.max(top.duration, duration)
      return []
    }
    const id = ladder[level]
    if (target.isImmuneTo(id)) return []
    const s = new StatusEffect(id, duration)
    s.sourceCreatureId = sourceCreatureId
    s.sourcePlayer = sourcePlayer
    s.sourceCardId = sourceCardId || (this.state.getCreature(sourceCreatureId)?.card.id ?? '')
    target.addStatus(s)
    return [
      event(Ev.STATUS_APPLIED, { creature_id: target.instanceId, status: id, label: statusLabel(id), duration, stacks: 1, combo_level: level + 1, element, source }),
      ...this.applyStatusSideEffects(target, id, origin),
    ]
  }

  /**
   * Um nível do combo saiu (acabou ou foi removido): os de cima descem um degrau, cada um levando o
   * tempo que tinha. Ex.: Incendiar acaba com Queimadura ainda ativa → fica só Incendiar, com o
   * tempo da Queimadura.
   */
  settleCombo(c: CreatureInstance, removedId: number): void {
    for (const [e, ladder] of Object.entries(ELEMENT_STATUS_LADDER)) {
      const at = ladder.indexOf(removedId)
      if (at < 0) continue
      const above = ladder.slice(at + 1).map(id => c.getStatus(id)).filter((s): s is StatusEffect => !!s)
      if (!above.length) continue
      const below = this.comboLevel(c, Number(e))
      if (below !== at) continue
      for (const s of above) c.removeStatus(s.id)
      above.forEach((s, i) => {
        const moved = new StatusEffect(ladder[at + i], s.duration, 1)
        moved.sourceCreatureId = s.sourceCreatureId
        moved.sourcePlayer = s.sourcePlayer
        moved.sourceCardId = s.sourceCardId
        c.addStatus(moved)
      })
    }
  }

  private attackSummoner(attacker: CreatureInstance, target: number): ActionResult {
    if (target === attacker.ownerIndex) return failure('cannot_attack_ally')
    if (!this.canReachSummoner(attacker, target)) return failure('out_of_range')
    if (this.state.getDefenders(target).length) return failure('must_attack_defender')
    const events: MatchEvent[] = []
    const damage = attacker.getAtk()
    attacker.hasDealtDamage = true
    attacker.actsUsed += 1
    events.push(...this.damageSummoner(target, damage, attacker.instanceId, true))
    events.push(...this.advanceQuests(attacker.ownerIndex, QuestCondition.DAMAGE_DEALT, damage, attacker.getAttackElement()))
    return success(events)
  }

  // --- dano, cura e morte ---------------------------------------------------------------

  dealMagicDamage(target: CreatureInstance, amount: number, element: number, sourcePlayer: number, sourceCardId = '', sourceCell: Cell = UNAIMED, combo = true, sourceCreatureId = 0): MatchEvent[] {
    const events: MatchEvent[] = []
    if (target.resistsElement(element)) {
      events.push(event(Ev.CREATURE_DAMAGED, { creature_id: target.instanceId, amount: 0, current_def: target.currentDef, source: 'resisted', element, source_card_id: sourceCardId }))
      return events
    }
    const dealt = target.takeDamage(amount)
    events.push(...this.absorbFx(target))
    if (dealt <= 0) return events
    this.state.getPlayer(sourcePlayer).damageDealt += dealt
    events.push(event(Ev.CREATURE_DAMAGED, { creature_id: target.instanceId, amount: dealt, current_def: target.currentDef, source: 'magic', element, source_card_id: sourceCardId }))
    // dano de elemento sobe o combo dele um nível (RULE_CHANGES #17)
    if (combo && element && target.isAlive()) events.push(...this.advanceElementCombo(target, element, CONFIG.combo_damage_duration, sourceCreatureId, sourcePlayer, isUnaimed(sourceCell) ? target.anchor : sourceCell, 'combo', sourceCardId))
    events.push(...this.triggers.fire(TriggerType.DETERMINATION, MatchManager.reactionAim(target.instanceId, isUnaimed(sourceCell) ? target.anchor : sourceCell)))
    if (!target.isAlive()) events.push(...this.destroyCreature(target, null))
    return events
  }

  damageSummoner(index: number, amount: number, attackerId = 0, direct = false): MatchEvent[] {
    const events: MatchEvent[] = []
    if (amount <= 0 || index < 0) return events
    const p = this.state.getPlayer(index)
    p.hp -= amount
    events.push(event(Ev.SUMMONER_DAMAGED, { player: index, amount, hp: p.hp, attacker_id: attackerId, direct }))
    if (p.isDefeated() && !this.state.isOver()) events.push(...this.endMatch(1 - index))
    return events
  }

  healSummoner(index: number, amount: number): MatchEvent[] {
    if (amount <= 0) return []
    const p = this.state.getPlayer(index)
    // Correção de regra: o teto é a vida máxima do invocador (20, ou mais com a Vitalidade).
    p.hp = Math.min(p.hp + amount, p.maxHp)
    return [event(Ev.SUMMONER_HEALED, { player: index, amount, hp: p.hp })]
  }

  destroyCreature(c: CreatureInstance | null, killer: CreatureInstance | null = null): MatchEvent[] {
    const events: MatchEvent[] = []
    if (!c || this.dying.has(c.instanceId) || !this.state.creatures.has(c.instanceId)) return events
    if (c.isObject) return this.removeObject(c)
    if (Status.cannotDie(c.statuses)) return events
    this.dying.add(c.instanceId)
    events.push(...this.triggers.fire(TriggerType.SACRIFICE, MatchManager.reactionAim(c.instanceId, killer ? killer.anchor : c.anchor)))
    const blast = Status.summonerDamageOnDeath(c.statuses)
    if (blast > 0) events.push(...this.damageSummoner(c.ownerIndex, blast))
    const owner = this.state.getPlayer(c.ownerIndex)
    const lvl = c.getLvl()
    this.state.board.remove(c.instanceId)
    this.state.creatures.delete(c.instanceId)
    owner.creatures = owner.creatures.filter(id => id !== c.instanceId)
    owner.graveyard.push(c.card.id)
    events.push(event(Ev.CREATURE_DIED, { creature_id: c.instanceId, card_id: c.card.id, player: c.ownerIndex, lvl, killer_id: killer ? killer.instanceId : 0 }))
    // o dano ao invocador vem da criatura que morreu (a animação parte de onde ela estava)
    const loss = this.damageSummoner(c.ownerIndex, lvl)
    for (const e of loss) if (e.type === Ev.SUMMONER_DAMAGED) Object.assign(e.data, { death_of: c.instanceId, element: c.getElement(), cell: cellArr(c.anchor), extent: c.getExtent() })
    events.push(...loss)
    if (killer && this.state.creatures.has(killer.instanceId)) {
      this.state.getPlayer(killer.ownerIndex).creaturesKilled += 1
      events.push(...this.triggers.fire(TriggerType.BLOODTHIRSTY, MatchManager.reactionAim(killer.instanceId, c.anchor)))
      events.push(...this.advanceQuests(killer.ownerIndex, QuestCondition.CREATURES_KILLED, 1, c.getElement()))
    }
    this.dying.delete(c.instanceId)
    return events
  }

  banishCreature(c: CreatureInstance | null): MatchEvent[] {
    if (!c || !this.state.creatures.has(c.instanceId)) return []
    this.state.board.remove(c.instanceId)
    this.state.creatures.delete(c.instanceId)
    const owner = this.state.getPlayer(c.ownerIndex)
    owner.creatures = owner.creatures.filter(id => id !== c.instanceId)
    return [event(Ev.CREATURE_DIED, { creature_id: c.instanceId, card_id: c.card.id, player: c.ownerIndex, lvl: 0, banished: true })]
  }

  private collectDeaths(): MatchEvent[] {
    const events: MatchEvent[] = []
    for (const c of [...this.state.creatures.values()]) if (!c.isAlive()) events.push(...this.destroyCreature(c, null))
    return events
  }

  private endMatch(winner: number): MatchEvent[] {
    this.state.phase = MatchPhase.ENDED
    this.state.winner = winner
    return [event(Ev.MATCH_ENDED, { winner })]
  }

  // --- ativar e missões -----------------------------------------------------------------

  private handleActivate(action: MatchAction): ActionResult {
    const c = this.state.getCreature(action.creatureId)
    if (!c || !c.isAlive()) return failure('creature_not_found')
    if (c.ownerIndex !== action.playerIndex) return failure('not_your_creature')
    if (!c.canUseAbilities()) return failure('creature_cannot_act')
    // Só efeitos de ativação manual. As habilidades com outros ativadores agora disparam sozinhas
    // (RULE_CHANGES #4); antes, "Ativar" pegava a primeira habilidade com efeito, fosse qual fosse.
    let def = c.card.special_effect?.trigger === TriggerType.MANUAL ? c.card.special_effect : null
    let source: CardData = c.card
    if (!def) {
      const manual = c.abilities.find(a => a.special_effect?.trigger === TriggerType.MANUAL)
      if (manual) { def = manual.special_effect; source = manual }
    }
    if (!def) return failure('no_activatable_effect')
    c.actsUsed += 1
    const events = this.triggers.resolveDefinition(def, c, c.ownerIndex, source, { aim_cell: cellArr(action.cell) })
    events.push(...this.collectDeaths())
    return success(events)
  }

  /**
   * Avança as missões do jogador. element = elemento do que contou (criatura invocada, vítima,
   * atacante, magia); missões com elemento exigido só contam esse (RULE_CHANGES #8).
   */
  private advanceQuests(index: number, condition: number, amount: number, element = -1): MatchEvent[] {
    const events: MatchEvent[] = []
    if (amount <= 0) return events
    const p = this.state.getPlayer(index)
    for (let i = p.quests.length - 1; i >= 0; i--) {
      const entry = p.quests[i]
      const card = this.cards.get(entry.card_id)
      if (!isQuest(card) || card.condition !== condition) continue
      if (card.restrict_to_element && element !== card.required_element) continue
      entry.progress += amount
      if (entry.progress < card.required_count) continue
      p.quests.splice(i, 1)
      p.graveyard.push(card.id)
      if (card.special_effect) events.push(...this.triggers.resolveDefinition(card.special_effect, null, index, card))
    }
    return events
  }

  private handleChooseTarget(action: MatchAction): ActionResult {
    if (!this.triggers.isAwaitingChoice()) return failure('nothing_to_choose')
    const pending = this.triggers.pendingChoice()!
    if (action.playerIndex !== pending.owner) return failure('not_your_choice')
    const events = this.triggers.provideChoice(action.cell, action.cells ?? [])
    events.push(...this.collectDeaths())
    return success(events)
  }

  pendingTargetChoice() { return this.triggers.pendingChoice() }
}

export { StatusId }

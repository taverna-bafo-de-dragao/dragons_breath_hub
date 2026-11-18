// Ativadores (porte de scripts/effects/trigger_registry.gd e trigger_bus.gd).
// A fila resolve por fase (Compra → Invocação → Batalha → Fim) e ordem dentro da fase;
// Preparação reage ao que acabou de resolver. A tabela vem do Godot (data/constants.json).
import constants from '../data/constants.json'
import { ClassEffect, TriggerType } from './enums'
import { Ev, event, type MatchEvent } from './actions'
import * as Status from './statuses'
import { applyEffect, describeDefinition, isAuraEffect } from './effects'
import { EffectContext, aimCandidates, clampAim, creaturesIn, eligibleAims, isDirectional, needsAim, resolveTargets, summonerAllowed, summonerOfCell } from './targeting'
import type { CreatureInstance } from './creature'
import type { MatchState } from './state'
import type { MatchManager } from './manager'
import type { CardData, Cell, EffectDefinitionData, TargetPatternData } from './types'
import { TargetShape } from './enums'
import { HEIGHT, WIDTH } from './board'

interface TriggerRow {
  phase: number; order: number; persists: boolean; owner_turn_only: boolean
  once_per_turn: boolean; per_creature: boolean; after_cooldown: boolean
}
const RAW = (constants as unknown as {
  TriggerRegistry: { Phase: Record<string, number>; PHASE_ORDER: number[]; PHASE_STRIDE: number; TABLE: Record<string, TriggerRow>; FALLBACK: TriggerRow }
}).TriggerRegistry

export const Phase = RAW.Phase
const TABLE: Record<number, TriggerRow> = Object.fromEntries(Object.entries(RAW.TABLE).map(([k, v]) => [Number(k), v]))

export const triggerEntry = (t: number): TriggerRow => TABLE[t] ?? RAW.FALLBACK
export const phaseOf = (t: number) => triggerEntry(t).phase
export const isSpecial = (t: number) => phaseOf(t) === Phase.SPECIAL
export const ownerTurnOnly = (t: number) => triggerEntry(t).owner_turn_only
export const oncePerTurn = (t: number) => triggerEntry(t).once_per_turn
export const perCreature = (t: number) => triggerEntry(t).per_creature
export const afterCooldown = (t: number) => triggerEntry(t).after_cooldown
export function rank(t: number): number {
  const e = triggerEntry(t)
  let idx = RAW.PHASE_ORDER.indexOf(e.phase)
  if (idx < 0) idx = RAW.PHASE_ORDER.length
  return idx * RAW.PHASE_STRIDE + e.order
}
/** Ativadores que esperam a criatura sair do enjoo de invocação (salvo Iniciativa). */
export function creatureIsReady(c: CreatureInstance | null, t: number): boolean {
  if (!c || !afterCooldown(t)) return true
  if (!c.summonedThisTurn) return true
  return c.hasClassEffect(ClassEffect.INITIATIVE)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type TriggerOpts = Record<string, any>

interface Pending { trigger: number; opts: TriggerOpts }
interface Awaiting {
  definition: EffectDefinitionData; creature: CreatureInstance | null; owner: number; card: CardData | null
  opts: TriggerOpts; origin: Cell; extent: number; cells: Cell[]; phase: number
}

export interface PendingChoice { owner: number; cardId: string; trigger: number; origin: Cell; extent: number; cells: Cell[]; pattern: TargetPatternData | null }

export const MAX_STEPS = 64

function cellFrom(opts: TriggerOpts, key: string, fallback: Cell = { x: 0, y: 0 }): Cell {
  const v = opts[key]
  if (!v) return fallback
  if (Array.isArray(v) && v.length >= 2) return { x: Number(v[0]), y: Number(v[1]) }
  if (typeof v === 'object' && 'x' in v) return { x: v.x, y: v.y }
  return fallback
}

export class TriggerBus {
  /** Lugares controlados por gente: quando um efeito precisa de mira, a partida pergunta. */
  interactiveSeats: number[] = []
  private pending: Pending[] = []
  private draining = false
  private currentPhase = -1
  private spent = new Set<string>()
  private depth = 0
  private awaiting: Awaiting | null = null

  constructor(private manager: MatchManager, private state: MatchState) {}

  rebind(manager: MatchManager, state: MatchState): void { this.manager = manager; this.state = state }

  private spentKey(t: number, owner: number) { return `${this.state.turnNumber}:${t}:${owner}` }

  private turnScopeAllows(t: number, owner: number): boolean {
    if (ownerTurnOnly(t) && owner !== this.state.activePlayer) return false
    if (oncePerTurn(t) && !perCreature(t)) return !this.spent.has(this.spentKey(t, owner))
    return true
  }
  private turnScopeAllowsOwner(t: number, owner: number): boolean {
    return !ownerTurnOnly(t) || owner === this.state.activePlayer
  }

  /** Enfileira um ativador; se ninguém está resolvendo, resolve a fila inteira agora. */
  fire(trigger: number, opts: TriggerOpts = {}): MatchEvent[] {
    if (trigger === TriggerType.NONE) return []
    this.pending.push({ trigger, opts })
    if (this.draining || this.isAwaitingChoice()) return []
    return this.drain()
  }

  private drain(resuming = false): MatchEvent[] {
    const events: MatchEvent[] = []
    this.draining = true
    if (!resuming) this.currentPhase = -1
    let steps = 0
    while (this.pending.length && steps < MAX_STEPS) {
      steps++
      this.depth = steps
      const next = this.pending.splice(this.nextIndex(), 1)[0]
      if (!isSpecial(next.trigger)) this.currentPhase = phaseOf(next.trigger)
      events.push(...this.resolveTrigger(next.trigger, next.opts))
      if (this.isAwaitingChoice()) { this.draining = false; return events }
    }
    this.pending = []
    this.draining = false
    this.currentPhase = -1
    return events
  }

  /** Menor posto primeiro; Preparação entra quando a fila troca de fase ou fica vazia. */
  private nextIndex(): number {
    let best = -1, bestRank = 1 << 30, special = -1
    this.pending.forEach((p, i) => {
      if (isSpecial(p.trigger)) { if (special < 0) special = i; return }
      const r = rank(p.trigger)
      if (r < bestRank) { bestRank = r; best = i }
    })
    if (best < 0) return Math.max(special, 0)
    if (special >= 0 && this.currentPhase >= 0 && phaseOf(this.pending[best].trigger) !== this.currentPhase) return special
    return best
  }

  private resolveTrigger(trigger: number, opts: TriggerOpts): MatchEvent[] {
    const events: MatchEvent[] = []
    if (!this.turnScopeAllows(trigger, this.state.activePlayer)) return events
    if (oncePerTurn(trigger) && !perCreature(trigger)) this.spent.add(this.spentKey(trigger, this.state.activePlayer))
    for (const creature of this.state.getCreatures()) {
      if (!this.passesScope(creature, opts) || !this.cardMayAnswer(creature, trigger)) continue
      const before = events.length
      for (const card of this.cardsOf(creature)) events.push(...this.resolveCard(card, creature, creature.ownerIndex, opts, trigger))
      if (events.length > before && perCreature(trigger)) this.spent.add(this.spentKey(trigger, creature.instanceId))
    }
    events.push(...this.fireScenarios(trigger, opts))
    if (events.length && trigger !== TriggerType.PREPARATION) this.pending.push({ trigger: TriggerType.PREPARATION, opts })
    return events
  }

  /**
   * Cartas de uma criatura que ouvem ativadores: a própria, os equipamentos e as habilidades
   * persistentes que aprendeu (RULE_CHANGES #4: no Godot as habilidades nunca disparavam).
   */
  protected cardsOf(creature: CreatureInstance): CardData[] {
    return [creature.card, ...creature.equipment, ...creature.abilities]
  }

  private cardMayAnswer(c: CreatureInstance, t: number): boolean {
    if (!this.turnScopeAllowsOwner(t, c.ownerIndex)) return false
    if (perCreature(t) && oncePerTurn(t) && this.spent.has(this.spentKey(t, c.instanceId))) return false
    return creatureIsReady(c, t)
  }

  private passesScope(c: CreatureInstance, opts: TriggerOpts): boolean {
    if ('only_creature_id' in opts && c.instanceId !== Number(opts.only_creature_id)) return false
    if ('exclude_creature_id' in opts && c.instanceId === Number(opts.exclude_creature_id)) return false
    if ('owner_index' in opts && c.ownerIndex !== Number(opts.owner_index)) return false
    if (Status.blocksAbilities(c.statuses)) return false
    return true
  }

  private resolveCard(card: CardData, creature: CreatureInstance | null, owner: number, opts: TriggerOpts, trigger: number): MatchEvent[] {
    const def = TriggerBus.triggeredDefinition(card, trigger)
    if (def) return this.resolveDefinition(def, creature, owner, card, opts)
    return TriggerBus.auraOnly(card, trigger) ? this.announceAura(card.special_effect!, creature, owner, card) : []
  }

  /**
   * Efeito Contínuo só de aura (atributos, efeitos de classe) com ativador (RULE_CHANGES #23): a aura
   * vale o tempo todo, mas o ativador ainda anuncia o efeito — a animação toca e os alvos que a aura
   * alcança aparecem —, em vez de a criatura entrar (ou o ativador disparar) sem sinal nenhum.
   */
  static auraOnly(card: CardData | null, trigger: number): boolean {
    const def = card?.special_effect
    return !!def && def.continuous && def.trigger === trigger && def.effects.some(e => e && isAuraEffect(e)) && def.effects.every(e => !e || isAuraEffect(e))
  }

  /** O anúncio da aura: os mesmos alvos que ela atinge (como em refreshAuras), sem aplicar nada. */
  private announceAura(def: EffectDefinitionData, source: CreatureInstance | null, owner: number, card: CardData): MatchEvent[] {
    if (source && Status.blocksAbilities(source.statuses)) return []
    const ctx = new EffectContext(this.manager, this.state)
    ctx.trigger = def.trigger
    ctx.sourcePlayer = owner
    ctx.sourceCreature = source
    ctx.sourceCard = card
    ctx.originCell = source ? { ...source.anchor } : { x: Math.floor(WIDTH / 2), y: Math.floor(HEIGHT / 2) }
    ctx.aimCell = { ...ctx.originCell }
    ctx.aimCells = [ctx.aimCell]
    ctx.originExtent = source ? source.getExtent() : 1
    resolveTargets(this.state, def.pattern, ctx)
    return [event(Ev.EFFECT_RESOLVED, {
      card_id: card.id, trigger: def.trigger, name: describeDefinition(def, id => this.manager.cards.get(id)),
      owner, cells: TriggerBus.cellsOf(ctx), source_id: source?.instanceId ?? 0, hit: ctx.targets.length > 0,
      area: ctx.targetCells.map(c => [c.x, c.y]), aura: true, source_card_id: card.id,
    })]
  }

  /**
   * O que a carta faz quando o ativador dispara. Correção (RULE_CHANGES #22): um efeito Contínuo com
   * ativador mantém o que é aura (atributos, efeitos de classe) o tempo todo, e o resto (comprar,
   * curar, causar dano, aplicar condição…) roda quando o ativador dispara — antes, Contínuo não
   * respondia a ativador nenhum, e esse resto nunca acontecia (Concentração no início do turno, por exemplo).
   */
  static triggeredDefinition(card: CardData | null, trigger: number): EffectDefinitionData | null {
    const def = card?.special_effect
    if (!def || def.trigger !== trigger) return null
    if (!def.continuous) return def
    const effects = def.effects.filter(e => e && !isAuraEffect(e))
    return effects.length ? { ...def, continuous: false, effects } : null
  }

  static cardAnswers(card: CardData | null, trigger: number): boolean {
    const def = card?.special_effect
    if (!def || def.continuous) return false
    return def.trigger === trigger
  }

  private fireScenarios(trigger: number, opts: TriggerOpts): MatchEvent[] {
    const events: MatchEvent[] = []
    for (const player of this.state.players) {
      if ('owner_index' in opts && player.index !== Number(opts.owner_index)) continue
      if (!this.turnScopeAllowsOwner(trigger, player.index)) continue
      for (const entry of player.scenarios) {
        const card = this.manager.cards.get(entry.card_id)
        const def = TriggerBus.triggeredDefinition(card, trigger)
        if (def) events.push(...this.resolveDefinition(def, null, player.index, card, opts))
      }
    }
    return events
  }

  /** Resolve um efeito especial: monta o contexto, escolhe a mira, acha os alvos e aplica. */
  resolveDefinition(def: EffectDefinitionData | null, source: CreatureInstance | null, owner: number, card: CardData | null, opts: TriggerOpts = {}): MatchEvent[] {
    const events: MatchEvent[] = []
    if (!def) return events
    const ctx = new EffectContext(this.manager, this.state)
    ctx.trigger = def.trigger
    ctx.sourcePlayer = owner
    ctx.sourceCreature = source
    ctx.sourceCard = card
    ctx.depth = this.depth
    ctx.originCell = source ? { ...source.anchor } : cellFrom(opts, 'aim_cell')
    ctx.aimCell = cellFrom(opts, 'aim_cell', ctx.originCell)
    for (const entry of (opts.aim_cells ?? []) as number[][]) ctx.aimCells.push({ x: Number(entry[0]), y: Number(entry[1]) })
    if (!ctx.aimCells.length) ctx.aimCells.push(ctx.aimCell)
    const facing = opts.aim_direction as number[] | undefined
    if (Array.isArray(facing) && facing.length === 2) ctx.aimDirection = { x: Number(facing[0]), y: Number(facing[1]) }
    ctx.originExtent = source ? source.getExtent() : 1
    // um golpe sobe um nível: se o efeito aplica uma condição do elemento, o dano dele não sobe outro
    for (const fx of def.effects) {
      if (fx?.$class !== 'ApplyStatusEffect' || fx.remove_instead) continue
      const el = this.manager.comboElementOf(Number(fx.status_id))
      if (el !== null) ctx.comboElements.add(el)
    }
    if (source) {
      // a mira de uma criatura não passa do alcance do efeito (casas a partir do corpo dela)
      ctx.aimCell = clampAim(def.pattern, ctx.originCell, ctx.aimCell, ctx.originExtent)
      ctx.aimCells = ctx.aimCells.map(c => clampAim(def.pattern, ctx.originCell, c, ctx.originExtent))
      // sem mira, Linha/Cone apontam para o lado do inimigo (o jogador 0 começa embaixo)
      const unaimed = !('aim_cell' in opts) && ctx.aimDirection.x === 0 && ctx.aimDirection.y === 0
      if (unaimed && isDirectional(def.pattern)) ctx.aimDirection = owner === 0 ? { x: 0, y: -1 } : { x: 0, y: 1 }
    }

    // Correção de regra (RULE_CHANGES.md #1): uma mira informada é respeitada. O Godot a
    // descartava e escolhia sozinho entre as casas perto da origem, o que perdia o alvo da magia,
    // da Evasão e do Grito de Guerra mirado, e pedia a mira de novo a quem já tinha mirado.
    // Sem mira: um lugar controlado por gente é perguntado; os outros usam o padrão da forma.
    if (needsAim(def.pattern) && !opts.aim_chosen && !('aim_cell' in opts)) {
      if (this.interactiveSeats.includes(owner)) {
        // Correção (RULE_CHANGES #15): área (Linha, Cone, Cruz, Explosão, Quadrado) oferece toda direção
        // ou casa possível, mesmo sem alvo nela; antes só as que atingiam alguém, e sem nenhuma o
        // efeito sumia sem perguntar. Alvo único continua pedindo uma criatura.
        const single = def.pattern?.shape === TargetShape.SINGLE
        const choices = single ? eligibleAims(this.state, def.pattern, ctx) : aimCandidates(def.pattern, ctx.originCell, ctx.originExtent)
        if (!choices.length) return events
        this.awaiting = { definition: def, creature: source, owner, card, opts, origin: ctx.originCell, extent: ctx.originExtent, cells: choices, phase: this.currentPhase }
        return events
      }
    }

    resolveTargets(this.state, def.pattern, ctx)
    const start = events.length
    // Cumulativo: cada casa escolhida é um golpe, e a mesma criatura pode levar vários
    const rounds = TriggerBus.cumulativeRounds(this.state, def, ctx)
    const hits: number[][] = []
    const playerHits: number[] = []
    if (rounds) {
      const players = ctx.targetPlayers
      for (const round of rounds) {
        // quem morreu num golpe anterior não leva os seguintes
        const targets = round.targets.filter(t => t.isAlive())
        ctx.targets = targets
        // o invocador escolhido como alvo leva um golpe por escolha
        ctx.targetPlayers = round.players
        for (const t of targets) hits.push([t.anchor.x, t.anchor.y])
        playerHits.push(...round.players)
        for (const fx of def.effects) if (fx) events.push(...applyEffect(fx, ctx))
      }
      ctx.targetPlayers = players
      ctx.targets = [...new Set(rounds.flatMap(r => r.targets))]
    } else for (const fx of def.effects) if (fx) events.push(...applyEffect(fx, ctx))
    if (card) for (const e of events) e.data.source_card_id = card.id
    // uma área mirada aparece no tabuleiro mesmo quando não atinge ninguém
    if (events.length || (needsAim(def.pattern) && ctx.targetCells.length)) {
      // antes dos resultados (dano, cura, morte, condições): a animação do efeito toca primeiro e
      // só depois o token mostra o que sofreu
      events.splice(start, 0, event(Ev.EFFECT_RESOLVED, {
        card_id: card?.id ?? '', trigger: def.trigger, name: describeDefinition(def, id => this.manager.cards.get(id)),
        owner, cells: TriggerBus.cellsOf(ctx),
        // de onde a animação parte: a criatura que ativou (0 numa magia: o avatar do invocador)
        source_id: ctx.sourceCreature?.instanceId ?? 0,
        // atingiu alguém (cells = os alvos) ou só a área vazia (cells = as casas dela)
        hit: ctx.targets.length > 0,
        // a área escolhida inteira (as animações do tipo Área tocam uma vez sobre ela)
        area: ctx.targetCells.map(c => [c.x, c.y]),
        // invocadores atingidos (efeito que pode atingir o invocador): a animação toca no avatar deles
        // (Cumulativo: um por golpe, com repetição)
        ...((rounds ? playerHits : ctx.targetPlayers).length ? { players: rounds ? playerHits : [...ctx.targetPlayers] } : {}),
        // a casa mirada (Cruz, Explosão, Quadrado): a animação do tipo Área toca centrada nela
        ...(needsAim(def.pattern) && !isDirectional(def.pattern) && def.pattern?.shape !== TargetShape.SINGLE ? { aim: [ctx.aimCell.x, ctx.aimCell.y] } : {}),
        // Cumulativo: um golpe por casa escolhida, com repetição (a animação toca uma vez por golpe)
        ...(rounds ? { hits } : {}),
      }))
    }
    return events
  }

  /**
   * Os golpes de um efeito Cumulativo: uma lista de alvos por casa escolhida (até max_targets
   * casas), na ordem da escolha. null quando o efeito não é Cumulativo ou tem uma casa só.
   */
  private static cumulativeRounds(state: MatchState, def: EffectDefinitionData, ctx: EffectContext): { targets: CreatureInstance[]; players: number[] }[] | null {
    const p = def.pattern
    if (!def.cumulative || p?.shape !== TargetShape.SINGLE || ctx.aimCells.length < 2) return null
    const aims = p.max_targets > 0 ? ctx.aimCells.slice(0, p.max_targets) : ctx.aimCells
    return aims.map(a => {
      const who = summonerOfCell(a)
      if (who >= 0) return { targets: [], players: summonerAllowed(p, who, ctx.sourcePlayer) ? [who] : [] }
      return { targets: creaturesIn(state, [a], p, ctx.sourcePlayer, ctx.sourceCreature), players: [] }
    })
  }

  private static cellsOf(ctx: EffectContext): number[][] {
    const cells = ctx.targets.map(c => [c.anchor.x, c.anchor.y])
    return cells.length ? cells : ctx.targetCells.map(c => [c.x, c.y])
  }

  isAwaitingChoice(): boolean { return this.awaiting !== null }

  pendingChoice(): PendingChoice | null {
    const a = this.awaiting
    if (!a) return null
    return { owner: a.owner, cardId: a.card?.id ?? '', trigger: a.definition.trigger, origin: a.origin, extent: a.extent, cells: [...a.cells], pattern: a.definition.pattern ?? null }
  }

  provideChoice(cell: Cell, cells: Cell[] = []): MatchEvent[] {
    const events: MatchEvent[] = []
    const a = this.awaiting
    if (!a) return events
    this.awaiting = null
    // Alvo Único com mais de um alvo: várias casas escolhidas (só as oferecidas, até max_targets)
    // a casa do invocador vale em qualquer coluna (o avatar dele é clicado, não uma casa)
    const same = (o: Cell, c: Cell) => (o.x === c.x && o.y === c.y) || (summonerOfCell(o) >= 0 && summonerOfCell(o) === summonerOfCell(c))
    const valid = (cells.length ? cells : [cell]).map(c => a.cells.find(o => same(o, c))).filter((c): c is Cell => !!c)
    const p = a.definition.pattern
    const limit = p?.shape === TargetShape.SINGLE && p.max_targets >= 0 ? Math.max(1, p.max_targets) : p?.shape === TargetShape.SINGLE ? Infinity : 1
    const picks = (a.definition.cumulative ? valid : valid.filter((c, i) => valid.findIndex(o => o.x === c.x && o.y === c.y) === i)).slice(0, limit)
    const chosen = picks[0] ?? a.cells[0]
    const opts: TriggerOpts = { ...a.opts, aim_cell: [chosen.x, chosen.y], aim_chosen: true }
    opts.aim_cells = (picks.length ? picks : [chosen]).map(c => [c.x, c.y])
    this.draining = true
    this.currentPhase = a.phase
    events.push(...this.resolveDefinition(a.definition, a.creature, a.owner, a.card, opts))
    this.draining = false
    events.push(...this.drain(true))
    return events
  }
}

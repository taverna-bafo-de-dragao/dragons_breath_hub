// O cérebro do oponente: busca gulosa de um lance sobre um tabuleiro simulado
// (porte de scripts/ai/opponent_ai.gd). Copia a partida, joga cada candidata na cópia, dá nota
// ao resultado e responde a melhor. Nunca mexe na partida real.
import { CONFIG, CONFIG_DEFAULTS } from '../config'
import { ActionType } from '../enums'
import { Action, type MatchAction } from '../actions'
import { cardType, expCost, type CardRegistry } from '../cards'
import { MatchManager } from '../manager'
import { Rng } from '../rng'
import type { MatchState } from '../state'
import { evaluate } from './evaluator'
import { footprintReach } from '../board'
import { generate } from './generator'
import { BALANCED, priorityFor, type Personality } from './personality'

export const MAX_ACTIONS_PER_TURN = CONFIG_DEFAULTS.ai_max_actions_per_turn
export const TYPE_PREFERENCE_SCALE = CONFIG_DEFAULTS.ai_type_preference_scale
export const SCORE_EPSILON = 0.0001
export const SIM_SEED = 20260811
/** Turnos próprios sem mudança no tabuleiro antes de a IA começar a forçar o combate. */
export const STALE_TURNS = CONFIG_DEFAULTS.ai_stale_turns
/** Quanto cada turno parado a mais pesa por casa de distância até o inimigo. */
export const PRESSURE_STEP = CONFIG_DEFAULTS.ai_pressure_step
/** Uma casa de distância vale menos que um ponto de dano: matar o alvo mais próximo não pode piorar a nota. */
export const DISTANCE_SHARE = CONFIG_DEFAULTS.ai_distance_share

export class OpponentAI {
  simSeed = SIM_SEED
  /** Desempata jogadas de mesma nota. Separado do gerador da partida, para não mudar as compras. */
  tieBreaker: Rng
  lastCandidates = 0
  lastScore = 0
  private turnSeen = -1
  private actionsThisTurn = 0
  /**
   * Turnos próprios seguidos em que nada mudou (vida e criaturas dos dois lados). Não existia no
   * Godot: a busca de um lance acha que avançar para o alcance do inimigo piora a posição, e
   * dois oponentes cautelosos passavam a vez para sempre com o tabuleiro cheio.
   */
  staleTurns = 0
  private lastSignature = ''

  constructor(public cards: CardRegistry, public seat = 1, public personality: Personality = BALANCED, tieSeed = 0) {
    this.tieBreaker = new Rng(tieSeed)
  }

  /** A melhor ação a partir de `state`, ou null quando nada vale mais que ficar parado. */
  chooseAction(state: MatchState): MatchAction | null {
    this.lastCandidates = 0
    this.lastScore = 0
    if (state.isOver() || state.activePlayer !== this.seat) return null
    const p = this.personality
    const probe = MatchManager.fromState(this.cards, state, this.simSeed)
    const baseline = this.boardScore(probe.state)
    const candidates = generate(probe, this.seat, p, this.tieBreaker)
    this.lastCandidates = candidates.length

    let best: MatchAction | null = null
    let bestScore = baseline + p.action_threshold
    let ties = 0
    for (const action of candidates) {
      const score = this.scoreOf(state, action)
      if (score > bestScore + SCORE_EPSILON) {
        bestScore = score; best = action; ties = 1
      } else if (best && Math.abs(score - bestScore) <= SCORE_EPSILON) {
        ties++
        if (this.tieBreaker.randiRange(1, ties) === 1) best = action
      }
    }
    this.lastScore = bestScore - baseline
    return best
  }

  /** Nota do tabuleiro depois de `action`, jogada numa cópia só dela. */
  scoreOf(state: MatchState, action: MatchAction): number {
    const sim = MatchManager.fromState(this.cards, state, this.simSeed)
    const r = sim.submit(action)
    if (!r.ok) return -Infinity
    return this.boardScore(sim.state) + this.typePreference(action)
  }

  /** Nota do avaliador, mais a pressão para quebrar um impasse (zero fora dele). */
  boardScore(state: MatchState): number {
    const base = evaluate(state, this.seat, this.personality, this.cards)
    const weight = this.staleTurns >= CONFIG.ai_stale_turns ? (this.staleTurns - CONFIG.ai_stale_turns + 1) * CONFIG.ai_pressure_step : 0
    return weight ? base + weight * pressure(state, this.seat) : base
  }

  private typePreference(action: MatchAction): number {
    if (action.type !== ActionType.PLAY_CARD) return 0
    const card = this.cards.get(action.cardId)
    if (!card) return 0
    return (priorityFor(this.personality, cardType(card)) - 1) * CONFIG.ai_type_preference_scale
  }

  shouldDraw(state: MatchState): boolean {
    if (state.isOver() || state.activePlayer !== this.seat) return false
    const p = state.getPlayer(this.seat)
    if (!p.deck.length) return false
    return p.openingDrawsRemaining > 0 || !p.hasDrawnThisTurn
  }

  /** A carta a jogar fora com a mão cheia: a mais barata das que não dá para jogar. */
  chooseDiscard(state: MatchState): string {
    const p = state.getPlayer(this.seat)
    if (p.excessCards() <= 0) return ''
    const probe = MatchManager.fromState(this.cards, state, this.simSeed)
    let worst = '', worstCost = Infinity, worstPlayable = true
    for (const id of p.hand) {
      const card = this.cards.get(id)
      if (!card) return id
      const playable = probe.canPlay(this.seat, card)
      const cost = expCost(card)
      if (worst === '' || (worstPlayable && !playable) || (playable === worstPlayable && cost < worstCost)) {
        worst = id; worstCost = cost; worstPlayable = playable
      }
    }
    return worst
  }

  /**
   * O próximo passo completo do turno: comprar, agir, descartar o excesso ou passar.
   * É o que o controlador da partida (o OpponentTurn do Godot) fazia em volta de chooseAction.
   */
  nextAction(state: MatchState): MatchAction | null {
    if (state.isOver() || state.activePlayer !== this.seat) return null
    if (state.turnNumber !== this.turnSeen) {
      this.turnSeen = state.turnNumber
      this.actionsThisTurn = 0
      const signature = boardSignature(state)
      this.staleTurns = signature === this.lastSignature ? this.staleTurns + 1 : 0
      this.lastSignature = signature
    }
    if (this.shouldDraw(state)) return Action.draw(this.seat)
    if (this.actionsThisTurn < CONFIG.ai_max_actions_per_turn) {
      const best = this.chooseAction(state)
      if (best) { this.actionsThisTurn++; return best }
    }
    const extra = this.chooseDiscard(state)
    if (extra) return Action.discard(this.seat, extra)
    return Action.endTurn(this.seat)
  }
}

/** O que muda quando há combate: vida dos invocadores e as criaturas com a sua DEF. */
export function boardSignature(state: MatchState): string {
  const parts = state.players.map(p => p.hp)
  const creatures = state.getCreatures().map(c => `${c.instanceId}:${c.ownerIndex}:${c.currentDef}`).sort()
  return parts.join(',') + '|' + creatures.join(',')
}

/**
 * Pressão do impasse (negativa; zero é o máximo): a distância que falta para cada criatura
 * do lugar ter um inimigo ao alcance, mais o que resta de DEF nas criaturas inimigas e de vida
 * no invocador inimigo. Aproximar e trocar golpes passam a valer, mesmo numa troca ruim.
 */
export function pressure(state: MatchState, seat: number): number {
  const enemies = state.getCreatures(1 - seat).filter(e => e.isAlive())
  const front = MatchManager.summonerRow(1 - seat)
  let total = Math.max(0, state.getPlayer(1 - seat).hp)
  for (const e of enemies) total += Math.max(0, e.currentDef)
  for (const c of state.getCreatures(seat)) {
    let nearest = Math.abs(c.anchor.y - front)
    for (const e of enemies) {
      const gap = footprintReach(c.getFootprint(), e.getFootprint())
      if (gap >= 0) nearest = Math.min(nearest, Math.max(0, gap - c.getAttackRange()))
    }
    total += nearest * CONFIG.ai_distance_share
  }
  return -total / CONFIG.ai_creature_unit
}

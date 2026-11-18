// Todo o estado de uma partida (porte de scripts/core/match_state.gd).
import { ClassEffect, Element, MatchPhase, StatusId } from './enums'
import { Board, EMPTY, NEIGHBOURS, add, cellKey, footprintReach, isInside } from './board'
import { PlayerState } from './player'
import type { CreatureInstance } from './creature'
import type { Cell, CardEffectData, ScenarioCardData } from './types'
import { scenarioEnergy } from './cards'

/** Uma região no tabuleiro: as casas dela (chaves), a cor e os efeitos. */
export interface RegionInstance {
  id: number
  cells: number[]
  color: string | null
  effects: (CardEffectData | null)[]
  cardId: string
  owner: number
}

export class MatchState {
  phase: number = MatchPhase.SETUP
  players: PlayerState[] = [new PlayerState(0), new PlayerState(1)]
  board = new Board()
  /** id → criatura. A ordem de inserção (ordem de invocação) decide a ordem dos gatilhos. */
  creatures = new Map<number, CreatureInstance>()
  activePlayer = 0
  turnNumber = 0
  winner = -1
  nextId = 1
  /** O cenário em jogo (só um por vez, RULE_CHANGES #19) e quem o jogou. */
  scenario: { card: ScenarioCardData; owner: number } | null = null
  /** Regiões do Ambiente do cenário em jogo. */
  regions: RegionInstance[] = []

  getPlayer(i: number): PlayerState { return this.players[i] }
  getActivePlayer(): PlayerState { return this.players[this.activePlayer] }
  getOpponent(i: number): PlayerState { return this.players[1 - i] }

  nextInstanceId(): number { return this.nextId++ }

  getCreature(id: number): CreatureInstance | null { return this.creatures.get(id) ?? null }

  getCreatureAt(c: Cell): CreatureInstance | null {
    const id = this.board.getOccupant(c)
    return id === EMPTY ? null : this.getCreature(id)
  }

  /** Criaturas vivas, opcionalmente de um dono, na ordem de invocação. */
  getCreatures(owner = -1): CreatureInstance[] {
    const out: CreatureInstance[] = []
    for (const c of this.creatures.values()) {
      if (!c.isAlive()) continue
      if (owner >= 0 && c.ownerIndex !== owner) continue
      // objetos do Ambiente não são criaturas de ninguém (getObjects)
      if (c.isObject && owner >= 0) continue
      out.push(c)
    }
    return out
  }

  /** Energia Elemental: criaturas aliadas do elemento + o Foco Elemental do invocador. */
  /** Energia Elemental do elemento: o que cada criatura em campo concede nele (#18), mais o Foco. */
  getElementalEnergy(owner: number, element: number): number {
    let count = 0
    for (const c of this.getCreatures(owner)) count += c.getEnergyGrants().get(element) ?? 0
    const p = this.getPlayer(owner)
    if (p && p.focusElement === element) count += p.focusEnergy
    if (p) count += p.bonusEnergy[element] ?? 0
    // o cenário em jogo concede energia aos dois invocadores (RULE_CHANGES #19)
    if (this.scenario) count += scenarioEnergy(this.scenario.card).get(element) ?? 0
    return count
  }

  /** A energia que paga uma magia do elemento: a dele mais a Arcana, que vale para qualquer magia elemental (#18). */
  getSpellEnergy(owner: number, element: number): number {
    const own = this.getElementalEnergy(owner, element)
    if (element === Element.NONE || element === Element.ARCANE) return own
    return own + this.getElementalEnergy(owner, Element.ARCANE)
  }

  /** As casas em volta do corpo de uma criatura (só para mostrar a área de ameaça). */
  static threatArea(c: CreatureInstance): Cell[] {
    const seen = new Set<number>()
    const out: Cell[] = []
    for (const cell of c.getFootprint()) for (const d of NEIGHBOURS) {
      const n = add(cell, d)
      if (isInside(n) && !seen.has(cellKey(n))) { seen.add(cellKey(n)); out.push(n) }
    }
    return out
  }

  /** Uma criatura Ameaçadora ameaça um corpo a distância 1 (diagonal conta). */
  static threatens(c: CreatureInstance, fp: Cell[]): boolean {
    if (!c.hasClassEffect(ClassEffect.THREATENING)) return false
    return footprintReach(c.getFootprint(), fp) === 1
  }

  getThreatCellsFor(owner: number): Set<number> {
    const out = new Set<number>()
    for (const c of this.getCreatures()) {
      if (c.ownerIndex === owner || !c.hasClassEffect(ClassEffect.THREATENING)) continue
      for (const cell of MatchState.threatArea(c)) out.add(cellKey(cell))
    }
    return out
  }

  getThreatenersOf(mover: CreatureInstance, fp: Cell[]): CreatureInstance[] {
    return this.getCreatures().filter(c => c.ownerIndex !== mover.ownerIndex && MatchState.threatens(c, fp))
  }

  static ignoresThreat(c: CreatureInstance): boolean {
    return c.hasClassEffect(ClassEffect.DASH) || c.hasClassEffect(ClassEffect.STEALTH) || c.hasStatus(StatusId.INVISIBLE)
  }

  /**
   * Ameaçador (RULE_CHANGES #24): ninguém entra nem sai da área por conta própria. As casas em volta de
   * um Ameaçador inimigo ficam fechadas para quem ainda não está ao lado dele — o caminho não passa por
   * elas nem termina nelas. Quem já está na área só anda dentro dela (canStandAt). Quem ignora a ameaça
   * (Disparada, Furtividade, Invisível) entra e sai, mas leva o ataque automático ao entrar; quem é
   * invocado, empurrado, puxado ou trocado de lugar para dentro também leva (MatchManager).
   */
  threatBlockFor(mover: CreatureInstance): Set<number> {
    const out = new Set<number>()
    if (MatchState.ignoresThreat(mover)) return out
    const here = mover.getFootprint()
    for (const c of this.getCreatures()) {
      if (c.ownerIndex === mover.ownerIndex || c.isObject || !c.hasClassEffect(ClassEffect.THREATENING) || MatchState.threatens(c, here)) continue
      for (const cell of MatchState.threatArea(c)) out.add(cellKey(cell))
    }
    return out
  }

  /** Por que o destino é recusado: 'enter' (área nova), 'leave' (sai da área em que está) ou '' (pode). */
  threatRefusal(mover: CreatureInstance, fp: Cell[]): '' | 'enter' | 'leave' {
    if (MatchState.ignoresThreat(mover)) return ''
    for (const t of this.getThreatenersOf(mover, mover.getFootprint())) if (!MatchState.threatens(t, fp)) return 'leave'
    const blocked = this.threatBlockFor(mover)
    return fp.some(c => blocked.has(cellKey(c))) ? 'enter' : ''
  }
  /** O destino não entra numa área nova nem sai da área em que a criatura está. */
  canStandAt(mover: CreatureInstance, fp: Cell[]): boolean { return this.threatRefusal(mover, fp) === '' }

  /** Ameaçadores inimigos que ameaçam o corpo em `fp` e não ameaçavam em `from` (quem a criatura "entrou"). */
  threatsEntered(mover: CreatureInstance, from: Cell[], fp: Cell[]): CreatureInstance[] {
    const before = new Set(this.getThreatenersOf(mover, from).map(t => t.instanceId))
    return this.getThreatenersOf(mover, fp).filter(t => !before.has(t.instanceId) && !t.isObject && t.isAlive())
  }

  /** Defensores atacáveis de um dono. */
  /** Objetos do Ambiente em jogo. */
  getObjects(): CreatureInstance[] { return this.getCreatures().filter(c => c.isObject) }

  getDefenders(owner: number): CreatureInstance[] {
    if (owner < 0) return []
    return this.getCreatures(owner).filter(c => c.hasClassEffect(ClassEffect.DEFENDER) && c.canBeAttacked())
  }

  isOver(): boolean { return this.phase === MatchPhase.ENDED }

  clone(): MatchState {
    const s = new MatchState()
    s.phase = this.phase
    s.activePlayer = this.activePlayer
    s.turnNumber = this.turnNumber
    s.winner = this.winner
    s.nextId = this.nextId
    s.players = this.players.map(p => p.clone())
    s.board = this.board.clone()
    s.creatures = new Map([...this.creatures].map(([id, c]) => [id, c.clone()]))
    s.scenario = this.scenario ? { ...this.scenario } : null
    s.regions = this.regions.map(r => ({ ...r }))
    return s
  }
}

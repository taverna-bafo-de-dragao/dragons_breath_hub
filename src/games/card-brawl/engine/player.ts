// Um invocador (porte de scripts/core/player_state.gd).
import { CONFIG, CONFIG_DEFAULTS } from './config'
import { Element } from './enums'

export const STARTING_HP = CONFIG_DEFAULTS.starting_hp
export const STARTING_HAND = CONFIG_DEFAULTS.starting_hand
export const STARTING_EXP_MAX = CONFIG_DEFAULTS.starting_exp_max
export const MAX_HAND_SIZE = CONFIG_DEFAULTS.max_hand_size

export interface ScenarioEntry { card_id: string; turns_left: number }
export interface QuestEntry { card_id: string; progress: number }

export class PlayerState {
  displayName = 'Viajante'
  hp = CONFIG.starting_hp
  /** Vida máxima: 20, ou mais com a Vitalidade (a cura respeita este teto). */
  maxHp = CONFIG.starting_hp
  expCurrent = 0
  expMax = CONFIG.starting_exp_max
  /** O topo do baralho é o FIM do array (draw faz pop). */
  deck: string[] = []
  hand: string[] = []
  graveyard: string[] = []
  creatures: number[] = []
  scenarios: ScenarioEntry[] = []
  quests: QuestEntry[] = []
  initiativeRoll = 0
  hasDrawnThisTurn = false
  openingDrawsRemaining = 0
  // contadores para missões e placar
  creaturesSummoned = 0
  creaturesKilled = 0
  damageDealt = 0
  cardsDrawn = 0
  spellsCast = 0
  cardsPlayed = 0
  // habilidades do invocador
  initiativeBonus = 0
  focusEnergy = 0
  focusElement: number = Element.NONE
  /** Energia elemental a mais nesta partida (Cristais da Masmorra): elemento → quantidade. */
  bonusEnergy: Record<number, number> = {}

  constructor(public index = 0, name = '') {
    if (name) this.displayName = name
  }

  isDefeated(): boolean { return this.hp <= 0 }
  refreshExp(): void { this.expCurrent = this.expMax }
  raiseExpMax(amount = 1): void { this.expMax += amount }
  /** EXP do turno, limitada ao teto. */
  gainExp(amount: number): void { this.expCurrent = Math.min(this.expCurrent + amount, this.expMax) }
  /** EXP extra (descarte voluntário): pode passar do teto até o próximo turno. */
  gainBonusExp(amount: number): void { this.expCurrent += amount }
  canAfford(cost: number): boolean { return this.expCurrent >= cost }
  spendExp(cost: number): boolean {
    if (!this.canAfford(cost)) return false
    this.expCurrent -= cost
    return true
  }

  draw(): string {
    const id = this.deck.pop()
    if (id === undefined) return ''
    this.hand.push(id)
    this.cardsDrawn += 1
    return id
  }

  discard(id: string): boolean {
    const i = this.hand.indexOf(id)
    if (i < 0) return false
    this.hand.splice(i, 1)
    this.graveyard.push(id)
    return true
  }

  excessCards(): number { return Math.max(0, this.hand.length - CONFIG.max_hand_size) }

  removeFromHand(id: string): boolean {
    const i = this.hand.indexOf(id)
    if (i < 0) return false
    this.hand.splice(i, 1)
    return true
  }

  clone(): PlayerState {
    const c = new PlayerState(this.index, this.displayName)
    Object.assign(c, this)
    c.deck = [...this.deck]
    c.hand = [...this.hand]
    c.graveyard = [...this.graveyard]
    c.creatures = [...this.creatures]
    c.scenarios = this.scenarios.map(s => ({ ...s }))
    c.quests = this.quests.map(q => ({ ...q }))
    c.bonusEnergy = { ...this.bonusEnergy }
    return c
  }
}

// Progresso do jogador: moedas, coleção, nível de conta, habilidades e baralhos salvos
// (porte de player_progress.gd e deck_storage.gd). Sem DOM: guarda num KeyValueStore, que na
// interface é o localStorage e nos testes, um Map.
import { CONFIG, CONFIG_DEFAULTS } from '../config'
import { Element, Rarity } from '../enums'
import type { CardRegistry } from '../cards'
import { levelFor, levelProgress, levelsGained, skillById, skillProgress, totalFor, type SkillProgress, type SummonerSkill } from './levels'

export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export const PROGRESS_KEY = 'card-brawl/progress'
export const DECKS_KEY = 'card-brawl/decks'
export const SAVE_VERSION = 2
export const STARTING_COINS = CONFIG_DEFAULTS.starting_coins
export const DEFAULT_NAME = 'Viajante'
/** A carta que toda conta nova ganha e usa como avatar: o viajante da Taverna (docs/LORE.md). */
export const STARTING_AVATAR = 'adventurous_adolescent'
export const MAX_NAME_LENGTH = 20
export const DECK_SIZE = CONFIG_DEFAULTS.deck_size
export const STARTER_DECK_NAME = 'Baralho Inicial'
export const MINIMUM_COLLECTION = CONFIG.deck_size

export const SALE_VALUE: Record<number, number> = {
  [Rarity.COMMON]: 5, [Rarity.UNCOMMON]: 20, [Rarity.RARE]: 50, [Rarity.VERY_RARE]: 200, [Rarity.LEGENDARY]: 800,
}

/** EXP de conta de um perfil novo: a que leva ao nível inicial. */
export const startingExp = (): number => totalFor(Math.max(1, Math.min(CONFIG.starting_level, CONFIG.max_account_level)))

export class MemoryStore implements KeyValueStore {
  data = new Map<string, string>()
  getItem(k: string) { return this.data.get(k) ?? null }
  setItem(k: string, v: string) { this.data.set(k, v) }
  removeItem(k: string) { this.data.delete(k) }
}

export class PlayerProgress {
  /** Um perfil novo começa no nível inicial (Mestre › Configurações), com a EXP dele. */
  accountExp = startingExp()
  displayName = DEFAULT_NAME
  /** Carta cujo sprite é o avatar do jogador ('' = a primeira criatura da coleção que tiver sprite). */
  avatar = ''
  skillMastery: Record<string, number> = {}
  equippedSkill = ''
  focusElement: number = Element.FIRE
  coins = CONFIG.starting_coins
  collection: Record<string, number> = {}
  packsSinceLegendary = 0
  decks: Record<string, string[]> = {}
  /** Muda a cada alteração (a interface Vue observa isto). */
  revision = 0

  constructor(public cards: CardRegistry, public starterDeck: string[], public store: KeyValueStore = new MemoryStore()) {}

  // --- coleção ----------------------------------------------------------------------------

  countOf(id: string): number { return this.collection[id] ?? 0 }
  owns(id: string): boolean { return this.countOf(id) > 0 }
  totalCards(): number { return Object.values(this.collection).reduce((a, b) => a + b, 0) }
  distinctCards(): number { return Object.keys(this.collection).length }

  addCard(id: string, copies = 1): void {
    if (copies <= 0) return
    this.collection[id] = this.countOf(id) + copies
    this.touch()
  }
  addCards(ids: string[]): void {
    for (const id of ids) this.collection[id] = this.countOf(id) + 1
    if (ids.length) this.touch()
  }

  saleValue(id: string): number {
    const c = this.cards.get(id)
    return c ? SALE_VALUE[c.rarity] ?? 0 : 0
  }
  /** Vender nunca deixa a coleção abaixo de um baralho legal. */
  canSell(id: string): boolean { return this.owns(id) && this.totalCards() > MINIMUM_COLLECTION }

  sellCard(id: string): number {
    if (!this.canSell(id)) return 0
    const paid = this.saleValue(id)
    const left = this.countOf(id) - 1
    if (left <= 0) delete this.collection[id]
    else this.collection[id] = left
    this.coins += paid
    this.touch()
    this.save()
    return paid
  }

  // --- moedas -----------------------------------------------------------------------------

  canAfford(price: number): boolean { return this.coins >= price }
  spend(price: number): boolean {
    if (price < 0 || !this.canAfford(price)) return false
    this.coins -= price
    this.touch()
    return true
  }
  earn(amount: number): void {
    if (amount <= 0) return
    this.coins += amount
    this.touch()
  }

  // --- nível de conta e habilidades --------------------------------------------------------

  accountLevel(): number { return levelFor(this.accountExp) }
  accountProgress() { return levelProgress(this.accountExp) }

  earnAccountExp(amount: number): number[] {
    if (amount <= 0) return []
    const before = this.accountExp
    this.accountExp += amount
    this.touch()
    return levelsGained(before, this.accountExp)
  }

  masteryOf(id: string): number { return this.skillMastery[id] ?? 0 }
  skillProgress(id: string): SkillProgress { return skillProgress(skillById(id), this.masteryOf(id)) }
  skillIsUnlocked(id: string): boolean {
    const s = skillById(id)
    return !!s && s.required_account_level <= this.accountLevel()
  }

  /** Soma maestria e responde quantos graus subiu. */
  earnMastery(id: string, amount: number): number {
    if (!id || amount <= 0) return 0
    const before = this.skillProgress(id).tier
    this.skillMastery[id] = this.masteryOf(id) + amount
    this.touch()
    return this.skillProgress(id).tier - before
  }

  equipSkill(id: string): boolean {
    if (id && !this.skillIsUnlocked(id)) return false
    this.equippedSkill = id
    this.touch()
    this.save()
    return true
  }

  setFocusElement(element: number): void {
    this.focusElement = element
    this.touch()
    this.save()
  }

  /** A habilidade que entra na próxima partida, ou null. */
  loadout(): SummonerSkill | null {
    const id = this.equippedSkill
    if (!id || !this.skillIsUnlocked(id)) return null
    return { id, modifier: this.skillProgress(id).modifier, element: this.focusElement }
  }

  setAvatar(cardId: string): void {
    this.avatar = cardId && this.countOf(cardId) > 0 ? cardId : ''
    this.touch()
    this.save()
  }

  rename(name: string): void {
    const clean = name.trim()
    this.displayName = (clean || DEFAULT_NAME).slice(0, MAX_NAME_LENGTH)
    this.touch()
    this.save()
  }

  // --- baralhos ---------------------------------------------------------------------------

  /** Regras do baralho: exatamente 20 cartas conhecidas. */
  validateDeck(ids: string[]): string[] {
    const errors: string[] = []
    if (ids.length !== CONFIG.deck_size) errors.push(`O baralho deve ter exatamente ${CONFIG.deck_size} cartas (tem ${ids.length}).`)
    for (const id of ids) if (!this.cards.get(id)) errors.push(`Carta desconhecida: ${id}`)
    return errors
  }

  /** Regras do baralho mais a coleção: não dá para pedir mais cópias do que se tem. */
  validateOwned(ids: string[]): string[] {
    const errors = this.validateDeck(ids)
    const wanted = new Map<string, number>()
    for (const id of ids) if (this.cards.get(id)) wanted.set(id, (wanted.get(id) ?? 0) + 1)
    for (const [id, n] of wanted) {
      const owned = this.countOf(id)
      if (n > owned) errors.push(`Você tem ${owned} cópia(s) de ${this.cards.get(id)!.display_name}, e o baralho pede ${n}.`)
    }
    return errors
  }

  deckNames(): string[] { return Object.keys(this.decks).sort((a, b) => a.localeCompare(b)) }
  getDeck(name: string): string[] { return [...(this.decks[name] ?? [])] }

  saveDeck(name: string, ids: string[]): string[] {
    const clean = name.trim()
    const errors = clean ? this.validateDeck(ids) : ['Dê um nome ao baralho.']
    if (errors.length) return errors
    this.decks[clean] = [...ids]
    this.touch()
    this.save()
    return []
  }

  deleteDeck(name: string): boolean {
    if (!(name in this.decks)) return false
    delete this.decks[name]
    this.touch()
    this.save()
    return true
  }

  // --- gravação ---------------------------------------------------------------------------

  reset(): void {
    this.coins = CONFIG.starting_coins
    this.collection = {}
    this.packsSinceLegendary = 0
    this.accountExp = startingExp()
    this.displayName = DEFAULT_NAME
    this.avatar = ''
    this.skillMastery = {}
    this.equippedSkill = ''
    this.focusElement = Element.FIRE
    this.decks = {}
    this.addCards(this.starterDeck)
    if (this.cards.get(STARTING_AVATAR)) {
      this.addCard(STARTING_AVATAR)
      this.avatar = STARTING_AVATAR
    }
    this.seedStarterDeck()
  }

  private seedStarterDeck(): void {
    if (!(STARTER_DECK_NAME in this.decks) && !this.validateDeck(this.starterDeck).length) this.decks[STARTER_DECK_NAME] = [...this.starterDeck]
  }

  toDict() {
    return {
      version: SAVE_VERSION, coins: this.coins, collection: { ...this.collection }, packs_since_legendary: this.packsSinceLegendary,
      account_exp: this.accountExp, display_name: this.displayName, avatar: this.avatar, skill_mastery: { ...this.skillMastery },
      equipped_skill: this.equippedSkill, focus_element: this.focusElement,
    }
  }

  fromDict(d: Record<string, any>): void {
    const num = (v: unknown, fallback: number) => (Number.isFinite(Number(v)) ? Number(v) : fallback)
    this.coins = num(d.coins, CONFIG.starting_coins)
    this.packsSinceLegendary = num(d.packs_since_legendary, 0)
    this.accountExp = num(d.account_exp, startingExp())
    this.displayName = typeof d.display_name === 'string' ? d.display_name : DEFAULT_NAME
    this.equippedSkill = typeof d.equipped_skill === 'string' ? d.equipped_skill : ''
    this.avatar = typeof d.avatar === 'string' && this.cards.get(d.avatar) ? d.avatar : ''
    this.focusElement = num(d.focus_element, Element.FIRE)
    this.collection = {}
    // Cartas que não existem mais (removidas num rebalanceamento) somem da coleção.
    for (const [id, n] of Object.entries(d.collection ?? {})) if (this.cards.get(id) && num(n, 0) > 0) this.collection[id] = num(n, 0)
    this.skillMastery = {}
    for (const [id, n] of Object.entries(d.skill_mastery ?? {})) this.skillMastery[id] = num(n, 0)
  }

  save(): boolean {
    try {
      this.store.setItem(PROGRESS_KEY, JSON.stringify(this.toDict()))
      this.store.setItem(DECKS_KEY, JSON.stringify({ decks: Object.entries(this.decks).map(([name, card_ids]) => ({ name, card_ids })) }))
      return true
    } catch {
      return false
    }
  }

  /** Lê o progresso; sem nada gravado (ou gravação ilegível), começa do zero com o baralho inicial. */
  load(): void {
    let raw: string | null = null
    try { raw = this.store.getItem(PROGRESS_KEY) } catch { raw = null }
    let parsed: unknown = null
    if (raw) try { parsed = JSON.parse(raw) } catch { parsed = null }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      this.reset()
      this.save()
      return
    }
    this.fromDict(parsed as Record<string, unknown>)
    this.decks = {}
    try {
      const decks = JSON.parse(this.store.getItem(DECKS_KEY) ?? '{}')
      for (const e of decks?.decks ?? []) {
        const name = String(e?.name ?? '')
        if (name && Array.isArray(e.card_ids)) this.decks[name] = e.card_ids.map(String)
      }
    } catch { /* baralhos ilegíveis: fica só o inicial */ }
    if (this.totalCards() < MINIMUM_COLLECTION) this.addCards(this.starterDeck)
    this.seedStarterDeck()
    this.touch()
  }

  private touch(): void { this.revision++ }
}

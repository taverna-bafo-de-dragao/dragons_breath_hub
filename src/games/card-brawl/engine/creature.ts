// Uma criatura no tabuleiro (porte de scripts/core/creature_instance.gd).
// Aponta para a carta impressa, que nunca é alterada: tudo que muda vive aqui.
import { ClassEffect, Element, StatusId } from './enums'
import { printedClassEffects, sizeExtent, energyGrants } from './cards'
import { footprint } from './board'
import * as Status from './statuses'
import { StatusEffect } from './statuses'
import * as CE from './classEffects'
import type { AbilityCardData, Cell, CreatureCardData, EquipmentCardData } from './types'

export const NO_OVERRIDE = -1

/** De onde veio uma mudança: a criatura que a causou, a carta (magia, equipamento, habilidade, cenário…) e o invocador. */
export interface ChangeSource { creatureId: number; cardId: string; player: number }

/** Uma mudança na criatura com a origem (o inspetor mostra cada uma num bloco, abaixo da carta impressa). */
export interface CreatureChange {
  kind: 'stat' | 'grant' | 'revoke' | 'element' | 'attack_element'
  atk: number; def: number; vel: number; range: number
  /** Efeito de classe ganho ou perdido. */
  effect: number
  /** Elemento novo (da criatura ou do ataque). */
  element: number
  /** A condição que causou a perda (por turno, por movimento, por golpe); -1 = nenhuma. */
  status: number
  source: ChangeSource
}
export const NO_SOURCE: ChangeSource = { creatureId: 0, cardId: '', player: -1 }
const sameSource = (a: ChangeSource, b: ChangeSource) => a.creatureId === b.creatureId && a.cardId === b.cardId && a.player === b.player

export class CreatureInstance {
  anchor: Cell = { x: 0, y: 0 }
  currentDef = 1
  // bônus permanentes (efeitos, condições) e de aura (recalculados a cada ação)
  atkBonus = 0; defBonus = 0; velBonus = 0; rangeBonus = 0
  auraAtk = 0; auraDef = 0; auraVel = 0; auraRange = 0
  grantedEffects: number[] = []
  revokedEffects: number[] = []
  auraGranted: number[] = []
  auraRevoked: number[] = []
  /**
   * Esta criatura emite uma aura (efeito Contínuo de atributo ou de efeito de classe, dela ou do que
   * carrega): o elemento da carta (o token brilha nessa cor) e as casas que a aura atinge (cellKey).
   */
  auraSource: { element: number; cells: number[] } | null = null
  statuses: StatusEffect[] = []
  equipment: EquipmentCardData[] = []
  abilities: AbilityCardData[] = []
  // contadores do turno
  movesUsed = 0
  actsUsed = 0
  cellsMovedThisTurn = 0
  timesDamagedThisTurn = 0
  /** Nunca zera: é o que a Fúria lê. */
  timesDamaged = 0
  /** Furtividade dura até a primeira vez que causa dano. */
  hasDealtDamage = false
  protectionCharges = 0
  /** O último takeDamage foi absorvido por uma carga de Proteção. */
  absorbedLast = false
  summonedThisTurn = true
  elementOverride = NO_OVERRIDE
  attackElement = NO_OVERRIDE
  /** Turnos do dono que o elemento de ataque emprestado ainda dura; 0 = sem prazo (RULE_CHANGES #3). */
  attackElementTurns = 0
  /** Equipamento que emprestou o elemento de ataque ('' = não veio de equipamento). */
  attackElementFrom = ''
  /** Dono de verdade enquanto está sob Controle Mental (-1 = não está). RULE_CHANGES #6. */
  originalOwner = -1
  /** Objeto do Ambiente de um cenário: sem dono (-1), não age, ocupa o terreno, pode ser alvo. */
  isObject = false
  /** Regiões do Ambiente em que está agora (para saber quando entra numa). */
  regions = new Set<number>()
  /** Mudanças que ficam (efeitos, condições), com a origem. */
  changes: CreatureChange[] = []
  /** Mudanças das auras que a atingem agora (refeitas a cada ação), com a origem. */
  auraChanges: CreatureChange[] = []

  constructor(public instanceId: number, public card: CreatureCardData, public ownerIndex: number) {
    this.currentDef = card.def
    if (printedClassEffects(card).includes(ClassEffect.PROTECTION)) this.protectionCharges = 1
  }

  getExtent(): number { return sizeExtent(this.card.size) }
  getFootprint(): Cell[] { return footprint(this.anchor, this.getExtent()) }

  /** Impressos + concedidos + de aura, menos os revogados (revogar vence). */
  getClassEffects(): number[] {
    const effects = printedClassEffects(this.card)
    if (!this.grantedEffects.length && !this.revokedEffects.length && !this.auraGranted.length && !this.auraRevoked.length) return effects
    const merged = [...effects]
    for (const e of this.grantedEffects) if (!merged.includes(e)) merged.push(e)
    for (const e of this.auraGranted) if (!merged.includes(e)) merged.push(e)
    const removed = new Set([...this.revokedEffects, ...this.auraRevoked])
    return merged.filter(e => !removed.has(e))
  }

  hasClassEffect(e: number): boolean { return this.getClassEffects().includes(e) }

  /** Nível em jogo: o da carta mais 1 por equipamento (é o que o invocador perde na morte). */
  getLvl(): number { return this.card.lvl + this.equipment.length }

  getElement(): number {
    return this.elementOverride !== NO_OVERRIDE ? this.elementOverride : (this.card.element ?? Element.NONE)
  }
  /** Energia Elemental que concede em campo. Com o elemento trocado, a do elemento principal vai para o novo. */
  getEnergyGrants(): Map<number, number> {
    const grants = energyGrants(this.card)
    if (this.elementOverride === NO_OVERRIDE || this.elementOverride === this.card.element) return grants
    const main = grants.get(this.card.element) ?? 0
    grants.delete(this.card.element)
    grants.set(this.elementOverride, (grants.get(this.elementOverride) ?? 0) + main)
    return grants
  }
  /** Tem este elemento (o principal, possivelmente trocado, ou um adicional)? */
  hasElement(e: number): boolean { return this.getElement() === e || (this.card.extra_elements ?? []).includes(e) }

  getAttackElement(): number {
    return this.attackElement !== NO_OVERRIDE ? this.attackElement : this.getElement()
  }

  isImmuneTo(id: number): boolean {
    if (!this.hasClassEffect(ClassEffect.IMMUNITY)) return false
    return this.card.immune_to.includes(id)
  }

  resistsElement(element: number): boolean {
    return this.statuses.some(s => s.id === StatusId.ELEMENTAL_RESISTANCE && s.element === element)
  }

  private equipmentSum(key: 'atk_bonus' | 'def_bonus' | 'vel_bonus' | 'range_bonus'): number {
    let total = 0
    for (const item of this.equipment) total += Number(item[key] ?? 0)
    return total
  }

  getAtk(): number {
    if (Status.swapsAtkDef(this.statuses)) return Math.max(0, this.currentDef)
    const effects = this.getClassEffects()
    let value = this.card.atk + this.atkBonus + this.auraAtk + this.equipmentSum('atk_bonus')
    value += Status.atkModifier(this.statuses)
    value += CE.chargeBonus(effects, this.cellsMovedThisTurn)
    value += CE.furyBonus(effects, this.timesDamaged)
    return Math.max(0, value)
  }

  getMaxDef(): number {
    const value = this.card.def + this.defBonus + this.auraDef + this.equipmentSum('def_bonus')
    return Math.max(1, value + Status.defModifier(this.statuses))
  }

  /** VEL da criatura. Perfurado não entra aqui: só pesa quando ela anda (RULE_CHANGES #7). */
  getVel(): number {
    const base = this.card.vel + this.velBonus + this.auraVel + this.equipmentSum('vel_bonus')
    return Status.applySpeed(this.statuses.filter(s => s.id !== StatusId.PIERCED), base)
  }

  /** Casas que ela pode andar agora: a VEL menos o que Perfurado tira ao se mover. */
  getMoveBudget(): number {
    const pierced = this.statuses.filter(s => s.id === StatusId.PIERCED).reduce((n, s) => n + Math.max(1, s.stacks), 0)
    return Math.max(0, this.getVel() - pierced)
  }

  getAttackRange(): number {
    const base = CE.attackRange(this.getClassEffects())
    return Math.max(1, base + this.rangeBonus + this.auraRange + this.equipmentSum('range_bonus'))
  }

  remainingMoves(): number { return CE.moveActions(this.getClassEffects()) - this.movesUsed }
  remainingActs(): number { return CE.actActions(this.getClassEffects()) - this.actsUsed }

  canMove(): boolean {
    if (this.isObject) return false
    if (!this.isAlive()) return false
    if (this.summonedThisTurn && !this.hasClassEffect(ClassEffect.INITIATIVE)) return false
    if (Status.blocksMove(this.statuses)) return false
    return this.remainingMoves() > 0 && this.getMoveBudget() > 0
  }

  canAttack(): boolean {
    if (this.isObject) return false
    if (!this.isAlive()) return false
    if (this.summonedThisTurn && !this.hasClassEffect(ClassEffect.INITIATIVE)) return false
    if (Status.blocksAttack(this.statuses)) return false
    return this.remainingActs() > 0
  }

  canUseAbilities(): boolean {
    if (!this.isAlive()) return false
    if (Status.blocksAbilities(this.statuses)) return false
    return this.remainingActs() > 0
  }

  beginTurn(): void {
    this.movesUsed = 0
    this.actsUsed = 0
    this.cellsMovedThisTurn = 0
    this.timesDamagedThisTurn = 0
    this.summonedThisTurn = false
    if (this.hasClassEffect(ClassEffect.PROTECTION)) this.protectionCharges = Math.max(this.protectionCharges, 1)
  }

  isAlive(): boolean { return this.currentDef > 0 }

  /** Dano permanente. Uma carga de Proteção absorve o golpe inteiro. Devolve o dano causado. */
  takeDamage(amount: number): number {
    this.absorbedLast = false
    if (amount <= 0) return 0
    if (this.protectionCharges > 0) { this.protectionCharges -= 1; this.absorbedLast = true; return 0 }
    this.currentDef -= amount
    this.timesDamagedThisTurn += 1
    this.timesDamaged += 1
    return amount
  }

  heal(amount: number): number {
    if (amount <= 0) return 0
    if (Status.invertsHealing(this.statuses)) { this.currentDef -= amount; return 0 }
    if (Status.blocksHealing(this.statuses)) return 0
    const before = this.currentDef
    this.currentDef = Math.min(this.currentDef + amount, this.getMaxDef())
    return this.currentDef - before
  }

  canBeAttacked(): boolean {
    if (!this.isAlive()) return false
    if (Status.isUntargetable(this.statuses)) return false
    if (this.hasClassEffect(ClassEffect.STEALTH) && !this.hasDealtDamage) return false
    return true
  }

  canBeAffected(): boolean { return this.isAlive() }
  /**
   * Pode ser o alvo escolhido (ataque ou efeito de alvo único) de `player`? Uma criatura escondida
   * (Furtividade antes de causar dano, Invisível ou outra condição que impede ser alvo) só é
   * alcançada pelo inimigo com efeitos em área; o próprio dono ainda a escolhe.
   */
  canBeTargetedBy(player: number): boolean {
    if (!this.isAlive()) return false
    return player === this.ownerIndex || this.canBeAttacked()
  }
  isConcealed(): boolean { return this.hasClassEffect(ClassEffect.STEALTH) && !this.canBeAttacked() }

  /** Perde todo o equipamento (Desintegrado, Polimorfia) e o que ele emprestava. */
  dropEquipment(): void {
    if (this.attackElementFrom && this.equipment.some(e => e.id === this.attackElementFrom)) {
      this.attackElement = NO_OVERRIDE
      this.attackElementFrom = ''
      this.attackElementTurns = 0
    }
    this.equipment = []
    this.currentDef = Math.min(this.currentDef, this.getMaxDef())
  }

  hasStatus(id: number): boolean { return this.statuses.some(s => s.id === id) }
  getStatus(id: number): StatusEffect | null { return this.statuses.find(s => s.id === id) ?? null }

  /** Reaplicar soma acúmulos; permanente vence; senão fica a maior duração. */
  addStatus(status: StatusEffect): void {
    // objetos não ficam com condições
    if (this.isObject) return
    const existing = this.getStatus(status.id)
    if (existing) {
      existing.stacks += status.stacks
      if (status.isPermanent()) existing.duration = -1
      else if (!existing.isPermanent()) existing.duration = Math.max(existing.duration, status.duration)
      return
    }
    this.statuses.push(status)
  }

  removeStatus(id: number): boolean {
    const i = this.statuses.findIndex(s => s.id === id)
    if (i < 0) return false
    this.statuses.splice(i, 1)
    return true
  }

  /** Fim do turno do dono: conta as durações e devolve os ids que expiraram. */
  tickStatuses(): number[] {
    const expired: number[] = []
    for (let i = this.statuses.length - 1; i >= 0; i--) {
      this.statuses[i].tick()
      if (this.statuses[i].isExpired()) { expired.push(this.statuses[i].id); this.statuses.splice(i, 1) }
    }
    return expired
  }

  /**
   * Anota uma mudança com a origem. Atributos da mesma origem (e da mesma condição) somam numa linha
   * só; ganhar um efeito de classe apaga a perda dele (e vice-versa); um elemento novo troca o anterior.
   */
  noteChange(partial: Partial<CreatureChange> & { kind: CreatureChange['kind'] }, list: CreatureChange[] = this.changes): void {
    const ch: CreatureChange = { atk: 0, def: 0, vel: 0, range: 0, effect: -1, element: -1, status: -1, source: NO_SOURCE, ...partial }
    if (ch.kind === 'stat') {
      if (!ch.atk && !ch.def && !ch.vel && !ch.range) return
      const same = list.find(x => x.kind === 'stat' && x.status === ch.status && sameSource(x.source, ch.source))
      if (same) {
        same.atk += ch.atk; same.def += ch.def; same.vel += ch.vel; same.range += ch.range
        if (!same.atk && !same.def && !same.vel && !same.range) list.splice(list.indexOf(same), 1)
        return
      }
    } else if (ch.kind === 'grant' || ch.kind === 'revoke') {
      for (let i = list.length - 1; i >= 0; i--) if ((list[i].kind === 'grant' || list[i].kind === 'revoke') && list[i].effect === ch.effect) list.splice(i, 1)
    } else {
      for (let i = list.length - 1; i >= 0; i--) if (list[i].kind === ch.kind) list.splice(i, 1)
    }
    list.push(ch)
  }

  clone(): CreatureInstance {
    const c = new CreatureInstance(this.instanceId, this.card, this.ownerIndex)
    c.changes = this.changes.map(x => ({ ...x, source: { ...x.source } }))
    c.auraChanges = this.auraChanges.map(x => ({ ...x, source: { ...x.source } }))
    c.anchor = { ...this.anchor }
    c.currentDef = this.currentDef
    c.atkBonus = this.atkBonus; c.defBonus = this.defBonus; c.velBonus = this.velBonus; c.rangeBonus = this.rangeBonus
    c.auraAtk = this.auraAtk; c.auraDef = this.auraDef; c.auraVel = this.auraVel; c.auraRange = this.auraRange
    c.grantedEffects = [...this.grantedEffects]
    c.revokedEffects = [...this.revokedEffects]
    c.auraGranted = [...this.auraGranted]
    c.auraRevoked = [...this.auraRevoked]
    c.auraSource = this.auraSource ? { element: this.auraSource.element, cells: [...this.auraSource.cells] } : null
    c.statuses = this.statuses.map(s => s.clone())
    c.equipment = [...this.equipment]
    c.abilities = [...this.abilities]
    c.movesUsed = this.movesUsed; c.actsUsed = this.actsUsed
    c.cellsMovedThisTurn = this.cellsMovedThisTurn
    c.timesDamagedThisTurn = this.timesDamagedThisTurn
    c.timesDamaged = this.timesDamaged
    c.hasDealtDamage = this.hasDealtDamage
    c.protectionCharges = this.protectionCharges
    c.summonedThisTurn = this.summonedThisTurn
    // Correção de regra: o Godot perdia estes dois no clone (a IA simulava sem eles).
    c.elementOverride = this.elementOverride
    c.attackElement = this.attackElement
    c.attackElementTurns = this.attackElementTurns
    c.attackElementFrom = this.attackElementFrom
    c.originalOwner = this.originalOwner
    c.isObject = this.isObject
    c.regions = new Set(this.regions)
    return c
  }
}

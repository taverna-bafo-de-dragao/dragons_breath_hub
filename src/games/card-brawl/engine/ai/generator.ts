// Lista curta de jogadas que a IA vai pesar (porte de scripts/ai/action_generator.gd).
// O gerador não julga nada: só garante que a boa jogada está na lista. A legalidade é do motor
// simulado, e a qualidade, do avaliador.
import { CONFIG, CONFIG_DEFAULTS } from '../config'
import { CardType, ClassEffect, TargetShape, TriggerType } from '../enums'
import { UNAIMED, footprint, footprintReach } from '../board'
import { cardType, equipmentFits, abilityFits, isCreature, sizeExtent, specialEffect, type CardRegistry } from '../cards'
import { Action, type MatchAction } from '../actions'
import { MatchManager } from '../manager'
import { needsAim, summonerAllowed, summonerCell } from '../targeting'
import type { Rng } from '../rng'
import type { CardData, Cell } from '../types'
import type { CreatureInstance } from '../creature'
import { MatchState } from '../state'
import type { Personality } from './personality'

export const SUMMON_CELLS_CONSIDERED = CONFIG_DEFAULTS.ai_summon_cells
const FAR = 1 << 30

export function generate(manager: MatchManager, seat: number, p: Personality, rng: Rng | null = null): MatchAction[] {
  const actions = [...attacks(manager, seat), ...cardPlays(manager, seat, rng), ...moves(manager, seat)]
  const cap = p.max_candidates || 512
  return actions.length > cap ? actions.slice(0, cap) : actions
}

export function attacks(manager: MatchManager, seat: number): MatchAction[] {
  const out: MatchAction[] = []
  const st = manager.state
  for (const c of st.getCreatures(seat)) {
    if (!c.isAlive() || !c.canAttack()) continue
    for (const e of st.getCreatures(1 - seat)) {
      if (!e.isAlive() || !e.canBeAttacked()) continue
      const reach = footprintReach(c.getFootprint(), e.getFootprint())
      if (reach >= 0 && reach <= c.getAttackRange()) out.push(Action.attack(seat, c.instanceId, e.instanceId))
    }
    if (manager.canReachSummoner(c, 1 - seat)) out.push(Action.attackSummoner(seat, c.instanceId, 1 - seat))
  }
  return out
}

export function cardPlays(manager: MatchManager, seat: number, rng: Rng | null = null): MatchAction[] {
  const out: MatchAction[] = []
  const st = manager.state
  const tried = new Set<string>()
  for (const id of st.getPlayer(seat).hand) {
    if (tried.has(id)) continue
    tried.add(id)
    const card = manager.cards.get(id)
    if (!card || !manager.canPlay(seat, card)) continue
    switch (cardType(card)) {
      case CardType.CREATURE: out.push(...summons(manager, seat, card, rng)); break
      case CardType.EQUIPMENT: out.push(...attachments(st, seat, card)); break
      case CardType.ABILITY: out.push(...attachments(st, seat, card)); break
      default: out.push(...targetedPlays(st, seat, card))
    }
  }
  return out
}

function summons(manager: MatchManager, seat: number, card: CardData, rng: Rng | null): MatchAction[] {
  const cells = manager.getDeploymentCells(seat, isCreature(card) ? sizeExtent(card.size) : 1)
  if (!cells.length) return []
  return spreadOver(cells, MatchManager.summonerRow(1 - seat), rng)
    .map(cell => Action.playCard(seat, card.id, cell, { effectCell: effectAim(manager.state, seat, card, cell) }))
}

/** Amostra casas da zona de invocação: fileiras mais perto do inimigo primeiro, espalhadas na largura. */
export function spreadOver(cells: Cell[], front: number, rng: Rng | null = null): Cell[] {
  const byRank = new Map<number, Cell[]>()
  for (const c of cells) {
    const d = Math.abs(c.y - front)
    if (!byRank.has(d)) byRank.set(d, [])
    byRank.get(d)!.push(c)
  }
  const distances = [...byRank.keys()].sort((a, b) => a - b)
  const ranks = Math.max(1, Math.min(distances.length, 4))
  const perRank = Math.max(1, Math.floor(CONFIG.ai_summon_cells / ranks))
  const picked: Cell[] = []
  let offset = rng ? rng.randiRange(0, 0x7fffffff) : 0
  for (const d of distances) {
    if (picked.length >= CONFIG.ai_summon_cells) break
    const rank = byRank.get(d)!.sort((a, b) => a.x - b.x)
    const stride = Math.max(1, Math.floor(rank.length / perRank))
    let i = offset % Math.max(1, rank.length)
    while (i < rank.length && picked.length < CONFIG.ai_summon_cells) {
      picked.push(rank[i])
      i += stride
    }
    offset++
  }
  return picked
}

/** Equipamentos e habilidades: em cada criatura própria em que a carta cabe. */
function attachments(st: MatchState, seat: number, card: CardData): MatchAction[] {
  const out: MatchAction[] = []
  for (const c of st.getCreatures(seat)) {
    if (!c.isAlive()) continue
    if (cardType(card) === CardType.EQUIPMENT && !equipmentFits(card as any, c.card)) continue
    if (cardType(card) === CardType.ABILITY && !abilityFits(card as any, c.card)) continue
    out.push(Action.playCard(seat, card.id, { ...c.anchor }, { creatureId: c.instanceId, effectCell: effectAim(st, seat, card, c.anchor) }))
  }
  return out
}

/**
 * Para onde a IA aponta o efeito que dispara ao jogar a carta (Grito de Guerra de criatura,
 * equipamento ou habilidade), ou UNAIMED se ele não precisa de mira. No Godot só criaturas e
 * equipamentos miravam; habilidades usavam a casa da própria criatura, o que agora conta como
 * mira escolhida (RULE_CHANGES #1), então elas também passam por aqui.
 */
export function effectAim(st: MatchState, seat: number, card: CardData, origin: Cell): Cell {
  const def = specialEffect(card)
  if (!def || def.continuous || !needsAim(def.pattern)) return { ...UNAIMED }
  if (cardType(card) !== CardType.ABILITY && def.trigger !== TriggerType.BATTLECRY) return { ...UNAIMED }
  let best: Cell = { ...UNAIMED }, shortest = FAR
  for (const e of st.getCreatures(1 - seat)) {
    if (!e.isAlive()) continue
    const d = Math.abs(e.anchor.x - origin.x) + Math.abs(e.anchor.y - origin.y)
    if (d < shortest) { shortest = d; best = { ...e.anchor } }
  }
  if (best.x !== UNAIMED.x || best.y !== UNAIMED.y) return best
  // Alvo único que pode atingir o invocador: sem criatura para mirar, mira o invocador inimigo
  if (def.pattern?.shape === TargetShape.SINGLE && summonerAllowed(def.pattern, 1 - seat, seat)) return summonerCell(1 - seat, origin.x)
  // Ninguém para mirar: a fileira do invocador inimigo dá a Linha e o Cone a única direção útil.
  return { x: origin.x, y: MatchManager.summonerRow(1 - seat) }
}
/** Nome do Godot, mantido para os testes portados. */
export const battlecryAim = effectAim

/** Magias, cenários e missões: sem alvo e mirando em cada criatura do campo. */
function targetedPlays(st: MatchState, seat: number, card: CardData): MatchAction[] {
  const out = [Action.playCard(seat, card.id)]
  // alvo único que pode atingir o invocador: também mirando o invocador inimigo
  const p = specialEffect(card)?.pattern ?? null
  if (p?.shape === TargetShape.SINGLE && summonerAllowed(p, 1 - seat, seat)) out.push(Action.playCard(seat, card.id, summonerCell(1 - seat)))
  for (const c of st.getCreatures()) {
    if (!c.isAlive()) continue
    out.push(Action.playCard(seat, card.id, { ...c.anchor }, { creatureId: c.instanceId }))
  }
  return out
}

export function moves(manager: MatchManager, seat: number): MatchAction[] {
  const out: MatchAction[] = []
  for (const c of manager.state.getCreatures(seat)) {
    if (!c.isAlive() || !c.canMove()) continue
    const reachable = avoidThreat(manager, c, manager.getLegalMoves(c.instanceId), seat)
    if (!reachable.length) continue
    for (const cell of moveTargets(manager.state, c, reachable, seat)) out.push(Action.move(seat, c.instanceId, cell))
  }
  return out
}

/**
 * Ameaçador (RULE_CHANGES #24): a IA evita andar pela área de um Ameaçador inimigo (o ataque automático):
 * o caminho até o destino não pode tocar a área. Só aceita se do destino já ataca alguém e sobrevive ao
 * golpe (sem isso, um Ameaçador nunca seria atacado corpo a corpo pela IA). Disparada, Furtividade e
 * Invisível não levam o golpe e andam como sempre.
 */
function avoidThreat(manager: MatchManager, c: CreatureInstance, reachable: Cell[], seat: number): Cell[] {
  if (MatchState.ignoresThreat(c)) return reachable
  const st = manager.state
  const extent = c.getExtent()
  const reach = c.getAttackRange()
  const enemies = st.getCreatures(1 - seat).filter(e => e.isAlive())
  return reachable.filter(cell => {
    const body = footprint(cell, extent)
    const path = manager.movePath(c, cell)
    const entered = path ? manager.threatsAlong(c, path) : []
    if (!entered.length) return true
    const hit = entered.reduce((n, t) => n + t.getAtk(), 0)
    if (hit >= c.currentDef) return false
    return enemies.some(e => { const gap = footprintReach(body, e.getFootprint()); return gap >= 0 && gap <= reach })
  })
}

function moveTargets(st: MatchState, c: CreatureInstance, reachable: Cell[], seat: number): Cell[] {
  const enemies = st.getCreatures(1 - seat)
  const home = MatchManager.summonerRow(seat)
  const front = MatchManager.summonerRow(1 - seat)
  const extent = c.getExtent()
  const reach = c.getAttackRange()
  const picked: Cell[] = []
  const has = (cell: Cell) => picked.some(p => p.x === cell.x && p.y === cell.y)
  let charge: Cell | null = null, bestCharge = FAR
  let retreat: Cell | null = null, bestSafety = -1

  for (const cell of reachable) {
    const body = footprint(cell, extent)
    let nearest = FAR
    for (const e of enemies) {
      if (!e.isAlive()) continue
      const gap = footprintReach(body, e.getFootprint())
      if (gap >= 0) nearest = Math.min(nearest, gap)
    }
    if (nearest <= reach) { picked.push(cell); continue }                                    // ENGAGE
    if (c.hasClassEffect(ClassEffect.DEFENDER) && blocksFor(cell, extent, enemies, home)) { picked.push(cell); continue } // BODYBLOCK
    const toFront = Math.abs(cell.y - front)                                                  // CHARGE
    if (toFront < bestCharge) { bestCharge = toFront; charge = cell }
    if (nearest > bestSafety && nearest < FAR) { bestSafety = nearest; retreat = cell }      // RETREAT
  }
  if (charge && !has(charge)) picked.push(charge)
  if (retreat && bestSafety > reach && !has(retreat)) picked.push(retreat)
  return picked
}

function blocksFor(cell: Cell, extent: number, enemies: CreatureInstance[], home: number): boolean {
  for (const e of enemies) {
    if (!e.isAlive()) continue
    if (Math.abs(cell.y - home) >= Math.abs(e.anchor.y - home)) continue
    if (Math.abs(cell.x - e.anchor.x) <= extent) return true
  }
  return false
}

export type { CardRegistry }

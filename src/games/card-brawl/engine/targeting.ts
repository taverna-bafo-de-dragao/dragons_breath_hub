// Alvos de um efeito (porte de scripts/effects/target_selector.gd e effect_context.gd).
// Ativador → ALVO → Efeito: transforma forma + lado + filtro em casas e criaturas.
import { TargetFilter, TargetShape, TargetSide } from './enums'
import { DIRECTIONS, HEIGHT, WIDTH, cellKey, isInside, sameCell } from './board'
import { sizeRank } from './cards'
import type { CreatureInstance } from './creature'
import type { MatchState } from './state'
import type { CardData, Cell, TargetPatternData } from './types'
import type { MatchManager } from './manager'

/** Tudo que um efeito precisa saber ao resolver. */
export class EffectContext {
  trigger = 0
  sourcePlayer = 0
  sourceCreature: CreatureInstance | null = null
  sourceCard: CardData | null = null
  originCell: Cell = { x: 0, y: 0 }
  aimCell: Cell = { x: 0, y: 0 }
  aimCells: Cell[] = []
  aimDirection: Cell = { x: 0, y: 0 }
  targets: CreatureInstance[] = []
  targetCells: Cell[] = []
  targetPlayers: number[] = []
  depth = 0

  constructor(public manager: MatchManager, public state: MatchState) {}
  opponentIndex(): number { return 1 - this.sourcePlayer }
}

const isZero = (c: Cell) => c.x === 0 && c.y === 0

/** Direção dominante de origin → aim (empate vai para x); parado = para cima. */
export function directionTo(origin: Cell, aim: Cell): Cell {
  const dx = aim.x - origin.x, dy = aim.y - origin.y
  if (dx === 0 && dy === 0) return { x: 0, y: -1 }
  if (Math.abs(dx) >= Math.abs(dy)) return { x: Math.sign(dx), y: 0 }
  return { x: 0, y: Math.sign(dy) }
}

export function personalCells(origin: Cell, radius = 1): Cell[] {
  const out: Cell[] = []
  const reach = Math.max(1, radius)
  for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
    if (dx === 0 && dy === 0) continue
    out.push({ x: origin.x + dx, y: origin.y + dy })
  }
  return out
}
export function lineCells(origin: Cell, dir: Cell, length: number): Cell[] {
  const out: Cell[] = []
  for (let i = 1; i <= length; i++) out.push({ x: origin.x + dir.x * i, y: origin.y + dir.y * i })
  return out
}
export function coneCells(origin: Cell, dir: Cell, length: number): Cell[] {
  const out: Cell[] = []
  const perp = { x: -dir.y, y: dir.x }
  for (let step = 1; step <= length; step++) for (let off = -step + 1; off < step; off++) {
    out.push({ x: origin.x + dir.x * step + perp.x * off, y: origin.y + dir.y * step + perp.y * off })
  }
  return out
}
export function crossCells(center: Cell, length: number): Cell[] {
  const out: Cell[] = [center]
  for (const d of DIRECTIONS) for (let i = 1; i <= length; i++) out.push({ x: center.x + d.x * i, y: center.y + d.y * i })
  return out
}
export function squareCells(center: Cell, side: number): Cell[] {
  const w = Math.max(1, side)
  const half = Math.floor(w / 2)
  const out: Cell[] = []
  for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) out.push({ x: center.x - half + dx, y: center.y - half + dy })
  return out
}
export function blastCells(center: Cell, radius: number): Cell[] {
  const out: Cell[] = []
  for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
    if (Math.abs(dx) + Math.abs(dy) <= radius) out.push({ x: center.x + dx, y: center.y + dy })
  }
  return out
}
export function allCells(): Cell[] {
  const out: Cell[] = []
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) out.push({ x, y })
  return out
}

function clampToBoard(cells: Cell[]): Cell[] {
  const seen = new Set<number>()
  const out: Cell[] = []
  for (const c of cells) {
    if (!isInside(c) || seen.has(cellKey(c))) continue
    seen.add(cellKey(c))
    out.push(c)
  }
  return out
}

export function isDirectional(p: TargetPatternData | null): boolean {
  return !!p && (p.shape === TargetShape.LINE || p.shape === TargetShape.CONE)
}

/** Formas que precisam de um ponto escolhido (todas menos Si mesmo, Pessoal e Tudo). */
export function needsAim(p: TargetPatternData | null): boolean {
  if (!p) return false
  return !(p.shape === TargetShape.SELF || p.shape === TargetShape.PERSONAL || p.shape === TargetShape.ALL)
}

export function cellsFor(p: TargetPatternData | null, origin: Cell, aim: Cell, facing: Cell = { x: 0, y: 0 }): Cell[] {
  if (!p) return [origin]
  const heading = !isZero(facing) ? facing : directionTo(origin, aim)
  let cells: Cell[] = []
  switch (p.shape) {
    case TargetShape.SELF: cells = [origin]; break
    case TargetShape.SINGLE: cells = [aim]; break
    case TargetShape.PERSONAL: cells = personalCells(origin, p.radius); break
    case TargetShape.LINE: cells = lineCells(origin, heading, p.radius); break
    case TargetShape.CONE: cells = coneCells(origin, heading, p.radius); break
    case TargetShape.CROSS: cells = crossCells(aim, p.radius); break
    case TargetShape.BLAST: cells = blastCells(aim, p.radius); break
    case TargetShape.SQUARE: cells = squareCells(aim, p.radius); break
    case TargetShape.ALL: cells = allCells(); break
  }
  return clampToBoard(cells)
}

/** Várias miras só somam em Alvo Único (escolha criatura por criatura); o resto usa a primeira. */
export function cellsForAims(p: TargetPatternData | null, origin: Cell, aims: Cell[], facing: Cell = { x: 0, y: 0 }): Cell[] {
  if (!aims.length) return cellsFor(p, origin, origin, facing)
  if (!p || p.shape !== TargetShape.SINGLE) return cellsFor(p, origin, aims[0], facing)
  const out: Cell[] = []
  for (const aim of aims) for (const c of cellsFor(p, origin, aim, facing)) if (!out.some(o => sameCell(o, c))) out.push(c)
  return out
}

export function matchesSide(c: CreatureInstance, p: TargetPatternData | null, sourcePlayer: number): boolean {
  if (!p) return true
  if (p.side === TargetSide.ALLY) return c.ownerIndex === sourcePlayer
  if (p.side === TargetSide.ENEMY) return c.ownerIndex !== sourcePlayer
  return true
}

export function matchesFilter(c: CreatureInstance, p: TargetPatternData | null): boolean {
  if (!p || p.filter === TargetFilter.ANY) return true
  const v = p.filter_value ?? 0
  switch (p.filter) {
    case TargetFilter.BY_CREATURE_TYPE: return c.card.creature_type === v
    case TargetFilter.BY_ALIGNMENT: return c.card.alignment === v
    case TargetFilter.BY_CLASS: return c.card.creature_class === v
    case TargetFilter.BY_ELEMENT: return c.card.element === v
    case TargetFilter.WITH_STATUS: return c.hasStatus(v)
    case TargetFilter.WITH_CLASS_EFFECT: return c.hasClassEffect(v)
    case TargetFilter.BY_MAX_SIZE: return v < 0 || sizeRank(c.card.size) <= sizeRank(v)
    case TargetFilter.BY_MAX_VEL: return v < 0 || c.getVel() <= v
    case TargetFilter.BY_MAX_ATK: return v < 0 || c.getAtk() <= v
    case TargetFilter.BY_MAX_DEF: return v < 0 || c.getMaxDef() <= v
    case TargetFilter.BY_MAX_LVL: return v < 0 || c.getLvl() <= v
    default: return true
  }
}

/** Criaturas nas casas que o padrão aceita, na ordem das casas, cortadas em max_targets. */
export function creaturesIn(state: MatchState, cells: Cell[], p: TargetPatternData | null, sourcePlayer: number, source: CreatureInstance | null = null): CreatureInstance[] {
  let found: CreatureInstance[] = []
  for (const c of cells) {
    const creature = state.getCreatureAt(c)
    if (!creature || found.includes(creature)) continue
    if (!creature.canBeAffected()) continue
    // alvo único escolhe a criatura: a escondida do inimigo fica de fora (só área a alcança)
    if (p?.shape === TargetShape.SINGLE && !creature.canBeTargetedBy(sourcePlayer)) continue
    if (creature === source && p && p.shape !== TargetShape.SELF) continue
    if (!matchesSide(creature, p, sourcePlayer)) continue
    if (!matchesFilter(creature, p)) continue
    found.push(creature)
  }
  if (p && p.max_targets >= 0 && found.length > p.max_targets) found = found.slice(0, p.max_targets)
  return found
}

export function resolveTargets(state: MatchState, p: TargetPatternData | null, ctx: EffectContext): void {
  const aims = ctx.aimCells.length ? ctx.aimCells : [ctx.aimCell]
  ctx.targetCells = cellsForAims(p, ctx.originCell, aims, ctx.aimDirection)
  ctx.targets = creaturesIn(state, ctx.targetCells, p, ctx.sourcePlayer, ctx.sourceCreature)
  ctx.targetPlayers = []
  if (p && p.can_target_summoner) {
    if (p.side === TargetSide.ALLY) ctx.targetPlayers = [ctx.sourcePlayer]
    else if (p.side === TargetSide.ENEMY) ctx.targetPlayers = [ctx.opponentIndex()]
    else ctx.targetPlayers = [ctx.sourcePlayer, ctx.opponentIndex()]
  }
}

export const aimReach = (p: TargetPatternData | null) => (p ? Math.max(1, p.radius) : 1)

/** Pontos de mira oferecidos: as 4 direções (Linha/Cone) ou um quadrado do tamanho do raio. */
export function aimCandidates(p: TargetPatternData | null, origin: Cell): Cell[] {
  if (!needsAim(p)) return []
  if (isDirectional(p)) {
    return [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }]
      .map(d => ({ x: origin.x + d.x, y: origin.y + d.y })).filter(isInside)
  }
  const reach = aimReach(p)
  const out: Cell[] = []
  for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
    const c = { x: origin.x + dx, y: origin.y + dy }
    if (isInside(c)) out.push(c)
  }
  return out
}

/** Miras que pegam alguém (ou todas, se o efeito também pode atingir um invocador). */
export function eligibleAims(state: MatchState, p: TargetPatternData | null, ctx: EffectContext): Cell[] {
  const out: Cell[] = []
  if (!needsAim(p)) return out
  for (const aim of aimCandidates(p, ctx.originCell)) {
    const swept = cellsFor(p, ctx.originCell, aim, ctx.aimDirection)
    if (creaturesIn(state, swept, p, ctx.sourcePlayer, ctx.sourceCreature).length) out.push(aim)
  }
  if (!out.length && p && p.can_target_summoner) return aimCandidates(p, ctx.originCell)
  return out
}

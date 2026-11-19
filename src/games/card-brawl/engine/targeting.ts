// Alvos de um efeito (porte de scripts/effects/target_selector.gd e effect_context.gd).
// Ativador → ALVO → Efeito: transforma forma + lado + filtro em casas e criaturas.
import { TargetFilter, TargetShape, TargetSide } from './enums'
import { DIRECTIONS, HEIGHT, WIDTH, cellKey, isInside, sameCell } from './board'
import { hasClass, sizeRank } from './cards'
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
  /** Lado do corpo de quem solta o efeito (1 = uma casa; criatura grande ocupa extent × extent). */
  originExtent = 1
  aimCell: Cell = { x: 0, y: 0 }
  aimCells: Cell[] = []
  aimDirection: Cell = { x: 0, y: 0 }
  targets: CreatureInstance[] = []
  targetCells: Cell[] = []
  targetPlayers: number[] = []
  depth = 0
  /** Elementos cujo combo este efeito já sobe aplicando uma condição (o dano dele não sobe de novo). */
  comboElements = new Set<number>()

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

/** Distância de uma casa até o corpo (0 = dentro dele), em casas, contando diagonais. */
export function distanceToBody(c: Cell, origin: Cell, extent = 1): number {
  const dx = c.x < origin.x ? origin.x - c.x : c.x > origin.x + extent - 1 ? c.x - (origin.x + extent - 1) : 0
  const dy = c.y < origin.y ? origin.y - c.y : c.y > origin.y + extent - 1 ? c.y - (origin.y + extent - 1) : 0
  return Math.max(dx, dy)
}

/** Distância de uma casa até o corpo em passos retos (sem diagonais), como na Explosão. */
export function stepsToBody(c: Cell, origin: Cell, extent = 1): number {
  const dx = c.x < origin.x ? origin.x - c.x : c.x > origin.x + extent - 1 ? c.x - (origin.x + extent - 1) : 0
  const dy = c.y < origin.y ? origin.y - c.y : c.y > origin.y + extent - 1 ? c.y - (origin.y + extent - 1) : 0
  return dx + dy
}

/**
 * Pessoal: uma Explosão centrada em quem solta — até `radius` passos retos do corpo inteiro (um
 * losango; o corpo fica de fora).
 */
export function personalCells(origin: Cell, radius = 1, extent = 1): Cell[] {
  const out: Cell[] = []
  const reach = Math.max(1, radius)
  for (let y = origin.y - reach; y < origin.y + extent + reach; y++) for (let x = origin.x - reach; x < origin.x + extent + reach; x++) {
    const d = stepsToBody({ x, y }, origin, extent)
    if (d > 0 && d <= reach) out.push({ x, y })
  }
  return out
}

/**
 * A borda da frente do corpo na direção `dir`: a casa do lado "menor" (para a perpendicular
 * crescente) e o vetor perpendicular. Uma criatura de 1 casa é a própria casa.
 */
function frontEdge(origin: Cell, dir: Cell, extent: number): { base: Cell; perp: Cell } {
  const perp = dir.x !== 0 ? { x: 0, y: 1 } : { x: 1, y: 0 }
  const base = { x: dir.x > 0 ? origin.x + extent - 1 : origin.x, y: dir.y > 0 ? origin.y + extent - 1 : origin.y }
  return { base, perp }
}

/** Linha: sai da borda da frente, da largura do corpo, `length` casas adiante. */
export function lineCells(origin: Cell, dir: Cell, length: number, extent = 1): Cell[] {
  const out: Cell[] = []
  const { base, perp } = frontEdge(origin, dir, extent)
  for (let step = 1; step <= length; step++) for (let lane = 0; lane < extent; lane++) {
    out.push({ x: base.x + dir.x * step + perp.x * lane, y: base.y + dir.y * step + perp.y * lane })
  }
  return out
}

/** Cone: sai da borda da frente; cada passo adiante abre uma casa de cada lado. */
export function coneCells(origin: Cell, dir: Cell, length: number, extent = 1): Cell[] {
  const out: Cell[] = []
  const { base, perp } = frontEdge(origin, dir, extent)
  for (let step = 1; step <= length; step++) for (let off = -(step - 1); off <= extent - 1 + (step - 1); off++) {
    out.push({ x: base.x + dir.x * step + perp.x * off, y: base.y + dir.y * step + perp.y * off })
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

/** Direção de um corpo (canto + lado) até a mira: do centro do corpo, a dominante (empate vai para x). */
export function bodyDirectionTo(origin: Cell, aim: Cell, extent = 1): Cell {
  const cx = origin.x + (extent - 1) / 2, cy = origin.y + (extent - 1) / 2
  const dx = aim.x - cx, dy = aim.y - cy
  if (dx === 0 && dy === 0) return { x: 0, y: -1 }
  if (Math.abs(dx) >= Math.abs(dy)) return { x: Math.sign(dx), y: 0 }
  return { x: 0, y: Math.sign(dy) }
}

/** As casas de uma área. `origin` é o canto do corpo de quem solta (`extent` casas de lado). */
export function cellsFor(p: TargetPatternData | null, origin: Cell, aim: Cell, facing: Cell = { x: 0, y: 0 }, extent = 1): Cell[] {
  if (!p) return [origin]
  const heading = !isZero(facing) ? facing : bodyDirectionTo(origin, aim, extent)
  let cells: Cell[] = []
  switch (p.shape) {
    case TargetShape.SELF: cells = [origin]; break
    case TargetShape.SINGLE: cells = [aim]; break
    case TargetShape.PERSONAL: cells = personalCells(origin, p.radius, extent); break
    case TargetShape.LINE: cells = lineCells(origin, heading, p.radius, extent); break
    case TargetShape.CONE: cells = coneCells(origin, heading, p.radius, extent); break
    case TargetShape.CROSS: cells = crossCells(aim, p.radius); break
    case TargetShape.BLAST: cells = blastCells(aim, p.radius); break
    case TargetShape.SQUARE: cells = squareCells(aim, p.radius); break
    case TargetShape.ALL: cells = allCells(); break
  }
  return clampToBoard(cells)
}

/** Várias miras só somam em Alvo Único (escolha criatura por criatura); o resto usa a primeira. */
export function cellsForAims(p: TargetPatternData | null, origin: Cell, aims: Cell[], facing: Cell = { x: 0, y: 0 }, extent = 1): Cell[] {
  if (!aims.length) return cellsFor(p, origin, origin, facing, extent)
  if (!p || p.shape !== TargetShape.SINGLE) return cellsFor(p, origin, aims[0], facing, extent)
  const out: Cell[] = []
  for (const aim of aims) for (const c of cellsFor(p, origin, aim, facing, extent)) if (!out.some(o => sameCell(o, c))) out.push(c)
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
    case TargetFilter.BY_CLASS: return hasClass(c.card, v)
    case TargetFilter.BY_ELEMENT: return c.hasElement(v)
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
  ctx.targetCells = cellsForAims(p, ctx.originCell, aims, ctx.aimDirection, ctx.originExtent)
  ctx.targets = creaturesIn(state, ctx.targetCells, p, ctx.sourcePlayer, ctx.sourceCreature)
  ctx.targetPlayers = []
  // Alvo Único: o invocador é atingido só quando é escolhido como alvo (a casa dele, além da borda)
  if (p && p.can_target_summoner && p.shape === TargetShape.SINGLE) {
    ctx.targetPlayers = [...new Set(aims.map(summonerOfCell).filter(i => i >= 0 && summonerAllowed(p, i, ctx.sourcePlayer)))]
  } else if (p && p.can_target_summoner) {
    if (p.side === TargetSide.ALLY) ctx.targetPlayers = [ctx.sourcePlayer]
    else if (p.side === TargetSide.ENEMY) ctx.targetPlayers = [ctx.opponentIndex()]
    else ctx.targetPlayers = [ctx.sourcePlayer, ctx.opponentIndex()]
  }
}

/** Alcance da mira de uma criatura (casas a partir do corpo): o Alcance (-1 = o tabuleiro todo), ou o raio se não tem. */
export const aimReach = (p: TargetPatternData | null) => (!p ? 1 : (p.range ?? 0) < 0 ? Math.max(WIDTH, HEIGHT) : (p.range ?? 0) > 0 ? p.range! : Math.max(1, p.radius))

/**
 * Distância de uma casa até o invocador: ele fica fora do tabuleiro, uma casa além da última
 * fileira do lado dele (RULE_CHANGES #14), então a fileira dele está a 1 casa.
 */
export const summonerDistance = (index: number, cell: Cell): number => (index === 0 ? HEIGHT - cell.y : cell.y + 1)

/** Alcance da mira de uma magia (casas a partir do invocador); -1 (ou sem Alcance) = sem limite. */
export const spellRange = (p: TargetPatternData | null): number => ((p?.range ?? 0) > 0 ? p!.range! : -1)

/** A mira de uma magia está ao alcance do invocador que a lança? (sem mira ou sem Alcance: sempre) */
export function spellAimInRange(p: TargetPatternData | null, index: number, cell: Cell): boolean {
  const r = spellRange(p)
  if (r < 0 || !needsAim(p)) return true
  return summonerDistance(index, cell) <= r
}

/** Pontos de mira oferecidos: as 4 direções (Linha/Cone) ou um quadrado do tamanho do raio. */
export function aimCandidates(p: TargetPatternData | null, origin: Cell, extent = 1): Cell[] {
  if (!needsAim(p)) return []
  if (isDirectional(p)) {
    // a casa logo à frente de cada borda do corpo (no meio dela)
    const mid = Math.floor((extent - 1) / 2)
    return [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }].map(d => {
      const { base, perp } = frontEdge(origin, d, extent)
      return { x: base.x + d.x + perp.x * mid, y: base.y + d.y + perp.y * mid }
    }).filter(isInside)
  }
  // ao alcance do corpo inteiro (raio do efeito)
  const reach = aimReach(p)
  const out: Cell[] = []
  for (let y = origin.y - reach; y < origin.y + extent + reach; y++) for (let x = origin.x - reach; x < origin.x + extent + reach; x++) {
    const c = { x, y }
    if (isInside(c) && distanceToBody(c, origin, extent) <= reach) out.push(c)
  }
  return out
}

/**
 * O invocador como alvo: ele fica fora do tabuleiro, uma casa além da última fileira do lado dele
 * (RULE_CHANGES #14); a mira nele é essa casa (a coluna não importa).
 */
export const summonerCell = (index: number, x = Math.floor(WIDTH / 2)): Cell => ({ x, y: index === 0 ? HEIGHT : -1 })
/** De qual invocador é esta casa de mira (-1: uma casa do tabuleiro). */
export const summonerOfCell = (c: Cell): number => (c.y === HEIGHT ? 0 : c.y === -1 ? 1 : -1)
/** O efeito pode atingir este invocador (pode atingir invocador, e o lado bate)? */
export function summonerAllowed(p: TargetPatternData | null, index: number, sourcePlayer: number): boolean {
  if (!p?.can_target_summoner) return false
  if (p.side === TargetSide.ALLY) return index === sourcePlayer
  if (p.side === TargetSide.ENEMY) return index !== sourcePlayer
  return true
}

/** Mira de quem tem corpo: puxada para dentro do alcance (raio) se veio de longe demais. */
export function clampAim(p: TargetPatternData | null, origin: Cell, aim: Cell, extent = 1): Cell {
  if (!p || isDirectional(p) || !needsAim(p)) return aim
  if (summonerOfCell(aim) >= 0) return aim
  const reach = aimReach(p)
  return {
    x: Math.max(origin.x - reach, Math.min(origin.x + extent - 1 + reach, aim.x)),
    y: Math.max(origin.y - reach, Math.min(origin.y + extent - 1 + reach, aim.y)),
  }
}

/** Miras que pegam alguém (ou todas, se o efeito também pode atingir um invocador). */
export function eligibleAims(state: MatchState, p: TargetPatternData | null, ctx: EffectContext): Cell[] {
  const out: Cell[] = []
  if (!needsAim(p)) return out
  for (const aim of aimCandidates(p, ctx.originCell, ctx.originExtent)) {
    const swept = cellsFor(p, ctx.originCell, aim, ctx.aimDirection, ctx.originExtent)
    if (creaturesIn(state, swept, p, ctx.sourcePlayer, ctx.sourceCreature).length) out.push(aim)
  }
  if (p?.shape === TargetShape.SINGLE) {
    // o invocador que o efeito pode atingir, se está ao alcance de quem mira
    for (const i of [ctx.sourcePlayer, ctx.opponentIndex()]) {
      if (!summonerAllowed(p, i, ctx.sourcePlayer)) continue
      const cell = summonerCell(i, ctx.originCell.x)
      if (distanceToBody(cell, ctx.originCell, ctx.originExtent) <= aimReach(p)) out.push(cell)
    }
    return out
  }
  if (!out.length && p && p.can_target_summoner) return aimCandidates(p, ctx.originCell, ctx.originExtent)
  return out
}

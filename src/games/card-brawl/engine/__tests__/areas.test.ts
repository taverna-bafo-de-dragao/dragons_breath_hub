// Áreas de efeito (RULE_CHANGES #16): toda forma, para criatura de 1 casa e de 2×2, em toda direção
// ou mira oferecida. O que é atingido é exatamente o que a prévia mostra, nada passa do alcance a
// partir do corpo e nada cai no próprio corpo.
import { describe, expect, it } from 'vitest'
import { Action } from '../actions'
import { Size, TargetShape, TargetSide } from '../enums'
import { cellsFor, coneCells, distanceToBody, lineCells, personalCells } from '../targeting'
import type { CreatureInstance } from '../creature'
import type { CreatureCardData } from '../types'
import { at, copyCard, definition, empty, fx, legacyCard, pattern, place } from './fixture'

const SHAPES: [string, number][] = [
  ['Linha', TargetShape.LINE], ['Cone', TargetShape.CONE], ['Cruz', TargetShape.CROSS],
  ['Explosão', TargetShape.BLAST], ['Quadrado', TargetShape.SQUARE], ['Pessoal', TargetShape.PERSONAL],
]
const RADIUS = 2
const key = (c: { x: number; y: number }) => `${c.x},${c.y}`

function caster(shape: number, size: number): CreatureCardData {
  return copyCard(legacyCard('goblin_fighter'), {
    id: `test_area_${shape}_${size}`, size,
    special_effect: definition(pattern(shape, { radius: RADIUS, side: TargetSide.ENEMY, max_targets: -1 }), [fx('DamageEffect', { amount: 1 })]),
  })
}

/** Um tabuleiro cheio de inimigos (de 1 casa) em volta de onde a criatura vai entrar. */
function crowd(origin: { x: number; y: number }, extent: number) {
  const m = empty(0)
  m.triggers.interactiveSeats = [0]
  const enemies: CreatureInstance[] = []
  for (let y = origin.y - 5; y < origin.y + extent + 5; y++) for (let x = origin.x - 5; x < origin.x + extent + 5; x++) {
    if (x < 0 || y < 0 || x > 15 || y > 11) continue
    if (distanceToBody({ x, y }, origin, extent) === 0) continue
    enemies.push(place(m, 'goblin_fighter', 1, at(x, y)))
  }
  return { m, enemies }
}

describe('áreas: o que a prévia mostra é o que é atingido', () => {
  for (const [name, shape] of SHAPES) for (const [label, size, extent] of [['1 casa', Size.MEDIUM, 1], ['2×2', Size.LARGE, 2]] as const) {
    it(`${name} · ${label}`, () => {
      const origin = at(6, 5)
      // uma rodada por opção oferecida (Pessoal não pede mira: uma rodada só)
      const probe = crowd(origin, extent)
      probe.m.summonCreature(0, caster(shape, size), origin)
      const options = probe.m.pendingTargetChoice()?.cells ?? [null]
      expect(options.length).toBeGreaterThan(0)
      for (const option of options) {
        const { m, enemies } = crowd(origin, extent)
        m.summonCreature(0, caster(shape, size), origin)
        const choice = m.pendingTargetChoice()
        const preview = option && choice ? cellsFor(choice.pattern, choice.origin, option, { x: 0, y: 0 }, choice.extent) : cellsFor(pattern(shape, { radius: RADIUS }), origin, origin, { x: 0, y: 0 }, extent)
        if (option) m.submit(Action.chooseTarget(0, option))
        const area = new Set(preview.map(key))
        const hit = enemies.filter(e => e.currentDef < e.getMaxDef() || !e.isAlive())
        // atingidos ⊆ área, e todo inimigo dentro da área foi atingido
        for (const e of hit) expect(area.has(key(e.anchor)), `${name} ${label} atingiu ${key(e.anchor)} fora da área`).toBe(true)
        for (const e of enemies) if (area.has(key(e.anchor))) expect(hit, `${name} ${label} não atingiu ${key(e.anchor)}`).toContain(e)
        // Linha, Cone e Pessoal saem do corpo: nunca caem nele (Cruz/Explosão/Quadrado miradas ao lado
        // podem cobrir a casa de quem solta, que não é alvo do próprio efeito no lado inimigo)
        const fromBody = shape === TargetShape.LINE || shape === TargetShape.CONE || shape === TargetShape.PERSONAL
        if (fromBody) for (const c of preview) expect(distanceToBody(c, origin, extent), `${name} ${label} caiu no corpo em ${key(c)}`).toBeGreaterThan(0)
        // nada além do alcance a partir do corpo (Explosão/Cruz/Quadrado: mira até RADIUS + o próprio raio)
        const max = shape === TargetShape.LINE || shape === TargetShape.CONE || shape === TargetShape.PERSONAL ? RADIUS : RADIUS * 2
        for (const c of preview) expect(distanceToBody(c, origin, extent), `${name} ${label} passou do alcance em ${key(c)}`).toBeLessThanOrEqual(max)
      }
    })
  }
})

describe('formas a partir do corpo inteiro', () => {
  it('cone de 2×2 sai da borda e é simétrico ao corpo', () => {
    // corpo em (6,5)-(7,6), para a direita: 2 casas no 1º passo, 4 no 2º
    const cells = coneCells(at(6, 5), { x: 1, y: 0 }, 2, 2).map(key)
    expect(cells).toEqual(['8,5', '8,6', '9,4', '9,5', '9,6', '9,7'])
  })
  it('linha de 2×2 tem a largura do corpo', () => {
    expect(lineCells(at(6, 5), { x: 0, y: 1 }, 2, 2).map(key)).toEqual(['6,7', '7,7', '6,8', '7,8'])
  })
  it('Pessoal envolve o corpo inteiro, como Explosão (sem as diagonais)', () => {
    const ring = personalCells(at(6, 5), 1, 2).map(key)
    expect(ring).toHaveLength(8)
    expect(ring).not.toContain('7,6')
    expect(ring).toContain('8,6')
    expect(ring).not.toContain('8,7')
  })
  it('Pessoal de 1 casa é a Explosão em volta dela, sem o centro', () => {
    const c = at(5, 5)
    for (const r of [1, 2, 3]) {
      const blast = cellsFor(pattern(TargetShape.BLAST, { radius: r }), c, c).map(key).filter(k => k !== '5,5').sort()
      expect(personalCells(c, r, 1).map(key).sort()).toEqual(blast)
    }
  })
  it('sem mira, Linha/Cone do jogador de cima apontam para baixo (o lado do inimigo)', () => {
    const m = empty(1)
    const victim = place(m, 'goblin_fighter', 0, at(6, 7))
    const before = victim.currentDef
    m.summonCreature(1, caster(TargetShape.LINE, Size.MEDIUM), at(6, 5))
    expect(victim.currentDef).toBeLessThan(before)
  })
})

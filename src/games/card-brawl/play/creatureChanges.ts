// O que mudou numa criatura em campo, em blocos para o inspetor: cada condição, bônus, penalidade,
// efeito de classe ganho ou perdido, troca de elemento, aura, equipamento e habilidade, com o ícone,
// o texto e a origem (a criatura ou a carta que causou). A carta impressa fica intacta acima.
import { CARD_TYPE_LABELS, ELEMENT_LABELS } from '../engine/enums'
import { cardType, isCreature, isEquipment } from '../engine/cards'
import { attackRange, classEffectDescription, classEffectLabel } from '../engine/classEffects'
import { statusDescription, statusLabel } from '../engine/statuses'
import { describeEffect } from '../engine/effects'
import type { ChangeSource, CreatureChange, CreatureInstance } from '../engine/creature'
import type { MatchState } from '../engine/state'
import type { CardData } from '../engine/types'

/** De onde veio: uma criatura (o sprite dela), uma carta (o ícone do tipo) ou o invocador. */
export interface BlockSource {
  kind: 'creature' | 'card' | 'player' | 'self'
  /** Carta cujo sprite ou ícone aparece. */
  cardId: string
  name: string
  /** A criatura de origem é do jogador (true), do adversário (false) ou não se sabe (null). */
  mine: boolean | null
}

export interface ChangeBlock {
  key: string
  icon: string
  title: string
  text: string
  tone: 'up' | 'down' | ''
  /** Rótulo pequeno do tipo de mudança. */
  tag: string
  source: BlockSource | null
}

const signed = (n: number) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`)

/** A origem em texto e imagem. */
export function sourceBlock(src: ChangeSource, self: CreatureInstance, state: MatchState, human: number, lookup: (id: string) => CardData | null | undefined): BlockSource | null {
  if (src.creatureId && src.creatureId === self.instanceId) return { kind: 'self', cardId: self.card.id, name: 'Ela mesma', mine: self.ownerIndex === human }
  const creature = src.creatureId ? state.getCreature(src.creatureId) : null
  if (creature) {
    // a carta que a criatura usou (equipamento, habilidade) vale mais que o sprite dela, quando não é a própria
    const used = src.cardId && src.cardId !== creature.card.id ? lookup(src.cardId) : null
    return { kind: 'creature', cardId: creature.card.id, name: used ? `${creature.card.display_name} · ${used.display_name}` : creature.card.display_name, mine: creature.ownerIndex === human }
  }
  const card = src.cardId ? lookup(src.cardId) : undefined
  if (card) return { kind: isCreature(card) ? 'creature' : 'card', cardId: card.id, name: card.display_name, mine: src.player < 0 ? null : src.player === human }
  if (src.player >= 0) return { kind: 'player', cardId: '', name: src.player === human ? 'Seu invocador' : 'Invocador inimigo', mine: src.player === human }
  return null
}

type BlockBody = Pick<ChangeBlock, 'icon' | 'title' | 'text' | 'tone' | 'tag'>

/** Ícone e nome de cada atributo. */
const STATS = [
  { key: 'atk', icon: 'ATK corpo a corpo', name: 'ATK' },
  { key: 'def', icon: 'DEF', name: 'DEF' },
  { key: 'vel', icon: 'VEL', name: 'VEL' },
  { key: 'range', icon: 'Alcance', name: 'Alcance' },
] as const

type StatKey = typeof STATS[number]['key']

/**
 * Um bloco por atributo que mudou, com a diferença real entre o valor de agora e o impresso (ATK 2 que
 * virou 5: ATK +3). A origem é quem mais contribuiu; o texto lista cada contribuição.
 */
function attributeBlocks(c: CreatureInstance, src: (s: ChangeSource) => BlockSource | null): ChangeBlock[] {
  const now: Record<StatKey, number> = {
    atk: c.getAtk() - c.card.atk,
    def: c.getMaxDef() - c.card.def,
    vel: c.getMoveBudget() - c.card.vel,
    // o alcance que vem de efeitos de classe (Alcance, por exemplo) aparece no bloco do efeito
    range: c.getAttackRange() - Math.max(1, attackRange(c.getClassEffects())),
  }
  const out: ChangeBlock[] = []
  for (const s of STATS) {
    const delta = now[s.key]
    if (!delta) continue
    const parts: { name: string; n: number; source: BlockSource | null }[] = []
    for (const ch of [...c.changes, ...c.auraChanges]) {
      if (ch.kind !== 'stat' || !ch[s.key]) continue
      const from = src(ch.source)
      const by = ch.status >= 0 ? statusLabel(ch.status) : from?.name ?? 'Efeito'
      parts.push({ name: by, n: ch[s.key], source: from })
    }
    for (const card of c.equipment) {
      const n = isEquipment(card) ? (card[`${s.key}_bonus` as 'atk_bonus'] ?? 0) : 0
      if (n) parts.push({ name: card.display_name, n, source: { kind: 'card', cardId: card.id, name: card.display_name, mine: null } })
    }
    const main = [...parts].sort((x, y) => Math.abs(y.n) - Math.abs(x.n))[0]
    out.push({
      key: `stat-${s.key}`, icon: s.icon, tag: 'Atributo', tone: delta > 0 ? 'up' : 'down',
      title: `${s.name} ${signed(delta)}`,
      text: parts.length ? parts.map(p => `${p.name} ${signed(p.n)}`).join(' · ') : (delta > 0 ? 'Bônus.' : 'Penalidade.'),
      source: main?.source ?? null,
    })
  }
  return out
}

/** Bloco de uma mudança que não é de atributo (os de atributo saem de attributeBlocks). */
function changeBlock(ch: CreatureChange, tag: string): BlockBody {
  switch (ch.kind) {
    case 'stat': return { icon: 'DEF', title: '', text: '', tone: '', tag }
    case 'grant': { const n = classEffectLabel(ch.effect); return { icon: n, title: `Ganhou ${n}`, text: classEffectDescription(ch.effect), tone: 'up', tag } }
    case 'revoke': { const n = classEffectLabel(ch.effect); return { icon: n, title: `Perdeu ${n}`, text: classEffectDescription(ch.effect), tone: 'down', tag } }
    case 'element': { const n = ELEMENT_LABELS[ch.element] ?? '?'; return { icon: n, title: `Elemento: ${n}`, text: `A criatura passa a ser de ${n} (energia e filtros).`, tone: '', tag } }
    case 'attack_element': { const n = ELEMENT_LABELS[ch.element] ?? '?'; return { icon: n, title: `Ataque de ${n}`, text: `Os ataques causam dano de ${n}.`, tone: 'up', tag } }
  }
}

/** O que a carta (equipamento ou habilidade) dá, em texto. */
function gearText(card: CardData, lookup: (id: string) => CardData | null | undefined): string {
  const parts: string[] = []
  if (isEquipment(card)) {
    if (card.atk_bonus) parts.push(`ATK ${signed(card.atk_bonus)}`)
    if (card.def_bonus) parts.push(`DEF ${signed(card.def_bonus)}`)
    if (card.vel_bonus) parts.push(`VEL ${signed(card.vel_bonus)}`)
    if (card.range_bonus) parts.push(`Alcance ${signed(card.range_bonus)}`)
  }
  const fx = card.special_effect?.effects.filter(Boolean).map(e => describeEffect(e!, id => lookup(id) ?? null)) ?? []
  return [...parts, ...fx].join(' · ') || CARD_TYPE_LABELS[cardType(card)]
}

/** Os blocos de mudança de uma criatura em campo, na ordem: dano, condições, atributos, mudanças, auras, equipamentos, habilidades. */
export function creatureChanges(c: CreatureInstance, state: MatchState, human: number, lookup: (id: string) => CardData | null | undefined): ChangeBlock[] {
  const out: ChangeBlock[] = []
  const src = (s: ChangeSource) => sourceBlock(s, c, state, human, lookup)

  // o dano sofrido (a DEF atual abaixo da máxima); bônus e penalidades aparecem nos blocos de cada efeito
  const max = c.getMaxDef(), def = c.currentDef
  if (def < max) out.push({ key: 'damage', icon: 'DEF', title: `DEF ${def}/${max}`, text: `${max - def} de dano.`, tone: 'down', tag: 'Dano', source: null })

  c.statuses.forEach((s, i) => {
    const name = statusLabel(s.id)
    const left = s.duration >= 0 ? ` · ${s.duration} turno(s)` : ' · permanente'
    out.push({
      key: `s${i}`, icon: name, title: `${name}${s.stacks > 1 ? ` ×${s.stacks}` : ''}${left}`, text: statusDescription(s.id), tone: '', tag: 'Condição',
      source: src({ creatureId: s.sourceCreatureId, cardId: s.sourceCardId, player: s.sourcePlayer }),
    })
  })
  out.push(...attributeBlocks(c, src))
  const push = (ch: CreatureChange, key: string, tag: string) => {
    if (ch.kind !== 'stat') out.push({ key, ...changeBlock(ch, tag), source: src(ch.source) })
  }
  c.changes.forEach((ch, i) => push(ch, `c${i}`, 'Efeito'))
  c.auraChanges.forEach((ch, i) => push(ch, `a${i}`, 'Aura'))
  c.equipment.forEach((card, i) => out.push({
    key: `e${i}`, icon: CARD_TYPE_LABELS[cardType(card)], title: card.display_name, text: gearText(card, lookup), tone: 'up', tag: 'Equipamento',
    source: { kind: 'card', cardId: card.id, name: card.display_name, mine: c.ownerIndex === human },
  }))
  c.abilities.forEach((card, i) => out.push({
    key: `h${i}`, icon: CARD_TYPE_LABELS[cardType(card)], title: card.display_name, text: gearText(card, lookup), tone: 'up', tag: 'Habilidade',
    source: { kind: 'card', cardId: card.id, name: card.display_name, mine: c.ownerIndex === human },
  }))
  return out
}

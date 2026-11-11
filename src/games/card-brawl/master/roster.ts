// O que a página do Mestre mostra de cada oponente: retrato, arquétipo e o que sai das coleções.
import { cardType, isCreature } from '../engine/cards'
import { CardType } from '../engine/enums'
import { cardPool, type OpponentProfile } from '../engine/ai/personality'
import { CARDS } from '../play/setup'
import { wiki } from '../data.js'

/** O que cada arquétipo faz, em uma linha. */
export const ARCHETYPES: Record<string, string> = {
  aggro: 'Corre para o seu invocador e troca vida por dano.',
  attrition: 'Desgasta o seu lado com condições e aguenta a longo prazo.',
  bulwark: 'Fecha o caminho com defensores e protege a própria vida.',
  control: 'Prende, enfraquece e só avança quando o campo é dele.',
  elementalist: 'Junta Energia Elemental e despeja magias.',
  midrange: 'Monta peças fortes e equipa as melhores.',
  swarm: 'Enche o tabuleiro de criaturas e se espalha.',
}

export interface RosterInfo { creatures: number; spells: number; others: number; total: number; sprite: { w: number; h: number } | null }

/** Tamanho do conjunto de cartas e o retrato (a criatura de Nível mais alto com sprite na Wiki). */
export function rosterInfo(p: OpponentProfile): RosterInfo {
  const pool = cardPool(p, CARDS)
  const creatures = pool.filter(isCreature)
  const face = [...creatures].sort((a, b) => b.lvl - a.lvl || a.id.localeCompare(b.id))
    .map(c => (wiki.byId as Record<string, any>)[c.id]).find(w => w?.sprite)
  return {
    creatures: creatures.length,
    spells: pool.filter(c => cardType(c) === CardType.SPELL).length,
    others: pool.length - creatures.length,
    total: pool.length,
    sprite: face?.sprite ?? null,
  }
}

export const fitSprite = (s: { w: number; h: number }, box = 64) => Math.max(1, Math.floor(box / Math.max(s.w, s.h)))

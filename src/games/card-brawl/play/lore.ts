// A lore da Taverna Bafo de Dragão (data/lore.json, explicada em docs/LORE.md): os capítulos da tela
// de História, a origem e a fala de cada oponente (tela de versus) e as frases do Contador de
// Histórias no fim da partida.
import data from '../data/lore.json'

export interface LoreChapter {
  id: string
  title: string
  sprite?: string
  epigraph?: string
  paragraphs: string[]
  locked?: boolean
  lockedText?: string
}
export interface OpponentLore { origin: string; line: string }
export interface Lore {
  title: string
  host: { name: string; sprite: string }
  chapters: LoreChapter[]
  opponents: Record<string, OpponentLore>
  result: { win: string[]; lose: string[] }
}

export const LORE = data as Lore

/** Origem e fala de um oponente; os criados no Mestre ainda não têm. */
export const opponentLore = (id: string | null | undefined): OpponentLore | null => (id ? LORE.opponents[id] ?? null : null)

/** Uma frase do Contador para o fim da partida. */
export function hostLine(won: boolean, pick = Math.random()): string {
  const lines = won ? LORE.result.win : LORE.result.lose
  return lines[Math.min(lines.length - 1, Math.floor(pick * lines.length))] ?? ''
}

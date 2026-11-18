// A lore da Taverna Bafo de Dragão (data/lore.json, explicada em docs/LORE.md): os capítulos da tela
// de História, um por letra de música.
import data from '../data/lore.json'

export interface LoreChapter {
  id: string
  title: string
  sprite?: string
  epigraph?: string
  /** Um trecho de uma das canções, mostrado no fim do capítulo. */
  note?: { text: string; song: string }
  paragraphs: string[]
  locked?: boolean
  lockedText?: string
}
export interface Lore {
  title: string
  chapters: LoreChapter[]
}

export const LORE = data as Lore

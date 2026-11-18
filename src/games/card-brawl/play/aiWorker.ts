// Web Worker da IA. Mantém um espelho da partida: a mesma semente, os mesmos baralhos e as mesmas
// ações aceitas dão o mesmo estado (o motor é determinístico), então só as ações cruzam a fronteira.
import { MatchManager } from '../engine/manager'
import { OpponentAI } from '../engine/ai/opponent'
import { BALANCED, PROFILES } from '../engine/ai/personality'
import { CardRegistry } from '../engine/cards'
import { applyConfig } from '../engine/config'
import type { MatchAction } from '../engine/actions'
import type { CardData } from '../engine/types'
import type { MatchSetup } from './setup'

export type ToWorker =
  | { kind: 'init'; setup: MatchSetup; cards: Record<string, CardData> }
  | { kind: 'observe'; action: MatchAction }
  | { kind: 'think'; id: number }
export type FromWorker = { kind: 'action'; id: number; action: MatchAction | null; candidates: number; ms: number }

// As cartas chegam da página no 'init' (não importa o cards.json: o Worker não leva outra cópia).
let CARDS: CardRegistry | null = null
let mirror: MatchManager | null = null
let brain: OpponentAI | null = null

self.onmessage = (e: MessageEvent<ToWorker>) => {
  const msg = e.data
  if (msg.kind === 'init') {
    const s = msg.setup
    if (s.config) applyConfig(s.config)
    CARDS ??= new CardRegistry(msg.cards)
    mirror = new MatchManager(CARDS, s.seed)
    mirror.triggers.interactiveSeats = [s.human]
    mirror.startMatch(s.decks[0], s.decks[1], s.names, s.skills, s.extras ?? null)
    brain = new OpponentAI(CARDS, 1 - s.human, s.personality ?? PROFILES.find(p => p.id === s.profileId)?.personality ?? BALANCED, s.tieSeed)
  } else if (msg.kind === 'observe') {
    mirror?.submit(msg.action)
  } else if (msg.kind === 'think') {
    const t = performance.now()
    const action = mirror && brain ? brain.nextAction(mirror.state) : null
    const reply: FromWorker = { kind: 'action', id: msg.id, action, candidates: brain?.lastCandidates ?? 0, ms: performance.now() - t }
    ;(self as unknown as Worker).postMessage(reply)
  }
}

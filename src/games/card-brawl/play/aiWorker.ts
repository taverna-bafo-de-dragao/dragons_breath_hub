// Web Worker da IA. Mantém um espelho da partida: a mesma semente, os mesmos baralhos e as mesmas
// ações aceitas dão o mesmo estado (o motor é determinístico), então só as ações cruzam a fronteira.
import { MatchManager } from '../engine/manager'
import { OpponentAI } from '../engine/ai/opponent'
import { BALANCED } from '../engine/ai/personality'
import type { MatchAction } from '../engine/actions'
import { CARDS, profileById, type MatchSetup } from './setup'

export type ToWorker =
  | { kind: 'init'; setup: MatchSetup }
  | { kind: 'observe'; action: MatchAction }
  | { kind: 'think'; id: number }
export type FromWorker = { kind: 'action'; id: number; action: MatchAction | null; candidates: number; ms: number }

let mirror: MatchManager | null = null
let brain: OpponentAI | null = null

self.onmessage = (e: MessageEvent<ToWorker>) => {
  const msg = e.data
  if (msg.kind === 'init') {
    const s = msg.setup
    mirror = new MatchManager(CARDS, s.seed)
    mirror.triggers.interactiveSeats = [s.human]
    mirror.startMatch(s.decks[0], s.decks[1], s.names, s.skills)
    brain = new OpponentAI(CARDS, 1 - s.human, profileById(s.profileId)?.personality ?? BALANCED, s.tieSeed)
  } else if (msg.kind === 'observe') {
    mirror?.submit(msg.action)
  } else if (msg.kind === 'think') {
    const t = performance.now()
    const action = mirror && brain ? brain.nextAction(mirror.state) : null
    const reply: FromWorker = { kind: 'action', id: msg.id, action, candidates: brain?.lastCandidates ?? 0, ms: performance.now() - t }
    ;(self as unknown as Worker).postMessage(reply)
  }
}

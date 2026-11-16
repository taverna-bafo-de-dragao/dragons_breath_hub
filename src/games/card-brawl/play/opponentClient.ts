// Quem joga pelo oponente: a IA num Web Worker, com a mesma IA na thread principal de reserva
// (navegador sem Worker, erro no Worker ou espelho fora de sincronia).
import { OpponentAI } from '../engine/ai/opponent'
import { BALANCED } from '../engine/ai/personality'
import type { MatchAction } from '../engine/actions'
import type { MatchState } from '../engine/state'
import { CARDS, CARDS_DATA, profileById, type MatchSetup } from './setup'
import type { FromWorker, ToWorker } from './aiWorker'

export class OpponentClient {
  private worker: Worker | null = null
  private nextId = 0
  private waiting = new Map<number, (a: MatchAction | null) => void>()
  private local: OpponentAI

  constructor(private setup: MatchSetup) {
    this.local = new OpponentAI(CARDS, 1 - setup.human, setup.personality ?? profileById(setup.profileId)?.personality ?? BALANCED, setup.tieSeed)
    try {
      this.worker = new Worker(new URL('./aiWorker.ts', import.meta.url), { type: 'module' })
      this.worker.onmessage = (e: MessageEvent<FromWorker>) => {
        const done = this.waiting.get(e.data.id)
        this.waiting.delete(e.data.id)
        done?.(e.data.action)
      }
      this.worker.onerror = () => this.dropWorker()
      this.post({ kind: 'init', setup: structuredClone(setup), cards: CARDS_DATA })
    } catch {
      this.worker = null
    }
  }

  get usingWorker(): boolean { return this.worker !== null }

  /** Toda ação aceita pela partida real vai para o espelho do Worker. */
  observe(action: MatchAction): void {
    // cópia em JSON: a ação pode trazer objetos reativos da interface (casas escolhidas), que o
    // structuredClone recusa, e a exceção interromperia a jogada no meio
    if (this.worker) this.post({ kind: 'observe', action: JSON.parse(JSON.stringify(action)) })
  }

  /** O próximo passo do oponente. */
  think(state: MatchState): Promise<MatchAction | null> {
    if (!this.worker) return Promise.resolve(this.local.nextAction(state))
    const id = ++this.nextId
    return new Promise(resolve => {
      this.waiting.set(id, resolve)
      this.post({ kind: 'think', id })
    })
  }

  /** O Worker propôs algo que a partida real recusou: segue com a IA local daqui em diante. */
  fallback(state: MatchState): MatchAction | null {
    this.dropWorker()
    return this.local.nextAction(state)
  }

  dispose(): void { this.dropWorker() }

  private post(msg: ToWorker): void { this.worker?.postMessage(msg) }

  private dropWorker(): void {
    this.worker?.terminate()
    this.worker = null
    for (const done of this.waiting.values()) done(null)
    this.waiting.clear()
  }
}

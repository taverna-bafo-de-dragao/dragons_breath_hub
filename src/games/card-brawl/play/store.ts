// Estado do jogador na interface: o progresso (coleção, moedas, nível, baralhos) e as opções,
// gravados no localStorage do navegador. O progresso é um PlayerProgress do motor dentro de um
// reactive(), então qualquer tela que o leia se atualiza sozinha.
import { markRaw, reactive, watch } from 'vue'
import { PlayerProgress, type KeyValueStore } from '../engine/economy/progress'
import { MemoryStore } from '../engine/economy/progress'
import { CARDS, STARTER_DECK } from './setup'

function browserStore(): KeyValueStore {
  try {
    const probe = '__cb_probe__'
    localStorage.setItem(probe, '1')
    localStorage.removeItem(probe)
    // Um adaptador, não o próprio localStorage: o Vue não pode marcar (nem observar) o Storage.
    return markRaw({
      getItem: (k: string) => localStorage.getItem(k),
      setItem: (k: string, v: string) => localStorage.setItem(k, v),
      removeItem: (k: string) => localStorage.removeItem(k),
    })
  } catch {
    // Janela privada ou armazenamento bloqueado: joga normalmente, só não guarda.
    return markRaw(new MemoryStore())
  }
}

const store = browserStore()

let progressInstance: PlayerProgress | null = null

/** O progresso do jogador (carregado na primeira chamada). */
export function useProgress(): PlayerProgress {
  if (!progressInstance) {
    const p = new PlayerProgress(markRaw(CARDS), STARTER_DECK, store)
    p.load()
    progressInstance = reactive(p) as PlayerProgress
  }
  return progressInstance
}

// --- opções -----------------------------------------------------------------------------------

export type ArtMode = 'sprite' | 'splash' | 'both'
export const ART_MODE_LABELS: Record<ArtMode, string> = { sprite: 'Sprite', splash: 'Splash Art', both: 'Sprite + Splash Art' }

export interface Settings {
  version: number
  volumes: { master: number; music: number; effects: number }
  /** Arte nas cartas da mão e da coleção (a Splash Art só existe em algumas cartas). */
  cardArt: ArtMode
  /** Compra a carta do turno sozinha. */
  autoDraw: boolean
  /** Atraso entre os passos do oponente, em ms. */
  opponentDelay: number
  /** Mostra a Splash Art em tela cheia quando uma carta que tem uma entra em jogo. */
  splashEntrance: boolean
  /** Último baralho escolhido (para jogar e para abrir no construtor). */
  lastDeck: string
  /** Tamanho da HUD e das cartas na partida (0 = automático, pelo tamanho da tela). */
  hudScale: number
  /** Abrir o jogo em tela cheia. */
  fullscreen: boolean
}

const SETTINGS_KEY = 'card-brawl/settings'
const DEFAULTS: Settings = { version: 1, volumes: { master: 0.8, music: 0.6, effects: 0.8 }, cardArt: 'sprite', autoDraw: true, opponentDelay: 500, splashEntrance: true, lastDeck: '', hudScale: 0, fullscreen: true }

function loadSettings(): Settings {
  try {
    const raw = JSON.parse(store.getItem(SETTINGS_KEY) ?? 'null')
    if (raw && typeof raw === 'object') return { ...DEFAULTS, ...raw, volumes: { ...DEFAULTS.volumes, ...(raw.volumes ?? {}) } }
  } catch { /* opções ilegíveis: padrão */ }
  return structuredClone(DEFAULTS)
}

export const settings = reactive<Settings>(loadSettings())
watch(settings, s => { try { store.setItem(SETTINGS_KEY, JSON.stringify(s)) } catch { /* sem armazenamento */ } }, { deep: true })

export function resetSettings(): void { Object.assign(settings, structuredClone(DEFAULTS)) }

/** Escalas oferecidas nas Opções (0 = automático). */
export const HUD_SCALES = [0, 0.6, 0.7, 0.8, 0.9, 1, 1.1]
/**
 * A escala da HUD em uso. No automático, a HUD foi desenhada para uma tela de ~1150 px de altura
 * e encolhe em telas menores (até 60%); no celular a mão já tem a própria redução.
 */
export function hudScaleFor(choice: number, w: number, h: number): number {
  if (choice > 0) return choice
  if (w <= 760) return 1
  return Math.round(Math.max(0.6, Math.min(1, h / 1150, w / 1900)) * 100) / 100
}

/**
 * Tela cheia, se a opção estiver ligada. O navegador só deixa entrar logo depois de um clique;
 * fora disso o pedido falha em silêncio e o jogo tenta de novo no próximo clique.
 */
export function enterFullscreen(): void {
  if (!settings.fullscreen || document.fullscreenElement || !document.documentElement.requestFullscreen) return
  void document.documentElement.requestFullscreen().catch(() => {})
}
export function leaveFullscreen(): void {
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
}

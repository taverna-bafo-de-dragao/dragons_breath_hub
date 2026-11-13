// Som do jogo (porte de game_sounds.gd e da música do Godot): efeitos curtos, música de fundo por
// tela, e o tema e a voz das cartas que têm. Os volumes vêm das Opções (geral × música/efeitos).
// O navegador só toca som depois de um gesto do jogador: a música espera o primeiro clique.
import { reactive, watch } from 'vue'
import { Ev, type MatchEvent } from '../engine/actions'
import { settings } from './store'
import { CARDS } from './setup'
import soundsJson from '../data/sounds.json'

/**
 * Sons dos eventos da interface (Mestre › Sons; data/sounds.json), cada um um arquivo da pasta sfx:
 * - card: comprar carta, apresentar carta e virar as cartas ao abrir um pacote;
 * - splash: a Splash Art e a apresentação do efeito especial;
 * - equip: equipamento e habilidade;
 * - cursor: o mouse passando por uma opção (menu, carta, token…);
 * - select: clicar numa opção.
 */
export type SoundEvent = 'card' | 'splash' | 'equip' | 'cursor' | 'select'
export const SOUND_EVENTS: SoundEvent[] = ['card', 'splash', 'equip', 'cursor', 'select']
export const BASE_SOUNDS: Record<SoundEvent, string | null> = { ...(soundsJson as Record<SoundEvent, string | null>) }
/** Os sons em uso (o Mestre troca estes). */
export const EVENT_SOUNDS: Record<SoundEvent, string | null> = reactive({ ...BASE_SOUNDS })
/** Toca o som de um evento da interface (nenhum, se o Mestre tirou). */
export function playEventSound(kind: SoundEvent): void { playSound(EVENT_SOUNDS[kind]) }

const BASE = './games/card-brawl-web/'
export type Sfx = 'attack' | 'card_draw' | 'cursor' | 'equip' | 'hit' | 'select' | 'summon' | 'splash_art'
const SFX_FILE: Record<Sfx, string> = {
  attack: 'sfx/system/attack.wav', card_draw: 'sfx/system/card_draw.wav', cursor: 'sfx/system/cursor.wav', equip: 'sfx/system/equip.wav',
  hit: 'sfx/system/hit.wav', select: 'sfx/system/select.wav', summon: 'sfx/system/summon.wav', splash_art: 'sfx/system/splash_art.mp3',
}
export type Track = 'menu' | 'match'
const TRACK_FILE: Record<Track, string> = { menu: 'music/menu.mp3', match: 'music/match.mp3' }
/** A música do menu toca uma vez só (não volta ao começo); a da partida fica em laço. */
const TRACK_LOOP: Record<Track, boolean> = { menu: false, match: true }

const hasAudio = typeof window !== 'undefined' && typeof Audio !== 'undefined'
const effectsVolume = () => settings.volumes.master * settings.volumes.effects
const musicVolume = () => settings.volumes.master * settings.volumes.music

let unlocked = false
let music: HTMLAudioElement | null = null
let wanted: { src: string; loop: boolean; theme?: boolean } | null = null
const lastPlayed = new Map<string, number>()

/** Caminho público de um res:// do Godot (temas e vozes das cartas). */
export function cardAudio(res: string | null | undefined): string {
  if (!res) return ''
  const file = res.split('/').pop()!
  return BASE + (res.includes('/music/') ? 'themes/' : 'voices/') + file
}

export function playSfx(name: Sfx): void {
  if (!hasAudio || !unlocked) return
  const v = effectsVolume()
  if (v <= 0) return
  // o mesmo som várias vezes no mesmo instante (um golpe em área) toca uma vez só
  const now = performance.now()
  if (now - (lastPlayed.get(name) ?? 0) < 60) return
  lastPlayed.set(name, now)
  const a = new Audio(BASE + SFX_FILE[name])
  a.volume = Math.min(1, v)
  void a.play().catch(() => {})
}

/** Um som da pasta sfx ("sfx/system/hit.wav"), o de uma animação (Mestre). Repetido no mesmo instante, toca uma vez. */
export function playSound(path: string | null | undefined): void {
  if (!path || !hasAudio || !unlocked) return
  const v = effectsVolume()
  if (v <= 0) return
  const now = performance.now()
  if (now - (lastPlayed.get(path) ?? 0) < 60) return
  lastPlayed.set(path, now)
  const a = new Audio(BASE + path)
  a.volume = Math.min(1, v)
  void a.play().catch(() => {})
}

/** Toca um som da pasta sfx para ouvir (o Mestre, ao escolher): mesmo antes do 1º clique da partida. */
export function previewSound(path: string | null | undefined): void {
  if (!path || !hasAudio) return
  const a = new Audio(BASE + path)
  a.volume = Math.min(1, Math.max(0.2, effectsVolume()))
  void a.play().catch(() => {})
}

export function playVoice(res: string | null | undefined): void {
  const src = cardAudio(res)
  if (!hasAudio || !unlocked || !src || effectsVolume() <= 0) return
  const a = new Audio(src)
  a.volume = Math.min(1, effectsVolume())
  void a.play().catch(() => {})
}

function startMusic(): void {
  if (!hasAudio || !unlocked || !wanted) return
  const full = new URL(wanted.src, location.href).href
  // a mesma música já tocou até o fim (menu): não recomeça ao trocar de tela
  if (music && music.src === full && music.ended) return
  if (music && music.src === full) { music.volume = Math.min(1, musicVolume()); if (music.paused && musicVolume() > 0) void music.play().catch(() => {}); return }
  music?.pause()
  music = new Audio(wanted.src)
  music.loop = wanted.loop
  music.volume = Math.min(1, musicVolume())
  // tema de carta: ao acabar, volta a música de fundo
  if (wanted.theme) music.onended = () => { if (resumeTrack) playMusic(resumeTrack) }
  if (musicVolume() > 0) void music.play().catch(() => {})
}

let resumeTrack: Track | null = null

/** Música de fundo de uma tela (null = silêncio). */
export function playMusic(track: Track | null): void {
  resumeTrack = track
  wanted = track ? { src: BASE + TRACK_FILE[track], loop: TRACK_LOOP[track] } : null
  if (!wanted) { music?.pause(); music = null; return }
  startMusic()
}

/** Tema de uma carta: toca uma vez por cima da música da partida, que volta depois. */
export function playTheme(res: string | null | undefined): void {
  const src = cardAudio(res)
  if (!src) return
  wanted = { src, loop: false, theme: true }
  startMusic()
}

if (hasAudio) {
  const unlock = () => {
    if (unlocked) return
    unlocked = true
    startMusic()
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
  watch(() => [settings.volumes.master, settings.volumes.music], () => {
    if (!music) return
    music.volume = Math.min(1, musicVolume())
    if (musicVolume() <= 0) music.pause()
    else if (music.paused && !music.ended && unlocked) void music.play().catch(() => {})
  })
}

/** Os sons de uma leva de eventos da partida, do ponto de vista de `human`. */
export function soundsFor(events: MatchEvent[], human: number): void {
  for (const e of events) {
    const d = e.data
    switch (e.type) {
      case Ev.CARD_DRAWN: if (d.player === human && !d.opening_hand) playEventSound('card'); break
      case Ev.CREATURE_SUMMONED: playSfx('summon'); break
      case Ev.CARD_PLAYED: {
        const c = CARDS.get(d.card_id)
        if (c?.$class === 'EquipmentCard' || c?.$class === 'AbilityCard') playEventSound('equip')
        break
      }
      case Ev.CREATURE_ATTACKED: playSfx('attack'); break
    }
  }
}

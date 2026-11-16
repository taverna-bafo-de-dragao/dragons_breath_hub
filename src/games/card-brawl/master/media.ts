// Mídia que o editor do Mestre oferece e mostra como o jogo: sprites e Splash Arts (as imagens da
// Wiki), vozes e temas (public/games/card-brawl-web) e as folhas de animação do Godot
// (fx/all/index.json, exportadas por tools/export_web_effects.gd ... all).
import { reactive } from 'vue'
import { TARGET_SHAPE_LABELS, TARGET_SIDE_LABELS, TRIGGER_TYPE_LABELS, CLASS_EFFECT_LABELS } from '../engine/enums'
import { describeEffect } from '../engine/effects'
import { classEffectDescription } from '../engine/classEffects'
import { isCreature, printedClassEffects } from '../engine/cards'
import type { CardData, EffectDefinitionData } from '../engine/types'
import { img, wiki } from '../data.js'
import { CARDS } from '../play/setup'
import cardsJson from '../data/cards.json'

const WEB = './games/card-brawl-web/'

export interface SpriteOption { res: string; label: string; sprite: { src: string; frames: number; w: number; h: number } | null; art: string }
export interface ImageOption { res: string; label: string; src: string }
export interface AudioOption { res: string; label: string; src: string }
export interface SheetOption { name: string; path: string; frames: number; src: string }

const RAW = cardsJson as unknown as Record<string, CardData>

/** Sprites que existem: o da Wiki para cada caminho de arte das cartas. */
let spriteCache: SpriteOption[] | null = null
let splashCache: ImageOption[] | null = null
export function spriteOptions(): SpriteOption[] {
  if (spriteCache && wiki.loaded) return spriteCache
  const seen = new Map<string, SpriteOption>()
  for (const look of wiki.cards as any[]) {
    if (!look.artPath || seen.has(look.artPath)) continue
    seen.set(look.artPath, { res: look.artPath, label: look.name, sprite: look.sprite ?? null, art: look.art ?? '' })
  }
  const out = [...seen.values()].sort((a, b) => a.label.localeCompare(b.label))
  if (wiki.loaded) spriteCache = out
  return out
}
export const spriteFor = (res: string | null | undefined): SpriteOption | null => (res ? spriteOptions().find(o => o.res === res) ?? null : null)

/** Splash Arts que existem: as das cartas que têm uma (imagem exportada pela Wiki). */
export function splashOptions(): ImageOption[] {
  if (splashCache && wiki.loaded) return splashCache
  const out: ImageOption[] = []
  for (const look of wiki.cards as any[]) {
    const res = RAW[look.id]?.splash_art
    if (look.splash && res && !out.some(o => o.res === res)) out.push({ res, label: look.name, src: img(look.splash) })
  }
  out.sort((a, b) => a.label.localeCompare(b.label))
  if (wiki.loaded) splashCache = out
  return out
}
export const splashFor = (res: string | null | undefined): ImageOption | null => (res ? splashOptions().find(o => o.res === res) ?? null : null)

const VOICES = ['HalflingBard', 'HalflingHero', 'LizardfolkHero', 'PaladinHero']
const THEMES = ['HalflingHero', 'LizardfolkHero', 'Lucios', 'PaladinHero']
export const VOICE_OPTIONS: AudioOption[] = VOICES.map(n => ({ res: `res://sounds/voices/${n}.mp3`, label: n, src: `${WEB}voices/${n}.mp3` }))
export const THEME_OPTIONS: AudioOption[] = THEMES.map(n => ({ res: `res://music/themes/${n}.mp3`, label: n, src: `${WEB}themes/${n}.mp3` }))
export const audioFor = (res: string | null | undefined, list: AudioOption[]): AudioOption | null => (res ? list.find(o => o.res === res) ?? null : null)

/** Folhas de animação do Godot (carregadas uma vez). */
export const sheets = reactive({ loaded: false, list: [] as SheetOption[] })
export async function loadSheets(): Promise<void> {
  if (sheets.loaded) return
  try {
    const index = await fetch(`${WEB}fx/all/index.json`).then(r => r.json()) as { name: string; path: string; frames: number }[]
    sheets.list = index.map(s => ({ ...s, src: `${WEB}fx/all/${s.name}.webp` }))
  } catch { sheets.list = [] }
  sheets.loaded = true
}
export const sheetFor = (res: string | null | undefined): SheetOption | null => (res ? sheets.list.find(s => s.path === res) ?? null : null)
/** As folhas que o jogo usa quando a carta não escolhe uma. */
export const DEFAULT_SHEETS: Record<string, string> = {
  summon: 'res://assets/animations/effects/26.png',
  attack: 'res://assets/animations/effects/273.png',
  effect: '',
}

// --- prévia: as linhas da descrição como a Wiki exporta -------------------------------------

const glossaryText = (group: string, name: string): string =>
  ((wiki.glossary as any)?.[group] as { name: string; description: string }[] | undefined)?.find(x => x.name === name)?.description ?? ''

/** Linhas do efeito especial: ativador, forma (com lado, alvos e raio) e cada efeito. */
export function specialEntries(def: EffectDefinitionData | null): { name: string; description: string }[] {
  if (!def) return []
  const out: { name: string; description: string }[] = []
  const trig = TRIGGER_TYPE_LABELS[def.trigger]
  if (trig) out.push({ name: trig, description: glossaryText('triggers', trig) })
  const p = def.pattern
  if (p) {
    const shape = TARGET_SHAPE_LABELS[p.shape]
    const parts = [glossaryText('shapes', shape), `Atinge: ${TARGET_SIDE_LABELS[p.side] ?? '?'}`, p.max_targets < 0 ? 'Sem limite de alvos.' : `Até ${p.max_targets} alvo(s).`, `Raio ${p.radius}.`, ...((p.range ?? 0) > 0 ? [`Alcance ${p.range}.`] : (p.range ?? 0) < 0 ? ['Alcance sem limite.'] : []), ...(def.cumulative ? ['Cumulativo: o mesmo alvo pode ser escolhido mais de uma vez.'] : [])]
    out.push({ name: shape, description: parts.filter(Boolean).join('\n') })
  }
  for (const e of def.effects) if (e) {
    let text = ''
    try { text = describeEffect(e, id => CARDS.get(id)) } catch { text = e.$class }
    out.push({ name: '', description: text })
  }
  return out
}

/** A aparência que o GameCard usa (sprite, Splash Art, linhas) para a carta em edição. */
export function lookFor(card: CardData): Record<string, any> {
  const base = (wiki.byId as Record<string, any>)[card.id] ?? {}
  const sprite = spriteFor(card.art)
  const splash = splashFor(card.splash_art)
  const classEntries = isCreature(card) ? printedClassEffects(card).map(e => ({ name: CLASS_EFFECT_LABELS[e], description: classEffectDescription(e) })) : []
  return {
    ...base,
    sprite: sprite?.sprite ?? null,
    art: sprite?.art ?? base.art ?? '',
    splash: splash ? (wiki.cards as any[]).find(l => RAW[l.id]?.splash_art === card.splash_art)?.splash ?? null : null,
    entries: [...classEntries, ...specialEntries(card.special_effect)],
    description: card.description,
  }
}

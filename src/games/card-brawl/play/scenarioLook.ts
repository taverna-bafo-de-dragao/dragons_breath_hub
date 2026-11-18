// A cara do tabuleiro sob um cenário (RULE_CHANGES #19): a cor das casas puxa para o elemento dele e
// um clima do pixelfx (chuva, neve, névoa…) passa no fundo. O cenário pode escolher outro clima
// (`weather`: "pixelfx:weather/rain") ou nenhum ("none"); vazio = o padrão do elemento.
import type { ScenarioCardData } from '../engine/types'
import { isPixelFx, pixelFxId } from './pixelfx'

/** Clima padrão de cada elemento: o efeito (pasta weather do pixelfx) e a linha de cor (null = a dele). */
export const DEFAULT_WEATHER: Record<number, { fx: string; color: number | null } | null> = {
  0: null,
  1: { fx: 'weather/god-rays', color: 0 },
  2: { fx: 'weather/rain', color: null },
  3: { fx: 'weather/falling-leaves', color: null },
  4: { fx: 'weather/clouds', color: null },
  5: { fx: 'weather/snow', color: null },
  6: { fx: 'weather/storm', color: null },
  7: { fx: 'weather/god-rays', color: null },
  8: { fx: 'weather/fog', color: 8 },
  9: { fx: 'weather/aurora', color: null },
  10: { fx: 'weather/shooting-stars', color: 1 },
  11: { fx: 'weather/rain', color: 3 },
  12: { fx: 'weather/fog', color: 3 },
}

/** Os climas que o Mestre pode escolher. */
export const WEATHER_OPTIONS: { value: string; label: string }[] = [
  ['aurora', 'Aurora'], ['blizzard', 'Nevasca'], ['cherry-blossoms', 'Pétalas'], ['clouds', 'Nuvens'], ['falling-leaves', 'Folhas'],
  ['fireflies', 'Vaga-lumes'], ['fog', 'Névoa'], ['god-rays', 'Raios de luz'], ['rain', 'Chuva'], ['shooting-stars', 'Estrelas cadentes'],
  ['snow', 'Neve'], ['storm', 'Tempestade'],
].map(([id, label]) => ({ value: `pixelfx:weather/${id}`, label }))

/** O clima de um cenário (null = nenhum). */
export function weatherOf(card: ScenarioCardData | null): { id: string; color: number | null; tint: string | null } | null {
  if (!card) return null
  if (card.weather === 'none') return null
  // a cor escolhida no cenário vale para qualquer clima; sem ela, a do padrão do elemento (ou a do efeito)
  const tint = card.weather_tint && /^#[0-9a-f]{6}$/i.test(card.weather_tint) ? card.weather_tint : null
  const own = card.weather_color ?? null
  if (isPixelFx(card.weather)) return { id: pixelFxId(card.weather!), color: own, tint }
  const d = DEFAULT_WEATHER[card.element]
  return d ? { id: d.fx, color: own ?? d.color, tint } : null
}

/** Cor do elemento para as casas (GameEnums.ELEMENT_TINTS). */
export const ELEMENT_BOARD_TINT: Record<number, number> = {
  0: 0xd9d9e0, 1: 0xff7326, 2: 0x1fd1d1, 3: 0x8cbf4d, 4: 0xccf2ff, 5: 0x99e6ff, 6: 0x3b6cff,
  7: 0xfff7b3, 8: 0x734da6, 9: 0xe8343a, 10: 0xff66bf, 11: 0xbfd933, 12: 0x2e8a3a,
}

/** Mistura duas cores (0 = a primeira, 1 = a segunda). */
export function mixColor(a: number, b: number, k: number): number {
  const ch = (c: number, s: number) => (c >> s) & 255
  const m = (s: number) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * k) << s
  return m(16) | m(8) | m(0)
}

/** '#rrggbb' → número (null se não for cor). */
export const hexColor = (h: string | null | undefined): number | null => (h && /^#[0-9a-f]{6}$/i.test(h) ? parseInt(h.slice(1), 16) : null)

/** O clima de uma Masmorra (mesmas regras do cenário: vazio = o padrão do elemento; "none" = nenhum). */
export function dungeonWeather(d: { element: number; weather?: string; weather_tint?: string | null } | null): { id: string; color: number | null; tint: string | null } | null {
  if (!d || d.weather === 'none') return null
  const tint = d.weather_tint && /^#[0-9a-f]{6}$/i.test(d.weather_tint) ? d.weather_tint : null
  if (isPixelFx(d.weather)) return { id: pixelFxId(d.weather!), color: null, tint }
  const def = DEFAULT_WEATHER[d.element]
  return def ? { id: def.fx, color: def.color, tint } : null
}

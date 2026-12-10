// Campanhas: o ícone de cada página. Cada tipo tem um ícone padrão do Material Design Icons; o Mestre
// pode trocar por qualquer outro do MDI (page.icon guarda o nome e o desenho, para a Wiki não precisar
// carregar a biblioteca inteira). Organizações também podem usar um brasão (page.image), que vem antes.
import {
  mdiBookOpenVariant, mdiCalendarStar, mdiCreation, mdiAccount, mdiSkull, mdiSack, mdiCrystalBall, mdiShieldSword, mdiFlag, mdiFlagVariant,
  mdiAccountGroup, mdiOrbit, mdiStarShooting, mdiWeatherSunny, mdiFire, mdiAtom, mdiGhost, mdiWeatherNight, mdiMushroom,
  mdiEarth, mdiMap, mdiWaves, mdiTerrain, mdiRoadVariant, mdiImageFilterHdr, mdiCastle, mdiHomeCity, mdiTunnelOutline,
  mdiPickaxe, mdiPillar, mdiPipeLeak, mdiMapMarkerStar, mdiGlassMugVariant, mdiChurch, mdiStore, mdiTempleBuddhist, mdiHandsPray, mdiStarFourPoints, mdiHumanMaleFemale, mdiAccountMultipleOutline, mdiSwordCross, mdiShieldStar, mdiScriptText, mdiStarCircle, mdiAutoFix,
} from '@mdi/js'
import { imageUrl, isEmblem } from './images'
import { categoryOf, type Page } from './types'
import { ICON_FROM } from './place'

export interface PageIconChoice {
  /** Nome no MDI, em kebab-case ("crown"). */
  name: string
  /** O desenho (atributo d do path, caixa 24×24). */
  path: string
}

/** Ícone padrão de cada tipo de página. */
export const TYPE_ICONS: Record<string, string> = {
  historico: mdiBookOpenVariant, evento: mdiCalendarStar, mito: mdiCreation,
  personagem: mdiAccount, inimigo: mdiSkull,
  item: mdiSack, artefato: mdiCrystalBall,
  faccao: mdiShieldSword, nacao: mdiFlag, grupo: mdiAccountGroup, pais: mdiFlagVariant,
  panteao: mdiTempleBuddhist, religiao: mdiHandsPray, divindade: mdiStarFourPoints,
  raca: mdiHumanMaleFemale, subraca: mdiAccountMultipleOutline,
  classe: mdiSwordCross, subclasse: mdiShieldStar, antecedente: mdiScriptText, talento: mdiStarCircle, magia: mdiAutoFix,
  plano_material: mdiOrbit, plano_astral: mdiStarShooting, plano_superior: mdiWeatherSunny, plano_inferior: mdiFire,
  plano_elemental: mdiAtom, plano_etereo: mdiGhost, plano_sombrio: mdiWeatherNight, plano_fantastico: mdiMushroom,
  mundo: mdiEarth, continente: mdiMap, oceano: mdiWaves, territorio: mdiTerrain, rota: mdiRoadVariant, regiao: mdiImageFilterHdr,
  cidade: mdiCastle, distrito: mdiHomeCity, caverna: mdiTunnelOutline, mina: mdiPickaxe, ruina: mdiPillar, esgoto: mdiPipeLeak,
  ponto_interesse: mdiMapMarkerStar, taverna: mdiGlassMugVariant, templo: mdiChurch, loja: mdiStore,
}

export type PageVisual = { kind: 'img'; url: string; round: boolean } | { kind: 'mdi'; path: string }

/**
 * O que representa a página: o token do personagem, o brasão da organização, o ícone escolhido ou o
 * ícone padrão do tipo (nessa ordem).
 */
/** O ícone próprio da página (token, brasão ou ícone escolhido), ou null se usa o padrão do tipo. */
function ownVisual(p: Pick<Page, 'image' | 'icon' | 'sheet'>): PageVisual | null {
  const token = imageUrl(p.sheet?.token)
  if (token) return { kind: 'img', url: token, round: true }
  if (isEmblem(p.image) && imageUrl(p.image)) return { kind: 'img', url: imageUrl(p.image), round: false }
  if (p.icon?.path) return { kind: 'mdi', path: p.icon.path }
  return null
}

/**
 * O ícone da página. Organização sem ícone próprio herda o da organização pai (Grupo ← Facção ← Nação),
 * subindo até achar um; sem nenhum, o padrão do tipo. `pages` são as páginas da campanha.
 */
export function pageVisual(p: Pick<Page, 'type' | 'image' | 'icon' | 'sheet'> & { parent?: string | null; nation?: string | null }, pages?: Record<string, Page>): PageVisual {
  const own = ownVisual(p)
  if (own) return own
  // Cidade herda o ícone da Nação (lugar) acima dela; Distrito, o da Cidade (place.ts ICON_FROM)
  const up = pages && ICON_FROM[p.type]
  if (up) {
    const seen = new Set<string>()
    for (let id = p.parent ?? null; id && pages[id] && !seen.has(id); id = pages[id].parent) {
      seen.add(id)
      if (pages[id].type === up) return pageVisual(pages[id], pages)
    }
  }
  // Nação (lugar): o ícone da organização Nação ligada (que pode ela mesma herdar)
  if (pages && p.type === 'pais' && p.nation && pages[p.nation]?.type === 'nacao') return pageVisual(pages[p.nation], pages)
  if (pages && categoryOf(p.type) === 'organizacao') {
    const seen = new Set<string>()
    for (let id = p.parent ?? null; id && pages[id] && !seen.has(id); id = pages[id].parent) {
      seen.add(id)
      if (categoryOf(pages[id].type) !== 'organizacao') break
      const v = ownVisual(pages[id])
      if (v) return v
    }
  }
  return { kind: 'mdi', path: TYPE_ICONS[p.type] ?? mdiMapMarkerStar }
}

/** Desenho SVG aceitável: só os comandos e números de um path. */
const PATH_RE = /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\-+\s]{1,20000}$/
export function sanitizeIcon(raw: unknown): PageIconChoice | null {
  const r = raw as Partial<PageIconChoice> | null
  if (!r || typeof r !== 'object' || typeof r.name !== 'string' || typeof r.path !== 'string' || !PATH_RE.test(r.path)) return null
  return { name: r.name.slice(0, 80), path: r.path }
}

/** "mdiCrownOutline" → "crown-outline". */
export const mdiName = (exportName: string) => exportName.slice(3).replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Za-z])([0-9])/g, '$1-$2').toLowerCase()

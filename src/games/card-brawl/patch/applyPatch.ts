// Aplica um patch do Mestre (.md) aos dados do jogo. Funções puras: recebem os arquivos já lidos
// (objetos) e devolvem o que mudou; quem lê e grava o disco é scripts/card-brawl-patch.mjs.
//
// O patch tem um bloco ```json card-brawl-patch com tudo (os patches novos); os antigos, sem esse
// bloco, são lidos pelos blocos ```json de cada seção.
//
// O que cada seção muda:
//   cartas        → data/cards.json (a carta inteira) e a entrada da Wiki (public/wiki/card-brawl/cards.json)
//   oponentes     → data/ai.json (profiles.<id>)
//   coleções      → data/constants.json (COLLECTION_LABELS, de onde sai o enums.ts), data/shop.json
//                   (pacotes) e data/collection_icons.json (ícone escolhido)
//   configurações → CONFIG_DEFAULTS em engine/config.ts
//   masmorra      → data/dungeons.json (tipo → id → registro; null = sai do arquivo)
import type { CardData, CreatureCardData, EffectDefinitionData } from '../engine/types'
import type { RawProfile } from '../engine/ai/personality'
import {
  ALIGNMENT_LABELS, CARD_TYPE_LABELS, CLASS_EFFECT_LABELS, COLLECTION_LABELS, CREATURE_CLASS_LABELS, CREATURE_TYPE_LABELS,
  ELEMENT_LABELS, RARITY_LABELS, SIZE_LABELS, TARGET_SHAPE_LABELS, TARGET_SIDE_LABELS, TRIGGER_TYPE_LABELS,
} from '../engine/enums'
import { cardType, collectionsOf, isCreature, printedClassEffects, sizeExtent } from '../engine/cards'
import { classEffectDescription } from '../engine/classEffects'
import { describeEffect } from '../engine/effects'
import { statusLabel } from '../engine/statuses'

export const PATCH_BLOCK = 'card-brawl-patch'

export interface PatchPack { id: string; display_name: string; required_account_level: number; price: number; card_count: number }
export interface PatchCollection { id: number; label: string; icon: string; iconPath?: string; description: string; pack: (PatchPack & { collection?: number; description?: string }) | null }
export interface PatchData {
  cards: Record<string, CardData>
  opponents: Record<string, RawProfile>
  newCollections: Record<number, string>
  collections: Record<number, PatchCollection>
  config: Record<string, number>
  /** Animações padrão por elemento (data/animations.json). */
  animations?: Record<string, unknown>
  /** Animações de efeitos de classe e condições (data/effect_animations.json). */
  effectAnimations?: { classEffects?: Record<string, unknown>; statuses?: Record<string, unknown> }
  /** Textos padrão (grupo → chave → texto): efeitos de classe, condições, ativadores, formas. */
  texts?: Record<string, Record<string, string>>
  /** Sons dos eventos da interface (evento → arquivo da pasta sfx; null = nenhum). */
  sounds?: Record<string, string | null>
  /** Ajustes de tela (data/screens.json): a transição. */
  screens?: Record<string, string | null>
  /** Ícones de termos (nome → escolha; null = volta ao original). */
  icons?: Record<string, { icon: string; path?: string } | null>
  /** Registros do modo Masmorra (data/dungeons.json): tipo → id → registro; null = removido. */
  dungeons?: Record<string, Record<string, ({ name: string } & Record<string, unknown>) | null>>
}

export const emptyPatch = (): PatchData => ({ cards: {}, opponents: {}, newCollections: {}, collections: {}, config: {} })

// --- leitura ----------------------------------------------------------------------------------

/** Lê o patch. Usa o bloco completo quando existe; senão, cada bloco json pela seção em que está. */
export function parsePatch(md: string): PatchData {
  const full = md.match(new RegExp('```json ' + PATCH_BLOCK + '\\s*\\n([\\s\\S]*?)\\n```'))
  if (full) return { ...emptyPatch(), ...JSON.parse(full[1]) }

  const out = emptyPatch()
  const lines = md.split(/\r?\n/)
  let h1 = '', h2 = ''
  let seenTitle = false
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (/^# /.test(line)) {
      if (!seenTitle) { seenTitle = true; continue }
      h1 = line.slice(2).trim(); h2 = ''
      continue
    }
    if (/^## /.test(line)) { h2 = line.slice(3).trim(); continue }
    // tabela das coleções novas: | número | nome |
    if (h2 === 'Coleções novas') {
      const row = line.match(/^\|\s*(\d+)\s*\|\s*(.+?)\s*\|$/)
      if (row) out.newCollections[Number(row[1])] = row[2]
    }
    if (line.trim() !== '```json') continue
    const body: string[] = []
    for (i++; i < lines.length && lines[i].trim() !== '```'; i++) body.push(lines[i])
    const data = JSON.parse(body.join('\n'))
    if (h1.startsWith('Configurações')) Object.assign(out.config, data)
    else if (h1 === 'Oponentes') Object.assign(out.opponents, data)
    else if (h2 === 'Coleções alteradas') out.collections[data.id] = data
    else if (data && typeof data === 'object' && typeof data.id === 'string' && data.$class) out.cards[data.id] = data
  }
  return out
}

// --- arquivos ------------------------------------------------------------------------------------

export interface GameFiles {
  cards: Record<string, CardData>
  wiki: { cards: any[]; glossary: any }
  ai: { personalities: Record<string, unknown>; profiles: Record<string, RawProfile & Record<string, unknown>> }
  shop: { packs: any[] }
  constants: { GameEnums: { COLLECTION_LABELS: Record<string, string> } & Record<string, unknown> } & Record<string, unknown>
  collectionIcons: Record<string, { icon: string; path?: string }>
  configText: string
  animations?: Record<string, unknown>
  effectAnimations?: { classEffects: Record<string, unknown>; statuses: Record<string, unknown> }
  termIcons?: Record<string, { icon: string; path?: string }>
  sounds?: Record<string, string | null>
  screens?: Record<string, string | null>
  dungeons?: Record<string, Record<string, unknown>>
}

export interface ApplyResult {
  /** Quais arquivos mudaram. */
  changed: { cards: boolean; wiki: boolean; ai: boolean; shop: boolean; constants: boolean; collectionIcons: boolean; config: boolean; animations?: boolean; effectAnimations?: boolean; termIcons?: boolean; sounds?: boolean; screens?: boolean; dungeons?: boolean }
  report: string[]
  warnings: string[]
}

/** Aplica o patch nos arquivos (muda os objetos recebidos; configText volta em files.configText). */
export function applyPatch(files: GameFiles, patch: PatchData): ApplyResult {
  const r: ApplyResult = {
    changed: { cards: false, wiki: false, ai: false, shop: false, constants: false, collectionIcons: false, config: false },
    report: [], warnings: [],
  }

  // coleções primeiro: as cartas podem usar uma coleção nova
  const labels = files.constants.GameEnums.COLLECTION_LABELS
  for (const [id, name] of Object.entries(patch.newCollections)) {
    if (labels[id] !== name) { labels[id] = name; r.changed.constants = true; r.report.push(`Coleção nova ${id}: ${name}`) }
  }
  for (const c of Object.values(patch.collections)) applyCollection(files, c, r)

  for (const card of Object.values(patch.cards)) {
    const before = files.cards[card.id]
    files.cards[card.id] = card
    r.changed.cards = true
    r.report.push(`Carta ${before ? '' : 'nova '}${card.display_name} (${card.id})`)
    if (!before) {
      const img = addWikiEntry(files, card)
      r.changed.wiki = true
      if (img) r.warnings.push(`${card.id}: carta nova com arte própria; as imagens da Wiki precisam estar em public/wiki/card-brawl/img (${img.join(', ')}).`)
    }
    if (before && before.art !== card.art) r.warnings.push(`${card.id}: sprite trocado; as imagens da Wiki vêm da exportação do Godot.`)
    if (before && (before as any).splash_art !== (card as any).splash_art) r.warnings.push(`${card.id}: Splash Art trocada; as imagens da Wiki vêm da exportação do Godot.`)
    if (updateWikiEntry(files, card, labels)) r.changed.wiki = true
  }

  for (const [id, raw] of Object.entries(patch.opponents)) {
    const isNew = !files.ai.profiles[id]
    // mantém campos que o Mestre não edita (ex.: portrait, $class); um oponente novo ganha os padrões
    const old = files.ai.profiles[id] ?? { $class: 'OpponentProfile', portrait: 'res://assets/portraits/test.png' }
    files.ai.profiles[id] = { ...old, ...raw }
    if (!raw.overrides) delete (files.ai.profiles[id] as any).overrides
    r.changed.ai = true
    r.report.push(`Oponente ${isNew ? 'novo ' : ''}${raw.display_name} (${id})`)
  }

  if (patch.texts) for (const [group, entries] of Object.entries(patch.texts)) for (const [key, text] of Object.entries(entries)) {
    if (applyTextToFiles(files, group, key, text)) { r.changed.constants = true; r.changed.wiki = true; r.report.push(`Texto (${group}) ${key}`) }
    else r.warnings.push(`Texto desconhecido ignorado: ${group}/${key}`)
  }
  if (patch.icons && Object.keys(patch.icons).length && files.termIcons) {
    for (const [name, choice] of Object.entries(patch.icons)) {
      if (choice) files.termIcons[name] = choice
      else delete files.termIcons[name]
    }
    r.changed.termIcons = true
    r.report.push(`Ícones: ${Object.keys(patch.icons).length} termo(s)`)
  }
  if (patch.animations && Object.keys(patch.animations).length && files.animations) {
    for (const [el, values] of Object.entries(patch.animations)) files.animations[el] = values
    r.changed.animations = true
    r.report.push(`Animações padrão: ${Object.keys(patch.animations).length} elemento(s)`)
  }
  const eff = patch.effectAnimations
  const effCount = eff ? Object.keys(eff.classEffects ?? {}).length + Object.keys(eff.statuses ?? {}).length : 0
  if (eff && effCount && files.effectAnimations) {
    for (const group of ['classEffects', 'statuses'] as const) {
      for (const [id, step] of Object.entries(eff[group] ?? {})) files.effectAnimations[group][id] = step
    }
    r.changed.effectAnimations = true
    r.report.push(`Animações de efeitos de classe e condições: ${effCount}`)
  }
  if (patch.sounds && Object.keys(patch.sounds).length && files.sounds) {
    for (const [kind, path] of Object.entries(patch.sounds)) files.sounds[kind] = path
    r.changed.sounds = true
    r.report.push(`Sons: ${Object.keys(patch.sounds).length} evento(s)`)
  }
  if (patch.screens && Object.keys(patch.screens).length && files.screens) {
    for (const [k, v] of Object.entries(patch.screens)) files.screens[k] = v
    r.changed.screens = true
    r.report.push(`Telas: ${Object.keys(patch.screens).join(', ')}`)
  }
  const dn = patch.dungeons
  if (dn && files.dungeons) {
    for (const [kind, entries] of Object.entries(dn)) {
      if (!Object.keys(entries ?? {}).length) continue
      if (!files.dungeons[kind]) { r.warnings.push(`Tipo de registro da Masmorra desconhecido ignorado: ${kind}`); continue }
      for (const [id, rec] of Object.entries(entries)) {
        const table = files.dungeons[kind] as Record<string, unknown>
        if (rec) { r.report.push(`Masmorra · ${kind} ${id in table ? '' : 'novo '}${rec.name} (${id})`); table[id] = rec }
        else if (id in table) { delete table[id]; r.report.push(`Masmorra · ${kind} removido (${id})`) }
        r.changed.dungeons = true
      }
    }
  }
  if (Object.keys(patch.config).length) {
    const next = setConfigDefaults(files.configText, patch.config)
    for (const k of next.unknown) r.warnings.push(`Configuração desconhecida ignorada: ${k}`)
    if (next.text !== files.configText) { files.configText = next.text; r.changed.config = true }
    for (const [k, v] of Object.entries(patch.config)) if (!next.unknown.includes(k)) r.report.push(`Configuração ${k} = ${v}`)
  }
  return r
}

function applyCollection(files: GameFiles, c: PatchCollection, r: ApplyResult): void {
  const labels = files.constants.GameEnums.COLLECTION_LABELS
  const id = String(c.id)
  const previous = labels[id]
  if (previous !== c.label) { labels[id] = c.label; r.changed.constants = true }
  // ícone: o escolhido; sem escolha, fica o que já tem — e, se foi renomeada, o do nome antigo
  const icons = files.collectionIcons
  const before = JSON.stringify(icons[id] ?? null)
  if (c.icon.startsWith('mdi:') && c.iconPath) icons[id] = { icon: c.icon, path: c.iconPath }
  else if (c.icon) icons[id] = { icon: c.icon }
  else if (previous && previous !== c.label && !icons[id]) icons[id] = { icon: previous }
  if (JSON.stringify(icons[id] ?? null) !== before) r.changed.collectionIcons = true
  // pacote da loja
  const i = files.shop.packs.findIndex(p => p.collection === c.id)
  if (c.pack) {
    const pack = { id: c.pack.id, display_name: c.pack.display_name, description: c.description, collection: c.id, required_account_level: c.pack.required_account_level, price: c.pack.price, card_count: c.pack.card_count }
    if (i >= 0) files.shop.packs[i] = { ...files.shop.packs[i], ...pack }
    else files.shop.packs.push(pack)
  } else if (i >= 0) files.shop.packs.splice(i, 1)
  r.changed.shop = true
  r.report.push(`Coleção ${c.label} (${c.id})${c.pack ? ` · pacote ${c.pack.price} moedas` : ' · sem pacote'}`)
}

// --- textos padrão --------------------------------------------------------------------------------

const TEXT_LABELS: Record<string, (k: number) => string> = {
  classEffects: k => CLASS_EFFECT_LABELS[k],
  statuses: k => statusLabel(k),
  triggers: k => TRIGGER_TYPE_LABELS[k],
  shapes: k => TARGET_SHAPE_LABELS[k],
}

/** Grava um texto padrão no constants.json e no glossário da Wiki (e nas linhas das cartas da Wiki que o copiavam). */
export function applyTextToFiles(files: GameFiles, group: string, key: string, text: string): boolean {
  const K = files.constants as any
  let before: string | undefined
  switch (group) {
    case 'classEffects': { const row = K.ClassEffectRegistry?.TABLE?.[key]; if (!row) return false; before = row.description; row.description = text; break }
    case 'statuses': if (!K.StatusRegistry?.DESCRIPTIONS || !(key in K.StatusRegistry.DESCRIPTIONS)) return false; before = K.StatusRegistry.DESCRIPTIONS[key]; K.StatusRegistry.DESCRIPTIONS[key] = text; break
    case 'triggers': if (!(key in (K.GameEnums.TRIGGER_TYPE_DESCRIPTIONS ?? {}))) return false; before = K.GameEnums.TRIGGER_TYPE_DESCRIPTIONS[key]; K.GameEnums.TRIGGER_TYPE_DESCRIPTIONS[key] = text; break
    case 'shapes': if (!(key in (K.GameEnums.TARGET_SHAPE_DESCRIPTIONS ?? {}))) return false; before = K.GameEnums.TARGET_SHAPE_DESCRIPTIONS[key]; K.GameEnums.TARGET_SHAPE_DESCRIPTIONS[key] = text; break
    default: return false
  }
  const name = TEXT_LABELS[group]?.(Number(key))
  const entry = (files.wiki.glossary?.[group] as { name: string; description: string }[] | undefined)?.find(x => x.name === name)
  const glossBefore = entry?.description
  if (entry) entry.description = text
  // linhas das cartas da Wiki com o mesmo nome e o texto antigo passam ao novo
  for (const w of files.wiki.cards) for (const e of w.entries ?? []) {
    if (e.name === name && (e.description === before || e.description === glossBefore)) e.description = text
  }
  return true
}

// --- configuração --------------------------------------------------------------------------------

/** Troca valores em CONFIG_DEFAULTS no texto de engine/config.ts (linhas "  chave: valor,"). */
export function setConfigDefaults(text: string, values: Record<string, number>): { text: string; unknown: string[] } {
  const start = text.indexOf('export const CONFIG_DEFAULTS = {')
  const end = text.indexOf('\n}', start)
  if (start < 0 || end < 0) throw new Error('CONFIG_DEFAULTS não encontrado em config.ts')
  let block = text.slice(start, end)
  const unknown: string[] = []
  for (const [k, v] of Object.entries(values)) {
    const re = new RegExp(`(\\n  ${k}: )[-0-9.e]+(,)`)
    if (!re.test(block)) { unknown.push(k); continue }
    block = block.replace(re, `$1${v}$2`)
  }
  return { text: text.slice(0, start) + block + text.slice(end), unknown }
}

// --- Wiki ----------------------------------------------------------------------------------------

/** Os ícones (pixel art do Godot) que a Wiki já usa, para as entradas refeitas usarem os mesmos. */
function iconTables(files: GameFiles) {
  const byName = new Map<string, string>()
  const byClass = new Map<string, string>()
  const byElement = new Map<string, string>()
  const byEffect = new Map<string, string>()
  for (const w of files.wiki.cards) {
    for (const e of w.entries ?? []) if (e.name && e.icon && !byName.has(e.name)) byName.set(e.name, e.icon)
    if (w.creatureClass && w.classIcon) byClass.set(w.creatureClass, w.classIcon)
    if (w.element && w.elementIcon) byElement.set(w.element, w.elementIcon)
    // linhas sem nome = um efeito cada, na ordem dos efeitos da carta
    const raw = files.cards[w.id] as any
    const effects = (raw?.special_effect?.effects ?? []).filter(Boolean)
    const lines = (w.entries ?? []).filter((e: any) => !e.name)
    effects.forEach((eff: any, k: number) => { if (lines[k]?.icon && !byEffect.has(eff.$class)) byEffect.set(eff.$class, lines[k].icon) })
  }
  return { byName, byClass, byElement, byEffect }
}

const glossaryText = (glossary: any, group: string, name: string): string =>
  (glossary?.[group] as { name: string; description: string }[] | undefined)?.find(x => x.name === name)?.description ?? ''

/** O nome do arquivo de imagem que a exportação da Wiki dá a um caminho res:// (sem a extensão). */
export const wikiImageBase = (res: string): string =>
  res.replace(/^res:\/\//, '').replace(/\.[a-z0-9]+$/i, '').toLowerCase().replace(/ /g, '-').replace(/\//g, '_')

/**
 * Cria a entrada da Wiki de uma carta nova (os campos fixos; o resto vem de updateWikiEntry). A arte
 * vem de uma carta que já usa o mesmo sprite; arte nova segue o nome que a exportação da Wiki daria.
 * Devolve as imagens que precisam existir em public/wiki/card-brawl/img (null se já existem).
 */
export function addWikiEntry(files: GameFiles, card: CardData): string[] | null {
  const list = files.wiki.cards
  if (list.some(w => w.id === card.id)) return null
  const raw = card as any
  const same = raw.art ? list.find(w => w.artPath === raw.art) : null
  const kind = CARD_TYPE_LABELS[cardType(card)]
  const group = /^res:\/\/assets\/characters\/([^/]+)\//.exec(raw.art ?? '')?.[1]
  const entry: any = { id: card.id, file: raw.file ?? '', name: card.display_name, kind, typeLabel: kind }
  if (group) entry.group = group
  let missing: string[] | null = null
  if (raw.art) {
    entry.artPath = raw.art
    if (same) {
      entry.art = same.art
      if (same.sprite) entry.sprite = { ...same.sprite }
    } else {
      const base = wikiImageBase(raw.art)
      const [w, h] = raw.sprite_frame_size ?? [16, 16]
      entry.art = `${base}_0_0_${w}_${h}.png`
      entry.sprite = { src: `${base}.png`, frames: raw.sprite_frame_count ?? 1, w, h }
      missing = [entry.sprite.src, entry.art]
    }
  }
  const splash = raw.splash_art ? list.find(w => (files.cards[w.id] as any)?.splash_art === raw.splash_art && w.splash) : null
  if (splash) entry.splash = splash.splash
  list.push(entry)
  updateWikiEntry(files, card, files.constants.GameEnums.COLLECTION_LABELS)
  return missing
}

/** Refaz os campos da entrada da Wiki que vêm dos dados da carta. Devolve se mudou algo. */
export function updateWikiEntry(files: GameFiles, card: CardData, labels: Record<string, string>): boolean {
  const list = files.wiki.cards
  const i = list.findIndex(w => w.id === card.id)
  if (i < 0) return false
  const icons = iconTables(files)
  const old = list[i]
  const g = files.wiki.glossary
  const lookup = (id: string) => files.cards[id] ?? null
  const def = (card as any).special_effect as EffectDefinitionData | null

  const entries: { icon: string; name: string; description: string }[] = []
  let classEffects: string[] = []
  if (isCreature(card)) {
    classEffects = printedClassEffects(card as CreatureCardData).map(e => CLASS_EFFECT_LABELS[e])
    for (const e of printedClassEffects(card as CreatureCardData)) {
      const name = CLASS_EFFECT_LABELS[e]
      entries.push({ icon: icons.byName.get(name) ?? '', name, description: classEffectDescription(e) })
    }
  }
  let effect: any = null
  if (def) {
    const trigger = TRIGGER_TYPE_LABELS[def.trigger] ?? ''
    const triggerDesc = glossaryText(g, 'triggers', trigger)
    const parts = def.effects.filter(Boolean).map(e => { try { return describeEffect(e!, lookup) } catch { return e!.$class } })
    const p = def.pattern
    const shape = p ? TARGET_SHAPE_LABELS[p.shape] : ''
    const shapeDesc = glossaryText(g, 'shapes', shape)
    // como a exportação do Godot: "Forma · descrição", o lado, os alvos (e o raio, quando passa de 1)
    const reach = p ? [`Atinge: ${TARGET_SIDE_LABELS[p.side] ?? '?'}`, p.max_targets < 0 ? 'Sem limite de alvos.' : `Até ${p.max_targets} alvo(s).`, p.radius > 1 ? `Raio ${p.radius}.` : '', (p.range ?? 0) > 0 ? `Alcance ${p.range}.` : (p.range ?? 0) < 0 ? 'Alcance sem limite.' : '', def.cumulative ? 'Cumulativo: o mesmo alvo pode ser escolhido mais de uma vez.' : ''].filter(Boolean) : []
    const target = p ? [shapeDesc ? `${shape} · ${shapeDesc}` : shape, ...reach].join('\n') : ''
    effect = { text: def.display_name || parts.join(', '), continuous: !!def.continuous, trigger, triggerDesc, parts, target }
    if (trigger) entries.push({ icon: icons.byName.get(trigger) ?? '', name: trigger, description: triggerDesc })
    if (p) entries.push({ icon: icons.byName.get(shape) ?? '', name: shape, description: [shapeDesc, ...reach].filter(Boolean).join('\n') })
    def.effects.filter(Boolean).forEach((e, k) => entries.push({ icon: icons.byEffect.get(e!.$class) ?? '', name: '', description: parts[k] }))
  }

  const element = ELEMENT_LABELS[(card as any).element ?? 0]
  const next: any = {
    ...old,
    name: card.display_name,
    kind: old.kind ?? CARD_TYPE_LABELS[cardType(card)],
    lvl: card.lvl, headerCost: card.lvl, expCost: card.lvl,
    rarity: RARITY_LABELS[card.rarity], rarityRank: card.rarity,
    element, elementIcon: icons.byElement.get(element) ?? old.elementIcon,
    collections: [...collectionsOf(card)].sort((a, b) => a - b).map(c => labels[String(c)] ?? COLLECTION_LABELS[c] ?? String(c)),
    description: card.description ?? '',
    effect, entries,
  }
  if (isCreature(card)) {
    const c = card as CreatureCardData
    const cls = CREATURE_CLASS_LABELS[c.creature_class]
    Object.assign(next, {
      atk: c.atk, def: c.def, vel: c.vel, size: SIZE_LABELS[c.size], extent: sizeExtent(c.size),
      creatureClass: cls, classIcon: icons.byClass.get(cls) ?? old.classIcon, kindIcon: icons.byClass.get(cls) ?? old.kindIcon,
      alignment: ALIGNMENT_LABELS[c.alignment], creatureType: CREATURE_TYPE_LABELS[c.creature_type],
      classEffects, immuneTo: (c.immune_to ?? []).map(statusLabel),
    })
  }
  if (JSON.stringify(next) === JSON.stringify(old)) return false
  list[i] = next
  return true
}

// --- escrita -------------------------------------------------------------------------------------

/** O bloco que o Mestre põe no fim do patch: tudo o que o script precisa, num JSON só. */
export function patchBlock(data: PatchData): string {
  return '```json ' + PATCH_BLOCK + '\n' + JSON.stringify(data, null, 2) + '\n```'
}

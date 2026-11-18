// Estado da página do Mestre: as cartas originais (como vieram de data/cards.json), as salvas em
// memória nesta sessão e o patch em Markdown com o que mudou.
// "Salvar" também troca a carta no registro do jogo (CARDS): uma partida aberta depois já usa a
// versão editada. Nada é gravado no disco; o patch é o que leva as mudanças para a base.
import { reactive } from 'vue'
import cardsJson from '../data/cards.json'
import { CARDS } from '../play/setup'
import type { CardData } from '../engine/types'
import { applyRules } from './schema'
import { COLLECTION_LABELS } from '../engine/enums'
import { PERSONALITIES, PROFILES, type OpponentProfile, type Personality, type RawProfile } from '../engine/ai/personality'
import { CATALOG, type BoosterPack } from '../engine/economy/shop'
import { CONFIG, CONFIG_DEFAULTS, CONFIG_SPECS, applyConfig, type ConfigKey, type EngineConfig } from '../engine/config'
import { gameIcon, setIconOverride, setTermIcon, type IconChoice } from '../icons'
import termIconsJson from '../data/term_icons.json'
import { BASE_SOUNDS, EVENT_SOUNDS, type SoundEvent } from '../play/audio'
import { BASE_SCREENS, SCREENS, type ScreenSettings } from '../play/screens'
import { patchBlock } from '../patch/applyPatch'
import { GAME_VERSION } from '../version'
import { BASE_DEFAULTS, BASE_EFFECT_ANIMS, setEffectAnim, setElementDefaults, type EffectGroup, type ElementDefaults } from '../play/animDefaults'
import type { AnimStep } from '../play/animChain'
import { TEXT_GROUPS, applyText, originalText, type TextGroupId } from './texts'
import { BASE_DUNGEON, DUNGEON_KINDS, KIND_LABELS, type DungeonKind, type DungeonRecord } from '../dungeon/data'

/** Uma coleção como o Mestre edita: nome, ícone, descrição e o pacote da loja (se tiver). */
export interface CollectionData {
  id: number
  label: string
  /** '' = o ícone pelo nome; 'mdi:mdiCrown' = um ícone do Material Design; outro texto = o ícone desse nome do jogo. */
  icon: string
  /** Desenho do ícone MDI escolhido (para não carregar a biblioteca inteira no jogo). */
  iconPath?: string
  description: string
  pack: Omit<BoosterPack, 'collection' | 'description'> | null
}

/** Cópia profunda. As cartas são JSON puro; structuredClone não aceita o proxy reativo do Vue. */
export const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))

const ORIGINAL: Record<string, CardData> = clone(cardsJson as unknown as Record<string, CardData>)

export const master = reactive({
  /** Cartas salvas nesta sessão (id → carta). */
  saved: {} as Record<string, CardData>,
  /** Quando cada uma foi salva (para a ordem do patch). */
  savedAt: {} as Record<string, number>,
  /** Coleções novas criadas no editor (id → nome). */
  newCollections: {} as Record<number, string>,
  /** Oponentes salvos nesta sessão (id → perfil) e quando. */
  opponents: {} as Record<string, OpponentProfile>,
  opponentsAt: {} as Record<string, number>,
  /** Coleções editadas nesta sessão (as do jogo e as novas) e quando. */
  collections: {} as Record<number, CollectionData>,
  collectionsAt: {} as Record<number, number>,
  /** Valores da configuração do motor que diferem do padrão. */
  config: {} as Partial<EngineConfig>,
  /** Animações padrão por elemento alteradas (elemento → os quatro tipos). */
  animations: {} as Record<string, ElementDefaults>,
  /** Animações de efeitos de classe e condições alteradas (grupo → id → passo). */
  effectAnimations: { classEffects: {}, statuses: {} } as Record<EffectGroup, Record<string, AnimStep>>,
  /** Textos padrão alterados (grupo → chave → texto). */
  texts: {} as Partial<Record<TextGroupId, Record<string, string>>>,
  /** Ícones de termos trocados (nome do termo → escolha; null = volta ao ícone original do jogo). */
  icons: {} as Record<string, IconChoice | null>,
  /** Sons dos eventos da interface trocados (evento → arquivo da pasta sfx; null = nenhum). */
  sounds: {} as Partial<Record<SoundEvent, string | null>>,
  /** Ajustes de tela trocados (a transição de tela). */
  screens: {} as Partial<ScreenSettings>,
  /** Registros do modo Masmorra salvos nesta sessão (tipo → id → registro; null = removido). */
  dungeons: { dungeons: {}, rooms: {}, groups: {}, items: {}, keys: {} } as Record<DungeonKind, Record<string, DungeonRecord | null>>,
  dungeonsAt: {} as Record<string, number>,
})

/** Cria uma coleção nova; o id vem depois das que já existem. */
export function addCollection(name: string): number | null {
  const clean = name.trim()
  if (!clean) return null
  const all = { ...COLLECTION_LABELS, ...master.newCollections }
  const existing = Object.entries(all).find(([, label]) => label.toLowerCase() === clean.toLowerCase())
  if (existing) return Number(existing[0])
  const id = Math.max(...Object.keys(all).map(Number)) + 1
  master.newCollections[id] = clean
  // a coleção já existe para o jogo (filtros, loja) desde que é criada
  COLLECTION_LABELS[id] = clean
  return id
}
export const collectionLabel = (id: number): string => master.newCollections[id] ?? COLLECTION_LABELS[id] ?? `Coleção ${id}`

export const originalOf = (id: string): CardData | null => ORIGINAL[id] ?? null
export const currentOf = (id: string): CardData | null => master.saved[id] ?? ORIGINAL[id] ?? null
/** As cartas do jogo e as criadas no Mestre. */
export const allIds = (): string[] => [...Object.keys(ORIGINAL), ...Object.keys(master.saved).filter(id => !(id in ORIGINAL))]
export const isNewCard = (id: string): boolean => !(id in ORIGINAL)

/** Os tipos de carta que o Mestre cria, com a pasta do .tres no Godot. */
export const NEW_CARD_TYPES = [
  { cls: 'CreatureCard', label: 'Criatura', dir: 'creatures' },
  { cls: 'SpellCard', label: 'Magia', dir: 'spells' },
  { cls: 'EquipmentCard', label: 'Equipamento', dir: 'equipment' },
  { cls: 'AbilityCard', label: 'Habilidade', dir: 'abilities' },
  { cls: 'ScenarioCard', label: 'Cenário', dir: 'scenarios' },
  { cls: 'QuestCard', label: 'Missão', dir: 'quests' },
] as const
export type NewCardClass = (typeof NEW_CARD_TYPES)[number]['cls']

/** Um id a partir do nome (minúsculas, sem acento, com _), único entre os já usados. */
export function slugId(name: string, taken: (id: string) => boolean, fallback = 'novo'): string {
  const base = name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || fallback
  let id = base
  for (let n = 2; taken(id); n++) id = `${base}_${n}`
  return id
}

/**
 * Cria uma carta nova do tipo escolhido e já a salva (entra no jogo e no patch). Parte da carta de
 * menor nível desse tipo, sem nome, arte, efeito, coleções nem animações próprias.
 */
export function createCard(cls: NewCardClass, name: string): CardData | null {
  const clean = name.trim()
  if (!clean) return null
  const type = NEW_CARD_TYPES.find(t => t.cls === cls)!
  const template = Object.values(ORIGINAL).filter(c => c.$class === cls).sort((a, b) => a.lvl - b.lvl)[0]
  if (!template) return null
  const id = slugId(clean, x => x in ORIGINAL || x in master.saved)
  const card: any = clone(template)
  // animações, sons e mídia próprios do modelo não vêm junto
  for (const k of Object.keys(card)) {
    if (/_animation_(extra|tint|mode|sound|aim)$/.test(k) || /^activation_animation/.test(k)) delete card[k]
    else if (/_animation$/.test(k) || /_sound$/.test(k)) card[k] = null
  }
  Object.assign(card, {
    id, display_name: clean, description: '', art: null, splash_art: null, voice: null, theme: null,
    special_effect: null, collections: [], rarity: 0, file: `${type.dir}/${id}.tres`,
  })
  if (cls === 'CreatureCard') {
    Object.assign(card, { atk: 1, def: 1, vel: 3, size: 0, class_effects: [], immune_to: [], sprite_frame_count: 4, sprite_frame_size: [16, 16] })
    delete card.extra_classes; delete card.extra_elements; delete card.elemental_energy
  }
  return saveCard(card as CardData)
}

/** Remove uma carta criada no Mestre (as do jogo voltam ao original em vez disso). */
export function removeNewCard(id: string): void {
  if (!isNewCard(id)) return
  delete master.saved[id]
  delete master.savedAt[id]
  CARDS.remove(id)
}
export const isChanged = (id: string): boolean => id in master.saved
export const changedCount = (): number =>
  Object.keys(master.saved).length + Object.keys(master.opponents).length
  + new Set([...Object.keys(master.newCollections), ...Object.keys(master.collections)]).size
  + Object.keys(master.config).length
  + Object.keys(master.animations).length
  + Object.keys(master.effectAnimations.classEffects).length + Object.keys(master.effectAnimations.statuses).length
  + Object.values(master.texts).reduce((n, g) => n + Object.keys(g ?? {}).length, 0)
  + Object.keys(master.icons).length
  + Object.keys(master.sounds).length
  + Object.keys(master.screens).length
  + DUNGEON_KINDS.reduce((n, k) => n + Object.keys(master.dungeons[k]).length, 0)

// --- coleções ----------------------------------------------------------------------------------

const ORIGINAL_LABELS: Record<number, string> = { ...COLLECTION_LABELS }
const ORIGINAL_PACKS: BoosterPack[] = clone(CATALOG)

function collectionFromGame(id: number, label: string): CollectionData {
  const pack = ORIGINAL_PACKS.find(p => p.collection === id)
  return {
    id, label, icon: '', description: pack?.description ?? '',
    pack: pack ? { id: pack.id, display_name: pack.display_name, required_account_level: pack.required_account_level, price: pack.price, card_count: pack.card_count } : null,
  }
}
const ORIGINAL_COLLECTIONS: Record<number, CollectionData> = Object.fromEntries(
  Object.entries(ORIGINAL_LABELS).map(([id, label]) => [Number(id), collectionFromGame(Number(id), label)]),
)

/** Todas as coleções: as do jogo e as criadas no Mestre. */
export const collectionIds = (): number[] =>
  [...new Set([...Object.keys(ORIGINAL_LABELS), ...Object.keys(master.newCollections)].map(Number))].sort((a, b) => a - b)
export const isNewCollection = (id: number): boolean => !(id in ORIGINAL_LABELS)
export const originalCollection = (id: number): CollectionData | null => ORIGINAL_COLLECTIONS[id] ?? null
export const currentCollection = (id: number): CollectionData | null =>
  master.collections[id] ?? ORIGINAL_COLLECTIONS[id] ?? (master.newCollections[id] !== undefined ? { id, label: master.newCollections[id], icon: '', description: '', pack: null } : null)
export const isCollectionChanged = (id: number): boolean => id in master.collections || id in master.newCollections
export const collectionDraft = (id: number): CollectionData | null => {
  const c = currentCollection(id)
  return c ? clone(c) : null
}

/** O pacote padrão de uma coleção que ainda não tem um. */
export const newPack = (c: CollectionData): NonNullable<CollectionData['pack']> => ({
  id: `pack_${c.label.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || c.id}`,
  display_name: c.label, required_account_level: 1, price: 40, card_count: 5,
})

export interface CollectionIssue { level: 'erro' | 'aviso'; text: string }
export function validateCollection(c: CollectionData): CollectionIssue[] {
  const out: CollectionIssue[] = []
  const label = c.label.trim()
  if (!label) out.push({ level: 'erro', text: 'A coleção precisa de um nome.' })
  const clash = collectionIds().find(id => id !== c.id && collectionLabel(id).toLowerCase() === label.toLowerCase())
  if (label && clash !== undefined) out.push({ level: 'erro', text: `Já existe uma coleção chamada ${collectionLabel(clash)}.` })
  if (c.icon && !c.icon.startsWith('mdi:') && !gameIcon(c.icon)) out.push({ level: 'erro', text: 'Ícone desconhecido.' })
  if (c.pack) {
    const p = c.pack
    if (!/^[a-z0-9_]+$/.test(p.id)) out.push({ level: 'erro', text: 'O id do pacote usa só letras minúsculas, números e _.' })
    const other = CATALOG.find(x => x.id === p.id && x.collection !== c.id)
    if (other) out.push({ level: 'erro', text: `O id ${p.id} já é do pacote de ${collectionLabel(other.collection)}.` })
    if (!p.display_name.trim()) out.push({ level: 'erro', text: 'O pacote precisa de um nome.' })
    if (!(p.price >= 0)) out.push({ level: 'erro', text: 'Preço inválido.' })
    if (!(p.card_count >= 1 && p.card_count <= 15)) out.push({ level: 'erro', text: 'Cartas por pacote: de 1 a 15.' })
    if (!(p.required_account_level >= 1 && p.required_account_level <= CONFIG.max_account_level)) out.push({ level: 'erro', text: `Nível de conta: de 1 a ${CONFIG.max_account_level}.` })
  }
  return out
}

/** Ícone de uma coleção para o jogo (o nome novo herda o ícone do antigo se nenhum foi escolhido). */
function applyIcon(c: CollectionData, previousLabel: string): void {
  if (previousLabel !== c.label) setIconOverride(previousLabel, null)
  const original = ORIGINAL_LABELS[c.id]
  if (c.icon.startsWith('mdi:') && c.iconPath) setIconOverride(c.label, { path: c.iconPath })
  else if (c.icon) setIconOverride(c.label, gameIcon(c.icon))
  else if (original && original !== c.label) setIconOverride(c.label, gameIcon(original))
  else setIconOverride(c.label, null)
}

/** Leva a coleção para o jogo: nome, ícone e o pacote na loja. */
function applyCollection(c: CollectionData): void {
  const previous = COLLECTION_LABELS[c.id] ?? c.label
  COLLECTION_LABELS[c.id] = c.label
  if (master.newCollections[c.id] !== undefined) master.newCollections[c.id] = c.label
  applyIcon(c, previous)
  const i = CATALOG.findIndex(p => p.collection === c.id)
  if (c.pack) {
    const pack: BoosterPack = { ...c.pack, collection: c.id, description: c.description }
    if (i >= 0) CATALOG[i] = pack; else CATALOG.push(pack)
  } else if (i >= 0) CATALOG.splice(i, 1)
  CATALOG.sort((a, b) => a.price - b.price || a.required_account_level - b.required_account_level)
}

function normalizeCollection(c: CollectionData): CollectionData {
  const out = clone(c)
  out.label = out.label.trim()
  out.description = out.description.trim()
  if (!out.icon.startsWith('mdi:')) delete out.iconPath
  if (out.pack) {
    out.pack.display_name = out.pack.display_name.trim()
    out.pack.price = Math.round(Number(out.pack.price))
    out.pack.card_count = Math.round(Number(out.pack.card_count))
    out.pack.required_account_level = Math.round(Number(out.pack.required_account_level))
  }
  return out
}

export function saveCollection(c: CollectionData): CollectionData {
  const clean = normalizeCollection(c)
  const original = ORIGINAL_COLLECTIONS[clean.id]
  if (original && JSON.stringify(clean) === JSON.stringify(original)) {
    revertCollection(clean.id)
    return clean
  }
  master.collections[clean.id] = clean
  master.collectionsAt[clean.id] = Date.now()
  applyCollection(clean)
  return clean
}

/** Volta ao original; uma coleção nova volta ao que era ao ser criada (só o nome). */
export function revertCollection(id: number): void {
  delete master.collections[id]
  delete master.collectionsAt[id]
  const base = currentCollection(id)
  if (base) applyCollection(clone(base))
}

/** Remove uma coleção criada no Mestre (as do jogo não podem ser removidas). */
export function removeNewCollection(id: number): void {
  if (!isNewCollection(id)) return
  const label = COLLECTION_LABELS[id]
  delete master.collections[id]
  delete master.collectionsAt[id]
  delete master.newCollections[id]
  delete COLLECTION_LABELS[id]
  if (label) setIconOverride(label, null)
  const i = CATALOG.findIndex(p => p.collection === id)
  if (i >= 0) CATALOG.splice(i, 1)
}

const collectionView = (c: CollectionData | null): Record<string, unknown> => (c ? {
  nome: c.label, icone: c.icon || '(pelo nome)', descricao: c.description,
  pacote: c.pack ? c.pack.id : '(sem pacote)', ...(c.pack ? { nome_do_pacote: c.pack.display_name, preco: c.pack.price, cartas: c.pack.card_count, nivel_de_conta: c.pack.required_account_level } : {}),
} : {})

// --- animações padrão por elemento ---------------------------------------------------------------

export const isAnimationsChanged = (element: number): boolean => String(element) in master.animations
/** Salva os padrões de um elemento (igual ao arquivo = volta ao original) e aplica no jogo. */
export function saveAnimations(element: number, values: ElementDefaults): void {
  const key = String(element)
  if (JSON.stringify(values) === JSON.stringify(BASE_DEFAULTS[key])) delete master.animations[key]
  else master.animations[key] = clone(values)
  setElementDefaults(element, values)
}
/** Efeitos de classe e condições: a animação de cada um. */
export const isEffectAnimChanged = (group: EffectGroup, id: number): boolean => String(id) in master.effectAnimations[group]
export function saveEffectAnim(group: EffectGroup, id: number, step: AnimStep): void {
  const key = String(id)
  const base = BASE_EFFECT_ANIMS[group][key] ?? { animation: null, color: null, fps: 15 }
  if (JSON.stringify(step) === JSON.stringify(base)) delete master.effectAnimations[group][key]
  else master.effectAnimations[group][key] = clone(step)
  setEffectAnim(group, id, step)
}
export function revertEffectAnim(group: EffectGroup, id: number): void {
  delete master.effectAnimations[group][String(id)]
  setEffectAnim(group, id, BASE_EFFECT_ANIMS[group][String(id)] ?? { animation: null, color: null, fps: 15 })
}

export function revertAnimations(element: number): void {
  delete master.animations[String(element)]
  setElementDefaults(element, BASE_DEFAULTS[String(element)])
}

// --- sons dos eventos (Mestre › Sons) ----------------------------------------------------------

export const isSoundChanged = (kind: SoundEvent): boolean => kind in master.sounds
/** Troca o som de um evento (igual ao do arquivo = volta ao original) e vale na hora. */
export function saveSound(kind: SoundEvent, path: string | null): void {
  if (path === (BASE_SOUNDS[kind] ?? null)) delete master.sounds[kind]
  else master.sounds[kind] = path
  EVENT_SOUNDS[kind] = path
}
export function revertSound(kind: SoundEvent): void {
  delete master.sounds[kind]
  EVENT_SOUNDS[kind] = BASE_SOUNDS[kind] ?? null
}

// --- ajustes de tela (Mestre › Configurações › Transição) -----------------------------------------

/** Troca um ajuste de tela (igual ao do arquivo = volta ao original) e vale na hora. */
export function saveScreen<K extends keyof ScreenSettings>(key: K, value: ScreenSettings[K]): void {
  if (value === BASE_SCREENS[key]) delete master.screens[key]
  else master.screens[key] = value
  SCREENS[key] = value
}

// --- ícones dos termos (Mestre › Ícones) ----------------------------------------------------------

/** O que o arquivo de ícones já troca (a base do patch). */
const BASE_TERM_ICONS: Record<string, IconChoice> = clone(termIconsJson as Record<string, IconChoice>)
export const termIconChoice = (name: string): IconChoice | null =>
  (name in master.icons ? master.icons[name] : BASE_TERM_ICONS[name] ?? null)
export const isIconChanged = (name: string): boolean => name in master.icons
/** Salva o ícone de um termo (null = o original do jogo) e aplica na hora. */
export function saveTermIcon(name: string, choice: IconChoice | null): void {
  const base = BASE_TERM_ICONS[name] ?? null
  if (JSON.stringify(choice) === JSON.stringify(base)) delete master.icons[name]
  else master.icons[name] = choice ? clone(choice) : null
  setTermIcon(name, choice)
}
export function revertTermIcon(name: string): void {
  delete master.icons[name]
  setTermIcon(name, BASE_TERM_ICONS[name] ?? null)
}

// --- textos padrão (Mestre › Descrição) -----------------------------------------------------------

export const isTextChanged = (group: TextGroupId, key: string): boolean => key in (master.texts[group] ?? {})
/** Salva um texto (igual ao original = volta ao original) e aplica no jogo e no glossário. */
export function saveText(group: TextGroupId, key: string, text: string): void {
  const clean = text.trim()
  const bucket = { ...(master.texts[group] ?? {}) }
  if (clean === originalText(group, key)) delete bucket[key]
  else bucket[key] = clean
  if (Object.keys(bucket).length) master.texts[group] = bucket; else delete master.texts[group]
  applyText(group, key, clean)
}
export function revertText(group: TextGroupId, key: string): void { saveText(group, key, originalText(group, key)) }

// --- configuração do motor -----------------------------------------------------------------------

export const isConfigChanged = (key: ConfigKey): boolean => key in master.config
/** Salva valores (o que voltar ao padrão sai da lista) e aplica no jogo. */
export function saveConfig(values: Partial<EngineConfig>): void {
  for (const s of CONFIG_SPECS) {
    const v = values[s.key]
    if (v === undefined) continue
    const clean = s.step >= 1 ? Math.round(v) : Math.round(v * 1000) / 1000
    if (clean === CONFIG_DEFAULTS[s.key]) delete master.config[s.key]
    else master.config[s.key] = clean
  }
  applyConfig({ ...CONFIG_DEFAULTS, ...master.config })
}
export function resetConfig(keys: ConfigKey[] = CONFIG_SPECS.map(s => s.key)): void {
  for (const k of keys) delete master.config[k]
  applyConfig({ ...CONFIG_DEFAULTS, ...master.config })
}
export function validateConfig(values: Partial<EngineConfig>): string[] {
  const out: string[] = []
  for (const s of CONFIG_SPECS) {
    const v = values[s.key]
    if (v === undefined) continue
    if (typeof v !== 'number' || !Number.isFinite(v)) out.push(`${s.label}: valor inválido.`)
    else if (v < s.min || v > s.max) out.push(`${s.label}: entre ${s.min} e ${s.max}.`)
  }
  return out
}

/** Cópia de trabalho para o editor (nunca o objeto salvo em si). */
export const draftOf = (id: string): CardData | null => {
  const c = currentOf(id)
  return c ? clone(c) : null
}

export function saveCard(card: CardData): CardData {
  const clean = applyRules(clone(card))
  // Alcance 0 = o padrão (sem o campo); -1 = sem limite fica gravado
  const pattern = (clean as any).special_effect?.pattern
  if (pattern && !pattern.range) delete pattern.range
  // Cumulativo desmarcado = o padrão (sem o campo)
  const def = (clean as any).special_effect
  if (def && !def.cumulative) delete def.cumulative
  // passos extras de animação sem folha não entram
  for (const kind of ['summon', 'effect', 'attack']) {
    const key = kind + '_animation_extra'
    const list = (clean as any)[key]
    if (Array.isArray(list)) {
      const kept = list.filter((st: any) => st && st.animation)
      if (kept.length) (clean as any)[key] = kept; else delete (clean as any)[key]
    }
  }
  if (JSON.stringify(clean) === JSON.stringify(ORIGINAL[clean.id])) {
    revertCard(clean.id)
    return clean
  }
  master.saved[clean.id] = clean
  master.savedAt[clean.id] = Date.now()
  CARDS.add(clone(clean))
  return clean
}

export function revertCard(id: string): void {
  if (isNewCard(id)) return
  delete master.saved[id]
  delete master.savedAt[id]
  if (ORIGINAL[id]) CARDS.add(clone(ORIGINAL[id]))
}

// --- oponentes ---------------------------------------------------------------------------------

const ORIGINAL_OPPONENTS: Record<string, OpponentProfile> = Object.fromEntries(PROFILES.map(p => [p.id, clone(p)]))

/** Os parâmetros da personalidade que o Mestre edita (tudo menos id e nome do arquétipo). */
export type ParamKey = Exclude<keyof Personality, 'id' | 'display_name'>
export interface ParamSpec { key: ParamKey; label: string; hint: string; min: number; max: number; step: number }
export interface ParamGroup { id: string; title: string; note: string; params: ParamSpec[] }
const w = (key: ParamKey, label: string, hint: string): ParamSpec => ({ key, label, hint, min: 0, max: 10, step: 0.1 })
export const PARAM_GROUPS: ParamGroup[] = [
  {
    id: 'weights', title: 'Avaliação', note: 'Quanto cada parte da mesa pesa quando a IA compara jogadas (e ao montar o baralho).',
    params: [
      w('weight_enemy_hp', 'Vida do adversário', 'tirar vida do seu invocador'),
      w('weight_own_hp', 'Vida própria', 'proteger o próprio invocador'),
      w('weight_board', 'Controle do campo', 'vantagem de criaturas na mesa'),
      w('weight_own_board', 'Campo próprio', 'valor das próprias peças'),
      w('weight_tactics', 'Posição', 'ocupar e bloquear casas'),
      w('weight_status', 'Condições', 'aplicar e evitar condições'),
    ],
  },
  {
    id: 'thresholds', title: 'Ritmo', note: 'Como a IA anda pelo tabuleiro e quando prefere passar.',
    params: [
      w('move_threshold', 'Avanço', 'puxão em direção ao inimigo'),
      w('race_threshold', 'Corrida', 'pressa para chegar ao invocador'),
      w('spread_threshold', 'Espalhar', 'penalidade por amontoar criaturas'),
      { key: 'action_threshold', label: 'Ganho mínimo', hint: 'abaixo disso, passa a vez', min: 0, max: 5, step: 0.01 },
      { key: 'max_candidates', label: 'Jogadas avaliadas', hint: 'teto por decisão', min: 16, max: 4096, step: 1 },
    ],
  },
  {
    id: 'priorities', title: 'Preferência por tipo', note: '1 é neutro; acima de 1 o tipo entra mais no baralho e é jogado antes.',
    params: [
      w('priority_creature', 'Criaturas', ''),
      w('priority_spell', 'Magias', ''),
      w('priority_equipment', 'Equipamentos', ''),
      w('priority_ability', 'Habilidades', ''),
      w('priority_scenario', 'Cenários', ''),
      w('priority_quest', 'Missões', ''),
    ],
  },
]
export const PARAMS: ParamSpec[] = PARAM_GROUPS.flatMap(g => g.params)

export const originalOpponent = (id: string): OpponentProfile | null => ORIGINAL_OPPONENTS[id] ?? null
export const currentOpponent = (id: string): OpponentProfile | null => master.opponents[id] ?? ORIGINAL_OPPONENTS[id] ?? null
export const opponentIds = (): string[] => [...Object.keys(ORIGINAL_OPPONENTS), ...Object.keys(master.opponents).filter(id => !(id in ORIGINAL_OPPONENTS))]
export const isOpponentChanged = (id: string): boolean => id in master.opponents
export const isNewOpponent = (id: string): boolean => !(id in ORIGINAL_OPPONENTS)

/** Cria um oponente com o arquétipo escolhido (parâmetros dele, sem coleções) e já o salva. */
export function createOpponent(name: string, archetype: string): OpponentProfile | null {
  const clean = name.trim()
  const base = PERSONALITIES[archetype]
  if (!clean || !base) return null
  const id = slugId(clean, x => x in ORIGINAL_OPPONENTS || x in master.opponents || PROFILES.some(p => p.id === x), 'oponente')
  const p: OpponentProfile = { id, display_name: clean, personality: clone(base), collections: [] }
  PROFILES.push(clone(p))
  return saveOpponent(p)
}

/** Remove um oponente criado no Mestre (sai do sorteio e do patch). */
export function removeNewOpponent(id: string): void {
  if (!isNewOpponent(id)) return
  delete master.opponents[id]
  delete master.opponentsAt[id]
  const i = PROFILES.findIndex(p => p.id === id)
  if (i >= 0) PROFILES.splice(i, 1)
}
export const opponentDraft = (id: string): OpponentProfile | null => {
  const p = currentOpponent(id)
  return p ? clone(p) : null
}

/** Troca o arquétipo: os parâmetros voltam aos dele. */
export function setArchetype(p: OpponentProfile, archetype: string): void {
  const base = PERSONALITIES[archetype]
  if (base) p.personality = clone(base)
}

export interface OpponentIssue { level: 'erro' | 'aviso'; text: string }
export function validateOpponent(p: OpponentProfile): OpponentIssue[] {
  const out: OpponentIssue[] = []
  if (!p.display_name.trim()) out.push({ level: 'erro', text: 'O oponente precisa de um nome.' })
  if (!PERSONALITIES[p.personality.id]) out.push({ level: 'erro', text: 'Arquétipo desconhecido.' })
  for (const s of PARAMS) {
    const v = p.personality[s.key]
    if (typeof v !== 'number' || !Number.isFinite(v)) out.push({ level: 'erro', text: `${s.label}: valor inválido.` })
    else if (v < s.min || v > s.max) out.push({ level: 'erro', text: `${s.label}: entre ${s.min} e ${s.max}.` })
  }
  if (!p.collections.length) out.push({ level: 'aviso', text: 'Sem coleções: o oponente monta o baralho com qualquer carta.' })
  return out
}

const roundTo = (v: number, step: number) => (step >= 1 ? Math.round(v) : Math.round(v * 100) / 100)
function normalizeOpponent(p: OpponentProfile): OpponentProfile {
  const out = clone(p)
  out.display_name = out.display_name.trim()
  out.collections = [...new Set(out.collections)]
  const base = PERSONALITIES[out.personality.id]
  out.personality.display_name = base?.display_name ?? out.personality.display_name
  for (const s of PARAMS) out.personality[s.key] = roundTo(Number(out.personality[s.key]), s.step)
  return out
}

/** Salva em memória e troca o perfil na lista do jogo (o próximo sorteio já usa este). */
export function saveOpponent(p: OpponentProfile): OpponentProfile {
  const clean = normalizeOpponent(p)
  if (JSON.stringify(clean) === JSON.stringify(ORIGINAL_OPPONENTS[clean.id])) {
    revertOpponent(clean.id)
    return clean
  }
  master.opponents[clean.id] = clean
  master.opponentsAt[clean.id] = Date.now()
  replaceProfile(clone(clean))
  return clean
}

export function revertOpponent(id: string): void {
  if (isNewOpponent(id)) return
  delete master.opponents[id]
  delete master.opponentsAt[id]
  if (ORIGINAL_OPPONENTS[id]) replaceProfile(clone(ORIGINAL_OPPONENTS[id]))
}

function replaceProfile(p: OpponentProfile): void {
  const i = PROFILES.findIndex(x => x.id === p.id)
  if (i >= 0) PROFILES[i] = p
}

/** O perfil no formato de data/ai.json: arquétipo + só os parâmetros que diferem dele. */
export function rawProfile(p: OpponentProfile): RawProfile {
  const base = PERSONALITIES[p.personality.id]
  const overrides: Partial<Record<ParamKey, number>> = {}
  for (const s of PARAMS) if (!base || base[s.key] !== p.personality[s.key]) overrides[s.key] = p.personality[s.key]
  const raw: RawProfile = { display_name: p.display_name, personality: p.personality.id, collections: [...p.collections], collections_current: true }
  if (Object.keys(overrides).length) raw.overrides = overrides
  return raw
}

/** Visão plana de um oponente para o resumo do patch (rótulos em vez de números). */
const opponentView = (p: OpponentProfile): Record<string, unknown> => ({
  nome: p.display_name,
  arquetipo: p.personality.display_name,
  colecoes: p.collections.map(collectionLabel),
  ...Object.fromEntries(PARAMS.map(s => [s.key, p.personality[s.key]])),
})

/** O resultado do botão "Aplicar patch". */
export interface PatchRun { applied: boolean; message: string }
export const PATCH_RESULT_KEY = 'card-brawl/patch-result'

/**
 * "Aplicar patch": no servidor local (npm run dev), manda o patch para ser gravado em
 * patches/card-brawl/aplicados/ e aplicado aos dados (o mesmo que npm run patch); a página volta
 * ao início do Mestre já com a base nova e mostra o relatório. Sem o servidor (o site publicado),
 * baixa o .md para aplicar depois com npm run patch.
 */
export async function applyPatchNow(): Promise<PatchRun> {
  if (!changedCount()) return { applied: false, message: 'Nada salvo para o patch.' }
  const markdown = patchMarkdown()
  const name = `patch-card-brawl-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.md`
  if (import.meta.env.DEV) {
    try {
      const res = await fetch('/__card-brawl/patch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, markdown }) })
      const data = await res.json()
      if (!res.ok || !data.ok) return { applied: false, message: `O patch não foi aplicado: ${data.error ?? res.statusText}` }
      const lines: string[] = (data.results ?? []).flatMap((r: { report: string[]; warnings: string[] }) => [...r.report.map(l => `✓ ${l}`), ...r.warnings.map(l => `! ${l}`)])
      try { sessionStorage.setItem(PATCH_RESULT_KEY, JSON.stringify({ file: data.file, changed: data.changed, lines })) } catch { /* sem armazenamento */ }
      // a base mudou: o Mestre recomeça dela (o Vite também recarrega ao ver os arquivos novos)
      setTimeout(() => { location.hash = '#/jogos/card-brawl/mestre'; location.reload() }, 1200)
      return { applied: true, message: `Patch aplicado (${data.file}). Recarregando com a base nova…` }
    } catch {
      // sem o servidor de desenvolvimento: baixa o arquivo
    }
  }
  downloadPatch()
  return { applied: false, message: 'Sem o servidor local: o patch foi baixado. Aplique com npm run patch.' }
}

/** Baixa o patch como .md. */
export function downloadPatch(): void {
  const blob = new Blob([patchMarkdown()], { type: 'text/markdown;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `patch-card-brawl-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.md`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

// --- diferenças e patch ------------------------------------------------------------------------

export interface Change { path: string; before: unknown; after: unknown }

/** Diferenças campo a campo (caminhos como special_effect.effects[1].amount). */
export function diff(before: unknown, after: unknown, path = ''): Change[] {
  if (JSON.stringify(before) === JSON.stringify(after)) return []
  const isObj = (v: unknown) => v !== null && typeof v === 'object'
  if (Array.isArray(before) && Array.isArray(after) && !before.every(v => !isObj(v))) {
    const out: Change[] = []
    for (let i = 0; i < Math.max(before.length, after.length); i++) out.push(...diff(before[i], after[i], `${path}[${i}]`))
    return out
  }
  if (isObj(before) && isObj(after) && !Array.isArray(before) && !Array.isArray(after)) {
    const keys = new Set([...Object.keys(before as object), ...Object.keys(after as object)])
    const out: Change[] = []
    for (const k of keys) out.push(...diff((before as any)[k], (after as any)[k], path ? `${path}.${k}` : k))
    return out
  }
  return [{ path, before, after }]
}

const show = (v: unknown): string => (v === undefined ? '—' : '`' + JSON.stringify(v).replace(/`/g, "'") + '`')

/** O patch: um resumo por carta (tabela de campos) e o JSON completo da carta nova. */
export function patchMarkdown(): string {
  const ids = Object.keys(master.saved).sort((a, b) => master.savedAt[a] - master.savedAt[b])
  const opps = Object.keys(master.opponents).sort((a, b) => master.opponentsAt[a] - master.opponentsAt[b])
  const newCols = Object.entries(master.newCollections)
  const cols = Object.keys(master.collections).map(Number).sort((a, b) => master.collectionsAt[a] - master.collectionsAt[b])
  const cfg = CONFIG_SPECS.filter(sp => sp.key in master.config)
  const anims = Object.keys(master.animations)
  const effAnims = Object.keys(master.effectAnimations.classEffects).length + Object.keys(master.effectAnimations.statuses).length
  const iconNames = Object.keys(master.icons)
  const textRows = TEXT_GROUPS.flatMap(g => Object.entries(master.texts[g.id] ?? {}).map(([key, text]) => ({ g, key, text, name: g.items.find(i => i.key === key)?.name ?? key })))
  const stamp = new Date().toISOString().replace('T', ' ').slice(0, 16)
  const lines: string[] = [
    '# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics',
    '',
    `Gerado em ${stamp} (UTC) pela página do Mestre, versão do jogo ${GAME_VERSION}. ${ids.length} carta(s), ${opps.length} oponente(s), ${cols.length} coleção(ões) alterada(s), ${newCols.length} coleção(ões) nova(s), ${cfg.length} configuração(ões).`,
    '',
    'Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).',
    '',
  ]
  if (newCols.length) {
    lines.push('## Coleções novas', '', 'Entram no enum `Collection` (GameEnums) e em `COLLECTION_LABELS`, com estes números:', '', '| Número | Nome |', '|---|---|')
    for (const [id, name] of newCols) lines.push(`| ${id} | ${name} |`)
    lines.push('')
  }
  if (cols.length) {
    lines.push('## Coleções alteradas', '', 'Nome em `COLLECTION_LABELS` (engine/enums.ts), ícone em `icons.ts` (`mdi:` = ícone do Material Design; vazio = pelo nome) e o pacote em `src/games/card-brawl/data/shop.json` (`packs`, com `collection` e `description`). `pack: null` = a coleção não tem pacote na loja.', '')
    for (const id of cols) {
      const after = master.collections[id], before = ORIGINAL_COLLECTIONS[id] ?? null
      const changes = diff(collectionView(before), collectionView(after))
      lines.push(`### ${after.label} (coleção ${id}${before ? '' : ', nova'})`, '')
      lines.push('| Campo | Antes | Depois |', '|---|---|---|')
      for (const ch of changes) lines.push(`| \`${ch.path}\` | ${show(ch.before)} | ${show(ch.after)} |`)
      const pack = after.pack ? { ...after.pack, description: after.description, collection: id } : null
      lines.push('', '```json', JSON.stringify({ id, label: after.label, icon: after.icon, description: after.description, pack }, null, 2), '```', '')
    }
  }
  for (const id of ids) {
    const after = master.saved[id], before = ORIGINAL[id]
    if (!before) lines.push(`## ${after.display_name} (\`${id}\`, nova)`, '', `Tipo: ${after.$class} · carta nova`, '')
    else {
      const changes = diff(before, after)
      lines.push(`## ${after.display_name} (\`${id}\`)`, '', `Tipo: ${after.$class} · ${changes.length} campo(s) alterado(s)`, '')
      lines.push('| Campo | Antes | Depois |', '|---|---|---|')
      for (const ch of changes) lines.push(`| \`${ch.path}\` | ${show(ch.before)} | ${show(ch.after)} |`)
    }
    lines.push('', '```json', JSON.stringify(after, null, 2), '```', '')
  }
  if (opps.length) {
    lines.push('# Oponentes', '', 'Cada bloco `json` é a entrada do perfil em `src/games/card-brawl/data/ai.json` (`profiles.<id>`). `overrides` traz só os parâmetros que diferem do arquétipo; `collections_current` indica que as coleções já estão na numeração atual.', '')
    for (const id of opps) {
      const after = master.opponents[id], before = ORIGINAL_OPPONENTS[id]
      const changes = before ? diff(opponentView(before), opponentView(after)) : diff({}, opponentView(after))
      lines.push(`## ${after.display_name} (\`${id}\`${before ? '' : ', novo'})`, '', `Arquétipo: ${after.personality.display_name} · ${before ? `${changes.length} campo(s) alterado(s)` : 'oponente novo'}`, '')
      lines.push('| Campo | Antes | Depois |', '|---|---|---|')
      for (const ch of changes) lines.push(`| \`${ch.path}\` | ${show(ch.before)} | ${show(ch.after)} |`)
      lines.push('', '```json', JSON.stringify({ [id]: rawProfile(after) }, null, 2), '```', '')
    }
  }
  if (textRows.length) {
    lines.push('# Textos padrão', '', 'Descrições em `src/games/card-brawl/data/constants.json` (efeitos de classe, condições, ativadores e formas) e no glossário da Wiki; `npm run patch` grava os dois e refaz o enums.ts.', '')
    lines.push('| Grupo | Nome | Antes | Depois |', '|---|---|---|---|')
    for (const r of textRows) lines.push(`| ${r.g.title} | ${r.name} | ${originalText(r.g.id, r.key).replace(/\|/g, '/')} | ${r.text.replace(/\|/g, '/')} |`)
    lines.push('')
  }
  if (iconNames.length) {
    lines.push('# Ícones dos termos', '', 'Em `src/games/card-brawl/data/term_icons.json` (nome do termo → ícone: outro termo do jogo, ou `mdi:` com o desenho). `null` = volta ao ícone original.', '')
    lines.push('| Termo | Ícone |', '|---|---|')
    for (const n of iconNames) { const c = master.icons[n]; lines.push(`| ${n} | ${c ? c.icon : '(original)'} |`) }
    lines.push('')
  }
  if (anims.length) {
    lines.push('# Animações padrão', '', 'Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.', '')
    lines.push('```json', JSON.stringify(Object.fromEntries(anims.map(k => [k, master.animations[k]])), null, 2), '```', '')
  }
  if (effAnims) {
    lines.push('# Animações de efeitos de classe e condições', '', 'Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.', '')
    lines.push('```json', JSON.stringify(master.effectAnimations, null, 2), '```', '')
  }
  const soundKinds = Object.keys(master.sounds) as SoundEvent[]
  if (soundKinds.length) {
    lines.push('# Sons', '', 'Em `src/games/card-brawl/data/sounds.json` (evento → arquivo de `public/games/card-brawl-web/sfx`; `null` = nenhum).', '')
    lines.push('| Evento | Som |', '|---|---|')
    for (const k of soundKinds) lines.push(`| ${k} | ${master.sounds[k] ?? '(nenhum)'} |`)
    lines.push('')
  }
  if (Object.keys(master.screens).length) {
    lines.push('# Telas', '', 'Em `src/games/card-brawl/data/screens.json` (a transição de tela: um efeito da pasta transitions do pixelfx; `null` = sem transição).', '')
    lines.push('| Ajuste | Valor |', '|---|---|')
    for (const [k, v] of Object.entries(master.screens)) lines.push(`| ${k} | ${v ?? '(nenhuma)'} |`)
    lines.push('')
  }
  const dungeonRows = DUNGEON_KINDS.flatMap(k => Object.keys(master.dungeons[k]).map(id => ({ k, id, rec: master.dungeons[k][id], base: (BASE_DUNGEON[k] as Record<string, DungeonRecord>)[id] ?? null })))
  if (dungeonRows.length) {
    lines.push('# Masmorra', '', 'Em `src/games/card-brawl/data/dungeons.json` (tipo → id → registro). `null` = o registro sai do arquivo.', '')
    for (const r of dungeonRows) {
      const state = !r.rec ? 'removido' : !r.base ? 'novo' : 'alterado'
      lines.push(`## ${KIND_LABELS[r.k].one}: ${r.rec?.name ?? r.base?.name ?? r.id} (\`${r.id}\`, ${state})`, '')
      if (r.rec && r.base) {
        lines.push('| Campo | Antes | Depois |', '|---|---|---|')
        for (const ch of diff(r.base, r.rec)) lines.push(`| \`${ch.path}\` | ${show(ch.before)} | ${show(ch.after)} |`)
        lines.push('')
      }
      if (r.rec) lines.push('```json', JSON.stringify(r.rec, null, 2), '```', '')
    }
  }
  if (cfg.length) {
    lines.push('# Configurações do motor', '', 'Novos valores padrão para `CONFIG_DEFAULTS` em `src/games/card-brawl/engine/config.ts`.', '')
    lines.push('| Chave | Nome | Antes | Depois |', '|---|---|---|---|')
    for (const sp of cfg) lines.push(`| \`${sp.key}\` | ${sp.label} | ${CONFIG_DEFAULTS[sp.key]} | ${master.config[sp.key]} |`)
    lines.push('', '```json', JSON.stringify(Object.fromEntries(cfg.map(sp => [sp.key, master.config[sp.key]])), null, 2), '```', '')
  }
  // tudo de novo num bloco só, para o script que aplica o patch (npm run patch)
  lines.push('# Dados do patch', '', 'Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.', '', patchBlock({
    cards: Object.fromEntries(ids.map(id => [id, master.saved[id]])),
    opponents: Object.fromEntries(opps.map(id => [id, rawProfile(master.opponents[id])])),
    newCollections: { ...master.newCollections },
    collections: Object.fromEntries(cols.map(id => [id, master.collections[id]])),
    config: Object.fromEntries(cfg.map(sp => [sp.key, master.config[sp.key] as number])),
    animations: Object.fromEntries(anims.map(k => [k, master.animations[k]])),
    effectAnimations: JSON.parse(JSON.stringify(master.effectAnimations)),
    texts: JSON.parse(JSON.stringify(master.texts)),
    icons: JSON.parse(JSON.stringify(master.icons)),
    sounds: JSON.parse(JSON.stringify(master.sounds)),
    screens: JSON.parse(JSON.stringify(master.screens)),
    dungeons: JSON.parse(JSON.stringify(master.dungeons)),
  }), '')
  return lines.join('\n')
}

// Página do Mestre: o que dá para editar em cada carta, as opções de cada campo e as regras do
// motor de criação de cartas (as mesmas do Godot: CardCost, limites por raridade, VEL pelo
// tamanho, efeitos de classe só da própria classe, ATK/DEF de 1 a 12).
import cardsJson from '../data/cards.json'
import {
  ALIGNMENT_LABELS, CARD_TYPE_LABELS, CLASS_EFFECT_LABELS, COLLECTION_LABELS, CREATURE_CLASS_LABELS, CREATURE_TYPE_LABELS,
  EFFECT_COLOR_LABELS, ELEMENT_LABELS, EffectKind, RARITY_LABELS, Rarity, SIZE_LABELS, Size, TARGET_SHAPE_LABELS,
  TARGET_SIDE_LABELS, TRIGGER_TYPE_LABELS, TargetFilter,
} from '../engine/enums'
import { QuestCondition } from '../engine/types'
import type { CardData, CardEffectData, CreatureCardData, EffectDefinitionData, TargetPatternData } from '../engine/types'
import { STATUS_TABLE } from '../engine/statuses'
import { effectsOfClass } from '../engine/classEffects'
import { breakdown, rarityOfLevel, velForSize } from '../engine/cost'
import { cardType, collectionsOf, isCreature, printedClassEffects, creatureClasses } from '../engine/cards'

export type Options = { value: number; label: string }[]

const fromLabels = (labels: Record<number, string>): Options => Object.entries(labels).map(([v, label]) => ({ value: Number(v), label }))
/** Rótulo legível de um nome de enum (BY_MAX_SIZE → "By max size"). */
const fromEnum = (e: Record<string, number>): Options => Object.entries(e).map(([k, value]) => ({ value, label: k.charAt(0) + k.slice(1).toLowerCase().replace(/_/g, ' ') }))

export const FILTER_LABELS: Record<number, string> = {
  [TargetFilter.ANY]: 'Qualquer', [TargetFilter.BY_CREATURE_TYPE]: 'Tipo de criatura', [TargetFilter.BY_ALIGNMENT]: 'Tendência',
  [TargetFilter.BY_CLASS]: 'Classe', [TargetFilter.BY_ELEMENT]: 'Elemento', [TargetFilter.WITH_STATUS]: 'Com condição',
  [TargetFilter.WITH_CLASS_EFFECT]: 'Com efeito de classe', [TargetFilter.BY_MAX_SIZE]: 'Tamanho até', [TargetFilter.BY_MAX_VEL]: 'VEL até',
  [TargetFilter.BY_MAX_ATK]: 'ATK até', [TargetFilter.BY_MAX_DEF]: 'DEF até', [TargetFilter.BY_MAX_LVL]: 'Nível até',
}
const QUEST_LABELS: Record<number, string> = {
  [QuestCondition.CREATURES_SUMMONED]: 'Criaturas invocadas', [QuestCondition.CREATURES_KILLED]: 'Criaturas mortas',
  [QuestCondition.DAMAGE_DEALT]: 'Dano causado', [QuestCondition.CARDS_DRAWN]: 'Cartas compradas',
  [QuestCondition.TURNS_SURVIVED]: 'Turnos sobrevividos', [QuestCondition.SPELLS_CAST]: 'Magias lançadas',
}

export const OPTIONS = {
  rarity: fromLabels(RARITY_LABELS),
  element: fromLabels(ELEMENT_LABELS),
  creatureClass: fromLabels(CREATURE_CLASS_LABELS),
  alignment: fromLabels(ALIGNMENT_LABELS),
  creatureType: fromLabels(CREATURE_TYPE_LABELS),
  size: fromLabels(SIZE_LABELS),
  classEffect: fromLabels(CLASS_EFFECT_LABELS),
  trigger: fromLabels(TRIGGER_TYPE_LABELS),
  shape: fromLabels(TARGET_SHAPE_LABELS),
  side: fromLabels(TARGET_SIDE_LABELS),
  filter: fromLabels(FILTER_LABELS),
  status: Object.entries(STATUS_TABLE).map(([v, row]) => ({ value: Number(v), label: row.label })),
  kind: fromEnum(EffectKind as unknown as Record<string, number>),
  effectColor: fromLabels(EFFECT_COLOR_LABELS),
  quest: fromLabels(QUEST_LABELS),
  collection: fromLabels(COLLECTION_LABELS),
  cardType: fromLabels(CARD_TYPE_LABELS),
}

/** O valor do filtro depende do filtro: um tipo, uma tendência, uma classe... ou um número. */
/** Ícone do valor do filtro (quando o valor é uma das tabelas de rótulos). */
export function filterValueIcon(filter: number): ((v: number) => string) | undefined {
  switch (filter) {
    case TargetFilter.BY_CREATURE_TYPE: return lab(CREATURE_TYPE_LABELS, 'Tipo: ')
    case TargetFilter.BY_ALIGNMENT: return lab(ALIGNMENT_LABELS, 'Tendência: ')
    case TargetFilter.BY_CLASS: return lab(CREATURE_CLASS_LABELS)
    case TargetFilter.BY_ELEMENT: return lab(ELEMENT_LABELS)
    case TargetFilter.WITH_STATUS: return (v: number) => STATUS_TABLE[v]?.label ?? ''
    case TargetFilter.WITH_CLASS_EFFECT: return lab(CLASS_EFFECT_LABELS)
    case TargetFilter.BY_MAX_SIZE: return lab(SIZE_LABELS)
    default: return undefined
  }
}

export function filterValueOptions(filter: number): Options | null {
  switch (filter) {
    case TargetFilter.BY_CREATURE_TYPE: return OPTIONS.creatureType
    case TargetFilter.BY_ALIGNMENT: return OPTIONS.alignment
    case TargetFilter.BY_CLASS: return OPTIONS.creatureClass
    case TargetFilter.BY_ELEMENT: return OPTIONS.element
    case TargetFilter.WITH_STATUS: return OPTIONS.status
    case TargetFilter.WITH_CLASS_EFFECT: return OPTIONS.classEffect
    case TargetFilter.BY_MAX_SIZE: return OPTIONS.size
    default: return null
  }
}

// --- campos da carta ---------------------------------------------------------------------------

export type FieldKind = 'text' | 'textarea' | 'number' | 'bool' | 'select' | 'path'
/** icon: ícone do valor atual (nome do GameIcon); labelIcon: ícone fixo do campo. */
export interface FieldSpec { key: string; label: string; kind: FieldKind; options?: Options; min?: number; max?: number; hint?: string; icon?: (v: any) => string; labelIcon?: string }

const lab = (labels: Record<number, string>, prefix = '') => (v: number) => (labels[v] ? prefix + labels[v] : '')

const COMMON: FieldSpec[] = [
  { key: 'display_name', label: 'Nome', kind: 'text' },
  { key: 'rarity', label: 'Raridade', kind: 'select', options: OPTIONS.rarity, labelIcon: 'Raridade' },
  { key: 'description', label: 'Descrição', kind: 'textarea' },
]

export const CLASS_FIELDS: Record<string, FieldSpec[]> = {
  CreatureCard: [
    { key: 'creature_class', label: 'Classe', kind: 'select', options: OPTIONS.creatureClass, icon: lab(CREATURE_CLASS_LABELS) },
    { key: 'element', label: 'Elemento', kind: 'select', options: OPTIONS.element, icon: lab(ELEMENT_LABELS) },
    { key: 'alignment', label: 'Tendência', kind: 'select', options: OPTIONS.alignment, icon: lab(ALIGNMENT_LABELS, 'Tendência: ') },
    { key: 'creature_type', label: 'Tipo de criatura', kind: 'select', options: OPTIONS.creatureType, icon: lab(CREATURE_TYPE_LABELS, 'Tipo: ') },
    { key: 'size', label: 'Tamanho', kind: 'select', options: OPTIONS.size, icon: lab(SIZE_LABELS) },
    { key: 'atk', label: 'ATK', kind: 'number', min: 1, max: 12, labelIcon: 'ATK corpo a corpo' },
    { key: 'def', label: 'DEF', kind: 'number', min: 1, max: 12, labelIcon: 'DEF' },
    { key: 'vel', label: 'VEL', kind: 'number', min: 0, max: 6, hint: 'Pela regra, vem do tamanho.', labelIcon: 'VEL' },
  ],
  EquipmentCard: [
    { key: 'element', label: 'Elemento', kind: 'select', options: OPTIONS.element, icon: lab(ELEMENT_LABELS) },
    { key: 'atk_bonus', label: 'Bônus de ATK', kind: 'number', labelIcon: 'ATK corpo a corpo' },
    { key: 'def_bonus', label: 'Bônus de DEF', kind: 'number', labelIcon: 'DEF' },
    { key: 'vel_bonus', label: 'Bônus de VEL', kind: 'number', labelIcon: 'VEL' },
    { key: 'range_bonus', label: 'Bônus de alcance', kind: 'number', labelIcon: 'ATK à distância' },
    { key: 'restrict_to_class', label: 'Só para uma classe', kind: 'bool' },
    { key: 'required_class', label: 'Classe exigida', kind: 'select', options: OPTIONS.creatureClass, icon: lab(CREATURE_CLASS_LABELS) },
  ],
  SpellCard: [
    { key: 'element', label: 'Elemento', kind: 'select', options: OPTIONS.element, icon: lab(ELEMENT_LABELS) },
    { key: 'elemental_energy_cost', label: 'Custo em Energia Elemental', kind: 'number', min: 0 },
    { key: 'requires_aim', label: 'Precisa de mira', kind: 'bool' },
  ],
  AbilityCard: [
    { key: 'target_class', label: 'Classe que aprende', kind: 'select', options: OPTIONS.creatureClass, icon: lab(CREATURE_CLASS_LABELS) },
    { key: 'is_persistent', label: 'Persistente', kind: 'bool' },
  ],
  ScenarioCard: [
    { key: 'element', label: 'Elemento', kind: 'select', options: OPTIONS.element, icon: lab(ELEMENT_LABELS) },
    { key: 'duration_turns', label: 'Duração (turnos, -1 = sempre)', kind: 'number', min: -1 },
    { key: 'replaces_previous', label: 'Substitui o cenário anterior', kind: 'bool' },
  ],
  QuestCard: [
    { key: 'condition', label: 'Condição', kind: 'select', options: OPTIONS.quest },
    { key: 'required_count', label: 'Quantidade exigida', kind: 'number', min: 1 },
    { key: 'restrict_to_element', label: 'Só de um elemento', kind: 'bool' },
    { key: 'required_element', label: 'Elemento exigido', kind: 'select', options: OPTIONS.element, icon: lab(ELEMENT_LABELS) },
  ],
}

export const fieldsFor = (card: CardData): FieldSpec[] => [...COMMON, ...(CLASS_FIELDS[card.$class] ?? [])]

/** Arte, sons e animações (caminhos res:// do projeto Godot). */
export const MEDIA_FIELDS: FieldSpec[] = [
  { key: 'art', label: 'Arte (sprite)', kind: 'path' },
  { key: 'splash_art', label: 'Splash Art', kind: 'path' },
  { key: 'voice', label: 'Voz', kind: 'path' },
  { key: 'theme', label: 'Tema (música)', kind: 'path' },
]
export const ANIMATION_GROUPS: { title: string; prefix: string; creatureOnly?: boolean }[] = [
  { title: 'Animação de invocação', prefix: 'summon' },
  { title: 'Animação do efeito', prefix: 'effect' },
  { title: 'Animação de ataque', prefix: 'attack', creatureOnly: true },
]
/** Folhas de efeito do Godot (res://assets/animations/effects/N.png). As 3 da casa: */
export const HOUSE_SHEETS: { label: string; path: string }[] = [
  { label: 'Invocação padrão (26)', path: 'res://assets/animations/effects/26.png' },
  { label: 'Ataque padrão (273)', path: 'res://assets/animations/effects/273.png' },
  { label: 'Morte padrão (633)', path: 'res://assets/animations/effects/633.png' },
]

// --- efeitos ----------------------------------------------------------------------------------

/** Campos de cada tipo de efeito, com o enum de cada um quando há. */
export const EFFECT_FIELD_ICONS: Record<string, (v: number) => string> = {
  element: lab(ELEMENT_LABELS), status_id: (v: number) => STATUS_TABLE[v]?.label ?? '', class_effect: lab(CLASS_EFFECT_LABELS),
}
/** Ícone de cada tipo de efeito (o mesmo das linhas de efeito na carta). */
export const EFFECT_ICON: Record<string, (e: any) => string> = {
  DamageEffect: e => ELEMENT_LABELS[e.element] ?? 'Debuff', HealEffect: () => 'Restaurar', ApplyStatusEffect: e => STATUS_TABLE[e.status_id]?.label ?? 'Debuff',
  StatModifierEffect: e => (e.atk_delta + e.def_delta + e.vel_delta + e.range_delta >= 0 ? 'Buff' : 'Debuff'),
  ClassEffectGrant: e => CLASS_EFFECT_LABELS[e.class_effect] ?? 'Buff', DestroyEffect: e => (e.banish ? 'Banir' : 'Cemitério'),
  ResurrectEffect: () => 'Cemitério', PushPullEffect: () => 'Mover', SummonEffect: () => 'Invocar', SwapEffect: () => 'Mover',
  RevealEffect: () => 'Baralho', ElementalAttackEffect: e => ELEMENT_LABELS[e.element] ?? 'Atacar', ShuffleEffect: () => 'Baralho',
  DiscardEffect: () => 'Cemitério', DrawEffect: () => 'Baralho',
}
export const EFFECT_FIELD_OPTIONS: Record<string, Options> = {
  element: OPTIONS.element, status_id: OPTIONS.status, class_effect: OPTIONS.classEffect, kind: OPTIONS.kind,
}
export const EFFECT_LABELS: Record<string, string> = {
  DamageEffect: 'Dano', HealEffect: 'Cura', ApplyStatusEffect: 'Condição', StatModifierEffect: 'Atributos',
  ClassEffectGrant: 'Efeito de classe', DestroyEffect: 'Destruir/Banir', ResurrectEffect: 'Ressuscitar', PushPullEffect: 'Empurrar/Puxar',
  SummonEffect: 'Invocar', SwapEffect: 'Trocar de lugar', RevealEffect: 'Revelar', ElementalAttackEffect: 'Ataque elemental',
  ShuffleEffect: 'Embaralhar', DiscardEffect: 'Descartar', DrawEffect: 'Comprar',
}

const ALL = Object.values(cardsJson as unknown as Record<string, CardData>)
/** Um efeito de cada tipo, tirado das cartas, para servir de modelo ao adicionar. */
export const EFFECT_TEMPLATES: Record<string, CardEffectData> = (() => {
  const out: Record<string, CardEffectData> = {}
  for (const c of ALL) for (const e of c.special_effect?.effects ?? []) if (e && !out[e.$class]) out[e.$class] = structuredClone(e)
  return out
})()
export const PATTERN_TEMPLATE: TargetPatternData = (() => {
  for (const c of ALL) if (c.special_effect?.pattern) return structuredClone(c.special_effect.pattern)
  return { $class: 'TargetPattern', shape: 0, side: 0, filter: 0, max_targets: 1, radius: 1, can_target_summoner: false, filter_value: 0 } as unknown as TargetPatternData
})()
export function newDefinition(): EffectDefinitionData {
  return { $class: 'EffectDefinition', display_name: '', trigger: 1, pattern: structuredClone(PATTERN_TEMPLATE), effects: [], continuous: false } as unknown as EffectDefinitionData
}
/** Opções de criatura para o efeito Invocar (referência {"$ref": id}). */
export const CREATURE_OPTIONS = ALL.filter(isCreature).map(c => ({ id: c.id, label: c.display_name })).sort((a, b) => a.label.localeCompare(b.label))

// --- regras do motor de criação de cartas ------------------------------------------------------

/** Efeitos de classe e especial permitidos por raridade (regra das criaturas). */
export const EFFECT_ALLOWANCE: Record<number, { classEffects: number; special: number; note: string }> = {
  [Rarity.COMMON]: { classEffects: 1, special: 0, note: 'Comum: até 1 efeito de classe.' },
  [Rarity.UNCOMMON]: { classEffects: 2, special: 0, note: 'Incomum: até 2 efeitos de classe.' },
  [Rarity.RARE]: { classEffects: 2, special: 1, note: 'Rara: até 2 efeitos de classe, ou 1 de classe + 1 especial.' },
  [Rarity.VERY_RARE]: { classEffects: 2, special: 1, note: 'Muito Rara: até 2 de classe + 1 especial.' },
  [Rarity.LEGENDARY]: { classEffects: 3, special: 1, note: 'Lendária: até 3 de classe + 1 especial.' },
}

export interface Issue { level: 'erro' | 'aviso'; text: string }

export function validate(card: CardData): Issue[] {
  const out: Issue[] = []
  if (!card.display_name?.trim()) out.push({ level: 'erro', text: 'A carta precisa de um nome.' })
  const cost = breakdown(card)
  if (cost.level !== card.lvl) out.push({ level: 'aviso', text: `O Nível pela regra (CardCost) é ${cost.level}; ao salvar ele passa a ${cost.level}.` })
  if (isCreature(card)) {
    for (const k of ['atk', 'def'] as const) if (card[k] < 1 || card[k] > 12) out.push({ level: 'erro', text: `${k.toUpperCase()} deve ficar entre 1 e 12.` })
    const vel = velForSize(card.size)
    if (card.vel !== vel) out.push({ level: 'aviso', text: `Pela regra, ${SIZE_LABELS[card.size]} tem VEL ${vel}${card.size === Size.GARGANTUAN ? ' (Gigantesco não anda)' : ''}.` })
    // efeitos de qualquer uma das classes da criatura (#18)
    const allowed = creatureClasses(card).flatMap(effectsOfClass)
    const foreign = card.class_effects.filter(e => !allowed.includes(e))
    if (foreign.length) out.push({ level: 'erro', text: `Efeitos de outra classe: ${foreign.map(e => CLASS_EFFECT_LABELS[e]).join(', ')}.` })
    const rule = EFFECT_ALLOWANCE[card.rarity]
    const n = printedClassEffects(card).length, special = card.special_effect ? 1 : 0
    if (card.class_effects.length > 3) out.push({ level: 'erro', text: 'No máximo 3 efeitos de classe (os demais são ignorados).' })
    if (rule) {
      const overSpecial = special > rule.special
      const overClass = card.rarity === Rarity.RARE ? n + special > 2 : n > rule.classEffects
      if (overSpecial || overClass) out.push({ level: 'erro', text: `Acima do permitido para a raridade. ${rule.note}` })
    }
  }
  const def = card.special_effect
  if (def) {
    if (!def.effects.filter(Boolean).length) out.push({ level: 'aviso', text: 'O efeito especial não tem nenhum efeito.' })
    if (!def.pattern) out.push({ level: 'erro', text: 'O efeito especial precisa de uma forma de alvo.' })
  }
  if (cardType(card) === 0 && rarityOfLevel(cost.level) !== card.rarity) {
    out.push({ level: 'aviso', text: `Pelo Nível ${cost.level}, a raridade sugerida seria ${RARITY_LABELS[rarityOfLevel(cost.level)]} (nas criaturas ela vem do ND do D&D; é só referência).` })
  }
  return out
}

/** Aplica o que a regra decide sozinha: o Nível pelo CardCost. */
export function applyRules(card: CardData): CardData {
  card.lvl = breakdown(card).level
  return card
}

export const derivedCollections = (card: CardData): string[] => [...collectionsOf(card)].map(c => COLLECTION_LABELS[c] ?? String(c))

export type { CreatureCardData }

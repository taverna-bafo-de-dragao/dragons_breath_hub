// Textos padrão do jogo que o Mestre edita (Mestre › Descrição): as descrições de efeitos de classe,
// condições, ativadores e formas de alvo. Cada texto vive em dois lugares — no motor (o que a carta e
// o inspetor mostram) e no glossário da Wiki — e "Salvar" troca os dois em memória.
import constants from '../data/constants.json'
import { CLASS_EFFECT_LABELS, TARGET_SHAPE_DESCRIPTIONS, TARGET_SHAPE_LABELS, TRIGGER_TYPE_DESCRIPTIONS, TRIGGER_TYPE_LABELS } from '../engine/enums'
import { CLASS_EFFECT_TABLE } from '../engine/classEffects'
import { STATUS_DESCRIPTIONS, statusLabel } from '../engine/statuses'
import { wiki } from '../data.js'

export type TextGroupId = 'classEffects' | 'statuses' | 'triggers' | 'shapes'

export interface TextItem { key: string; name: string; icon: string; original: string }
export interface TextGroup { id: TextGroupId; title: string; icon: string; note: string; items: TextItem[] }

const K = constants as any
const ORIGINAL = {
  classEffects: Object.fromEntries(Object.entries(K.ClassEffectRegistry.TABLE as Record<string, { description: string }>).map(([k, v]) => [k, v.description])),
  statuses: { ...(K.StatusRegistry.DESCRIPTIONS as Record<string, string>) },
  triggers: { ...(K.GameEnums.TRIGGER_TYPE_DESCRIPTIONS as Record<string, string>) },
  shapes: { ...(K.GameEnums.TARGET_SHAPE_DESCRIPTIONS as Record<string, string>) },
} as Record<TextGroupId, Record<string, string>>

const nameOf: Record<TextGroupId, (k: number) => string> = {
  classEffects: k => CLASS_EFFECT_LABELS[k] ?? String(k),
  statuses: k => statusLabel(k),
  triggers: k => TRIGGER_TYPE_LABELS[k] ?? String(k),
  shapes: k => TARGET_SHAPE_LABELS[k] ?? String(k),
}

const items = (id: TextGroupId): TextItem[] =>
  Object.entries(ORIGINAL[id]).map(([key, original]) => ({ key, name: nameOf[id](Number(key)), icon: nameOf[id](Number(key)), original: original ?? '' }))
    .sort((a, b) => a.name.localeCompare(b.name))

export const TEXT_GROUPS: TextGroup[] = [
  { id: 'classEffects', title: 'Efeitos de classe', icon: 'Marcial', note: 'O que cada efeito de classe faz (carta, inspetor e Wiki).', items: items('classEffects') },
  { id: 'statuses', title: 'Condições', icon: 'Contido', note: 'O que cada condição faz enquanto dura.', items: items('statuses') },
  { id: 'triggers', title: 'Ativadores', icon: 'Grito de Guerra', note: 'Quando um efeito especial dispara.', items: items('triggers') },
  { id: 'shapes', title: 'Formas de alvo', icon: 'Área: Cone', note: 'Que casas cada forma atinge.', items: items('shapes') },
]

/** O texto em uso agora (o motor é a fonte). */
export function currentText(group: TextGroupId, key: string): string {
  switch (group) {
    case 'classEffects': return CLASS_EFFECT_TABLE[Number(key)]?.description ?? ''
    case 'statuses': return STATUS_DESCRIPTIONS[Number(key)] ?? ''
    case 'triggers': return TRIGGER_TYPE_DESCRIPTIONS[Number(key)] ?? ''
    case 'shapes': return TARGET_SHAPE_DESCRIPTIONS[Number(key)] ?? ''
  }
}

export const originalText = (group: TextGroupId, key: string): string => ORIGINAL[group][key] ?? ''

/** Troca o texto no motor e no glossário da Wiki (as cartas que leem de lá também mudam). */
export function applyText(group: TextGroupId, key: string, text: string): void {
  const k = Number(key)
  switch (group) {
    case 'classEffects': if (CLASS_EFFECT_TABLE[k]) CLASS_EFFECT_TABLE[k].description = text; break
    case 'statuses': STATUS_DESCRIPTIONS[k] = text; break
    case 'triggers': TRIGGER_TYPE_DESCRIPTIONS[k] = text; break
    case 'shapes': TARGET_SHAPE_DESCRIPTIONS[k] = text; break
  }
  const entry = ((wiki.glossary as any)?.[group] as { name: string; description: string }[] | undefined)?.find(x => x.name === nameOf[group](k))
  if (entry) entry.description = text
}

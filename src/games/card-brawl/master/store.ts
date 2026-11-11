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
  return id
}
export const collectionLabel = (id: number): string => master.newCollections[id] ?? COLLECTION_LABELS[id] ?? `Coleção ${id}`

export const originalOf = (id: string): CardData | null => ORIGINAL[id] ?? null
export const currentOf = (id: string): CardData | null => master.saved[id] ?? ORIGINAL[id] ?? null
export const allIds = (): string[] => Object.keys(ORIGINAL)
export const isChanged = (id: string): boolean => id in master.saved
export const changedCount = (): number =>
  Object.keys(master.saved).length + Object.keys(master.newCollections).length + Object.keys(master.opponents).length

/** Cópia de trabalho para o editor (nunca o objeto salvo em si). */
export const draftOf = (id: string): CardData | null => {
  const c = currentOf(id)
  return c ? clone(c) : null
}

export function saveCard(card: CardData): CardData {
  const clean = applyRules(clone(card))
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
export const opponentIds = (): string[] => Object.keys(ORIGINAL_OPPONENTS)
export const isOpponentChanged = (id: string): boolean => id in master.opponents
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
  const stamp = new Date().toISOString().replace('T', ' ').slice(0, 16)
  const lines: string[] = [
    '# Patch de cartas e oponentes — Card Brawl Tactics',
    '',
    `Gerado em ${stamp} (UTC) pela página do Mestre. ${ids.length} carta(s) alterada(s), ${opps.length} oponente(s) alterado(s), ${newCols.length} coleção(ões) nova(s).`,
    '',
    'Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).',
    '',
  ]
  if (newCols.length) {
    lines.push('## Coleções novas', '', 'Entram no enum `Collection` (GameEnums) e em `COLLECTION_LABELS`, com estes números:', '', '| Número | Nome |', '|---|---|')
    for (const [id, name] of newCols) lines.push(`| ${id} | ${name} |`)
    lines.push('')
  }
  for (const id of ids) {
    const after = master.saved[id], before = ORIGINAL[id]
    const changes = diff(before, after)
    lines.push(`## ${after.display_name} (\`${id}\`)`, '', `Tipo: ${after.$class} · ${changes.length} campo(s) alterado(s)`, '')
    lines.push('| Campo | Antes | Depois |', '|---|---|---|')
    for (const ch of changes) lines.push(`| \`${ch.path}\` | ${show(ch.before)} | ${show(ch.after)} |`)
    lines.push('', '```json', JSON.stringify(after, null, 2), '```', '')
  }
  if (opps.length) {
    lines.push('# Oponentes', '', 'Cada bloco `json` é a entrada do perfil em `src/games/card-brawl/data/ai.json` (`profiles.<id>`). `overrides` traz só os parâmetros que diferem do arquétipo; `collections_current` indica que as coleções já estão na numeração atual.', '')
    for (const id of opps) {
      const after = master.opponents[id], before = ORIGINAL_OPPONENTS[id]
      const changes = diff(opponentView(before), opponentView(after))
      lines.push(`## ${after.display_name} (\`${id}\`)`, '', `Arquétipo: ${after.personality.display_name} · ${changes.length} campo(s) alterado(s)`, '')
      lines.push('| Campo | Antes | Depois |', '|---|---|---|')
      for (const ch of changes) lines.push(`| \`${ch.path}\` | ${show(ch.before)} | ${show(ch.after)} |`)
      lines.push('', '```json', JSON.stringify({ [id]: rawProfile(after) }, null, 2), '```', '')
    }
  }
  return lines.join('\n')
}

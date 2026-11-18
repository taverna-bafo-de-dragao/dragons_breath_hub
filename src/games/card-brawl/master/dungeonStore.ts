// Mestre › Masmorras: criar, salvar, voltar ao original e remover os registros do modo Masmorra
// (docs/MASMORRA.md, seção 6). Como nas cartas e oponentes, "Salvar" guarda nesta sessão e troca a
// entrada em DUNGEON; o patch leva tudo para data/dungeons.json.
import { CARDS } from '../play/setup'
import { cardType } from '../engine/cards'
import { CardType, COLLECTION_LABELS } from '../engine/enums'
import { PERSONALITIES, PROFILES } from '../engine/ai/personality'
import { PICKUP_IDS } from '../play/pixelfx'
import {
  BASE_DUNGEON, DUNGEON, DUNGEON_KINDS, ITEM_EFFECTS, roomShape, validateDungeonRecord, usersOf,
  type DungeonContext, type DungeonDef, type DungeonIssue, type DungeonKind, type DungeonRecord, type EnemyGroupDef, type ItemDef, type KeyTypeDef, type RoomDef,
} from '../dungeon/data'
import { clone, master, slugId } from './store'

const base = (kind: DungeonKind) => BASE_DUNGEON[kind] as Record<string, DungeonRecord>
const live = (kind: DungeonKind) => DUNGEON[kind] as Record<string, DungeonRecord>
const at = (kind: DungeonKind, id: string) => `${kind}:${id}`

/** Os ids em uso: os do arquivo (menos os removidos) e os criados nesta sessão. */
export function recordIds(kind: DungeonKind): string[] {
  const saved = master.dungeons[kind]
  return [...Object.keys(base(kind)), ...Object.keys(saved).filter(id => !(id in base(kind)))].filter(id => saved[id] !== null)
}
export const originalRecord = (kind: DungeonKind, id: string): DungeonRecord | null => base(kind)[id] ?? null
export function currentRecord<T extends DungeonRecord = DungeonRecord>(kind: DungeonKind, id: string): T | null {
  const saved = master.dungeons[kind]
  if (id in saved) return (saved[id] as T | null)
  return (base(kind)[id] as T) ?? null
}
export const recordDraft = <T extends DungeonRecord = DungeonRecord>(kind: DungeonKind, id: string): T | null => {
  const r = currentRecord<T>(kind, id)
  return r ? clone(r) : null
}
export const isRecordNew = (kind: DungeonKind, id: string): boolean => !(id in base(kind))
export const isRecordChanged = (kind: DungeonKind, id: string): boolean => id in master.dungeons[kind]
export const removedRecords = (kind: DungeonKind): string[] => Object.keys(master.dungeons[kind]).filter(id => master.dungeons[kind][id] === null)
export const dungeonChanges = (): number => DUNGEON_KINDS.reduce((n, k) => n + Object.keys(master.dungeons[k]).length, 0)

/** Os dados como estão agora (arquivo + o que foi salvo), para validar referências. */
function currentData() {
  return Object.fromEntries(DUNGEON_KINDS.map(k => [k, Object.fromEntries(recordIds(k).map(id => [id, currentRecord(k, id)!]))])) as unknown as typeof DUNGEON
}

export function dungeonContext(): DungeonContext {
  return {
    data: currentData(),
    card: id => { const c = CARDS.get(id); return c ? { type: cardType(c), name: c.display_name } : null },
    opponent: id => PROFILES.some(p => p.id === id),
    personality: id => !!PERSONALITIES[id],
    pickup: id => PICKUP_IDS.includes(id),
    collection: id => id in COLLECTION_LABELS,
    scenarioType: CardType.SCENARIO,
  }
}
export const validateRecord = (kind: DungeonKind, rec: DungeonRecord): DungeonIssue[] => validateDungeonRecord(kind, rec, dungeonContext())
/** Quem ainda usa o registro (Masmorras e itens), entre os registros em uso. */
export const recordUsers = (kind: DungeonKind, id: string): string[] => usersOf(kind, id, currentData())

const r2 = (v: number) => Math.round(Number(v) * 100) / 100
const int = (v: number) => Math.round(Number(v))

/** Limpa o registro antes de salvar: nomes sem espaços sobrando, números inteiros, campos que o efeito não usa zerados. */
export function normalizeRecord(kind: DungeonKind, rec: DungeonRecord): DungeonRecord {
  const out: any = clone(rec)
  out.name = out.name.trim()
  switch (kind) {
    case 'keys': out.color = out.color.toLowerCase(); out.order = int(out.order); break
    case 'rooms': {
      const r = out as RoomDef
      r.radius_min = int(r.radius_min); r.radius_max = int(r.radius_max); r.weight = r2(r.weight)
      for (const k of Object.keys(r.contents) as (keyof RoomDef['contents'])[]) r.contents[k] = r2(r.contents[k])
      r.floor = r.floor?.trim() || null
      break
    }
    case 'groups': {
      const g = out as EnemyGroupDef
      g.collections = [...new Set(g.collections)]
      g.hp = int(g.hp); g.level = int(g.level); g.exp_multiplier = r2(g.exp_multiplier)
      g.avatar = g.avatar || null
      break
    }
    case 'items': {
      const it = out as ItemDef
      const e = ITEM_EFFECTS[it.effect]
      it.value = e?.value === 'number' ? int(it.value) : 0
      it.key = e?.value === 'key' ? it.key : null
      it.tint = it.tint ? it.tint.toLowerCase() : null
      it.weight = r2(it.weight)
      break
    }
    case 'dungeons': {
      const m = out as DungeonDef
      m.intro = m.intro.trim()
      if (m.order !== undefined) m.order = int(m.order)
      if (!m.weather) delete m.weather
      if (!m.weather_tint) delete m.weather_tint
      for (const k of ['rooms_min', 'rooms_max', 'groups_max', 'summoners_max', 'items_max', 'potion_every', 'corridor_min', 'corridor_max'] as const) m[k] = int(m[k])
      m.corridor_bend = r2(m.corridor_bend); m.extra_links = r2(m.extra_links)
      for (const list of [m.rooms, m.groups, m.items]) for (const r of list) r.weight = r2(r.weight)
      for (const k of Object.keys(m.locks)) m.locks[k] = int(m.locks[k])
      m.boss.line = m.boss.line.trim(); m.boss.opponent = m.boss.opponent || null
      m.scenario = m.scenario || null
      m.reward.coins = int(m.reward.coins); m.reward.card = m.reward.card || null
      m.requires.level = int(m.requires.level); m.requires.dungeon = m.requires.dungeon || null
      break
    }
  }
  return out
}

/** Salva nesta sessão e troca a entrada em uso (igual ao arquivo = volta ao original). */
export function saveRecord<T extends DungeonRecord>(kind: DungeonKind, rec: T): T {
  const clean = normalizeRecord(kind, rec) as T
  const orig = base(kind)[clean.id]
  if (orig && JSON.stringify(orig) === JSON.stringify(clean)) {
    revertRecord(kind, clean.id)
    return clean
  }
  master.dungeons[kind][clean.id] = clean
  master.dungeonsAt[at(kind, clean.id)] = Date.now()
  live(kind)[clean.id] = clone(clean)
  return clean
}

export function revertRecord(kind: DungeonKind, id: string): void {
  if (isRecordNew(kind, id)) return
  delete master.dungeons[kind][id]
  delete master.dungeonsAt[at(kind, id)]
  live(kind)[id] = clone(base(kind)[id])
}

/** Remove: o criado nesta sessão some; o do arquivo fica marcado para sair no patch. */
export function removeRecord(kind: DungeonKind, id: string): void {
  if (isRecordNew(kind, id)) {
    delete master.dungeons[kind][id]
    delete master.dungeonsAt[at(kind, id)]
  } else {
    master.dungeons[kind][id] = null
    master.dungeonsAt[at(kind, id)] = Date.now()
  }
  delete live(kind)[id]
}

/** Um registro novo com valores de partida razoáveis, já salvo. */
export function createRecord(kind: DungeonKind, name: string): DungeonRecord | null {
  const clean = name.trim()
  if (!clean) return null
  const id = slugId(clean, x => x in base(kind) || x in master.dungeons[kind], kind.slice(0, -1))
  const keys = recordIds('keys')
  let rec: DungeonRecord
  switch (kind) {
    case 'keys': rec = { id, name: clean, color: '#b0b0b0', order: keys.length + 1 } satisfies KeyTypeDef; break
    case 'rooms': {
      const s = roomShape(8)!
      rec = { id, name: clean, shape: s.shape, radius_min: 2, radius_max: 3, weight: 1, contents: { empty: 1, item: 1, group: 1, summoner: 0 }, floor: null } satisfies RoomDef
      break
    }
    case 'groups': rec = { id, name: clean, cards: [], collections: [], personality: PERSONALITIES.midrange ? 'midrange' : Object.keys(PERSONALITIES)[0], hp: 10, level: 1, exp_multiplier: 0.5, gives_card: false, avatar: null } satisfies EnemyGroupDef; break
    case 'items': rec = { id, name: clean, pickup: ITEM_EFFECTS.coins.pickup, tint: null, effect: 'coins', value: 10, key: null, weight: 1 } satisfies ItemDef; break
    case 'dungeons': rec = {
      id, name: clean, order: Math.max(0, ...recordIds('dungeons').map(i => currentRecord<DungeonDef>('dungeons', i)?.order ?? 0)) + 1, intro: '', scenario: null, element: 0, rooms_min: 6, rooms_max: 9, rooms: [], groups: [], groups_max: 3, summoners_max: 1, items: [], items_max: 4,
      locks: Object.fromEntries(keys.map(k => [k, 0])), potion_every: 4, corridor_min: 2, corridor_max: 5, corridor_bend: 0.3, extra_links: 0.15,
      boss: { opponent: null, line: '' }, reward: { coins: 100, card: null, collection: null }, requires: { dungeon: null, level: 1 },
    } satisfies DungeonDef; break
  }
  master.dungeons[kind][id] = rec
  master.dungeonsAt[at(kind, id)] = Date.now()
  live(kind)[id] = clone(rec)
  return rec
}

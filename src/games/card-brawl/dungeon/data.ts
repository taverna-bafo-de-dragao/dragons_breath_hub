// Modo Masmorra (docs/MASMORRA.md): os registros que o Mestre configura — Masmorras, Salas, Grupos
// de Inimigos, Itens e Tipos de chave — e as regras de validação deles. Os dados vêm de
// data/dungeons.json; DUNGEON é o registro em uso (o Mestre troca as entradas salvas nesta sessão).
import dungeonsJson from '../data/dungeons.json'
import { TargetShape } from '../engine/enums'

export type DungeonKind = 'dungeons' | 'rooms' | 'groups' | 'items' | 'keys'

/** Um id de registro com o peso dele no sorteio. */
export interface WeightedRef { id: string; weight: number }

/** Tipo de chave (bronze, prata, ouro…): a porta trancada pede uma chave do tipo dela. */
export interface KeyTypeDef {
  id: string
  name: string
  /** Cor da porta e da chave (#rrggbb). */
  color: string
  /** Ordem das camadas de tranca: a de menor ordem tranca primeiro (mais perto da Entrada). */
  order: number
}

/** O que uma sala pode esconder, com peso. */
export interface RoomContents { empty: number; item: number; group: number; summoner: number }

/** Sala: um grid com a forma de uma área de efeito (docs/MASMORRA.md, 2.1). */
export interface RoomDef {
  id: string
  name: string
  shape: number
  radius_min: number
  radius_max: number
  /** Peso desta sala quando a Masmorra não traz uma tabela própria. */
  weight: number
  contents: RoomContents
  /** Textura do chão (opcional). */
  floor: string | null
}

/** Grupo de Inimigos: criaturas soltas, sem invocador (baralho pequeno, pouco PV, não dá carta). */
export interface EnemyGroupDef {
  id: string
  name: string
  /** Baralho fixo; vazio = sorteado das coleções, como um perfil de oponente. */
  cards: string[]
  collections: number[]
  /** Arquétipo de IA (ai.json › personalities). */
  personality: string
  hp: number
  level: number
  /** Multiplicador sobre o EXP padrão da vitória. */
  exp_multiplier: number
  gives_card: boolean
  /** Carta cujo sprite é o retrato do grupo. */
  avatar: string | null
}

export type ItemEffect = 'heal' | 'key' | 'hp_bonus' | 'exp_bonus' | 'energy' | 'coins'
export type ItemTiming = 'now' | 'next_battle' | 'kept'

/** Item: um pickup do pixelfx com um efeito (docs/MASMORRA.md, 5). */
export interface ItemDef {
  id: string
  name: string
  /** Animação "pickups/…" do pixelfx. */
  pickup: string
  /** Cor da paleta (#rrggbb); null = a do próprio efeito. */
  tint: string | null
  effect: ItemEffect
  /** PV, EXP, energia ou moedas, conforme o efeito. */
  value: number
  /** Tipo de chave (só no efeito Chave). */
  key: string | null
  /** Peso desta entrada quando a Masmorra não traz uma tabela própria. */
  weight: number
}

/** Masmorra: o conjunto de salas, inimigos e itens de uma incursão. */
export interface DungeonDef {
  id: string
  name: string
  /** Posição na campanha (a menor vem primeiro; sem o campo = 0). */
  order?: number
  /** Parágrafo mostrado ao entrar. */
  intro: string
  /** Carta de cenário ativa em toda batalha (ou nenhuma). */
  scenario: string | null
  /** Elemento-tema: cor do mapa e sorteio de Grupos do elemento. */
  element: number
  /** Clima sobre o mapa: vazio = o padrão do elemento, "none" = nenhum, "pixelfx:weather/…" = esse. */
  weather?: string
  /** Cor do clima (#rrggbb); vazio = a do padrão. */
  weather_tint?: string | null
  rooms_min: number
  rooms_max: number
  rooms: WeightedRef[]
  groups: WeightedRef[]
  groups_max: number
  summoners_max: number
  items: WeightedRef[]
  items_max: number
  /** Quantas portas trancadas de cada tipo de chave. */
  locks: Record<string, number>
  /** Pelo menos uma poção a cada N salas (0 = sem garantia). */
  potion_every: number
  corridor_min: number
  corridor_max: number
  /** Chance de um corredor fazer uma curva (0 a 1). */
  corridor_bend: number
  /** Chance de ligar duas salas próximas por um corredor a mais (0 a 1). */
  extra_links: number
  boss: { opponent: string | null; line: string }
  reward: { coins: number; card: string | null; collection: number | null }
  requires: { dungeon: string | null; level: number }
}

export interface DungeonData {
  dungeons: Record<string, DungeonDef>
  rooms: Record<string, RoomDef>
  groups: Record<string, EnemyGroupDef>
  items: Record<string, ItemDef>
  keys: Record<string, KeyTypeDef>
}
export type DungeonRecord = DungeonDef | RoomDef | EnemyGroupDef | ItemDef | KeyTypeDef

export const KIND_LABELS: Record<DungeonKind, { one: string; many: string; new: string }> = {
  dungeons: { one: 'Masmorra', many: 'Masmorras', new: 'Nova Masmorra' },
  rooms: { one: 'Sala', many: 'Salas', new: 'Nova Sala' },
  groups: { one: 'Grupo de Inimigos', many: 'Grupos de Inimigos', new: 'Novo Grupo de Inimigos' },
  items: { one: 'Item', many: 'Itens', new: 'Novo Item' },
  keys: { one: 'Tipo de chave', many: 'Chaves', new: 'Novo Tipo de chave' },
}
export const DUNGEON_KINDS: DungeonKind[] = ['dungeons', 'rooms', 'groups', 'items', 'keys']

/** As formas de sala e a faixa de raio de cada uma. */
export const ROOM_SHAPES: { shape: number; label: string; min: number; max: number }[] = [
  { shape: TargetShape.SQUARE, label: 'Quadrado', min: 1, max: 12 },
  { shape: TargetShape.BLAST, label: 'Círculo (Explosão)', min: 2, max: 6 },
  { shape: TargetShape.CONE, label: 'Cone', min: 2, max: 6 },
  { shape: TargetShape.CROSS, label: 'Cruz', min: 2, max: 6 },
]
export const roomShape = (shape: number) => ROOM_SHAPES.find(s => s.shape === shape) ?? null

export const ITEM_EFFECTS: Record<ItemEffect, { label: string; timing: ItemTiming; value: 'none' | 'number' | 'key'; unit: string; pickup: string }> = {
  heal: { label: 'Cura total', timing: 'now', value: 'none', unit: '', pickup: 'pickups/potion' },
  key: { label: 'Chave', timing: 'kept', value: 'key', unit: '', pickup: 'pickups/key-glint' },
  hp_bonus: { label: 'Bônus de PV', timing: 'next_battle', value: 'number', unit: 'PV', pickup: 'pickups/heart-pickup' },
  exp_bonus: { label: 'Bônus de EXP', timing: 'next_battle', value: 'number', unit: 'EXP', pickup: 'pickups/xp-orb' },
  energy: { label: 'Energia elemental', timing: 'next_battle', value: 'number', unit: 'energia de um elemento sorteado', pickup: 'pickups/crystal-shard' },
  coins: { label: 'Moedas', timing: 'now', value: 'number', unit: 'moedas', pickup: 'pickups/coin-spin' },
}
export const TIMING_LABELS: Record<ItemTiming, string> = { now: 'Na hora', next_battle: 'Na próxima batalha', kept: 'Guardado até a porta' }

/** Faixas dos números (validação e campos do editor). */
export const LIMITS = {
  rooms: { min: 1, max: 40 },
  corridor: { min: 1, max: 9 },
  groupDeck: 10,
  hp: { min: 1, max: 99 },
  level: { min: 1, max: 30 },
}

/** Os dados como vieram do arquivo (base do Mestre e do patch). */
export const BASE_DUNGEON: DungeonData = JSON.parse(JSON.stringify(dungeonsJson))
/** O registro em uso no jogo (o Mestre troca as entradas salvas). */
export const DUNGEON: DungeonData = JSON.parse(JSON.stringify(dungeonsJson))

// --- validação ---------------------------------------------------------------------------------

export interface DungeonIssue { level: 'erro' | 'aviso'; text: string }

/** O que a validação precisa saber do resto do jogo (injetado, para testar sem o jogo inteiro). */
export interface DungeonContext {
  data: DungeonData
  card: (id: string) => { type: number; name: string } | null
  opponent: (id: string) => boolean
  personality: (id: string) => boolean
  pickup: (id: string) => boolean
  collection: (id: number) => boolean
  scenarioType: number
}

const HEX = /^#[0-9a-f]{6}$/i
const intIn = (v: number, min: number, max: number) => Number.isInteger(v) && v >= min && v <= max
const chance = (v: number) => Number.isFinite(v) && v >= 0 && v <= 1

function refs(out: DungeonIssue[], list: WeightedRef[], table: Record<string, unknown>, what: string, unknown: string): void {
  for (const r of list) {
    if (!table[r.id]) out.push({ level: 'erro', text: `${what} ${unknown}: ${r.id}.` })
    if (!(Number.isFinite(r.weight) && r.weight > 0)) out.push({ level: 'erro', text: `${what} ${r.id}: o peso precisa ser maior que 0.` })
  }
  if (new Set(list.map(r => r.id)).size !== list.length) out.push({ level: 'erro', text: `${what}: há entradas repetidas.` })
}

export function validateDungeonRecord(kind: DungeonKind, rec: DungeonRecord, ctx: DungeonContext): DungeonIssue[] {
  const out: DungeonIssue[] = []
  if (!rec.name.trim()) out.push({ level: 'erro', text: 'Dê um nome.' })
  if (!/^[a-z0-9_]+$/.test(rec.id)) out.push({ level: 'erro', text: 'O id usa só letras minúsculas, números e _.' })
  const d = ctx.data
  switch (kind) {
    case 'keys': {
      const k = rec as KeyTypeDef
      if (!HEX.test(k.color)) out.push({ level: 'erro', text: 'Cor no formato #rrggbb.' })
      if (!Number.isInteger(k.order)) out.push({ level: 'erro', text: 'A ordem é um número inteiro.' })
      break
    }
    case 'rooms': {
      const r = rec as RoomDef
      const s = roomShape(r.shape)
      if (!s) out.push({ level: 'erro', text: 'Forma desconhecida.' })
      else {
        if (!intIn(r.radius_min, s.min, s.max) || !intIn(r.radius_max, s.min, s.max)) out.push({ level: 'erro', text: `Raio de ${s.label}: de ${s.min} a ${s.max}.` })
        if (r.radius_min > r.radius_max) out.push({ level: 'erro', text: 'O raio mínimo passa do máximo.' })
      }
      const c = r.contents
      if (Object.values(c).some(v => !(Number.isFinite(v) && v >= 0))) out.push({ level: 'erro', text: 'Pesos do conteúdo: 0 ou mais.' })
      else if (!(c.empty + c.item + c.group + c.summoner > 0)) out.push({ level: 'erro', text: 'Pelo menos um conteúdo precisa de peso.' })
      if (!(r.weight > 0)) out.push({ level: 'erro', text: 'O peso precisa ser maior que 0.' })
      break
    }
    case 'groups': {
      const g = rec as EnemyGroupDef
      if (g.cards.length > LIMITS.groupDeck) out.push({ level: 'erro', text: `O baralho fixo tem no máximo ${LIMITS.groupDeck} cartas.` })
      for (const id of g.cards) if (!ctx.card(id)) out.push({ level: 'erro', text: `Carta desconhecida: ${id}.` })
      if (g.cards.length && g.cards.length < LIMITS.groupDeck) out.push({ level: 'aviso', text: `O baralho fixo tem ${g.cards.length} de ${LIMITS.groupDeck} cartas.` })
      if (!g.cards.length && !g.collections.length) out.push({ level: 'aviso', text: 'Sem cartas fixas nem coleções: o baralho sai de qualquer carta.' })
      for (const c of g.collections) if (!ctx.collection(c)) out.push({ level: 'erro', text: `Coleção desconhecida: ${c}.` })
      if (!ctx.personality(g.personality)) out.push({ level: 'erro', text: 'Arquétipo de IA desconhecido.' })
      if (!intIn(g.hp, LIMITS.hp.min, LIMITS.hp.max)) out.push({ level: 'erro', text: `PV: de ${LIMITS.hp.min} a ${LIMITS.hp.max}.` })
      if (!intIn(g.level, LIMITS.level.min, LIMITS.level.max)) out.push({ level: 'erro', text: `Nível: de ${LIMITS.level.min} a ${LIMITS.level.max}.` })
      if (!(Number.isFinite(g.exp_multiplier) && g.exp_multiplier >= 0 && g.exp_multiplier <= 10)) out.push({ level: 'erro', text: 'Multiplicador de EXP: de 0 a 10.' })
      if (g.avatar && !ctx.card(g.avatar)) out.push({ level: 'erro', text: 'Carta do retrato desconhecida.' })
      break
    }
    case 'items': {
      const it = rec as ItemDef
      const e = ITEM_EFFECTS[it.effect]
      if (!e) out.push({ level: 'erro', text: 'Efeito desconhecido.' })
      if (!ctx.pickup(it.pickup)) out.push({ level: 'erro', text: 'Escolha uma animação de pickups do pixelfx.' })
      if (it.tint && !HEX.test(it.tint)) out.push({ level: 'erro', text: 'Cor no formato #rrggbb.' })
      if (e?.value === 'number' && !intIn(it.value, 1, 9999)) out.push({ level: 'erro', text: 'Valor: de 1 a 9999.' })
      if (e?.value === 'key' && !(it.key && d.keys[it.key])) out.push({ level: 'erro', text: 'Escolha o tipo de chave.' })
      if (!(it.weight > 0)) out.push({ level: 'erro', text: 'O peso precisa ser maior que 0.' })
      break
    }
    case 'dungeons': {
      const m = rec as DungeonDef
      if (!intIn(m.rooms_min, LIMITS.rooms.min, LIMITS.rooms.max) || !intIn(m.rooms_max, LIMITS.rooms.min, LIMITS.rooms.max)) out.push({ level: 'erro', text: `Salas: de ${LIMITS.rooms.min} a ${LIMITS.rooms.max}.` })
      if (m.rooms_min > m.rooms_max) out.push({ level: 'erro', text: 'O mínimo de salas passa do máximo.' })
      if (!intIn(m.corridor_min, LIMITS.corridor.min, LIMITS.corridor.max) || !intIn(m.corridor_max, LIMITS.corridor.min, LIMITS.corridor.max)) out.push({ level: 'erro', text: `Corredores: de ${LIMITS.corridor.min} a ${LIMITS.corridor.max} casas.` })
      if (m.corridor_min > m.corridor_max) out.push({ level: 'erro', text: 'O corredor mínimo passa do máximo.' })
      if (!chance(m.corridor_bend) || !chance(m.extra_links)) out.push({ level: 'erro', text: 'Chances: de 0 a 1.' })
      refs(out, m.rooms, d.rooms, 'Sala', 'desconhecida')
      refs(out, m.groups, d.groups, 'Grupo', 'desconhecido')
      refs(out, m.items, d.items, 'Item', 'desconhecido')
      if (!m.rooms.length && !Object.keys(d.rooms).length) out.push({ level: 'erro', text: 'Não há salas para sortear.' })
      for (const n of [m.groups_max, m.summoners_max, m.items_max, m.potion_every]) if (!intIn(n, 0, 99)) { out.push({ level: 'erro', text: 'Totais: de 0 a 99.' }); break }
      let locks = 0
      for (const [k, n] of Object.entries(m.locks)) {
        if (!d.keys[k]) out.push({ level: 'erro', text: `Tipo de chave desconhecido: ${k}.` })
        if (!intIn(n, 0, 20)) out.push({ level: 'erro', text: `Portas de ${d.keys[k]?.name ?? k}: de 0 a 20.` })
        locks += n
      }
      if (locks >= m.rooms_min) out.push({ level: 'aviso', text: `${locks} portas trancadas para no mínimo ${m.rooms_min} salas: o gerador pode não conseguir trancar todas.` })
      const keyItems = Object.entries(m.locks).filter(([, n]) => n > 0).map(([k]) => k)
      const pool = m.items.length ? m.items.map(r => d.items[r.id]).filter(Boolean) : Object.values(d.items)
      for (const k of keyItems) if (!pool.some(it => it.effect === 'key' && it.key === k)) out.push({ level: 'aviso', text: `Nenhum item de chave de ${d.keys[k]?.name ?? k} na tabela de itens: o gerador cria a chave por conta própria.` })
      if (m.potion_every > 0 && !pool.some(it => it.effect === 'heal')) out.push({ level: 'aviso', text: 'Poção garantida, mas nenhum item de Cura total na tabela de itens.' })
      if (m.scenario) { const c = ctx.card(m.scenario); if (!c) out.push({ level: 'erro', text: 'Cenário desconhecido.' }); else if (c.type !== ctx.scenarioType) out.push({ level: 'erro', text: `${c.name} não é uma carta de cenário.` }) }
      if (m.boss.opponent && !ctx.opponent(m.boss.opponent)) out.push({ level: 'erro', text: 'Chefe desconhecido.' })
      if (!m.boss.opponent) out.push({ level: 'aviso', text: 'Sem chefe: a sala final fica vazia.' })
      if (!intIn(m.reward.coins, 0, 99999)) out.push({ level: 'erro', text: 'Moedas da recompensa: de 0 a 99999.' })
      if (m.reward.card && !ctx.card(m.reward.card)) out.push({ level: 'erro', text: 'Carta da recompensa desconhecida.' })
      if (m.reward.collection !== null && !ctx.collection(m.reward.collection)) out.push({ level: 'erro', text: 'Coleção da recompensa desconhecida.' })
      if (m.requires.dungeon && (!d.dungeons[m.requires.dungeon] || m.requires.dungeon === m.id)) out.push({ level: 'erro', text: 'A Masmorra exigida não existe.' })
      if (m.weather && m.weather !== 'none' && !/^pixelfx:weather\/[a-z-]+$/.test(m.weather)) out.push({ level: 'erro', text: 'Clima desconhecido.' })
      if (m.weather_tint && !HEX.test(m.weather_tint)) out.push({ level: 'erro', text: 'Cor do clima no formato #rrggbb.' })
      if (m.order !== undefined && !intIn(m.order, 0, 99)) out.push({ level: 'erro', text: 'Ordem na campanha: de 0 a 99.' })
      if (!intIn(m.requires.level, 1, LIMITS.level.max)) out.push({ level: 'erro', text: `Nível exigido: de 1 a ${LIMITS.level.max}.` })
      break
    }
  }
  return out
}

/** Quem usa um registro (para não deixar remover o que uma Masmorra ou um Item ainda usa). */
export function usersOf(kind: DungeonKind, id: string, d: DungeonData): string[] {
  const out: string[] = []
  for (const m of Object.values(d.dungeons)) {
    if (kind === 'rooms' && m.rooms.some(r => r.id === id)) out.push(m.name)
    if (kind === 'groups' && m.groups.some(r => r.id === id)) out.push(m.name)
    if (kind === 'items' && m.items.some(r => r.id === id)) out.push(m.name)
    if (kind === 'keys' && (m.locks[id] ?? 0) > 0) out.push(m.name)
    if (kind === 'dungeons' && m.requires.dungeon === id) out.push(m.name)
  }
  if (kind === 'keys') for (const it of Object.values(d.items)) if (it.key === id) out.push(it.name)
  return out
}

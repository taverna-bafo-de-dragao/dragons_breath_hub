// Batalha da Masmorra (docs/MASMORRA.md, seções 3, 4 e 9): monta a partida a partir do conteúdo da
// sala e devolve a incursão depois dela.
//
// - Grupo de Inimigos: baralho fixo ou sorteado das coleções (10 cartas), PV e IA do grupo; a
//   recompensa respeita "dá carta" e o multiplicador de EXP.
// - Invocador: um oponente padrão sorteado, como uma partida normal.
// - Chefe: o oponente da Masmorra, com a fala dele na tela de versus.
// Em todas: o jogador entra com o PV da incursão e os itens guardados (PV, energia; o EXP entra na
// recompensa), e o cenário da Masmorra já começa em jogo.
import { Rng } from '../../engine/rng'
import { BALANCED, PERSONALITIES, type OpponentProfile } from '../../engine/ai/personality'
import { buildDeck } from '../../engine/ai/deckBuilder'
import type { MatchExtras } from '../../engine/manager'
import type { MatchRewards } from '../../engine/economy/rewards'
import { LIMITS, type DungeonData, type DungeonDef } from '../../dungeon/data'
import type { DungeonMap } from '../../dungeon/generator'
import type { RunState } from '../../dungeon/run'
import { CARDS, STARTER_DECK, newSetup, type MatchSetup, type PlayerLoadout } from '../setup'

export type BattleKind = 'group' | 'summoner' | 'boss'

/** A partida de uma sala com inimigos (null se a sala não tem inimigos). */
export function battleSetup(run: RunState, map: DungeonMap, data: DungeonData, dungeon: DungeonDef, room: number, player: PlayerLoadout): MatchSetup | null {
  const content = map.rooms[room]?.content
  if (!content) return null
  const extras: MatchExtras = {
    seats: [{ hp: run.hp, maxHp: run.maxHp, bonusHp: run.bonus.hp, energy: run.bonus.energy }, null],
    scenario: dungeon.scenario ? { card: dungeon.scenario, owner: 1 } : null,
  }
  const expBonus = run.bonus.exp
  if (content.kind === 'summoner') {
    const s = newSetup(null, player)
    return { ...s, extras, rewardRules: { spoils: true, expBonus } }
  }
  if (content.kind === 'boss') {
    const s = newSetup(content.opponent, player)
    return { ...s, extras, rewardRules: { spoils: true, expBonus }, line: dungeon.boss.line || undefined }
  }
  if (content.kind !== 'group') return null
  const g = data.groups[content.group]
  if (!g) return null
  const base = newSetup(null, player)
  const profile: OpponentProfile = { id: `grupo:${g.id}`, display_name: g.name, personality: { ...(PERSONALITIES[g.personality] ?? BALANCED) }, collections: [...g.collections] }
  const fixed = g.cards.filter(id => CARDS.get(id)).slice(0, LIMITS.groupDeck)
  const deck = fixed.length ? fixed : buildDeck(profile, CARDS, new Rng(base.seed ^ 0x6d2b79f5), STARTER_DECK.slice(0, LIMITS.groupDeck), LIMITS.groupDeck)
  extras.seats![1] = { hp: g.hp, maxHp: g.hp }
  return {
    ...base, decks: [base.decks[0], deck], names: [base.names[0], g.name], profileId: null, personality: profile.personality,
    avatars: [base.avatars?.[0] ?? null, g.avatar], extras, rewardRules: { spoils: g.gives_card, expMultiplier: g.exp_multiplier, expBonus },
  }
}

/** O que a batalha deixou para a incursão. */
export interface BattleOutcome { run: RunState; won: boolean; boss: boolean; leveledUp: boolean }

/**
 * Depois da batalha: o PV que sobrou (subir de nível cura tudo), os itens guardados gastos, a sala
 * livre na vitória; vencer o chefe conclui a incursão, chegar a 0 PV a encerra em derrota.
 */
export function afterBattle(run: RunState, map: DungeonMap, room: number, finalHp: number, rewards: MatchRewards): BattleOutcome {
  const next: RunState = JSON.parse(JSON.stringify(run))
  const won = rewards.won
  const leveledUp = rewards.levels.length > 0
  next.bonus = { hp: 0, exp: 0, energy: [] }
  next.hp = Math.max(0, Math.min(next.maxHp, finalHp))
  if (leveledUp && won) next.hp = next.maxHp
  const boss = map.rooms[room]?.content.kind === 'boss'
  if (won) {
    if (!next.cleared.includes(room)) next.cleared.push(room)
    if (boss) next.status = 'won'
  } else if (next.hp <= 0) {
    next.hp = 0
    next.status = 'lost'
    next.keys = {}
  }
  return { run: next, won, boss, leveledUp }
}

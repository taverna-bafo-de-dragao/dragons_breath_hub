// Avatar do invocador: o sprite animado de uma carta. O jogador escolhe no Perfil, entre as cartas
// da coleção que têm sprite; o oponente usa a criatura de Nível mais alto das coleções dele.
import { isCreature } from '../engine/cards'
import { cardPool, type OpponentProfile } from '../engine/ai/personality'
import type { PlayerProgress } from '../engine/economy/progress'
import { wiki } from '../data.js'
import { CARDS } from './setup'

export interface AvatarSprite { src: string; frames: number; w: number; h: number }

export const avatarSprite = (cardId: string | null | undefined): AvatarSprite | null =>
  (cardId ? ((wiki.byId as Record<string, any>)[cardId]?.sprite as AvatarSprite | undefined) ?? null : null)

/** Cartas da coleção que podem ser avatar (têm sprite), criaturas primeiro e por nome. */
export function avatarChoices(progress: PlayerProgress): string[] {
  return Object.keys(progress.collection)
    .filter(id => progress.countOf(id) > 0 && avatarSprite(id))
    .sort((a, b) => {
      const ca = CARDS.get(a)!, cb = CARDS.get(b)!
      return Number(isCreature(cb)) - Number(isCreature(ca)) || ca.display_name.localeCompare(cb.display_name)
    })
}

/** O avatar do jogador: o escolhido, ou a primeira criatura da coleção com sprite. */
export function playerAvatar(progress: PlayerProgress): string | null {
  if (progress.avatar && avatarSprite(progress.avatar)) return progress.avatar
  return avatarChoices(progress)[0] ?? null
}

/** O avatar do oponente: a criatura de Nível mais alto das coleções dele que tenha sprite. */
export function opponentAvatar(profile: OpponentProfile | null): string | null {
  const pool = cardPool(profile, CARDS).filter(isCreature)
  return [...pool].sort((a, b) => b.lvl - a.lvl || a.id.localeCompare(b.id)).find(c => avatarSprite(c.id))?.id ?? null
}

export const fitAvatar = (s: AvatarSprite, box: number) => Math.max(1, Math.floor(box / Math.max(s.w, s.h)))

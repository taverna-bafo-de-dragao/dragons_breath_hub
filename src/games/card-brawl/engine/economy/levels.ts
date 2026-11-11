// Nível de conta e habilidades do invocador (porte de account_level.gd, summoner_skill_data.gd,
// skill_registry.gd e summoner_skills.gd).
import { CONFIG, CONFIG_DEFAULTS } from '../config'
import metaJson from '../../data/meta.json'
import type { SummonerSkill } from '../manager'

// --- nível de conta ---------------------------------------------------------------------------

export const FIRST_STEP = CONFIG_DEFAULTS.level_first_step
export const STEP_GROWTH = CONFIG_DEFAULTS.level_step_growth
export const MAX_ACCOUNT_LEVEL = CONFIG_DEFAULTS.max_account_level

/** EXP para sair do nível `level` e chegar ao próximo. */
export function stepCost(level: number): number {
  if (level < 1 || level >= CONFIG.max_account_level) return 0
  return Math.round(CONFIG.level_first_step * Math.pow(CONFIG.level_step_growth, level - 1))
}

/** EXP total para chegar ao nível `level`. */
export function totalFor(level: number): number {
  let total = 0
  const top = Math.max(1, Math.min(level, CONFIG.max_account_level))
  for (let step = 1; step < top; step++) total += stepCost(step)
  return total
}

export function levelFor(exp: number): number {
  let level = 1
  while (level < CONFIG.max_account_level && exp >= totalFor(level + 1)) level++
  return level
}

export interface LevelProgress { level: number; exp: number; intoLevel: number; needed: number; maxed: boolean }

export function levelProgress(exp: number): LevelProgress {
  const level = levelFor(exp)
  return { level, exp, intoLevel: exp - totalFor(level), needed: stepCost(level), maxed: level >= CONFIG.max_account_level }
}

export function levelsGained(before: number, after: number): number[] {
  const out: number[] = []
  for (let l = levelFor(before) + 1; l <= levelFor(after); l++) out.push(l)
  return out
}

// --- habilidades do invocador -----------------------------------------------------------------

export interface SkillData {
  id: string
  skill_name: string
  description: string
  required_account_level: number
  modifiers: number[]
  exp_to_next_tier: number[]
  needs_element: boolean
}

export const MASTERY_PER_WIN = CONFIG_DEFAULTS.mastery_per_win

export const SKILLS: SkillData[] = Object.values((metaJson as unknown as { skills: Record<string, SkillData> }).skills)
  .sort((a, b) => a.required_account_level - b.required_account_level)

export const skillById = (id: string): SkillData | null => SKILLS.find(s => s.id === id) ?? null
export const maxTier = (s: SkillData): number => Math.max(0, s.modifiers.length - 1)
export const modifierAt = (s: SkillData, tier: number): number => (s.modifiers.length ? s.modifiers[Math.max(0, Math.min(tier, maxTier(s)))] : 0)
const expFor = (s: SkillData, tier: number): number => (tier < 0 || tier >= s.exp_to_next_tier.length ? 0 : s.exp_to_next_tier[tier])

export interface SkillProgress { tier: number; intoTier: number; needed: number; maxed: boolean; modifier: number }

export function skillProgress(s: SkillData | null, mastery: number): SkillProgress {
  if (!s) return { tier: 0, intoTier: 0, needed: 0, maxed: true, modifier: 0 }
  let tier = 0, spent = 0
  while (tier < maxTier(s)) {
    const needed = expFor(s, tier)
    if (needed <= 0 || mastery - spent < needed) break
    spent += needed
    tier++
  }
  const needed = expFor(s, tier)
  return { tier, intoTier: mastery - spent, needed, maxed: tier >= maxTier(s) || needed <= 0, modifier: modifierAt(s, tier) }
}

export const unlockedFor = (level: number): SkillData[] => SKILLS.filter(s => s.required_account_level <= level)

export type { SummonerSkill }

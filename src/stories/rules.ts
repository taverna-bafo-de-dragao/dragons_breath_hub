// Campanhas: páginas de regras do sistema (e de cada campanha): Classe › Subclasse, Antecedente, Talento
// e Magia. Os dados fixos ficam em campos (Dado de Vida, nível e escola da magia…); o texto vai no corpo
// (markdown). Toda página pode dizer de que livro vem (page.source). Ícones de src/stories/img/dnd.
import { ABILITIES, RECHARGES, SPELL_SCHOOLS, blankEffects, effectsOf, spellActionFromText, type Ability, type Effects, type Recharge, type Spell } from './sheet'

export const RULE_TYPES = ['classe', 'subclasse', 'antecedente', 'talento', 'magia']

/** Páginas que só o Mestre vê: na Wiki dos jogadores, raças, classes, antecedentes, talentos e magias
 * aparecem só através das fichas (o que concedem), sem página, link ou lugar na navegação. */
export const MASTER_ONLY_TYPES = ['raca', 'subraca', ...RULE_TYPES]
/** A campanha como o jogador a navega: as mesmas páginas, menos as só do Mestre. */
export function playerView<C extends { pages: Record<string, { type: string }> }>(c: C): C {
  return { ...c, pages: Object.fromEntries(Object.entries(c.pages).filter(([, p]) => !MASTER_ONLY_TYPES.includes(p.type))) }
}

// ---------- o que a página concede à ficha ----------

/** Páginas que concedem traços e características à ficha (a ficha que escolhe a página os herda). */
export const GRANT_TYPES = ['raca', 'subraca', 'classe', 'subclasse', 'antecedente', 'talento']
/** Em que lista da ficha a concessão entra. */
export const GRANT_LISTS = [
  { id: 'traits', label: 'Traço' },
  { id: 'actions', label: 'Ação' },
  { id: 'bonusActions', label: 'Ação Bônus' },
  { id: 'reactions', label: 'Reação' },
] as const
export type GrantList = (typeof GRANT_LISTS)[number]['id']
/**
 * Um traço ou característica no formato da ficha. `level`: o nível (da classe) em que é obtido; null =
 * desde o início. `option`: é uma das opções de uma escolha (o nome da escolha, ex.: "Estilo de Luta");
 * opções não entram sozinhas na ficha: o jogador escolhe a sua.
 */
/** Um traço ou característica que a página concede. Os efeitos (Effects) são os mesmos do equipamento e
 * entram no cálculo da ficha (items.ts), como os de um item equipado. */
export interface Grant extends Effects {
  name: string
  text: string
  image: string
  list: GrantList
  level: number | null
  recharge: Recharge
  charges: number | null
  option: string
  /** Classe de Armadura sem armadura (Defesa sem Armadura, armadura natural): base + atributos; null = não muda. */
  acBase: number | null
  acAbilities: Ability[]
}
export const blankGrant = (): Grant => ({ name: '', text: '', image: '', list: 'traits', level: null, recharge: '', charges: null, option: '', acBase: null, acAbilities: [], ...blankEffects() })
export function sanitizeGrants(v: unknown): Grant[] {
  if (!Array.isArray(v)) return []
  return v.filter(g => g && typeof g === 'object').map((g: any): Grant => {
    const lv = Math.trunc(Number(g.level)), ch = Math.trunc(Number(g.charges))
    return {
      name: str(g.name), text: str(g.text), image: str(g.image),
      list: GRANT_LISTS.some(l => l.id === g.list) ? g.list : 'traits',
      level: g.level === null || g.level === undefined || g.level === '' || !Number.isFinite(lv) ? null : Math.max(0, lv),
      recharge: RECHARGES.some(r => r.id === g.recharge) ? g.recharge : '',
      charges: g.charges === null || g.charges === undefined || !Number.isFinite(ch) ? null : ch,
      option: str(g.option),
      acBase: g.acBase === null || g.acBase === undefined || g.acBase === '' || !Number.isFinite(Number(g.acBase)) ? null : Math.trunc(Number(g.acBase)),
      acAbilities: Array.isArray(g.acAbilities) ? ABILITIES.map(a => a.id).filter(a => g.acAbilities.includes(a)) : [],
      ...effectsOf(g),
    }
  })
}

/**
 * Texto colado (dos livros do Mestre) em traços: cada parágrafo que começa com um nome curto e um ponto
 * ("**Garras.** texto", "***Garras.*** texto" ou "Garras. Texto") abre um traço; parágrafos sem nome
 * continuam o anterior.
 */
export function parsePastedGrants(text: string): { name: string; text: string }[] {
  const out: { name: string; text: string }[] = []
  const paras = text.replace(/\r\n?/g, '\n').split(/\n\s*\n|\n(?=\s*\*{1,3}[^*\n]{1,60}?\.?\*{1,3}\s)/)
  for (const raw of paras) {
    const p = raw.trim()
    if (!p) continue
    const bold = p.match(/^\*{1,3}([^*\n]{1,60}?)\.?\*{1,3}\.?\s*([\s\S]*)$/)
    const plain = bold ? null : p.match(/^([A-ZÀ-Ý][^.\n]{0,58})\.\s+([\s\S]+)$/)
    const name = (bold?.[1] ?? (plain && plain[1].split(/\s+/).length <= 6 ? plain[1] : ''))?.trim()
    if (name) out.push({ name, text: (bold ? bold[2] : plain![2]).trim() })
    else if (out.length) out[out.length - 1].text += `\n\n${p}`
  }
  return out
}

/** A magia da ficha a partir da página de Magia (ícone, nome, dados e texto da página). */
export function spellFromPage(p: { id: string; title: string; image: string; body: string; spell?: SpellInfo }): Spell {
  const s = p.spell ?? blankSpellInfo()
  const dur = s.concentration && !/concentra/i.test(s.duration) ? `Concentração, ${s.duration.charAt(0).toLowerCase()}${s.duration.slice(1)}` : s.duration
  return {
    image: p.image, name: p.title, level: s.level, school: s.school, actionType: spellActionFromText(s.castingTime),
    range: s.range, components: s.components, duration: dur, description: p.body, higherLevels: s.higherLevels, page: p.id,
  }
}

export interface ClassInfo {
  /** Dado de Vida (6, 8, 10, 12); null = não informado. */
  hitDie: number | null
  /** Atributo principal (texto: "Força", "Destreza ou Sabedoria"). */
  primary: string
  /** Salvaguardas (ids de ABILITIES: str, dex…). */
  saves: string[]
}
export interface FeatInfo {
  /** Pré-requisito (texto), vazio = nenhum. */
  prerequisite: string
  /** Talento racial (Racial Feats): exige uma raça. */
  racial: boolean
}
export interface SpellInfo {
  /** 0 = truque, 1–9. */
  level: number
  /** id de SPELL_SCHOOLS. */
  school: string
  castingTime: string
  range: string
  components: string
  duration: string
  ritual: boolean
  concentration: boolean
  /** Ids das páginas de Classe que têm a magia na lista. */
  classes: string[]
  /** Em níveis superiores (markdown). */
  higherLevels: string
}

export const blankClass = (): ClassInfo => ({ hitDie: null, primary: '', saves: [] })
export const blankFeat = (): FeatInfo => ({ prerequisite: '', racial: false })
export const blankSpellInfo = (): SpellInfo => ({
  level: 0, school: '', castingTime: '', range: '', components: '', duration: '', ritual: false, concentration: false, classes: [], higherLevels: '',
})

const str = (v: unknown) => (typeof v === 'string' ? v : '')
const strs = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && !!x.trim()))] : [])
const ABILITY_IDS = ['str', 'dex', 'con', 'int', 'wis', 'cha']

export function sanitizeClass(raw: any): ClassInfo {
  const r = raw && typeof raw === 'object' ? raw : {}
  const d = Number(r.hitDie)
  return { hitDie: [4, 6, 8, 10, 12, 20].includes(d) ? d : null, primary: str(r.primary), saves: strs(r.saves).filter(s => ABILITY_IDS.includes(s)) }
}
export function sanitizeFeat(raw: any): FeatInfo {
  const r = raw && typeof raw === 'object' ? raw : {}
  return { prerequisite: str(r.prerequisite), racial: r.racial === true }
}
export function sanitizeSpellInfo(raw: any): SpellInfo {
  const r = raw && typeof raw === 'object' ? raw : {}
  const lv = Math.trunc(Number(r.level))
  return {
    level: Number.isFinite(lv) ? Math.min(9, Math.max(0, lv)) : 0,
    school: SPELL_SCHOOLS.some(s => s.id === r.school) ? r.school : '',
    castingTime: str(r.castingTime), range: str(r.range), components: str(r.components), duration: str(r.duration),
    ritual: r.ritual === true, concentration: r.concentration === true, classes: strs(r.classes), higherLevels: str(r.higherLevels),
  }
}

/** "Evocação de 3º nível", "Truque de conjuração", com "(ritual)". */
export function spellKind(s: SpellInfo): string {
  const school = SPELL_SCHOOLS.find(x => x.id === s.school)?.label ?? ''
  const base = s.level === 0 ? ['Truque', school && `de ${school.toLowerCase()}`].filter(Boolean).join(' ') : [school || 'Magia', `de ${s.level}º nível`].join(' ')
  return base + (s.ritual ? ' (ritual)' : '')
}

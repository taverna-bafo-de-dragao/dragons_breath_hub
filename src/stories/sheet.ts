// Campanhas: a ficha de Personagem e Inimigo, no formato do bloco de estatísticas de monstro do D&D 5E.
// O Mestre preenche os números; modificadores, bônus de proficiência, testes, perícias, Percepção
// passiva e XP são calculados.

import { ARMOR_BASE, WEAPON_BASE, WEAPON_PROP_IDS, rangeOf, type WeaponProp } from './weapons'

export const ABILITIES = [
  { id: 'str', short: 'FOR', label: 'Força' },
  { id: 'dex', short: 'DES', label: 'Destreza' },
  { id: 'con', short: 'CON', label: 'Constituição' },
  { id: 'int', short: 'INT', label: 'Inteligência' },
  { id: 'wis', short: 'SAB', label: 'Sabedoria' },
  { id: 'cha', short: 'CAR', label: 'Carisma' },
] as const
export type Ability = (typeof ABILITIES)[number]['id']
const ABILITY_IDS = ABILITIES.map(a => a.id) as Ability[]

export const SKILLS: { id: string; label: string; ability: Ability }[] = [
  { id: 'acrobacia', label: 'Acrobacia', ability: 'dex' },
  { id: 'adestrar', label: 'Adestrar Animais', ability: 'wis' },
  { id: 'arcanismo', label: 'Arcanismo', ability: 'int' },
  { id: 'atletismo', label: 'Atletismo', ability: 'str' },
  { id: 'atuacao', label: 'Atuação', ability: 'cha' },
  { id: 'enganacao', label: 'Enganação', ability: 'cha' },
  { id: 'furtividade', label: 'Furtividade', ability: 'dex' },
  { id: 'historia', label: 'História', ability: 'int' },
  { id: 'intimidacao', label: 'Intimidação', ability: 'cha' },
  { id: 'intuicao', label: 'Intuição', ability: 'wis' },
  { id: 'investigacao', label: 'Investigação', ability: 'int' },
  { id: 'medicina', label: 'Medicina', ability: 'wis' },
  { id: 'natureza', label: 'Natureza', ability: 'int' },
  { id: 'percepcao', label: 'Percepção', ability: 'wis' },
  { id: 'persuasao', label: 'Persuasão', ability: 'cha' },
  { id: 'prestidigitacao', label: 'Prestidigitação', ability: 'dex' },
  { id: 'religiao', label: 'Religião', ability: 'int' },
  { id: 'sobrevivencia', label: 'Sobrevivência', ability: 'wis' },
]
const SKILL = Object.fromEntries(SKILLS.map(s => [s.id, s]))

export const SIZES = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Imenso']
export const ALIGNMENTS = [
  'leal e bom', 'neutro e bom', 'caótico e bom', 'leal e neutro', 'neutro', 'caótico e neutro',
  'leal e mau', 'neutro e mau', 'caótico e mau', 'sem tendência', 'qualquer tendência',
]

/** ND → XP (tabela do 5E). */
export const CR_XP: Record<string, number> = {
  '0': 10, '1/8': 25, '1/4': 50, '1/2': 100, '1': 200, '2': 450, '3': 700, '4': 1100, '5': 1800, '6': 2300, '7': 2900,
  '8': 3900, '9': 5000, '10': 5900, '11': 7200, '12': 8400, '13': 10000, '14': 11500, '15': 13000, '16': 15000,
  '17': 18000, '18': 20000, '19': 22000, '20': 25000, '21': 33000, '22': 41000, '23': 50000, '24': 62000,
  '25': 75000, '26': 90000, '27': 105000, '28': 120000, '29': 135000, '30': 155000,
}
export const CRS = Object.keys(CR_XP)

/** De onde vem uma habilidade. */
export const FEATURE_ORIGINS = [
  { id: '', label: '—' },
  { id: 'racial', label: 'Racial' },
  { id: 'classe', label: 'Classe' },
  { id: 'talento', label: 'Talento' },
  { id: 'antecedente', label: 'Antecedente' },
] as const
export type FeatureOrigin = (typeof FEATURE_ORIGINS)[number]['id']
/** Traço, ação, ação bônus, reação ou ação lendária. */
export interface Feature {
  name: string
  text: string
  /** Ícone: traços usam dnd/feats; ações, ações bônus, reações e lendárias usam dnd/actions. */
  image?: string
  origin?: FeatureOrigin
  /** Nível em que foi obtida; null = não se aplica. */
  level?: number | null
  /** Recarga, como nos Recursos (descanso curto, longo ou Cargas). */
  recharge?: Recharge
  charges?: number | null
  /** Só na ficha derivada: o ataque de uma arma (o Hub o mostra em linhas, a partir de Derived.attacks). */
  attack?: boolean
  /** Só na ficha derivada: o item que concede a habilidade (aparece dentro da descrição recolhida). */
  source?: string
  /** Só na ficha derivada: tipo da ação concedida por item (ícone no Hub). */
  actionType?: ActionType
}

// ---------- reputação ----------

/** Ranks de reputação positivos (renome): renome mínimo e requisitos. Os negativos espelham o renome. */
export const REPUTATION_RANKS = [
  { rank: 1, renown: 0, req: 'Sem nível mínimo (ao entrar na organização).' },
  { rank: 2, renown: 3, req: 'Sem nível mínimo; mais confiança e missões da organização.' },
  { rank: 3, renown: 10, req: 'Nível 5 e ao menos 1 missão da organização (ou secreta) concluída.' },
  { rank: 4, renown: 25, req: 'Nível 11 e ao menos 3 missões da organização (ou secretas) concluídas.' },
  { rank: 5, renown: 50, req: 'Nível 17 e ao menos 10 missões da organização (ou secretas) concluídas.' },
] as const
export const REPUTATION_MIN = -5
export const REPUTATION_MAX = 5
/** "5", "-5", "0". */
export const rankText = (n: number) => String(n)
/** Renome mínimo do rank pela tabela (negativos espelham com sinal de menos; 0 = neutro). */
export function autoRenown(n: number): number {
  const r = REPUTATION_RANKS[Math.abs(n) - 1]
  return r ? (n < 0 ? -r.renown : r.renown) : 0
}
/** Renome da reputação: o preenchido ou, vazio, o calculado pelo rank. */
export const renownOf = (r: Reputation) => r.renown ?? autoRenown(r.level)
/** Requisito do rank positivo (os negativos não têm). */
export const rankRequirement = (n: number) => (n > 0 ? REPUTATION_RANKS[n - 1]?.req ?? '' : '')
export interface Reputation {
  /** Id da página da organização. */ org: string
  /** Rank de −5 a +5; 0 é neutro. */ level: number
  /** Renome; null = calculado pelo rank (autoRenown). */ renown: number | null
}
/** Tipos de página que podem receber reputação. */
export const REPUTATION_TYPES = ['nacao', 'faccao', 'grupo']
function reputationsOf(v: unknown): Reputation[] {
  if (!Array.isArray(v)) return []
  const out: Reputation[] = []
  for (const r of v) {
    if (!r || typeof r !== 'object' || typeof (r as any).org !== 'string' || !(r as any).org) continue
    if (out.some(x => x.org === (r as any).org)) continue
    const n = Math.trunc(Number((r as any).level))
    const rn = (r as any).renown
    const renown = rn === null || rn === undefined || rn === '' || !Number.isFinite(Number(rn)) ? null : Math.trunc(Number(rn))
    out.push({ org: (r as any).org, level: Number.isFinite(n) ? Math.min(REPUTATION_MAX, Math.max(REPUTATION_MIN, n)) : 0, renown })
  }
  return out
}

// ---------- conjuração ----------

export const SPELL_SCHOOLS = [
  { id: 'abjuracao', label: 'Abjuração' }, { id: 'adivinhacao', label: 'Adivinhação' }, { id: 'conjuracao', label: 'Conjuração' },
  { id: 'encantamento', label: 'Encantamento' }, { id: 'evocacao', label: 'Evocação' }, { id: 'ilusao', label: 'Ilusão' },
  { id: 'necromancia', label: 'Necromancia' }, { id: 'transmutacao', label: 'Transmutação' },
] as const
/** Níveis de magia: 0 = truque. */
export const SPELL_LEVELS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const
export const spellLevelLabel = (n: number) => (n === 0 ? 'Truque' : `${n}º nível`)
/** A ficha de uma magia (ícone de dnd/spells). */
export interface Spell {
  image: string
  name: string
  level: number
  /** id de SPELL_SCHOOLS; vazio = não informado. */
  school: string
  /** Ação para conjurar: ação, ação bônus, reação ou movimento (ACTION_TYPES). */
  actionType: ActionType
  range: string
  components: string
  duration: string
  description: string
  higherLevels: string
  recharge?: Recharge
  charges?: number | null
  /** Página de Magia de onde veio: a ficha mostra os dados dela (a página manda). */
  page?: string
}
export const blankSpell = (): Spell => ({ image: '', name: '', level: 1, school: '', actionType: 'acao', range: '', components: '', duration: 'Instantânea', description: '', higherLevels: '', recharge: '', charges: null })
/** "Evocação de 1º nível", "Truque de Ilusão". */
export function spellTypeLabel(sp: Pick<Spell, 'level' | 'school'>): string {
  const school = SPELL_SCHOOLS.find(x => x.id === sp.school)?.label ?? ''
  if (sp.level === 0) return school ? `Truque de ${school}` : 'Truque'
  return school ? `${school} de ${sp.level}º nível` : `${sp.level}º nível`
}
export interface Spellcasting {
  enabled: boolean
  ability: Ability | ''
  /** CD e bônus de ataque escritos pelo Mestre; null = calculados (8 + BP + mod; BP + mod). */
  dc: number | null
  attack: number | null
  /** Truques conhecidos. */
  cantrips: number | null
  /** Espaços de magia do 1º ao 9º nível (índice 0 = 1º). */
  slots: number[]
}
export const blankSpellcasting = (): Spellcasting => ({ enabled: false, ability: '', dc: null, attack: null, cantrips: null, slots: [0, 0, 0, 0, 0, 0, 0, 0, 0] })

/** Escolha com ícone (classe, raça, divindade, antecedente): a chave da imagem e o nome mostrado. */
/** Uma escolha com ícone e nome. Raça e divindades apontam também para a página (`page`); image e name são a cópia dela. */
export interface Choice { image: string; name: string; page?: string }
/** Uma classe do personagem (pode ter várias: multiclasse). `subclass`: id da página de Subclasse. */
export interface ClassChoice extends Choice { level: number | null; subclass?: string }

/** Tipos de dano (os ícones ficam em dnd/vunerabilities, dnd/resistances e dnd/imunities). */
export const DAMAGE_TYPES = [
  { id: 'acid', label: 'Ácido' }, { id: 'bludgeoning', label: 'Concussão' }, { id: 'cold', label: 'Frio' },
  { id: 'fire', label: 'Fogo' }, { id: 'force', label: 'Energia' }, { id: 'lightning', label: 'Elétrico' },
  { id: 'magic', label: 'Mágico' }, { id: 'necrotic', label: 'Necrótico' }, { id: 'piercing', label: 'Perfurante' },
  { id: 'poison', label: 'Veneno' }, { id: 'psychic', label: 'Psíquico' }, { id: 'radiant', label: 'Radiante' },
  { id: 'slashing', label: 'Cortante' }, { id: 'thunder', label: 'Trovão' },
] as const
export type DamageType = (typeof DAMAGE_TYPES)[number]['id']
const DAMAGE_IDS = DAMAGE_TYPES.map(d => d.id) as DamageType[]
/** Proficiências de armadura, arma e ferramenta (ícones em dnd/proficiences/<id>_Icon.png). */
export const PROFICIENCY_GROUPS = [
  { id: 'armor', label: 'Armaduras' },
  { id: 'simple', label: 'Armas Simples' },
  { id: 'martial', label: 'Armas Marciais' },
  { id: 'tools', label: 'Ferramentas' },
] as const
export type ProficiencyGroup = (typeof PROFICIENCY_GROUPS)[number]['id']
export const PROFICIENCIES: { id: string; label: string; group: ProficiencyGroup }[] = [
  { id: 'Light_Armour', label: 'Armadura Leve', group: 'armor' }, { id: 'Medium_Armour', label: 'Armadura Média', group: 'armor' },
  { id: 'Heavy_Armour', label: 'Armadura Pesada', group: 'armor' }, { id: 'Shields', label: 'Escudos', group: 'armor' },
  { id: 'Simple_Weapon_Prof', label: 'Armas Simples', group: 'simple' }, { id: 'Martial_Weapon_Prof', label: 'Armas Marciais', group: 'martial' },
  { id: 'Daggers', label: 'Adagas', group: 'simple' }, { id: 'Halberds', label: 'Alabardas', group: 'martial' },
  { id: 'Longbows', label: 'Arcos Longos', group: 'martial' }, { id: 'Shortbows', label: 'Arcos Curtos', group: 'simple' },
  { id: 'Javelins', label: 'Azagaias', group: 'simple' }, { id: 'Hand_Crossbows', label: 'Bestas de Mão', group: 'martial' },
  { id: 'Light_Crossbows', label: 'Bestas Leves', group: 'simple' }, { id: 'Heavy_Crossbows', label: 'Bestas Pesadas', group: 'martial' },
  { id: 'Quarterstaves', label: 'Bordões', group: 'simple' }, { id: 'Scimitars', label: 'Cimitarras', group: 'martial' },
  { id: 'Clubs', label: 'Clavas', group: 'simple' }, { id: 'Greatclubs', label: 'Clavas Grandes', group: 'simple' },
  { id: 'Darts', label: 'Dardos', group: 'simple' }, { id: 'Shortswords', label: 'Espadas Curtas', group: 'martial' },
  { id: 'Greatswords', label: 'Espadas Grandes', group: 'martial' }, { id: 'Longswords', label: 'Espadas Longas', group: 'martial' },
  { id: 'Sickles', label: 'Foices', group: 'simple' }, { id: 'Slings', label: 'Fundas', group: 'simple' },
  { id: 'Glaives', label: 'Glaives', group: 'martial' }, { id: 'Spears', label: 'Lanças', group: 'simple' },
  { id: 'Battleaxes', label: 'Machados de Batalha', group: 'martial' }, { id: 'Greataxes', label: 'Machados Grandes', group: 'martial' },
  { id: 'Handaxes', label: 'Machadinhas', group: 'simple' }, { id: 'Flails', label: 'Manguais', group: 'martial' },
  { id: 'Mauls', label: 'Marretas', group: 'martial' }, { id: 'Light_Hammers', label: 'Martelos Leves', group: 'simple' },
  { id: 'Warhammers', label: 'Martelos de Guerra', group: 'martial' }, { id: 'Maces', label: 'Maças', group: 'simple' },
  { id: 'Morningstars', label: 'Maças Estreladas', group: 'martial' }, { id: 'War_Picks', label: 'Picaretas de Guerra', group: 'martial' },
  { id: 'Pikes', label: 'Piques', group: 'martial' }, { id: 'Rapiers', label: 'Rapieiras', group: 'martial' },
  { id: 'Tridents', label: 'Tridentes', group: 'martial' },
  { id: 'Musical_Instruments', label: 'Instrumentos Musicais', group: 'tools' },
]
const PROFICIENCY_IDS = PROFICIENCIES.map(p => p.id)
// as armas da lista de proficiências viram tipos de equipamento (ícone de proficiência, imagens em weapons/)
const WEAPON_IDS = PROFICIENCIES.filter(p => (p.group === 'simple' || p.group === 'martial') && !p.id.endsWith('_Weapon_Prof')).map(p => p.id)

// ---------- equipamento ----------

/** Raridade: muda a moldura do espaço. */
export const RARITIES = [
  { id: 'comum', label: 'Comum', color: '' },
  { id: 'incomum', label: 'Incomum', color: '#01bd39' },
  { id: 'raro', label: 'Raro', color: '#01bfff' },
  { id: 'muito-raro', label: 'Muito Raro', color: '#d1017b' },
  { id: 'lendario', label: 'Lendário', color: '#ccaa00' },
] as const
export type Rarity = (typeof RARITIES)[number]['id']
const RARITY_IDS = RARITIES.map(r => r.id) as Rarity[]

/**
 * Tipos de equipamento. `icon` é a chave do ícone (em src/stories/img) e `dir` a pasta das imagens
 * do tipo (dnd/equipment/<dir>; armas e armaduras têm uma subpasta por tipo, ex.: weapons/Longswords).
 * Armas, escudo e armaduras usam os ícones de proficiência.
 */
export interface EquipType { id: string; label: string; icon: string; dir: string }
const PROF = (id: string) => `dnd/proficiences/${id}_Icon.png`
const TYPE_ICON = (name: string) => `dnd/equipment/types/${name}_Icon.png`
export const EQUIP_TYPES: EquipType[] = [
  { id: 'helmet', label: 'Cabeça', icon: TYPE_ICON('Helmets'), dir: 'headwear' },
  { id: 'amulet', label: 'Amuleto', icon: TYPE_ICON('Amulets'), dir: 'amulets' },
  { id: 'Light_Armour', label: 'Armadura Leve', icon: PROF('Light_Armour'), dir: 'armour/Light_Armour' },
  { id: 'Medium_Armour', label: 'Armadura Média', icon: PROF('Medium_Armour'), dir: 'armour/Medium_Armour' },
  { id: 'Heavy_Armour', label: 'Armadura Pesada', icon: PROF('Heavy_Armour'), dir: 'armour/Heavy_Armour' },
  { id: 'cloak', label: 'Capa', icon: TYPE_ICON('Cloaks'), dir: 'cloaks' },
  { id: 'ring', label: 'Anel', icon: TYPE_ICON('Rings'), dir: 'rings' },
  { id: 'gloves', label: 'Luvas', icon: TYPE_ICON('Gloves'), dir: 'handwear' },
  { id: 'boots', label: 'Botas', icon: TYPE_ICON('Boots'), dir: 'footwear' },
  { id: 'Shields', label: 'Escudo', icon: PROF('Shields'), dir: 'shields' },
  { id: 'light', label: 'Iluminação', icon: TYPE_ICON('Light_Sources'), dir: 'light_sources' },
  { id: 'instrument', label: 'Instrumento Musical', icon: TYPE_ICON('Musical_Instrument'), dir: 'musical_instruments' },
]
/** As armas específicas das proficiências (sem as categorias Simples/Marciais). */
export const WEAPON_TYPES: EquipType[] = []
export const EQUIP_TYPE: Record<string, EquipType> = {}

export const EQUIP_SECTIONS = [
  { id: 'protection', label: 'Proteção' },
  { id: 'weapons', label: 'Armas' },
  { id: 'extra', label: 'Extra' },
] as const
export interface EquipSlot {
  id: string
  label: string
  section: (typeof EQUIP_SECTIONS)[number]['id']
  /** Tipos aceitos (ids de EQUIP_TYPE). */
  types: string[]
  /** Ícone mostrado com o espaço vazio. */
  empty: string
}
const SLOT_ICON = (name: string) => `dnd/equipment/slots/${name}_Unfaded_Icon.png`
const ARMOURS = ['Light_Armour', 'Medium_Armour', 'Heavy_Armour']
/** Os 14 espaços, na ordem da grade 7×2 (linha a linha). */
export const EQUIP_SLOTS: EquipSlot[] = []
{
  for (const id of WEAPON_IDS) WEAPON_TYPES.push({ id, label: PROFICIENCIES.find(p => p.id === id)!.label, icon: PROF(id), dir: `weapons/${id}` })
  // Varinha não é proficiência do D&D, mas tem imagens (weapons/Wands): o ícone do tipo é uma delas
  WEAPON_TYPES.push({ id: 'Wands', label: 'Varinhas', icon: 'dnd/equipment/weapons/Wands/Item_WPN_HUM_Wand_A_0_Unfaded_Icon.png', dir: 'weapons/Wands' })
  const ARMS = WEAPON_TYPES.map(t => t.id)
  for (const t of [...EQUIP_TYPES, ...WEAPON_TYPES]) EQUIP_TYPE[t.id] = t
  const slot = (id: string, label: string, section: EquipSlot['section'], types: string[], empty: string) => EQUIP_SLOTS.push({ id, label, section, types, empty })
  slot('head', 'Cabeça', 'protection', ['helmet'], SLOT_ICON('Leather_Helmet'))
  slot('amulet', 'Amuleto', 'protection', ['amulet'], SLOT_ICON('Amulet_Necklace_A_Silver_A'))
  slot('armor', 'Armadura', 'protection', ARMOURS, SLOT_ICON('Leather_Armour_Rogue'))
  // não há ícone de espaço para a capa: usa o ícone do tipo
  slot('cloak', 'Capa', 'protection', ['cloak'], TYPE_ICON('Cloaks'))
  slot('ring1', 'Anel', 'protection', ['ring'], SLOT_ICON('Ring_A_Simple_Gold'))
  slot('ring2', 'Anel', 'protection', ['ring'], SLOT_ICON('Ring_A_Simple_Gold'))
  slot('gloves', 'Luvas', 'protection', ['gloves'], SLOT_ICON('Leather_Gloves'))
  slot('boots', 'Botas', 'protection', ['boots'], SLOT_ICON('Boots_Leather'))
  slot('main1', 'Arma', 'weapons', ARMS, SLOT_ICON('Shortsword'))
  slot('off1', 'Arma ou Escudo', 'weapons', [...ARMS, 'Shields'], SLOT_ICON('Item_WPN_HUM_Shield_D_0'))
  slot('main2', 'Arma', 'weapons', ARMS, SLOT_ICON('Shortbow'))
  slot('off2', 'Arma ou Escudo', 'weapons', [...ARMS, 'Shields'], SLOT_ICON('MISC_Arrow'))
  slot('light', 'Iluminação', 'extra', ['light'], SLOT_ICON('Torch'))
  slot('instrument', 'Instrumento Musical', 'extra', ['instrument'], SLOT_ICON('Instrument_Lute'))
}

/** Recarga de um recurso. */
export const RECHARGES = [
  { id: '', label: 'Sem recarga' },
  { id: 'turno', label: 'Turno' },
  { id: 'curto', label: 'Descanso curto' },
  { id: 'longo', label: 'Descanso longo' },
  { id: 'cargas', label: 'Cargas' },
] as const
export type Recharge = (typeof RECHARGES)[number]['id']
/** O que tem recarga: tipo e, para Cargas, quantas. */
export interface Recharges { recharge?: Recharge; charges?: number | null }
/** "descanso curto", "descanso longo", "3 cargas"; vazio sem recarga. */
export function rechargeText(x: Recharges): string {
  if (x.recharge === 'turno') return 'a cada turno'
  if (x.recharge === 'curto') return 'descanso curto'
  if (x.recharge === 'longo') return 'descanso longo'
  if (x.recharge === 'cargas') return x.charges === 1 ? '1 carga' : `${x.charges ?? 0} cargas`
  return ''
}
const rechargeOf = (v: any): Recharge => (RECHARGES.some(x => x.id === v) ? v : '')
/** Recurso (Fúria, Ki, espaços de magia…): ícone de dnd/resources, quantidade e recarga. */
export interface Resource { image: string; name: string; qty: number | null; recharge: Recharge; /** Cargas: quantas. */ charges?: number | null; /** Descrição (markdown e marcações). */ text?: string }
/** Característica ou ação concedida por um item (ícone de dnd/feats ou dnd/actions). */
/** Tipo de uma ação concedida por item, com o ícone de dnd/resources (como na barra do BG3). */
export const ACTION_TYPES = [
  { id: 'acao', label: 'Ação', icon: 'dnd/resources/Action_Icon.png' },
  { id: 'bonus', label: 'Ação Bônus', icon: 'dnd/resources/Bonus_Action_Icon.png' },
  { id: 'reacao', label: 'Reação', icon: 'dnd/resources/Reaction_Icon.png' },
  { id: 'movimento', label: 'Movimento', icon: 'dnd/resources/Movement_Speed_Icon.png' },
] as const
export type ActionType = (typeof ACTION_TYPES)[number]['id']
export const actionTypeOf = (id: string | undefined) => ACTION_TYPES.find(t => t.id === id) ?? null
/** Magias gravadas com o tempo de conjuração em texto ("1 ação bônus") ganham o tipo correspondente. */
export function spellActionFromText(t: string): ActionType {
  const n = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  if (n.includes('bonus')) return 'bonus'
  if (n.includes('reacao')) return 'reacao'
  if (n.includes('movimento')) return 'movimento'
  return 'acao'
}
export interface ItemFeature extends Recharges {
  image: string
  name: string
  text: string
  /** Só nas ações dos itens: ação, ação bônus, reação ou movimento. */
  actionType?: ActionType
}

/** Condições do 5E (imunidade a condição). Ícones em dnd/conditions (Surdo e Exaustão não têm). */
export const CONDITIONS = [
  { id: 'agarrado', label: 'Agarrado', en: 'Grappled' }, { id: 'amedrontado', label: 'Amedrontado', en: 'Frightened' },
  { id: 'atordoado', label: 'Atordoado', en: 'Stunned' }, { id: 'caido', label: 'Caído', en: 'Prone' },
  { id: 'cego', label: 'Cego', en: 'Blinded' }, { id: 'contido', label: 'Contido', en: 'Restrained' },
  { id: 'enfeiticado', label: 'Enfeitiçado', en: 'Charmed' }, { id: 'envenenado', label: 'Envenenado', en: 'Poisoned' },
  { id: 'exaustao', label: 'Exaustão', en: '' }, { id: 'incapacitado', label: 'Incapacitado', en: 'Incapacitated' },
  { id: 'inconsciente', label: 'Inconsciente', en: 'Unconscious' }, { id: 'invisivel', label: 'Invisível', en: 'Invisible' },
  { id: 'paralisado', label: 'Paralisado', en: 'Paralysed' }, { id: 'petrificado', label: 'Petrificado', en: 'Petrified' },
  { id: 'surdo', label: 'Surdo', en: '' },
] as const
const CONDITION_IDS: string[] = CONDITIONS.map(c => c.id)

// ---------- efeitos: o que um item ou um traço faz na ficha (items.ts aplica) ----------

/** Tipos de deslocamento. Caminhada soma ao deslocamento da ficha; os outros dão o deslocamento (0 = igual ao de caminhada). */
export const SPEED_TYPES = [
  { id: 'walk', label: 'Caminhada' },
  { id: 'fly', label: 'Voo' },
  { id: 'swim', label: 'Natação' },
  { id: 'climb', label: 'Escalada' },
  { id: 'burrow', label: 'Escavação' },
] as const
export type SpeedType = (typeof SPEED_TYPES)[number]['id']
/** A que ataques um bônus de ataque ou de dano se aplica. */
export const ATTACK_SCOPES = [
  { id: 'all', label: 'Todos' },
  { id: 'melee', label: 'Corpo a corpo' },
  { id: 'ranged', label: 'À distância' },
  { id: 'spell', label: 'Magias' },
] as const
export type AttackScope = (typeof ATTACK_SCOPES)[number]['id']
/** Vantagem ou desvantagem numa jogada. Chaves: 'check:<atributo>', 'save:<atributo>', 'skill:<perícia>'. */
export type RollMode = 'adv' | 'dis'
export const ROLL_MODES = [{ id: 'adv', label: 'Vantagem' }, { id: 'dis', label: 'Desvantagem' }] as const
export function rollLabel(key: string): string {
  const [kind, id] = key.split(':')
  if (kind === 'skill') return SKILLS.find(k => k.id === id)?.label ?? id
  const a = ABILITIES.find(x => x.id === id)?.label ?? id
  return kind === 'save' ? `Resistência de ${a}` : `Testes de ${a}`
}

export interface Effects {
  abilityBonus: Partial<Record<Ability, number>>
  acBonus: number
  saveBonus: Partial<Record<Ability, number>>
  skillBonus: Record<string, number>
  resist: DamageType[]
  immune: DamageType[]
  conditions: string[]
  proficiencies: string[]
  /** Deslocamentos, em metros. */
  speeds: Partial<Record<SpeedType, number>>
  attackBonus: Partial<Record<AttackScope, number>>
  damageBonus: Partial<Record<AttackScope, number>>
  rolls: Record<string, RollMode>
  actions: ItemFeature[]
  /** Magias concedidas, com a ficha completa. */
  spells: Spell[]
  resources: Resource[]
}
export const blankEffects = (): Effects => ({
  abilityBonus: {}, acBonus: 0, saveBonus: {}, skillBonus: {}, resist: [], immune: [], conditions: [], proficiencies: [],
  speeds: {}, attackBonus: {}, damageBonus: {}, rolls: {}, actions: [], spells: [], resources: [],
})
const SPEED_IDS = SPEED_TYPES.map(x => x.id) as SpeedType[]
const SCOPE_IDS = ATTACK_SCOPES.map(x => x.id) as AttackScope[]
/** Os efeitos lidos de arquivo (item ou traço). */
export function effectsOf(it: any): Effects {
  const speeds: Partial<Record<SpeedType, number>> = {}
  if (it?.speeds && typeof it.speeds === 'object') for (const [k, n] of Object.entries(it.speeds)) if (SPEED_IDS.includes(k as SpeedType) && typeof n === 'number' && Number.isFinite(n)) speeds[k as SpeedType] = Math.max(0, n)
  const rolls: Record<string, RollMode> = {}
  if (it?.rolls && typeof it.rolls === 'object') for (const [k, v] of Object.entries(it.rolls)) {
    const [kind, id] = k.split(':')
    const ok = kind === 'skill' ? SKILLS.some(x => x.id === id) : (kind === 'check' || kind === 'save') && ABILITY_IDS.includes(id as Ability)
    if (ok && (v === 'adv' || v === 'dis')) rolls[k] = v
  }
  return {
    abilityBonus: bonusMap(it?.abilityBonus, ABILITY_IDS), acBonus: intOr(it?.acBonus, 0),
    saveBonus: bonusMap(it?.saveBonus, ABILITY_IDS), skillBonus: bonusMap(it?.skillBonus, SKILLS.map(s => s.id)) as Record<string, number>,
    resist: damageList(it?.resist), immune: damageList(it?.immune),
    conditions: Array.isArray(it?.conditions) ? CONDITION_IDS.filter(c => it.conditions.includes(c)) : [],
    proficiencies: Array.isArray(it?.proficiencies) ? PROFICIENCY_IDS.filter(p => it.proficiencies.includes(p)) : [],
    speeds, attackBonus: bonusMap(it?.attackBonus, SCOPE_IDS), damageBonus: bonusMap(it?.damageBonus, SCOPE_IDS), rolls,
    actions: itemFeatures(it?.actions).map((f, i) => ({ ...f, actionType: actionTypeOf(it.actions[i]?.actionType)?.id ?? 'acao' })),
    spells: spellsOf(it?.spells), resources: resourcesOf(it?.resources),
  }
}
/** O efeito tem alguma coisa preenchida (fora ações, magias e recursos). */
export const hasEffects = (e: Effects) => !!(Object.keys(e.abilityBonus).length || e.acBonus || Object.keys(e.saveBonus).length || Object.keys(e.skillBonus).length
  || e.resist.length || e.immune.length || e.conditions.length || e.proficiencies.length || Object.keys(e.speeds).length
  || Object.keys(e.attackBonus).length || Object.keys(e.damageBonus).length || Object.keys(e.rolls).length)

/**
 * Um item equipado. `image` é a chave da imagem (dnd/equipment/<pasta do tipo>/…); vazio = ícone do tipo.
 * A ficha do item: os campos de arma valem para armas, os de CA para armaduras e escudo, o resto para todos.
 * Os valores calculados (jogada de ataque, dano final, CA) saem de items.ts, com a ficha do personagem.
 */
export interface Item extends Effects {
  name: string
  type: string
  rarity: Rarity
  image: string
  /** Encantamento (+1, +2…): soma no ataque e no dano das armas e na CA das armaduras e do escudo. */
  enchant: number
  // arma
  die: string
  damageType: DamageType | ''
  /** Dado com as duas mãos (Versátil); vazio = não é versátil. */
  versatile: string
  /** Danos adicionais (1d6 de fogo, 1d4 de frio…), cada um com o seu tipo; vazio por padrão. */
  extras: ExtraDamage[]
  /** Atributo do ataque; vazio = automático (Acuidade: o maior entre For e Des; munição: Des; senão For). */
  ability: Ability | ''
  range: string
  props: WeaponProp[]
  // armadura e escudo
  acBase: number | null
  /** Máximo do bônus de atributo na CA; null = sem limite. */
  acMax: number | null
  /** Atributo somado à CA (armadura leve e média: Destreza); vazio = nenhum. */
  acAbility: Ability | ''
  /** Cabeça, luvas e botas: o tipo de armadura (leve, média, pesada); vazio nos outros itens. */
  armorWeight: ArmorWeight | ''
  // todos os itens (e os efeitos de Effects)
  feats: ItemFeature[]
}
export interface ExtraDamage { die: string; type: DamageType | '' }
export type Equipment = Record<string, Item | null>
export const blankEquipment = (): Equipment => Object.fromEntries(EQUIP_SLOTS.map(s => [s.id, null]))
export const isWeaponType = (type: string) => WEAPON_TYPES.some(t => t.id === type)
/** Peças que pertencem a um tipo de armadura (leve, média, pesada), como no BG3. */
export const WEARABLE_TYPES = ['helmet', 'gloves', 'boots']
export const ARMOR_WEIGHTS = [
  { id: 'Light_Armour', label: 'Leve' },
  { id: 'Medium_Armour', label: 'Média' },
  { id: 'Heavy_Armour', label: 'Pesada' },
] as const
export type ArmorWeight = (typeof ARMOR_WEIGHTS)[number]['id']
/** O tipo de armadura de uma peça: o próprio tipo (armaduras) ou o escolhido (cabeça, luvas, botas). */
export const armorWeightOf = (it: Pick<Item, 'type' | 'armorWeight'>): ArmorWeight | '' =>
  ARMOR_WEIGHTS.some(w => w.id === it.type) ? (it.type as ArmorWeight) : it.armorWeight
export const isArmorType = (type: string) => type in ARMOR_BASE
/** Os campos de arma e de CA preenchidos pela tabela do tipo (Livro do Jogador). */
export function typeDefaults(type: string): Pick<Item, 'die' | 'damageType' | 'versatile' | 'range' | 'props' | 'acBase' | 'acMax' | 'acAbility' | 'armorWeight'> {
  const w = WEAPON_BASE[type], a = ARMOR_BASE[type]
  return {
    die: w?.die ?? '', damageType: (w?.damageType as DamageType) ?? '', versatile: w?.versatile ?? '', range: w ? rangeOf(w) : '',
    props: w ? [...w.props] : [],
    acBase: a ? a.base : null, acMax: a ? a.max : null, acAbility: (a?.ability as Ability) ?? '',
    armorWeight: WEARABLE_TYPES.includes(type) ? 'Light_Armour' : '',
  }
}
export const blankItem = (slot: EquipSlot, type = slot.types[0]): Item => ({
  name: '', type, rarity: 'comum', image: '', enchant: 0,
  extras: [], ability: '', ...typeDefaults(type), ...blankEffects(), feats: [],
})
export const rarityOf = (id: string) => RARITIES.find(r => r.id === id) ?? RARITIES[0]

export const DAMAGE_LISTS = [
  { id: 'vulnerable', note: 'vulnerabilities', label: 'Vulnerabilidades a Dano' },
  { id: 'resistant', note: 'resistances', label: 'Resistências a Dano' },
  { id: 'immune', note: 'immunities', label: 'Imunidades a Dano' },
] as const
export type DamageList = (typeof DAMAGE_LISTS)[number]['id']

/** Proficiência em perícia: 1 = proficiente, 2 = especialista (dobro). */
export type SkillRank = 1 | 2

export interface Sheet {
  /** Título da ficha: um personagem pode ter várias (Page.sheets), alternadas em abas; vazio = "Principal". */
  label: string
  /** Imagens (chaves de src/stories/img, ver images.ts); vazio = sem imagem. */
  token: string
  splash: string
  classes: ClassChoice[]
  race: Choice | null
  background: Choice | null
  deities: Choice[]
  /** Talentos (páginas de Talento). */
  feats: Choice[]
  size: string
  /** "humanoide (elfo)", "dragão", "morto-vivo"… */
  kind: string
  alignment: string
  ac: number
  /** "armadura de couro", "armadura natural"… */
  acNote: string
  hp: number
  /** "6d8 + 18" */
  hpDice: string
  /** "9 m, escalar 9 m" */
  speed: string
  scores: Record<Ability, number>
  saves: Ability[]
  skills: Record<string, SkillRank>
  /** Tipos de dano escolhidos nas listas de chips. */
  damage: Record<DamageList, DamageType[]>
  /** Texto extra de cada lista ("de ataques não mágicos"), mostrado depois dos tipos. */
  vulnerabilities: string
  resistances: string
  immunities: string
  conditionImmunities: string
  /** Os 14 espaços de equipamento (ids de EQUIP_SLOTS); null = vazio. */
  equipment: Equipment
  /** Recursos do personagem (Fúria, Ki, espaços de magia…). */
  resources: Resource[]
  spellcasting: Spellcasting
  spells: Spell[]
  /** Reputação com organizações (ids de páginas Nação, Facção ou Grupo), nível 1 a 5. */
  reputations: Reputation[]
  /** Só na ficha derivada (items.ts): bônus dos itens em testes de resistência e perícias. Não é gravado. */
  bonus?: {
    saves: Partial<Record<Ability, number>>; skills: Record<string, number>
    attack?: Partial<Record<AttackScope, number>>; damage?: Partial<Record<AttackScope, number>>
    /** Vantagens e desvantagens (chaves de rollLabel). */
    adv?: string[]; dis?: string[]
  }
  /** Proficiências escolhidas nos chips (ids de PROFICIENCIES). */
  proficiencies: string[]
  /** Outras ferramentas e kits, em texto ("ferramentas de ladrão, kit de herbalismo"). */
  toolsNote: string
  /** Sem as passivas (Intuição, Investigação, Percepção), que são calculadas. */
  senses: string
  languages: string
  /** Nível de Desafio ("1/4", "5"); vazio = sem ND (personagem de jogador, por exemplo). */
  cr: string
  /** Bônus de proficiência fixo; null = pelo ND (+2 sem ND). */
  pb: number | null
  traits: Feature[]
  actions: Feature[]
  bonusActions: Feature[]
  reactions: Feature[]
  legendaryIntro: string
  legendary: Feature[]
}

/** As listas de habilidades especiais, na ordem do bloco. */
export const FEATURE_LISTS = [
  { id: 'traits', label: 'Traços', heading: '' },
  { id: 'actions', label: 'Ações', heading: 'Ações' },
  { id: 'bonusActions', label: 'Ações Bônus', heading: 'Ações Bônus' },
  { id: 'reactions', label: 'Reações', heading: 'Reações' },
  { id: 'legendary', label: 'Ações Lendárias', heading: 'Ações Lendárias' },
] as const
export type FeatureList = (typeof FEATURE_LISTS)[number]['id']

export function blankSheet(): Sheet {
  return {
    label: '', token: '', splash: '', classes: [], race: null, background: null, deities: [], feats: [],
    size: 'Médio', kind: 'humanoide', alignment: '',
    ac: 10, acNote: '', hp: 4, hpDice: '1d8', speed: '9 m',
    scores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    saves: [], skills: {},
    damage: { vulnerable: [], resistant: [], immune: [] },
    vulnerabilities: '', resistances: '', immunities: '', conditionImmunities: '',
    equipment: blankEquipment(), resources: [], spellcasting: blankSpellcasting(), spells: [], reputations: [],
    proficiencies: [], toolsNote: '',
    senses: '', languages: '', cr: '', pb: null,
    traits: [], actions: [], bonusActions: [], reactions: [], legendaryIntro: '', legendary: [],
  }
}

/**
 * A ficha tem estatísticas preenchidas? (Personagem criado só para a história tem a ficha em branco:
 * a Wiki mostra o cabeçalho, mas não um bloco de estatísticas vazio.) Identidade e imagens não contam.
 */
const IDENTITY = new Set(['token', 'splash', 'classes', 'race', 'background', 'deities', 'feats', 'reputations'])
export function hasStats(s: Sheet): boolean {
  // os dois "vazios": a ficha nova e a que vem de um arquivo sem estatísticas (ex.: hpDice "")
  const blanks = [blankSheet(), sanitizeSheet({})] as unknown as Record<string, unknown>[]
  const cur = s as unknown as Record<string, unknown>
  // campo a campo: a ordem das chaves muda depois de sanitizeSheet
  return Object.keys(blanks[0]).some(k => !IDENTITY.has(k) && blanks.every(b => JSON.stringify(cur[k]) !== JSON.stringify(b[k])))
}

// ---------- cálculos ----------

export const mod = (score: number) => Math.floor((score - 10) / 2)
export const signed = (n: number) => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`)

/** ND como número (1/4 → 0.25); NaN se não for um ND. */
export function crValue(cr: string): number {
  const t = cr.trim()
  if (!t) return NaN
  if (t.includes('/')) { const [a, b] = t.split('/').map(Number); return b ? a / b : NaN }
  return Number(t)
}
/** Bônus de proficiência pelo ND: +2 até ND 4, +1 a cada 4 NDs. */
export function pbFor(sheet: Pick<Sheet, 'cr' | 'pb'>): number {
  if (sheet.pb !== null && Number.isFinite(sheet.pb)) return sheet.pb
  const v = crValue(sheet.cr)
  if (!Number.isFinite(v) || v < 5) return 2
  return 2 + Math.ceil((Math.min(v, 30) - 4) / 4)
}
/** 1800 → "1.800" (sem depender do idioma instalado no navegador). */
export const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
export const xpFor =(cr: string): number | null => CR_XP[cr.trim()] ?? null

export const saveBonus = (s: Sheet, a: Ability) => mod(s.scores[a]) + (s.saves.includes(a) ? pbFor(s) : 0) + (s.bonus?.saves[a] ?? 0)
export function skillBonus(s: Sheet, id: string): number {
  const sk = SKILL[id]
  if (!sk) return 0
  return mod(s.scores[sk.ability]) + (s.skills[id] ?? 0) * pbFor(s) + (s.bonus?.skills[id] ?? 0)
}
/** CD de resistência das magias: a escrita ou 8 + BP + modificador da habilidade de conjuração. */
export function spellDc(s: Sheet): number | null {
  const c = s.spellcasting
  if (c.dc !== null) return c.dc
  return c.ability ? 8 + pbFor(s) + mod(s.scores[c.ability]) : null
}
/** Bônus de ataque com magia: o escrito ou BP + modificador. */
export function spellAttack(s: Sheet): number | null {
  const c = s.spellcasting
  if (c.attack !== null) return c.attack
  return c.ability ? pbFor(s) + mod(s.scores[c.ability]) + (s.bonus?.attack?.all ?? 0) + (s.bonus?.attack?.spell ?? 0) : null
}
export const passivePerception = (s: Sheet) => 10 + skillBonus(s, 'percepcao')
/** Passivas mostradas no bloco do estilo Hub. */
export const PASSIVES = [
  { skill: 'intuicao', label: 'Intuição Passiva' },
  { skill: 'investigacao', label: 'Investigação Passiva' },
  { skill: 'percepcao', label: 'Percepção Passiva' },
] as const
export const passiveOf = (s: Sheet, skill: string) => 10 + skillBonus(s, skill)

/** Média dos dados de vida ("6d8 + 18" → 45); null se o texto não for NdM ± K. */
export function averageHp(dice: string): number | null {
  const m = dice.replace(/\s+/g, '').replace('−', '-').match(/^(\d+)d(\d+)(?:([+-])(\d+))?$/i)
  if (!m) return null
  const [, n, d, sign, k] = m
  const bonus = k ? Number(k) * (sign === '-' ? -1 : 1) : 0
  return Math.max(1, Math.floor((Number(n) * (Number(d) + 1)) / 2) + bonus)
}

/** Linhas prontas do bloco (o componente só monta o HTML). */
export function sheetLines(s: Sheet) {
  const pb = pbFor(s)
  const saves = ABILITIES.filter(a => s.saves.includes(a.id)).map(a => `${a.short.charAt(0)}${a.short.slice(1).toLowerCase()} ${signed(saveBonus(s, a.id))}`)
  const skills = SKILLS.filter(k => s.skills[k.id]).map(k => `${k.label} ${signed(skillBonus(s, k.id))}`)
  const senses = [s.senses.trim(), `Percepção passiva ${passivePerception(s)}`].filter(Boolean).join(', ')
  const xp = xpFor(s.cr)
  return {
    subtitle: [[s.size, s.kind.trim()].filter(Boolean).join(' '), s.alignment.trim()].filter(Boolean).join(', '),
    ac: `${s.ac}${s.acNote.trim() ? ` (${s.acNote.trim()})` : ''}`,
    hp: `${s.hp}${s.hpDice.trim() ? ` (${s.hpDice.trim()})` : ''}`,
    saves: saves.join(', '),
    skills: skills.join(', '),
    senses,
    cr: s.cr.trim() ? `${s.cr.trim()}${xp !== null ? ` (${thousands(xp)} XP)` : ''}` : '',
    pb: signed(pb),
  }
}

// ---------- leitura de arquivo ----------

const str = (v: unknown, fb = '') => (typeof v === 'string' ? v : fb)
const num = (v: unknown, fb: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fb)
const choice = (v: any): Choice | null => {
  if (!v || typeof v !== 'object' || (typeof v.image !== 'string' && typeof v.name !== 'string' && typeof v.page !== 'string')) return null
  const c: Choice = { image: str(v.image), name: str(v.name) }
  if (typeof v.page === 'string' && v.page) c.page = v.page
  return c
}
const lvl = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
/** Classes; versões antigas tinham uma só (cls + level). */
function classList(r: Record<string, any>): ClassChoice[] {
  if (Array.isArray(r.classes)) return r.classes.map((c: any) => { const ch = choice(c); return ch ? { ...ch, level: lvl(c.level), ...(typeof c.subclass === 'string' && c.subclass ? { subclass: c.subclass } : {}) } : null }).filter(Boolean) as ClassChoice[]
  const old = choice(r.cls)
  return old ? [{ ...old, level: lvl(r.level) }] : []
}
const damageList = (v: unknown): DamageType[] => (Array.isArray(v) ? DAMAGE_IDS.filter(d => v.includes(d)) : [])
/** Equipamento lido de arquivo: espaço desconhecido some, tipo fora do espaço volta ao padrão do espaço. */
function equipmentOf(v: any): Equipment {
  const out = blankEquipment()
  if (!v || typeof v !== 'object') return out
  for (const slot of EQUIP_SLOTS) {
    const it = v[slot.id]
    if (!it || typeof it !== 'object') continue
    out[slot.id] = itemOf(it, slot)
  }
  return out
}
const intOr = (v: unknown, fb: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.trunc(v) : fb)
const nullableInt = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.trunc(v) : null)
const abilityOr = (v: unknown): Ability | '' => (ABILITY_IDS.includes(v as Ability) ? (v as Ability) : '')
const damageOr = (v: unknown): DamageType | '' => (DAMAGE_IDS.includes(v as DamageType) ? (v as DamageType) : '')
function bonusMap<K extends string>(v: unknown, keys: readonly K[]): Partial<Record<K, number>> {
  const out: Partial<Record<K, number>> = {}
  if (v && typeof v === 'object') for (const [k, n] of Object.entries(v)) if (keys.includes(k as K) && typeof n === 'number' && Number.isFinite(n) && n) out[k as K] = Math.trunc(n)
  return out
}
const itemFeatures = (v: unknown): ItemFeature[] => (Array.isArray(v) ? v.filter(f => f && typeof f === 'object').map((f: any) => ({ image: str(f.image), name: str(f.name), text: str(f.text), recharge: rechargeOf(f.recharge), charges: nullableInt(f.charges) })) : [])
export function resourcesOf(v: unknown): Resource[] {
  return Array.isArray(v) ? v.filter(r => r && typeof r === 'object').map((r: any) => ({
    image: str(r.image), name: str(r.name), qty: nullableInt(r.qty), recharge: rechargeOf(r.recharge), charges: nullableInt(r.charges), text: str(r.text),
  })) : []
}
/** Um item lido de arquivo. Itens antigos (só nome, tipo, raridade e imagem) ganham os dados do tipo. */
function itemOf(it: any, slot: EquipSlot): Item {
  const type = slot.types.includes(it.type) ? it.type : slot.types[0]
  const d = typeDefaults(type)
  const has = (k: string) => k in it
  return {
    name: str(it.name), type, rarity: RARITY_IDS.includes(it.rarity) ? it.rarity : 'comum', image: str(it.image),
    enchant: intOr(it.enchant, 0),
    die: has('die') ? str(it.die) : d.die, damageType: has('damageType') ? damageOr(it.damageType) : d.damageType,
    versatile: has('versatile') ? str(it.versatile) : d.versatile,
    // itens gravados antes da lista tinham um só dano adicional (extraDie + extraType)
    extras: Array.isArray(it.extras)
      ? it.extras.filter((x: any) => x && typeof x === 'object').map((x: any) => ({ die: str(x.die), type: damageOr(x.type) }))
      : str(it.extraDie).trim() ? [{ die: str(it.extraDie), type: damageOr(it.extraType) }] : [],
    ability: abilityOr(it.ability),
    range: has('range') ? str(it.range) : d.range,
    props: Array.isArray(it.props) ? WEAPON_PROP_IDS.filter(p => it.props.includes(p)) : d.props,
    acBase: has('acBase') ? nullableInt(it.acBase) : d.acBase, acMax: has('acMax') ? nullableInt(it.acMax) : d.acMax,
    acAbility: has('acAbility') ? abilityOr(it.acAbility) : d.acAbility,
    armorWeight: WEARABLE_TYPES.includes(type) ? (ARMOR_WEIGHTS.some(w => w.id === it.armorWeight) ? it.armorWeight : 'Light_Armour') : '',
    ...effectsOf(it),
    feats: itemFeatures(it.feats),
  }
}
const features = (v: unknown): Feature[] => (Array.isArray(v) ? v.filter(f => f && typeof f === 'object').map((f: any) => ({
  name: str(f.name), text: str(f.text), image: str(f.image),
  origin: FEATURE_ORIGINS.some(o => o.id === f.origin) ? f.origin : '', level: nullableInt(f.level),
  recharge: rechargeOf(f.recharge), charges: nullableInt(f.charges),
})) : [])
function spellcastingOf(v: any): Spellcasting {
  const b = blankSpellcasting()
  if (!v || typeof v !== 'object') return b
  return {
    enabled: v.enabled === true, ability: abilityOr(v.ability), dc: nullableInt(v.dc), attack: nullableInt(v.attack), cantrips: nullableInt(v.cantrips),
    slots: b.slots.map((_, i) => Math.max(0, intOr(Array.isArray(v.slots) ? v.slots[i] : 0, 0))),
  }
}
const spellsOf = (v: unknown): Spell[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object').map((x: any) => ({
  image: str(x.image), name: str(x.name), level: Math.min(9, Math.max(0, intOr(x.level, 1))),
  school: SPELL_SCHOOLS.some(k => k.id === x.school) ? x.school : '',
  actionType: actionTypeOf(x.actionType)?.id ?? spellActionFromText(str(x.castingTime)), range: str(x.range), components: str(x.components), duration: str(x.duration),
  // magias de item gravadas antes da ficha de magia tinham só nome e texto
  description: str(x.description) || str(x.text), higherLevels: str(x.higherLevels),
  recharge: rechargeOf(x.recharge), charges: nullableInt(x.charges),
  ...(typeof x.page === 'string' && x.page ? { page: x.page } : {}),
})) : [])

/** Ficha a partir de dados quaisquer (arquivo importado): campos faltando ganham o padrão. */
/** O nome da ficha na aba: o título ou, sem título, "Principal" (a primeira) e "Ficha N". */
export const sheetLabel = (s: Pick<Sheet, 'label'>, i: number) => s.label.trim() || (i ? `Ficha ${i + 1}` : 'Principal')
/** As outras fichas lidas de arquivo: sem reputação (ela é do personagem, fica na primeira). */
export const sanitizeSheets = (v: unknown): Sheet[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object').map(x => ({ ...sanitizeSheet(x), reputations: [] })) : [])

export function sanitizeSheet(raw: unknown): Sheet {
  const b = blankSheet()
  if (!raw || typeof raw !== 'object') return b
  const r = raw as Record<string, any>
  const scores = { ...b.scores }
  for (const a of ABILITY_IDS) scores[a] = num(r.scores?.[a], 10)
  const skills: Record<string, SkillRank> = {}
  if (r.skills && typeof r.skills === 'object') for (const [k, v] of Object.entries(r.skills)) if (SKILL[k] && (v === 1 || v === 2)) skills[k] = v
  return {
    label: str(r.label), token: str(r.token), splash: str(r.splash),
    classes: classList(r),
    race: choice(r.race), background: choice(r.background),
    // versões antigas tinham uma divindade só (deity)
    deities: Array.isArray(r.deities) ? r.deities.map(choice).filter(Boolean) as Choice[] : [choice(r.deity)].filter(Boolean) as Choice[],
    feats: Array.isArray(r.feats) ? r.feats.map(choice).filter(Boolean) as Choice[] : [],
    damage: {
      vulnerable: damageList(r.damage?.vulnerable), resistant: damageList(r.damage?.resistant), immune: damageList(r.damage?.immune),
    },
    size: str(r.size, b.size), kind: str(r.kind, b.kind), alignment: str(r.alignment),
    ac: num(r.ac, b.ac), acNote: str(r.acNote), hp: num(r.hp, b.hp), hpDice: str(r.hpDice), speed: str(r.speed, b.speed),
    scores,
    saves: Array.isArray(r.saves) ? ABILITY_IDS.filter(a => r.saves.includes(a)) : [],
    skills,
    vulnerabilities: str(r.vulnerabilities), resistances: str(r.resistances), immunities: str(r.immunities),
    conditionImmunities: str(r.conditionImmunities),
    equipment: equipmentOf(r.equipment), resources: resourcesOf(r.resources),
    spellcasting: spellcastingOf(r.spellcasting), spells: spellsOf(r.spells),
    reputations: reputationsOf(r.reputations),
    proficiencies: Array.isArray(r.proficiencies) ? PROFICIENCY_IDS.filter(id => r.proficiencies.includes(id)) : [],
    toolsNote: str(r.toolsNote), senses: str(r.senses), languages: str(r.languages),
    cr: str(r.cr), pb: typeof r.pb === 'number' && Number.isFinite(r.pb) ? r.pb : null,
    traits: features(r.traits), actions: features(r.actions), bonusActions: features(r.bonusActions),
    reactions: features(r.reactions), legendaryIntro: str(r.legendaryIntro), legendary: features(r.legendary),
  }
}

/** "Guerreiro 5 / Mago 2": as classes com nível. */
export const classLine = (s: Sheet): string =>
  s.classes.map(c => [c.name.trim(), c.level ?? ''].filter(x => x !== '').join(' ')).filter(Boolean).join(' / ')

/** Texto de uma lista de dano: os tipos e a observação ("fogo, frio; de ataques não mágicos"). */
export function damageText(s: Sheet, list: DamageList): string {
  const meta = DAMAGE_LISTS.find(d => d.id === list)!
  const types = DAMAGE_TYPES.filter(d => s.damage[list].includes(d.id)).map(d => d.label.toLowerCase()).join(', ')
  const note = s[meta.note].trim()
  return [types, note].filter(Boolean).join('; ')
}

/** "Guerreiro · Campeão 5 · Alto Elfo · Acólito · Tempus": a origem em uma linha. */
export function originLine(s: Sheet): string {
  return [classLine(s), s.race?.name.trim(), s.background?.name.trim(), s.deities.map(d => d.name.trim()).filter(Boolean).join(', ')].filter(Boolean).join(' · ')
}

/** Tipos de página que têm ficha. */
export const hasSheet = (type: string) => type === 'personagem' || type === 'inimigo'

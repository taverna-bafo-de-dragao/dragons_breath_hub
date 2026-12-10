// Campanhas: as imagens dos personagens (src/stories/img). A página guarda só a chave relativa
// ("dnd/races/Race_Elf.png"); a URL vem daqui, para continuar válida depois do build.
// Imagem nova numa destas pastas aparece no seletor sozinha (o Vite refaz a lista).

import { EQUIP_TYPE } from './sheet'

const FILES = import.meta.glob('./img/{factions,nations,characters/token,characters/splash_art,dnd/classes/badge,dnd/deities,dnd/races,dnd/backgrounds,dnd/ability_scores,dnd/skills,dnd/vunerabilities,dnd/resistances,dnd/imunities,dnd/proficiences,dnd/feats,dnd/actions,dnd/spells,dnd/generic,dnd/resources,dnd/interface,dnd/conditions,dnd/damage_types,dnd/dice,dnd/equipment/*,dnd/equipment/weapons/*,dnd/equipment/armour/*}/*.{png,jpg,jpeg,webp,gif}', {
  eager: true, query: '?url', import: 'default',
}) as Record<string, string>

const URLS: Record<string, string> = Object.fromEntries(Object.entries(FILES).map(([path, url]) => [path.replace(/^\.\/img\//, ''), url]))

export type ImageSetId = 'token' | 'splash' | 'cls' | 'race' | 'deity' | 'background' | 'faction' | 'nation' | 'feat' | 'action' | 'spell' | 'generic' | 'resource' | `equip:${string}`

export interface ImageSet {
  id: ImageSetId
  label: string
  dir: string
  /** Proporção da miniatura no seletor. */
  shape: 'round' | 'square' | 'wide'
}

/** Conjunto das imagens de um tipo de equipamento (pasta dnd/equipment/<dir>). */
export const equipSet = (dir: string, label: string): ImageSet => ({ id: `equip:${dir}`, label, dir: `dnd/equipment/${dir}`, shape: 'square' })
const EQUIP_LABELS: Record<string, string> = {
  headwear: 'Cabeça', amulets: 'Amuletos', armour: 'Armaduras', cloaks: 'Capas', rings: 'Anéis', handwear: 'Luvas', footwear: 'Botas',
  weapons: 'Armas', shields: 'Escudos', light_sources: 'Iluminação', musical_instruments: 'Instrumentos Musicais',
}
/** Dados de qualquer conjunto, inclusive os de equipamento. */
export const setOf = (id: ImageSetId): ImageSet => {
  if (!id.startsWith('equip:')) return IMAGE_SETS[id as keyof typeof IMAGE_SETS]
  const dir = id.slice(6)
  // subpasta de um tipo (weapons/Longswords): o título é o nome do tipo
  const label = EQUIP_LABELS[dir] ?? Object.values(EQUIP_TYPE).find(t => t.dir === dir)?.label ?? dir
  return equipSet(dir, label)
}

export const IMAGE_SETS: Record<'token' | 'splash' | 'cls' | 'race' | 'deity' | 'background' | 'faction' | 'nation' | 'feat' | 'action' | 'spell' | 'generic' | 'resource', ImageSet> = {
  token: { id: 'token', label: 'Token', dir: 'characters/token', shape: 'round' },
  splash: { id: 'splash', label: 'Splash Art', dir: 'characters/splash_art', shape: 'wide' },
  cls: { id: 'cls', label: 'Classe', dir: 'dnd/classes/badge', shape: 'square' },
  race: { id: 'race', label: 'Raça', dir: 'dnd/races', shape: 'square' },
  deity: { id: 'deity', label: 'Divindade', dir: 'dnd/deities', shape: 'square' },
  background: { id: 'background', label: 'Antecedente', dir: 'dnd/backgrounds', shape: 'square' },
  faction: { id: 'faction', label: 'Brasão da Facção', dir: 'factions', shape: 'square' },
  nation: { id: 'nation', label: 'Brasão da Nação', dir: 'nations', shape: 'square' },
  feat: { id: 'feat', label: 'Característica', dir: 'dnd/feats', shape: 'square' },
  action: { id: 'action', label: 'Ação', dir: 'dnd/actions', shape: 'square' },
  spell: { id: 'spell', label: 'Magia', dir: 'dnd/spells', shape: 'square' },
  generic: { id: 'generic', label: 'Genérico', dir: 'dnd/generic', shape: 'square' },
  resource: { id: 'resource', label: 'Recurso', dir: 'dnd/resources', shape: 'square' },
}

/** Conjunto de brasões de um tipo de organização (Facção e Grupo: factions; Nação: nations). */
const EMBLEM_SETS: Record<string, 'faction' | 'nation' | 'deity' | 'race' | 'cls' | 'background' | 'feat' | 'spell'> = {
  nacao: 'nation', faccao: 'faction', grupo: 'faction', divindade: 'deity', raca: 'race', subraca: 'race',
  classe: 'cls', subclasse: 'cls', antecedente: 'background', talento: 'feat', magia: 'spell',
}
/** Conjunto de imagens que serve de ícone da página (brasão, símbolo, retrato de raça, ícone de classe…). */
export const emblemSetOf = (type: string) => EMBLEM_SETS[type] ?? null
/** Nome da aba de imagens no seletor de ícone. */
export const EMBLEM_TAB: Record<string, string> = {
  faction: 'Brasões', nation: 'Brasões', deity: 'Símbolos', race: 'Raças', cls: 'Classes', background: 'Antecedentes', feat: 'Talentos', spell: 'Magias',
}
/** A imagem guardada é um brasão (mostrado inteiro e menor, não como capa). */
export const isEmblem = (key: string | null | undefined): boolean => !!key && /^(factions|nations|dnd\/(deities|races|classes|backgrounds|feats|spells))\//.test(key)
/** Ícone pequeno de uma página na lista: token do personagem ou brasão da organização. */
export const pageIcon = (p: { image: string; sheet?: { token: string } | null }): string =>
  imageUrl(p.sheet?.token) || (isEmblem(p.image) ? imageUrl(p.image) : '')

export interface ImageOption {
  key: string
  url: string
  label: string
  /** Agrupa no seletor (classe base, raça base). */
  group: string
}

/** Os ícones de traços, ações e magias: no seletor, cada pasta é uma aba (qualquer um serve para qualquer um). */
export const ICON_TABS = [
  { id: 'feat', label: 'Talentos' },
  { id: 'action', label: 'Ações' },
  { id: 'spell', label: 'Magias' },
  { id: 'generic', label: 'Genéricos' },
] as const satisfies readonly { id: ImageSetId; label: string }[]

// Os ícones de ações e magias foram trocados pelos do bg3.wiki com outro nome
// ("Abjure_Enemy_Unfaded_Icon.webp" → "Abjure_Enemy.webp"; magias: "…_Unfaded_Icon" → "…_Icon").
// As chaves antigas gravadas nas campanhas continuam valendo: acham o arquivo novo pelo nome normalizado.
const iconName = (file: string) => file.replace(/\.[a-z]+$/i, '').replace(/(_Unfaded)?_Icon$/i, '').replace(/_Unfaded_Icon/i, '').toLowerCase().replace(/[^a-z0-9]/g, '')
const RENAMED: Record<string, string> = { 'dnd/actions/gatheryouralliesclassaction': 'dnd/actions/gatheryourallies' }
const ICON_ALIAS = new Map<string, string>()
for (const k of Object.keys(URLS)) {
  const m = k.match(/^(dnd\/(?:actions|spells))\/([^/]+)$/)
  if (m && !ICON_ALIAS.has(`${m[1]}/${iconName(m[2])}`)) ICON_ALIAS.set(`${m[1]}/${iconName(m[2])}`, k)
}
/** A chave atual de uma chave guardada (a mesma, ou a do arquivo renomeado); vazio se não existe. */
export function resolveImage(key: string | null | undefined): string {
  if (!key) return ''
  if (URLS[key]) return key
  const m = key.match(/^(dnd\/(?:actions|spells))\/([^/]+)$/)
  if (!m) return ''
  const k = `${m[1]}/${iconName(m[2])}`
  return ICON_ALIAS.get(RENAMED[k] ?? k) ?? ''
}
/** URL de uma chave guardada; vazio se a imagem não existe mais. */
export const imageUrl = (key: string | null | undefined): string => (key ? URLS[key] ?? URLS[resolveImage(key)] ?? '' : '')

const CLASSES: Record<string, string> = {
  Barbarian: 'Bárbaro', Bard: 'Bardo', Cleric: 'Clérigo', Druid: 'Druida', Fighter: 'Guerreiro', Monk: 'Monge',
  Paladin: 'Paladino', Ranger: 'Patrulheiro', Rogue: 'Ladino', Sorcerer: 'Feiticeiro', Warlock: 'Bruxo', Wizard: 'Mago', Artificer: 'Artífice',
}
/** Subclasses (nome do arquivo → português). As que faltarem ficam como no arquivo. */
const SUBCLASSES: Record<string, string> = {
  Berserker: 'Furioso', Giant: 'Gigante', 'Wild Magic': 'Magia Selvagem', Wildheart: 'Coração Selvagem',
  Glamour: 'Glamour', Lore: 'Conhecimento', Swords: 'Espadas', Valour: 'Bravura',
  Death: 'Morte', Knowledge: 'Conhecimento', Life: 'Vida', Light: 'Luz', Nature: 'Natureza', Tempest: 'Tempestade', Trickery: 'Trapaça', War: 'Guerra',
  Land: 'Terra', Moon: 'Lua', Spores: 'Esporos', Stars: 'Estrelas',
  'Arcane Archer': 'Arqueiro Arcano', 'Battle Master': 'Mestre de Batalha', Champion: 'Campeão', 'Eldritch Knight': 'Cavaleiro Arcano',
  'Drunken Master': 'Mestre Bêbado', 'Four Elements': 'Quatro Elementos', 'Open Hand': 'Mão Aberta', Shadow: 'Sombra',
  Ancients: 'Anciões', Crown: 'Coroa', Devotion: 'Devoção', Oathbreaker: 'Quebrador de Juramento', Vengeance: 'Vingança',
  'Beast Master': 'Mestre das Feras', 'Gloom Stalker': 'Perseguidor Sombrio', Hunter: 'Caçador', Swarmkeeper: 'Guardião do Enxame',
  'Arcane Trickster': 'Trapaceiro Arcano', Assassin: 'Assassino', Thief: 'Ladrão',
  'Draconic Bloodline': 'Linhagem Dracônica', 'Shadow Magic': 'Magia das Sombras', 'Storm Sorcery': 'Feitiçaria da Tempestade',
  Abjuration: 'Abjuração', Bladesinging: 'Lâmina Cantante', Conjuration: 'Conjuração', Divination: 'Adivinhação', Enchantment: 'Encantamento',
  Evocation: 'Evocação', Illusion: 'Ilusão', Necromancy: 'Necromancia', Transmutation: 'Transmutação',
  Archfey: 'Arquifada', Fiend: 'Corruptor', 'Great Old One': 'Grande Antigo', Hexblade: 'Lâmina Maldita',
  Alchemist: 'Alquimista', Armorer: 'Armeiro', Artillerist: 'Artilheiro', 'Battle Smith': 'Ferreiro de Batalha',
}
/** Raça → [nome, grupo]. */
const RACES: Record<string, [string, string]> = {
  Human: ['Humano', 'Humano'],
  Elf: ['Elfo', 'Elfo'], High_Elf: ['Alto Elfo', 'Elfo'], Wood_Elf: ['Elfo da Floresta', 'Elfo'],
  Drow: ['Drow', 'Drow'], 'Lolth-Sworn_Drow': ['Drow Juramentado de Lolth', 'Drow'], Seldarine_Drow: ['Drow Seldarine', 'Drow'],
  'Half-Elf': ['Meio-Elfo', 'Meio-Elfo'], 'High_Half-Elf': ['Meio-Elfo Alto', 'Meio-Elfo'], 'Wood_Half-Elf': ['Meio-Elfo da Floresta', 'Meio-Elfo'], 'Drow_Half-Elf': ['Meio-Elfo Drow', 'Meio-Elfo'],
  'Half-Orc': ['Meio-Orc', 'Meio-Orc'],
  Dwarf: ['Anão', 'Anão'], Hill_Dwarf: ['Anão da Colina', 'Anão'], Mountain_Dwarf: ['Anão da Montanha', 'Anão'], Gold_Dwarf: ['Anão Dourado', 'Anão'], Duergar: ['Duergar', 'Anão'],
  Halfling: ['Pequenino', 'Pequenino'], Lightfoot_Halfling: ['Pequenino Pés-Leves', 'Pequenino'],
  Gnome: ['Gnomo', 'Gnomo'], Rock_Gnome: ['Gnomo das Rochas', 'Gnomo'], Deep_Gnome: ['Gnomo das Profundezas', 'Gnomo'], Forest_Gnome: ['Gnomo da Floresta', 'Gnomo'],
  Strongheart_Halfling: ['Pequenino Robusto', 'Pequenino'], Githyanki: ['Githyanki', 'Gith'],
  Tiefling: ['Tiferino', 'Tiferino'], Asmodeus_Tiefling: ['Tiferino de Asmodeus', 'Tiferino'], Mephistopheles_Tiefling: ['Tiferino de Mefistófeles', 'Tiferino'], Zariel_Tiefling: ['Tiferino de Zariel', 'Tiferino'],
  Dragonborn: ['Draconato', 'Draconato'], Black_Dragonborn: ['Draconato Negro', 'Draconato'], Blue_Dragonborn: ['Draconato Azul', 'Draconato'],
  Brass_Dragonborn: ['Draconato de Latão', 'Draconato'], Bronze_Dragonborn: ['Draconato de Bronze', 'Draconato'],
  Copper_Dragonborn: ['Draconato de Cobre', 'Draconato'], Gold_Dragonborn: ['Draconato Dourado', 'Draconato'], Green_Dragonborn: ['Draconato Verde', 'Draconato'],
  Red_Dragonborn: ['Draconato Vermelho', 'Draconato'], Silver_Dragonborn: ['Draconato Prateado', 'Draconato'], White_Dragonborn: ['Draconato Branco', 'Draconato'],
  Aasimar: ['Aasimar', 'Aasimar'], Aaracokra: ['Aarakocra', 'Aarakocra'], Changeling: ['Metamorfo', 'Metamorfo'], Eladrin: ['Eladrin', 'Elfo'], Sea_Elf: ['Elfo do Mar', 'Elfo'], 'Shadar-Kai': ['Shadar-Kai', 'Elfo'],
  Fairy: ['Fada', 'Fada'], Firbolg: ['Firbolg', 'Firbolg'], Genasi: ['Genasi', 'Genasi'], Goliath: ['Golias', 'Golias'], Harengon: ['Harengon', 'Harengon'], Kenku: ['Kenku', 'Kenku'],
  Locathah: ['Locathah', 'Locathah'], Owlin: ['Corujano', 'Corujano'], Satyr: ['Sátiro', 'Sátiro'], Tabaxi: ['Tabaxi', 'Tabaxi'],
}
const BACKGROUNDS: Record<string, string> = {
  Acolyte: 'Acólito', Charlatan: 'Charlatão', Criminal: 'Criminoso', Entertainer: 'Artista', Folk_Hero: 'Herói do Povo',
  Guild_Artisan: 'Artesão de Guilda', Haunted_One: 'Assombrado', Hermit: 'Eremita', Noble: 'Nobre', Outlander: 'Forasteiro',
  Sage: 'Sábio', Sailor: 'Marinheiro', Soldier: 'Soldado', Urchin: 'Órfão',
}

const human = (s: string) => s.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
const stem = (key: string) => key.slice(key.lastIndexOf('/') + 1).replace(/\.[a-z]+$/i, '')

/** Nome (em português, quando conhecido) e grupo de uma imagem. */
export function describe(set: ImageSetId, key: string): { label: string; group: string } {
  const name = stem(key)
  if (set === 'cls') {
    const parts = name.replace(/^Class_/, '').replace(/_Badge_Icon$/, '').split('_')
    const base = CLASSES[parts[0]] ?? parts[0]
    const subEn = human(parts.slice(1).join('_'))
    const sub = SUBCLASSES[subEn] ?? subEn
    return { label: sub ? `${base} · ${sub}` : base, group: base }
  }
  if (set === 'race') {
    const id = name.replace(/^Race_/, '')
    const [label, group] = RACES[id] ?? [human(id), 'Outras']
    return { label, group }
  }
  if (set === 'background') {
    const id = name.replace(/^Background_/, '').replace(/_Icon$/, '')
    return { label: BACKGROUNDS[id] ?? human(id), group: '' }
  }
  if (set === 'deity') return { label: human(name.replace(/(_Deity)?_Icon_Original$/, '').replace(/_Icon$/, '')), group: '' }
  if (set === 'generic') return { label: human(name.replace(/^Generic_/, '').replace(/_Icon$/, '')), group: '' }
  if (set === 'feat' || set === 'action' || set === 'spell' || set === 'resource') {
    // os ícones do bg3.wiki: "Divine_Smite_Unfaded_Icon", "Rage_Charges_Icons", "Lay_on_Hands_Resource_Icon"
    return { label: human(name.replace(/(_Unfaded)?(_Resource|_Charges?|_Charge)?_Icons?$/i, '')), group: '' }
  }
  if (set === 'faction' || set === 'nation') { const n = human(name); return { label: n.charAt(0).toUpperCase() + n.slice(1), group: '' } }
  return { label: human(name), group: '' }
}

/** As imagens de um conjunto, em ordem de grupo e nome. A base de cada grupo vem primeiro. */
export function imagesOf(set: ImageSetId): ImageOption[] {
  const prefix = setOf(set).dir + '/'
  return Object.keys(URLS).filter(k => k.startsWith(prefix) && !k.slice(prefix.length).includes('/'))
    .map(key => ({ key, url: URLS[key], ...describe(set, key) }))
    .sort((a, b) => a.group.localeCompare(b.group) || Number(b.label === b.group) - Number(a.label === a.group) || a.label.localeCompare(b.label))
}

// ---------- ícones de atributo e perícia ----------

const ABILITY_FILES: Record<string, string> = {
  str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma',
}
const SKILL_FILES: Record<string, string> = {
  acrobacia: 'Acrobatics', adestrar: 'Animal_Handling', arcanismo: 'Arcana', atletismo: 'Athletics', atuacao: 'Performance',
  enganacao: 'Deception', furtividade: 'Stealth', historia: 'History', intimidacao: 'Intimidation', intuicao: 'Insight',
  investigacao: 'Investigation', medicina: 'Medicine', natureza: 'Nature', percepcao: 'Perception', persuasao: 'Persuasion',
  prestidigitacao: 'Sleight_of_Hand', religiao: 'Religion', sobrevivencia: 'Survival',
}
/** Ícone do atributo (id de sheet.ts: str, dex…); vazio se o arquivo não existir. */
export const abilityIcon = (id: string): string => imageUrl(ABILITY_FILES[id] ? `dnd/ability_scores/${ABILITY_FILES[id]}_Score_Icon.png` : '')
/** Ícone da perícia (id de sheet.ts: acrobacia, furtividade…). */
export const skillIcon = (id: string): string => imageUrl(SKILL_FILES[id] ? `dnd/skills/${SKILL_FILES[id]}_Icon.png` : '')

/** Ícone de um tipo de dano numa lista (vulnerável, resistente, imune). */
export function damageIcon(list: string, type: string): string {
  const name = type.charAt(0).toUpperCase() + type.slice(1)
  if (list === 'vulnerable') return imageUrl(`dnd/vunerabilities/${name}_Vulnerability.png`)
  if (list === 'resistant') return imageUrl(`dnd/resistances/${name}_Resistance_M.png`)
  if (list === 'immune') return imageUrl(`dnd/imunities/${name}_Immunity.png`)
  return ''
}

/** Ícone da interface do BG3 (dnd/interface/<nome>.png): Attack_Roll_Icon, Armour_Class_Icon… */
export const uiIcon = (name: string): string => imageUrl(`dnd/interface/${name.includes(".") ? name : name + ".png"}`)
/** Ícone do tipo de dano (dnd/damage_types), sem a moldura de resistência; vazio para "mágico". */
export const damageTypeIcon = (type: string): string => (type ? imageUrl(`dnd/damage_types/${type.charAt(0).toUpperCase() + type.slice(1)}_Damage_Icon.png`) : '')
/** Ícone de condição (nome em inglês, de CONDITIONS em sheet.ts). */
export const conditionIcon = (en: string): string => (en ? imageUrl(`dnd/conditions/${en}_Condition_Icon.webp`) : '')

/** Ícone de uma proficiência (id de PROFICIENCIES em sheet.ts). */
export const proficiencyIcon = (id: string): string => imageUrl(`dnd/proficiences/${id}_Icon.png`)

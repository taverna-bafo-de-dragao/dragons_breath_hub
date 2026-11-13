// GERADO por scripts/card-brawl-enums.mjs a partir de data/constants.json. Não edite à mão.

export const CardType = {
  CREATURE: 0,
  SPELL: 1,
  ABILITY: 2,
  EQUIPMENT: 3,
  SCENARIO: 4,
  QUEST: 5,
} as const
export type CardType = (typeof CardType)[keyof typeof CardType]

export const Collection = {
  CREATURE: 0,
  EQUIPMENT: 1,
  SPELLS: 2,
  SCENARIO: 3,
  SKILLS: 4,
  QUEST: 5,
  MARTIAL: 6,
  SPECIALIST: 7,
  CONJURER: 8,
  GUARDIAN: 9,
  NEUTRAL: 10,
  FIRE: 11,
  WATER: 12,
  EARTH: 13,
  AIR: 14,
  ICE: 15,
  LIGHTNING: 16,
  LIGHT: 17,
  DARK: 18,
  ARCANE: 19,
  PSYCHIC: 20,
  ACID: 21,
  POISON: 22,
  HUMANOIDS: 23,
  HALFLINGS: 24,
  LIZARDFOLK: 25,
  GOBLINS: 26,
  HOLY: 27,
  KNIGHTS: 28,
  ACOLYTES: 29,
  ELVES: 30,
  MERFOLK: 31,
  CELESTIALS: 32,
  DEMONS: 33,
  DRAGONS: 34,
  ELEMENTALS: 35,
  FEY: 36,
  GIANTS: 37,
  ABERRATIONS: 38,
  UNDEAD: 39,
  BEASTS: 40,
  ANIMALS: 41,
} as const
export type Collection = (typeof Collection)[keyof typeof Collection]

export const Rarity = {
  COMMON: 0,
  UNCOMMON: 1,
  RARE: 2,
  VERY_RARE: 3,
  LEGENDARY: 4,
} as const
export type Rarity = (typeof Rarity)[keyof typeof Rarity]

export const Element = {
  NONE: 0,
  FIRE: 1,
  WATER: 2,
  EARTH: 3,
  AIR: 4,
  ICE: 5,
  LIGHTNING: 6,
  LIGHT: 7,
  DARK: 8,
  ARCANE: 9,
  PSYCHIC: 10,
  ACID: 11,
  POISON: 12,
} as const
export type Element = (typeof Element)[keyof typeof Element]

export const CreatureClass = {
  MARTIAL: 0,
  SPECIALIST: 1,
  CONJURER: 2,
  GUARDIAN: 3,
} as const
export type CreatureClass = (typeof CreatureClass)[keyof typeof CreatureClass]

export const Alignment = {
  LAWFUL: 0,
  NEUTRAL: 1,
  CHAOTIC: 2,
} as const
export type Alignment = (typeof Alignment)[keyof typeof Alignment]

export const CreatureType = {
  ABERRATION: 0,
  BEAST: 1,
  CELESTIAL: 2,
  CONSTRUCT: 3,
  CORRUPTOR: 4,
  DRAGON: 5,
  ELEMENTAL: 6,
  FEY: 7,
  GIANT: 8,
  HUMANOID: 9,
  MONSTROSITY: 10,
  UNDEAD: 11,
  OOZE: 12,
  PLANT: 13,
} as const
export type CreatureType = (typeof CreatureType)[keyof typeof CreatureType]

export const Size = {
  MEDIUM: 0,
  LARGE: 1,
  HUGE: 2,
  SMALL: 3,
  GARGANTUAN: 4,
} as const
export type Size = (typeof Size)[keyof typeof Size]

export const ClassEffect = {
  THREATENING: 0,
  DEFENDER: 1,
  CHARGE: 2,
  FURY: 3,
  CRUSH: 4,
  REACH: 5,
  DASH: 6,
  INITIATIVE: 7,
  STEALTH: 8,
  QUICK_ATTACK: 9,
  MANIPULATION: 10,
  CATALYST: 11,
  AMPLIFIER: 12,
  RITUAL: 13,
  ELEMENTAL_AFFINITY: 14,
  RESTORE: 15,
  PROTECTION: 16,
  INSPIRATION: 17,
  FAITH: 18,
  IMMUNITY: 19,
} as const
export type ClassEffect = (typeof ClassEffect)[keyof typeof ClassEffect]

export const TriggerType = {
  NONE: 0,
  BATTLECRY: 1,
  BLOODTHIRSTY: 2,
  DISCIPLINE: 3,
  AMBUSH: 4,
  EVASION: 5,
  SLEIGHT: 6,
  FOCUS: 7,
  PREPARATION: 8,
  TRICK: 9,
  SACRIFICE: 10,
  DETERMINATION: 11,
  REDEMPTION: 12,
  MANUAL: 13,
  QUEST: 14,
} as const
export type TriggerType = (typeof TriggerType)[keyof typeof TriggerType]

export const TargetShape = {
  SELF: 0,
  SINGLE: 1,
  PERSONAL: 2,
  LINE: 3,
  CONE: 4,
  CROSS: 5,
  BLAST: 6,
  ALL: 7,
  SQUARE: 8,
} as const
export type TargetShape = (typeof TargetShape)[keyof typeof TargetShape]

export const TargetSide = {
  ANY: 0,
  ALLY: 1,
  ENEMY: 2,
} as const
export type TargetSide = (typeof TargetSide)[keyof typeof TargetSide]

export const TargetFilter = {
  ANY: 0,
  BY_CREATURE_TYPE: 1,
  BY_ALIGNMENT: 2,
  BY_CLASS: 3,
  BY_ELEMENT: 4,
  WITH_STATUS: 5,
  WITH_CLASS_EFFECT: 6,
  BY_MAX_SIZE: 7,
  BY_MAX_VEL: 8,
  BY_MAX_ATK: 9,
  BY_MAX_DEF: 10,
  BY_MAX_LVL: 11,
} as const
export type TargetFilter = (typeof TargetFilter)[keyof typeof TargetFilter]

export const EffectKind = {
  MAGIC_DAMAGE: 0,
  MAGIC_HEAL: 1,
  DESTROY: 2,
  RESURRECT: 3,
  POLYMORPH: 4,
  SUMMON: 5,
  BANISH: 6,
  DRAW: 7,
  ADD_CARD: 8,
  REVEAL: 9,
  SHUFFLE: 10,
  SWAP: 11,
  DISCARD: 12,
  FORTIFY: 13,
  WEAKEN: 14,
  MODIFY_SPEED: 15,
  MODIFY_RANGE: 16,
  PUSH: 17,
  PULL: 18,
  APPLY_STATUS: 19,
  REMOVE_STATUS: 20,
  GRANT_CLASS_EFFECT: 21,
  REVOKE_CLASS_EFFECT: 22,
  ELEMENTAL_ATTACK: 23,
  CHANGE_ELEMENT: 24,
} as const
export type EffectKind = (typeof EffectKind)[keyof typeof EffectKind]

export const StatusId = {
  NONE: 0,
  RESTRAINED: 1,
  PIERCED: 2,
  BLINDED: 3,
  DEAFENED: 4,
  SILENCED: 5,
  PRONE: 6,
  PARALYZED: 7,
  STUNNED: 8,
  CHARMED: 9,
  FRIGHTENED: 10,
  MARKED: 11,
  MANGLED: 12,
  BLEEDING: 13,
  INVERTED: 14,
  IGNITED: 15,
  BURN: 16,
  COMBUSTION: 17,
  SLOWED: 18,
  FROZEN: 19,
  SHATTER: 20,
  ELECTROCUTED: 21,
  SHOCKED: 22,
  SHREDDED: 23,
  GUST: 24,
  GALE: 25,
  CYCLONE: 26,
  DEBILITATED: 27,
  PARASITED: 28,
  ROOTED: 29,
  SOAKED: 30,
  TIDAL: 31,
  ATTRACTED: 32,
  GRAVITATED: 33,
  CORRODED: 34,
  DETERIORATED: 35,
  DISINTEGRATED: 36,
  TOXIN: 37,
  POISONED: 38,
  PLAGUE: 39,
  WITHERED: 40,
  PUTREFIED: 41,
  RUINED: 42,
  DAZZLED: 43,
  PUNISHED: 44,
  BANISHED: 45,
  FEARED: 46,
  MIND_CONTROLLED: 47,
  ELEMENTAL_RESISTANCE: 48,
  FLYING: 49,
  ILLUMINATED: 50,
  INVISIBLE: 51,
  IMMORTAL: 52,
  PETRIFIED: 53,
} as const
export type StatusId = (typeof StatusId)[keyof typeof StatusId]

export const MatchPhase = {
  SETUP: 0,
  INITIATIVE: 1,
  PLAYING: 2,
  ENDED: 3,
} as const
export type MatchPhase = (typeof MatchPhase)[keyof typeof MatchPhase]

export const ActionType = {
  PLAY_CARD: 0,
  MOVE: 1,
  ATTACK: 2,
  ACTIVATE: 3,
  DRAW: 4,
  DISCARD: 5,
  END_TURN: 6,
  CHOOSE_TARGET: 7,
} as const
export type ActionType = (typeof ActionType)[keyof typeof ActionType]

export const CARD_TYPE_LABELS: Record<number, string> = {"0":"Criatura","1":"Magia","2":"Habilidade","3":"Equipamento","4":"Cenário","5":"Missão"}
export const COLLECTION_LABELS: Record<number, string> = {"0":"Criaturas","1":"Equipamentos","2":"Magias","3":"Cenários","4":"Habilidades","5":"Missões","6":"Marcial","7":"Especialista","8":"Conjurador","9":"Guardião","10":"Neutro","11":"Fogo","12":"Água","13":"Terra","14":"Ar","15":"Gelo","16":"Eletricidade","17":"Luz","18":"Trevas","19":"Arcano","20":"Psíquico","21":"Ácido","22":"Veneno","23":"Humanoides","24":"Halflings","25":"Lagartos","26":"Goblins","27":"Sagrado","28":"Cavaleiros","29":"Acólitos","30":"Elfos","31":"Merfolk","32":"Celestiais","33":"Demônios","34":"Dragões","35":"Elementais","36":"Feéricos","37":"Gigantes","38":"Aberrações","39":"Mortos-Vivos","40":"Bestas","41":"Animais"}
export const RARITY_LABELS: Record<number, string> = {"0":"Comum","1":"Incomum","2":"Rara","3":"Muito Rara","4":"Lendária"}
export const ELEMENT_LABELS: Record<number, string> = {"0":"Neutro","1":"Fogo","2":"Água","3":"Terra","4":"Ar","5":"Gelo","6":"Eletricidade","7":"Luz","8":"Trevas","9":"Arcano","10":"Psíquico","11":"Ácido","12":"Veneno"}
export const CREATURE_CLASS_LABELS: Record<number, string> = {"0":"Marcial","1":"Especialista","2":"Conjurador","3":"Guardião"}
export const ALIGNMENT_LABELS: Record<number, string> = {"0":"Leal","1":"Neutro","2":"Caótico"}
export const CREATURE_TYPE_LABELS: Record<number, string> = {"0":"Aberração","1":"Besta","2":"Celestial","3":"Constructo","4":"Corruptor","5":"Dragão","6":"Elemental","7":"Fada","8":"Gigante","9":"Humanoide","10":"Monstro","11":"Morto-Vivo","12":"Lodo","13":"Planta"}
export const SIZE_LABELS: Record<number, string> = {"0":"Médio","1":"Grande","2":"Enorme","3":"Pequeno","4":"Gigantesco"}
export const CLASS_EFFECT_LABELS: Record<number, string> = {"0":"Ameaçador","1":"Defensor","2":"Investida","3":"Fúria","4":"Esmagamento","5":"Alcance","6":"Disparada","7":"Iniciativa","8":"Furtividade","9":"Ataque Rápido","10":"Manipulação","11":"Catalisador","12":"Amplificador","13":"Ritual","14":"Afinidade Elemental","15":"Restaurar","16":"Proteção","17":"Inspiração","18":"Fé","19":"Imunidade"}
export const EFFECT_COLOR_LABELS: Record<number, string> = {"0":"Laranja","1":"Roxo","2":"Azul claro","3":"Verde","4":"Amarelo","5":"Branco","6":"Marrom","7":"Vermelho","8":"Azul escuro"}
export const TRIGGER_TYPE_LABELS: Record<number, string> = {"0":"Sem ativador","1":"Grito de Guerra","2":"Sanguinário","3":"Disciplina","4":"Emboscada","5":"Evasão","6":"Prestidigitação","7":"Concentração","8":"Preparação","9":"Truque","10":"Sacrifício","11":"Determinação","12":"Redenção","13":"Manual","14":"Missão"}
export const TRIGGER_TYPE_DESCRIPTIONS: Record<number, string> = {"0":"Não dispara sozinho.","1":"Ativa ao entrar em campo.","2":"Ativa após destruir uma criatura.","3":"Ativa sempre que atacar uma criatura.","4":"Ativa quando uma criatura inimiga entra em campo.","5":"Ativa ao ser alvo de um ataque.","6":"Ativa sempre que o invocador comprar uma carta.","7":"Ativa no início de cada turno.","8":"Ativa quando outro efeito é resolvido.","9":"Ativa ao ser comprada do baralho.","10":"Ativa ao ser destruída.","11":"Ativa ao sofrer dano.","12":"Ativa no fim de cada turno.","13":"Ativado pelo jogador.","14":"Ativado ao completar a missão."}
export const TARGET_SHAPE_LABELS: Record<number, string> = {"0":"Alvo: Si mesmo","1":"Alvo: Único","2":"Área: Pessoal","3":"Área: Linha","4":"Área: Cone","5":"Áeea: Cruz","6":"Área: Explosão","7":"Alvo: Todo o tabuleiro","8":"Área: Quadrado"}
export const TARGET_SHAPE_DESCRIPTIONS: Record<number, string> = {"0":"Atinge quem carrega o efeito.","1":"Atinge uma casa escolhida.","2":"Atinge as casas ao redor.","3":"Atinge uma linha reta a partir da origem.","4":"Atinge um cone que se abre com a distância.","5":"Atinge quatro braços a partir do centro.","6":"Atinge um raio ao redor do ponto mirado.","7":"Atinge o tabuleiro inteiro.","8":"Atinge um bloco quadrado ao redor do ponto mirado."}
export const TARGET_SIDE_LABELS: Record<number, string> = {"0":"Qualquer","1":"Aliados","2":"Inimigos"}

export const SIZE_ORDER: Record<number, number> = {"0":1,"1":2,"2":3,"3":0,"4":4}
export const ELEMENT_STATUS_LADDER: Record<number, number[]> = {"1":[15,16,17],"2":[30,31,33],"3":[27,28,29],"4":[24,25,26],"5":[18,19,20],"6":[21,22,23],"7":[43,44,45],"8":[40,41,42],"9":[32,31,33],"10":[5,46,47],"11":[34,35,36],"12":[37,38,39]}
export const COLLECTION_BY_ELEMENT: Record<number, number> = {"0":10,"1":11,"2":12,"3":13,"4":14,"5":15,"6":16,"7":17,"8":18,"9":19,"10":20,"11":21,"12":22}

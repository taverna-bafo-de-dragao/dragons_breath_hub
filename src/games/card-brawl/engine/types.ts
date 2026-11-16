// Tipos dos dados crus das cartas, como exportados do Godot por tools/export_engine_data.gd.
// Enums são ints (ver enums.ts); texturas são caminhos res://; uma carta citada por outra vem
// como {"$ref": id}.

export interface Cell { x: number; y: number }

export interface CardRef { $ref: string }

export interface TargetPatternData {
  $class: 'TargetPattern'
  shape: number
  side: number
  filter: number
  filter_value?: number
  max_targets: number
  /** Tamanho da área (Pessoal, Linha, Cone, Cruz, Explosão, Quadrado). */
  radius: number
  /**
   * Alcance da mira: até quantas casas de distância o efeito pode ser mirado (RULE_CHANGES #21).
   * Magia: a partir do invocador; criatura: a partir do corpo dela. -1: sem limite (qualquer casa).
   * Ausente ou 0: magia mira em qualquer casa e criatura usa o raio, como antes.
   */
  range?: number
  can_target_summoner: boolean
}

/** Um efeito da lista de uma EffectDefinition. Os campos dependem de $class. */
export interface CardEffectData {
  $class: string
  kind: number
  [field: string]: unknown
}

export interface EffectDefinitionData {
  $class: 'EffectDefinition'
  display_name: string
  trigger: number
  pattern: TargetPatternData | null
  effects: (CardEffectData | null)[]
  continuous: boolean
  /**
   * Cumulativo (Alvo Único com mais de um alvo): o mesmo alvo pode ser escolhido várias vezes, e
   * cada escolha aplica os efeitos de novo (Mísseis Mágicos: 4 mísseis, todos num alvo só).
   */
  cumulative?: boolean
}

interface CardBase {
  $class: string
  id: string
  display_name: string
  description: string
  art: string | null
  lvl: number
  special_effect: EffectDefinitionData | null
  collections: number[]
  rarity: number
  splash_art: string | null
  file?: string
  [field: string]: unknown
}

export interface CreatureCardData extends CardBase {
  $class: 'CreatureCard'
  atk: number
  def: number
  vel: number
  size: number
  creature_class: number
  alignment: number
  creature_type: number
  element: number
  class_effects: number[]
  immune_to: number[]
  /** Classes além de creature_class (RULE_CHANGES #18: cada uma soma 1 ao CardCost). */
  extra_classes?: number[]
  /** Elementos além de element (cada um soma 1 ao CardCost). */
  extra_elements?: number[]
  /**
   * Energia Elemental que a criatura em campo concede, por elemento (id → quantidade). Sem valor,
   * cada elemento dela concede o tamanho (casas por lado). Cada ponto acima disso soma 1 ao CardCost.
   */
  elemental_energy?: Record<string, number>
  sprite_frame_count: number
  sprite_frame_size: [number, number]
}

export interface SpellCardData extends CardBase {
  $class: 'SpellCard'
  element: number
  elemental_energy_cost: number
  requires_aim: boolean
}

export interface EquipmentCardData extends CardBase {
  $class: 'EquipmentCard'
  element: number
  atk_bonus: number
  def_bonus: number
  vel_bonus: number
  range_bonus: number
  restrict_to_class: boolean
  required_class: number
}

export interface AbilityCardData extends CardBase {
  $class: 'AbilityCard'
  target_class: number
  is_persistent: boolean
}

export interface QuestCardData extends CardBase {
  $class: 'QuestCard'
  condition: number
  required_count: number
  restrict_to_element: boolean
  required_element: number
}

export interface ScenarioCardData extends CardBase {
  $class: 'ScenarioCard'
  element: number
  /** Sem efeito desde RULE_CHANGES #19: o cenário fica até outro substituí-lo. */
  duration_turns: number
  /** Sem efeito desde RULE_CHANGES #19: só um cenário fica em jogo (sempre substitui). */
  replaces_previous: boolean
  /** Elementos além de element: o cenário concede energia de todos (cada um soma 1 ao CardCost). */
  extra_elements?: number[]
  /** Energia Elemental que o cenário concede a cada invocador, por elemento (padrão 1; acima disso, +1 no CardCost). */
  elemental_energy?: Record<string, number>
  /** Animação de clima no fundo do tabuleiro ("pixelfx:weather/rain"); vazio = a padrão do elemento. */
  weather?: string | null
  /** Cor do clima: a linha de cor (Laranja, Roxo…) vira a paleta; vazio = a do clima (ou a padrão do elemento). */
  weather_color?: number | null
  /** Cor livre do clima (#rrggbb): por cima da linha de cor. */
  weather_tint?: string | null
  /** Efeito especial Ambiente: objetos e regiões que o cenário põe no tabuleiro. */
  environment?: EnvironmentData | null
}

/** Objeto do Ambiente: um token que não age, ocupa o terreno, pode ser alvo e tem pontos de vida. */
export interface EnvironmentObjectData {
  name: string
  /** Quantos surgem (em casas vazias, ao acaso). */
  count: number
  /** Casas por lado: 1 (1x1) ou 2 (2x2). */
  size: number
  hp: number
  /** Sprite (res:// da arte de uma carta); sem ele, um ícone do jogo (pelo nome) ou a cor (#rrggbb). */
  sprite?: string | null
  /**
   * Ícone como sprite, pintado na cor do objeto: um do jogo (nome do termo: "Fogo", "Defensor"…) ou
   * do Material Design ("mdi:mdiTreasureChest", com o desenho em `icon_path`).
   */
  icon?: string | null
  /** O desenho (SVG path, 24x24) de um ícone do Material Design. */
  icon_path?: string | null
  color?: string | null
}

/** Região do Ambiente: uma área do tabuleiro onde os efeitos valem para as criaturas dentro dela. */
export interface EnvironmentRegionData {
  count: number
  /** Raio/alcance sorteado entre o mínimo e o máximo. */
  min_radius: number
  max_radius: number
  /** Formato (TargetShape): Explosão, Quadrado, Cruz, Linha, Cone, Pessoal… */
  shape: number
  color?: string | null
  /**
   * Efeitos para as criaturas na região: os de atributo/efeito de classe valem enquanto ela estiver
   * dentro; os outros (dano, cura, condições) ao entrar e no começo de cada turno do dono.
   */
  effects: (CardEffectData | null)[]
}

export interface EnvironmentData {
  objects: EnvironmentObjectData[]
  regions: EnvironmentRegionData[]
}

export type CardData =
  | CreatureCardData | SpellCardData | EquipmentCardData
  | AbilityCardData | QuestCardData | ScenarioCardData

/** QuestCard.Condition (enum local da classe no Godot). */
export const QuestCondition = {
  CREATURES_SUMMONED: 0,
  CREATURES_KILLED: 1,
  DAMAGE_DEALT: 2,
  CARDS_DRAWN: 3,
  TURNS_SURVIVED: 4,
  SPELLS_CAST: 5,
} as const
export type QuestCondition = (typeof QuestCondition)[keyof typeof QuestCondition]

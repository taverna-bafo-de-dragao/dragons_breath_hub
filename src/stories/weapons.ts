// Campanhas: dados base de armas e armaduras do D&D 5E (Livro do Jogador), por tipo de equipamento.
// Preenchem a ficha do item quando o Mestre escolhe o tipo; ele pode mudar tudo depois. Distâncias em
// metros (1,5 m = 5 pés). Sem importações: sheet.ts e items.ts leem daqui.

/** Propriedades de arma; o ícone fica em src/stories/img/dnd/interface. */
export const WEAPON_PROPS = [
  { id: 'finesse', label: 'Acuidade', icon: 'dnd/interface/Finesse_Icon.png' },
  { id: 'light', label: 'Leve', icon: 'dnd/interface/Light_Weapon_Icon.png' },
  { id: 'heavy', label: 'Pesada', icon: 'dnd/interface/Heavy_Icon.png' },
  { id: 'two_handed', label: 'Duas Mãos', icon: 'dnd/interface/Handedness_Icon.png' },
  { id: 'versatile', label: 'Versátil', icon: 'dnd/interface/Handedness_Icon.png' },
  { id: 'reach', label: 'Alcance Estendido', icon: 'dnd/interface/Extra_Reach_Icon.png' },
  { id: 'thrown', label: 'Arremesso', icon: 'dnd/interface/Range_Icon.png' },
  { id: 'ammunition', label: 'Munição', icon: 'dnd/interface/Ammunition_Icon.png' },
  { id: 'loading', label: 'Recarga', icon: 'dnd/interface/Loading_Icon.png' },
] as const
export type WeaponProp = (typeof WEAPON_PROPS)[number]['id']
export const WEAPON_PROP_IDS = WEAPON_PROPS.map(p => p.id) as WeaponProp[]

export interface WeaponBase {
  die: string
  /** id de DAMAGE_TYPES (sheet.ts). */
  damageType: string
  props: WeaponProp[]
  /** Dado com as duas mãos (Versátil). */
  versatile?: string
  /** Distância de arremesso ou de tiro ("6/18 m"). */
  far?: string
}

const W = (die: string, damageType: string, props: WeaponProp[] = [], extra: Partial<WeaponBase> = {}): WeaponBase => ({ die, damageType, props, ...extra })
export const WEAPON_BASE: Record<string, WeaponBase> = {
  // simples corpo a corpo
  Clubs: W('1d4', 'bludgeoning', ['light']),
  Daggers: W('1d4', 'piercing', ['finesse', 'light', 'thrown'], { far: '6/18 m' }),
  Greatclubs: W('1d8', 'bludgeoning', ['two_handed']),
  Handaxes: W('1d6', 'slashing', ['light', 'thrown'], { far: '6/18 m' }),
  Javelins: W('1d6', 'piercing', ['thrown'], { far: '9/36 m' }),
  Light_Hammers: W('1d4', 'bludgeoning', ['light', 'thrown'], { far: '6/18 m' }),
  Maces: W('1d6', 'bludgeoning'),
  Quarterstaves: W('1d6', 'bludgeoning', ['versatile'], { versatile: '1d8' }),
  Sickles: W('1d4', 'slashing', ['light']),
  Spears: W('1d6', 'piercing', ['thrown', 'versatile'], { far: '6/18 m', versatile: '1d8' }),
  // simples à distância
  Light_Crossbows: W('1d8', 'piercing', ['ammunition', 'loading', 'two_handed'], { far: '24/96 m' }),
  Darts: W('1d4', 'piercing', ['finesse', 'thrown'], { far: '6/18 m' }),
  Shortbows: W('1d6', 'piercing', ['ammunition', 'two_handed'], { far: '24/96 m' }),
  Slings: W('1d4', 'bludgeoning', ['ammunition'], { far: '9/36 m' }),
  // marciais corpo a corpo
  Battleaxes: W('1d8', 'slashing', ['versatile'], { versatile: '1d10' }),
  Flails: W('1d8', 'bludgeoning'),
  Glaives: W('1d10', 'slashing', ['heavy', 'reach', 'two_handed']),
  Greataxes: W('1d12', 'slashing', ['heavy', 'two_handed']),
  Greatswords: W('2d6', 'slashing', ['heavy', 'two_handed']),
  Halberds: W('1d10', 'slashing', ['heavy', 'reach', 'two_handed']),
  Longswords: W('1d8', 'slashing', ['versatile'], { versatile: '1d10' }),
  Mauls: W('2d6', 'bludgeoning', ['heavy', 'two_handed']),
  Morningstars: W('1d8', 'piercing'),
  Pikes: W('1d10', 'piercing', ['heavy', 'reach', 'two_handed']),
  Rapiers: W('1d8', 'piercing', ['finesse']),
  Scimitars: W('1d6', 'slashing', ['finesse', 'light']),
  Shortswords: W('1d6', 'piercing', ['finesse', 'light']),
  Tridents: W('1d6', 'piercing', ['thrown', 'versatile'], { far: '6/18 m', versatile: '1d8' }),
  War_Picks: W('1d8', 'piercing'),
  Warhammers: W('1d8', 'bludgeoning', ['versatile'], { versatile: '1d10' }),
  // marciais à distância
  Hand_Crossbows: W('1d6', 'piercing', ['ammunition', 'light', 'loading'], { far: '9/36 m' }),
  Heavy_Crossbows: W('1d10', 'piercing', ['ammunition', 'heavy', 'loading', 'two_handed'], { far: '30/120 m' }),
  Longbows: W('1d8', 'piercing', ['ammunition', 'heavy', 'two_handed'], { far: '45/180 m' }),
}

/** Alcance pronto do tipo: corpo a corpo, arremesso ou tiro. */
export function rangeOf(b: WeaponBase): string {
  if (b.props.includes('ammunition')) return b.far ?? ''
  const melee = b.props.includes('reach') ? '3 m' : '1,5 m'
  return b.props.includes('thrown') && b.far ? `${melee} ou ${b.far}` : melee
}

/** Armaduras e escudo: CA base, bônus máximo do atributo e o atributo (vazio = nenhum). */
export interface ArmorBase { base: number; max: number | null; ability: string }
export const ARMOR_BASE: Record<string, ArmorBase> = {
  Light_Armour: { base: 11, max: null, ability: 'dex' },
  Medium_Armour: { base: 14, max: 2, ability: 'dex' },
  Heavy_Armour: { base: 16, max: null, ability: '' },
  Shields: { base: 2, max: null, ability: '' },
}

// Campanhas: o que os equipamentos fazem na ficha. Calcula a ficha de cada item (jogada de ataque,
// dano, CA) e a ficha "efetiva" do personagem: a ficha gravada com os itens aplicados (atributos, CA,
// testes, perícias, defesas, proficiências, ataques, características, ações, magias e recursos).
// Nada aqui altera a ficha gravada: o formulário edita os valores base, e o bloco mostra o efetivo.
import { activeGrants, inheritedFeatures, syncSpell } from './grants'
import type { Campaign } from './types'
import type { AttackScope } from './sheet'
import {
  ABILITIES, CONDITIONS, rechargeText, DAMAGE_TYPES, EQUIP_SLOTS, EQUIP_TYPE, PROFICIENCIES, SPEED_TYPES, armorWeightOf, isArmorType, isWeaponType, mod, pbFor, signed,
  type Ability, type DamageType, type Effects, type Feature, type Item, type ItemFeature, type Resource, type Sheet, type Spell,
} from './sheet'

export const damageLabel = (id: string) => DAMAGE_TYPES.find(d => d.id === id)?.label ?? ''
const abilityLabel = (id: string) => ABILITIES.find(a => a.id === id)?.label ?? ''
const itemName = (it: Item) => it.name.trim() || EQUIP_TYPE[it.type]?.label || 'Item'
const bonusText = (n: number) => (n ? ` ${n > 0 ? '+' : '−'} ${Math.abs(n)}` : '')

/** Média de dados ("2d6" → 7); null se não for NdM. */
export function diceAverage(dice: string): number | null {
  const m = dice.replace(/\s+/g, '').match(/^(\d*)d(\d+)$/i)
  if (!m) return null
  return (Number(m[1] || 1) * (Number(m[2]) + 1)) / 2
}

// ---------- armas ----------

/** Atributo usado pela arma: o escolhido ou, no automático, Acuidade = o maior entre For e Des, munição = Des. */
export function attackAbility(s: Sheet, it: Item): Ability {
  if (it.ability) return it.ability
  if (it.props.includes('ammunition')) return 'dex'
  if (it.props.includes('finesse')) return s.scores.dex > s.scores.str ? 'dex' : 'str'
  return 'str'
}
/** O personagem é proficiente com a arma: pelo tipo ou pela categoria (Simples/Marciais). */
export function weaponProficient(s: Sheet, type: string): boolean {
  if (s.proficiencies.includes(type)) return true
  const group = PROFICIENCIES.find(p => p.id === type)?.group
  return (group === 'simple' && s.proficiencies.includes('Simple_Weapon_Prof')) || (group === 'martial' && s.proficiencies.includes('Martial_Weapon_Prof'))
}

export interface WeaponStats {
  ability: Ability
  proficient: boolean
  toHit: number
  /** Bônus somado ao dado principal (atributo + encantamento). */
  damageBonus: number
  /** "1d8 + 5" */
  damage: string
  versatile: string
  /** Os danos adicionais preenchidos ( fora). */
  extras: { die: string; type: string }[]
  ranged: boolean
}
export function weaponStats(s: Sheet, it: Item): WeaponStats {
  const ability = attackAbility(s, it)
  const m = mod(s.scores[ability])
  const proficient = weaponProficient(s, it.type)
  const ranged = it.props.includes('ammunition')
  // bônus de ataque e de dano dos itens e traços (todos + corpo a corpo ou à distância)
  const scoped = (b?: Partial<Record<string, number>>) => (b?.all ?? 0) + (b?.[ranged ? 'ranged' : 'melee'] ?? 0)
  const damageBonus = m + it.enchant + scoped(s.bonus?.damage)
  const dmg = (die: string) => (die.trim() ? `${die.trim()}${bonusText(damageBonus)}` : '')
  return {
    ability, proficient, toHit: m + (proficient ? pbFor(s) : 0) + it.enchant + scoped(s.bonus?.attack), damageBonus,
    damage: dmg(it.die), versatile: dmg(it.versatile), extras: it.extras.filter(x => x.die.trim()).map(x => ({ die: x.die.trim(), type: x.type })),
    ranged,
  }
}
/**
 * O dano com a marcação do bg3.wiki ({{damage text}}: valor na cor do tipo, ícone e nome) e a média,
 * como no bloco do D&D: "{{damage text|1d8 + 5|slashing}} (média 9)".
 */
function hitText(die: string, bonus: number, type: string): string {
  return `{{damage roll|${die}${bonusText(bonus)}|${type}}}`
}
/** A ação de ataque da arma, no texto do D&D. */
export function attackFeature(s: Sheet, it: Item): Feature | null {
  if (!it.die.trim()) return null
  const w = weaponStats(s, it)
  // ícones da interface: corpo a corpo, à distância, jogada de ataque, alcance e encantamento
  const kind = w.ranged ? '{{ui icon|Range}} *Ataque à Distância com Arma:*'
    : it.props.includes('thrown') ? '{{ui icon|Melee_Range}}{{ui icon|Range}} *Ataque Corpo a Corpo ou à Distância com Arma:*'
      : '{{ui icon|Melee_Range}} *Ataque Corpo a Corpo com Arma:*'
  const reach = it.range.trim() ? `, ${w.ranged ? '{{ui icon|Range}} distância' : '{{ui icon|Extra_Reach}} alcance'} ${it.range.trim()}` : ''
  let hit = hitText(it.die.trim(), w.damageBonus, it.damageType)
  if (it.versatile.trim()) hit += `, ou ${hitText(it.versatile.trim(), w.damageBonus, it.damageType)} com as duas mãos`
  for (const x of w.extras) hit += `, mais ${hitText(x.die, 0, x.type)}`
  const name = it.enchant ? `${itemName(it)} {{ui icon|Rarity}}${signed(it.enchant)}` : itemName(it)
  return { name, text: `${kind} {{ui icon|Attack_Roll}} ${signed(w.toHit)} para acertar${reach}, um alvo. *Acerto:* ${hit}.`, image: it.image || EQUIP_TYPE[it.type]?.icon, attack: true }
}

export interface AttackKind { label: string; icon: string }
export interface AttackHit { label: string; value: string; type: string }
/** Um ataque de arma em partes: o Hub mostra em três linhas (arma; tipo e alcance; ataque, acerto e dano). */
export interface AttackInfo {
  name: string
  image: string
  /** Tipo da arma ("Espadas Longas"), o ícone do tipo e a raridade (cor da moldura). */
  typeLabel: string
  typeIcon: string
  rarity: string
  enchant: number
  kinds: AttackKind[]
  reach: { label: string; icon: string; value: string } | null
  toHit: number
  proficient: boolean
  hits: AttackHit[]
}
export function attackInfo(s: Sheet, it: Item): AttackInfo | null {
  if (!it.die.trim()) return null
  const w = weaponStats(s, it)
  const melee = { label: 'Corpo a Corpo', icon: 'Melee_Range' }, ranged = { label: 'À Distância', icon: 'Range' }
  const kinds = w.ranged ? [ranged] : it.props.includes('thrown') ? [melee, ranged] : [melee]
  const plus = (n: number) => (n ? `${n > 0 ? '+' : ''}${n}` : '')
  const hits: AttackHit[] = [{ label: '', value: `${it.die.trim()}${plus(w.damageBonus)}`, type: it.damageType }]
  if (it.versatile.trim()) hits.push({ label: 'Duas mãos', value: `${it.versatile.trim()}${plus(w.damageBonus)}`, type: it.damageType })
  for (const x of w.extras) hits.push({ label: 'Adicional', value: x.die, type: x.type })
  return {
    name: itemName(it), image: it.image || EQUIP_TYPE[it.type]?.icon || '', enchant: it.enchant, kinds,
    typeLabel: EQUIP_TYPE[it.type]?.label ?? '', typeIcon: EQUIP_TYPE[it.type]?.icon ?? '', rarity: it.rarity,
    reach: it.range.trim() ? (w.ranged ? { label: 'Distância', icon: 'Range', value: it.range.trim() } : { label: 'Alcance', icon: 'Extra_Reach', value: it.range.trim() }) : null,
    toHit: w.toHit, proficient: w.proficient, hits,
  }
}

// ---------- armaduras e escudo ----------

/** Proficiente com a peça de armadura (armaduras, escudo, e cabeça, luvas e botas pelo tipo escolhido). */
export function armorProficient(s: Sheet, it: Item): boolean {
  const w = it.type === 'Shields' ? 'Shields' : armorWeightOf(it)
  return !w || s.proficiencies.includes(w)
}

/** CA da armadura (base + atributo limitado + encantamento) ou bônus do escudo (base + encantamento). */
export function armorAc(s: Sheet, it: Item): number | null {
  if (it.acBase === null) return null
  const m = it.acAbility ? mod(s.scores[it.acAbility]) : 0
  return it.acBase + (it.acMax !== null ? Math.min(m, it.acMax) : m) + it.enchant
}
/** "11 + Destreza (máx. 2) + 1" */
export function armorFormula(it: Item): string {
  if (it.acBase === null) return ''
  const parts = [String(it.acBase)]
  if (it.acAbility) parts.push(`${abilityLabel(it.acAbility)}${it.acMax !== null ? ` (máx. ${it.acMax})` : ''}`)
  if (it.enchant) parts.push(String(it.enchant))
  return parts.join(' + ')
}

// ---------- ficha efetiva ----------

export interface Sourced<T> { item: string; value: T }
export interface Derived {
  sheet: Sheet
  spells: (Spell & { item: string })[]
  /** Os ataques das armas equipadas, em partes (o Hub monta as linhas; o Clássico usa o texto). */
  attacks: AttackInfo[]
  resources: (Resource & { item: string })[]
  /** Bônus de dano em magias (dos itens e traços); 0 = nenhum. */
  spellDamage: number
}

const equipped = (s: Sheet): Item[] => EQUIP_SLOTS.map(slot => s.equipment[slot.id]).filter((x): x is Item => !!x)
const union = <T>(a: readonly T[], b: readonly T[]) => [...a, ...b.filter(x => !a.includes(x))]

const fmtM = (n: number) => `${String(Math.round(n * 10) / 10).replace('.', ',')} m`
/** O deslocamento com os efeitos: caminhada soma ao número da ficha ("9 m" → "10,5 m"); os outros tipos
 * entram depois, pelo maior valor (0 = igual ao de caminhada). */
export function speedWith(speed: string, fx: Effects[]): string {
  const walkBonus = fx.reduce((n, e) => n + (e.speeds.walk ?? 0), 0)
  const m = speed.match(/^\s*(\d+(?:[.,]\d+)?)\s*m\b(.*)$/s)
  const walk = m ? Number(m[1].replace(',', '.')) + walkBonus : null
  let out = m ? `${fmtM(walk!)}${m[2]}` : speed.trim()
  if (!m && walkBonus) out = [out, `+${fmtM(walkBonus)}`].filter(Boolean).join(' ')
  for (const t of SPEED_TYPES) {
    if (t.id === 'walk') continue
    const vals = fx.map(e => e.speeds[t.id]).filter((v): v is number => v !== undefined)
    if (!vals.length) continue
    const best = Math.max(...vals)
    const v = best || walk
    out = [out, `${t.label.toLowerCase()}${v ? ` ${fmtM(v)}` : ' (igual à caminhada)'}`].filter(Boolean).join(', ')
  }
  return out
}

/** A ficha com os equipamentos e os efeitos dos traços aplicados. */
export function effectiveSheet(base: Sheet, campaign?: Campaign | null): Derived {
  const items = equipped(base)
  // traços herdados das páginas (raça, classes, antecedente, talentos) vêm antes dos da ficha
  const inh = inheritedFeatures(base, campaign)
  // os traços que valem (até o nível; opções escolhidas) aplicam os efeitos como um item equipado
  const grants = activeGrants(base, campaign).map(x => x.grant)
  const fx: { name: string; fx: Effects }[] = [...items.map(it => ({ name: itemName(it), fx: it as Effects })), ...grants.map(g => ({ name: g.name.trim(), fx: g as Effects }))]
  const s: Sheet = { ...base, scores: { ...base.scores }, damage: { ...base.damage }, bonus: { saves: {}, skills: {}, attack: {}, damage: {}, adv: [], dis: [] } }
  for (const { fx: e } of fx) for (const [a, n] of Object.entries(e.abilityBonus)) s.scores[a as Ability] = Math.max(1, Math.min(30, s.scores[a as Ability] + (n ?? 0)))
  const b = s.bonus!
  for (const { fx: e } of fx) {
    for (const [a, n] of Object.entries(e.saveBonus)) b.saves[a as Ability] = (b.saves[a as Ability] ?? 0) + (n ?? 0)
    for (const [k, n] of Object.entries(e.skillBonus)) b.skills[k] = (b.skills[k] ?? 0) + n
    for (const [k, n] of Object.entries(e.attackBonus)) b.attack![k as AttackScope] = (b.attack![k as AttackScope] ?? 0) + (n ?? 0)
    for (const [k, n] of Object.entries(e.damageBonus)) b.damage![k as AttackScope] = (b.damage![k as AttackScope] ?? 0) + (n ?? 0)
    for (const [k, v] of Object.entries(e.rolls)) { const l = v === 'adv' ? b.adv! : b.dis!; if (!l.includes(k)) l.push(k) }
    s.damage.resistant = union(s.damage.resistant, e.resist) as DamageType[]
    s.damage.immune = union(s.damage.immune, e.immune) as DamageType[]
    s.proficiencies = union(s.proficiencies, e.proficiencies)
  }
  const conds = CONDITIONS.filter(c => fx.some(x => x.fx.conditions.includes(c.id))).map(c => c.label.toLowerCase())
  s.conditionImmunities = union([base.conditionImmunities.trim()].filter(Boolean), conds).join(', ')
  s.speed = speedWith(base.speed, fx.map(x => x.fx))

  // CA: com armadura, a da armadura; sem, a CA da ficha. Escudos e bônus de todos os itens somam.
  // A descrição é a "Origem da CA" da ficha quando preenchida; senão, os nomes da armadura e dos escudos.
  const armor = items.find(it => isArmorType(it.type) && it.type !== 'Shields' && it.acBase !== null)
  const shields = items.filter(it => it.type === 'Shields' && it.acBase !== null)
  const bonus = fx.reduce((n, x) => n + x.fx.acBonus, 0)
  // sem armadura: a melhor CA dos traços (Defesa sem Armadura, armadura natural), se passar a da ficha
  const natural = grants.filter(g => g.acBase !== null)
    .map(g => ({ ac: g.acBase! + g.acAbilities.reduce((n, a) => n + mod(s.scores[a]), 0), note: g.name.trim().toLowerCase() }))
    .sort((x, y) => y.ac - x.ac)[0]
  if (armor || shields.length || bonus || natural) {
    const note: string[] = []
    let ac = base.ac
    if (armor) { ac = armorAc(s, armor)!; note.push(itemName(armor).toLowerCase()) }
    else if (natural && natural.ac > ac) { ac = natural.ac; note.push(natural.note) }
    for (const sh of shields) { ac += armorAc(s, sh)!; note.push(itemName(sh).toLowerCase()) }
    s.ac = ac + bonus
    // "Origem da CA" preenchida tem prioridade; vazia, a descrição vem dos itens
    s.acNote = base.acNote.trim() || note.join(', ')
  }

  const tagFx = (source: string, list: ItemFeature[]): Feature[] => list.filter(f => f.name.trim() || f.text.trim())
    .map(f => ({ name: f.name.trim() || 'Sem nome', source, text: f.text, image: f.image, recharge: f.recharge, charges: f.charges, actionType: f.actionType }))
  const tag = (it: Item, list: ItemFeature[]): Feature[] => tagFx(itemName(it), list)
  const attacks = items.filter(it => isWeaponType(it.type)).map(it => attackFeature(s, it)).filter((f): f is Feature => !!f)
  s.traits = [...inh.traits, ...base.traits, ...items.flatMap(it => tag(it, it.feats))]
  // ações dos itens vão para a lista do seu tipo (movimento fica em Ações)
  const granted = [...items.flatMap(it => tag(it, it.actions)), ...grants.flatMap(g => tagFx(g.name.trim(), g.actions))]
  const ofType = (...t: string[]) => granted.filter(f => t.includes(f.actionType ?? 'acao'))
  s.actions = [...attacks, ...inh.actions, ...base.actions, ...ofType('acao', 'movimento')]
  s.bonusActions = [...inh.bonusActions, ...base.bonusActions, ...ofType('bonus')]
  s.reactions = [...inh.reactions, ...base.reactions, ...ofType('reacao')]
  s.spells = base.spells.map(sp => syncSpell(sp, campaign))
  return {
    sheet: s,
    attacks: items.filter(it => isWeaponType(it.type)).map(it => attackInfo(s, it)).filter((a): a is AttackInfo => !!a),
    spells: fx.flatMap(x => x.fx.spells.filter(f => f.name.trim() || f.description.trim()).map(f => ({ ...syncSpell(f, campaign), item: x.name }))),
    resources: [
      ...base.resources.filter(r => r.name.trim() || r.image).map(r => ({ ...r, item: '' })),
      ...fx.flatMap(x => x.fx.resources.filter(r => r.name.trim() || r.image).map(r => ({ ...r, item: x.name }))),
    ],
    spellDamage: (b.damage!.all ?? 0) + (b.damage!.spell ?? 0),
  }
}

/** "3 · descanso longo" */
export function resourceText(r: Pick<Resource, 'qty' | 'recharge' | 'charges'>): string {
  const rec = rechargeText(r)
  return [r.qty !== null ? String(r.qty) : '', rec].filter(Boolean).join(' · ')
}

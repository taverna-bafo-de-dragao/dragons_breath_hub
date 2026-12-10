// Campanhas: as marcações de dano e cura do bg3.wiki, para os textos da ficha (traços, ações, magias,
// itens) e para os números calculados. Mesma sintaxe e mesmo visual dos templates do wiki:
//   {{damage info | 1d8+4 | Fire | modifier = melee | per = turn | save = Destreza | save dc = 15 | save effect = half }}
//   {{healing info | 1d8 | modifier = spell }}
//   {{damage text | 2d6 | Fire }}      {{damage type | Fire }}      {{damage colour | Fire | texto }}
//   {{damage icon | Fire }}            {{damage modifier | finesse }} {{die icon | D8 | Fire }}
//   {{attack roll | spell }} (do Hub: D20 + bônus de ataque; rola o ataque e o dano do bloco)
// O tipo aceita o nome do wiki (Fire), o rótulo em português (Fogo) ou o id da ficha (fire).
// Todo texto do usuário é escapado; o HTML sai pronto para v-html.
import { imageUrl } from './images'
import { ABILITIES, DAMAGE_TYPES } from './sheet'

const esc = (s: string) => s.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!))
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

/** Tipos do wiki: chave → [nome do arquivo de ícone, nome do dado, rótulo]. */
const TYPES: Record<string, { icon: string; die: string; label: string }> = {
  acid: { icon: 'Acid', die: 'Acid', label: 'Ácido' },
  cold: { icon: 'Cold', die: 'Cold', label: 'Frio' },
  fire: { icon: 'Fire', die: 'Fire', label: 'Fogo' },
  force: { icon: 'Force', die: 'Force', label: 'Energia' },
  lightning: { icon: 'Lightning', die: 'Lightning', label: 'Elétrico' },
  necrotic: { icon: 'Necrotic', die: 'Necrotic', label: 'Necrótico' },
  poison: { icon: 'Poison', die: 'Poison', label: 'Veneno' },
  psychic: { icon: 'Psychic', die: 'Psychic', label: 'Psíquico' },
  radiant: { icon: 'Radiant', die: 'Radiant', label: 'Radiante' },
  thunder: { icon: 'Thunder', die: 'Thunder', label: 'Trovão' },
  piercing: { icon: 'Piercing', die: 'Physical', label: 'Perfurante' },
  bludgeoning: { icon: 'Bludgeoning', die: 'Physical', label: 'Concussão' },
  slashing: { icon: 'Slashing', die: 'Physical', label: 'Cortante' },
  physical: { icon: 'Slashing', die: 'Physical', label: 'Físico' },
  weapon: { icon: 'Slashing', die: 'Physical', label: 'Arma' },
  magic: { icon: '', die: 'Force', label: 'Mágico' },
  healing: { icon: '', die: 'Healing', label: 'Cura' },
}
/** Classe de cor (as cores do wiki): os físicos dividem a mesma. */
const colourOf = (key: string) => (['piercing', 'bludgeoning', 'slashing', 'weapon'].includes(key) ? 'physical' : key === 'magic' ? 'force' : key)

/** Tipo canônico a partir do que foi escrito: "Fire", "Fogo", "fire", "Hit Points". */
export function damageKey(input: string): string {
  const n = norm(input)
  if (!n) return ''
  if (n === 'hit points' || n === 'pontos de vida' || n === 'cura' || n === 'healing') return 'healing'
  if (TYPES[n]) return n
  const byLabel = Object.entries(TYPES).find(([, t]) => norm(t.label) === n)
  if (byLabel) return byLabel[0]
  const byId = DAMAGE_TYPES.find(d => norm(d.label) === n || d.id === n)
  return byId ? byId.id : ''
}

const img = (key: string, cls: string, title = '') => {
  const url = imageUrl(key)
  return url ? `<img class="${cls}" src="${esc(url)}" alt="" ${title ? `title="${esc(title)}"` : ''}/>` : ''
}

/** {{damage colour}}: texto na cor do tipo. */
export function damageColour(type: string, text: string): string {
  const key = damageKey(type)
  return `<span class="hs-dmg${key ? ` hs-dmg-${colourOf(key)}` : ''}">${esc(text)}</span>`
}
/** {{damage icon}}: o ícone do tipo (cura: o coração do BG3). */
export function damageIconHtml(type: string): string {
  const key = damageKey(type)
  if (key === 'healing') return img('dnd/damage_types/Healing_Icon.png', 'hs-dmg-ic', 'Cura')
  const t = TYPES[key]
  return t?.icon ? img(`dnd/damage_types/${t.icon}_Damage_Icon.png`, 'hs-dmg-ic', t.label) : ''
}
/** {{damage type}}: ícone e nome do tipo, na cor do tipo. Cura vira "Pontos de Vida". */
export function damageTypeHtml(type: string, text = ''): string {
  const key = damageKey(type)
  const label = text || (key === 'healing' ? 'Pontos de Vida' : TYPES[key]?.label ?? type)
  return `<span class="hs-dmg-type">${damageIconHtml(key || type)}${damageColour(key || type, label)}</span>`
}
/** {{die icon}}: o dado do tipo (D4–D12; D20 sem tipo). Com `roll`, o dado rola essa expressão na bandeja. */
export function dieIconHtml(die: string | number, type: string, roll?: string, kind?: string, attack = false, alt = false): string {
  const d = String(die).toLowerCase().replace(/^d/, '')
  let html = ''
  if (d === '20') html = img('dnd/dice/D20.png', 'hs-dmg-die')
  else if (['4', '6', '8', '10', '12'].includes(d)) html = img(`dnd/dice/D${d}_${TYPES[damageKey(type)]?.die ?? 'Physical'}.png`, 'hs-dmg-die')
  if (!html) return ''
  return rollerHtml(html, roll ?? `1d${d}`, kind ?? (d === '20' ? '' : typeKind(type)), d === '20' ? '' : TYPES[damageKey(type)]?.die ?? 'Physical', attack, alt)
}

// ---------- rolagem na bandeja de dados ----------

/**
 * Contexto da ficha para as rolagens: os modificadores dos atributos e o de conjuração, para que
 * "modifier = melee" role 1d6 + o modificador de Força do personagem. Fora de uma ficha fica vazio.
 */
export interface DiceContext {
  mods: Record<string, number>
  spell?: number | null
  /** Bônus de ataque do personagem: corpo a corpo, à distância e de magia. */
  attack?: { melee: number; ranged: number; spell: number | null }
}
let diceCtx: DiceContext | null = null
/** Renderiza com o contexto da ficha (a renderização é síncrona). */
export function withDice<T>(c: DiceContext | null, fn: () => T): T {
  const prev = diceCtx
  diceCtx = c
  try { return fn() } finally { diceCtx = prev }
}
/** O modificador numérico de "melee", "ranged", "finesse", "spell" ou de um atributo; null se não der. */
export function modifierValue(mod: string, c: DiceContext | null = diceCtx): number | null {
  const m = norm(mod)
  if (!m || !c) return null
  if (m === 'melee') return c.mods.str ?? null
  if (m === 'ranged') return c.mods.dex ?? null
  if (m === 'finesse') return Math.max(c.mods.str ?? -99, c.mods.dex ?? -99)
  if (m === 'spell' || m === 'spellcasting') return c.spell ?? null
  const a = ABILITIES.find(x => norm(x.label) === m || x.id === m || norm(x.short) === m)
  return a ? c.mods[a.id] ?? null : null
}
const typeKind = (type: string) => {
  const key = damageKey(type)
  if (key === 'healing') return 'Cura'
  return key ? `Dano ${TYPES[key].label}` : 'Dano'
}
/** O ícone vira um botão da bandeja (App.vue rola todo .dice[data-roll]). */
function rollerHtml(inner: string, roll: string, kind: string, type = '', attack = false, alt = false): string {
  const r = roll.replace(/\s+/g, '')
  const data = [kind && ` data-kind="${esc(kind)}"`, type && ` data-type="${esc(type)}"`, attack && ' data-attack="1"', alt && ' data-alt="1"'].filter(Boolean).join('')
  return `<span class="dice hs-dice-roll" role="button" tabindex="0" data-roll="${esc(r)}"${data} title="Rolar ${esc(r)}${attack ? ' (e o dano)' : ''}">${inner}</span>`
}
const d20 = (n: number) => `1d20${n ? (n > 0 ? `+${n}` : `${n}`) : ''}`
const signedTxt = (n: number) => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`)
/**
 * {{attack roll | spell}} (do Hub): o D20 e o bônus de ataque ("+7 para acertar"). Aceita spell (magia),
 * melee, ranged, finesse ou um número. Clicar rola o ataque e, logo abaixo, o dano do mesmo bloco.
 */
export function attackRollHtml(arg: string, kind = ''): string {
  const a = norm(arg)
  const atk = diceCtx?.attack
  const n = /^[-+−]?\d+$/.test(arg.trim()) ? Number(arg.trim().replace('−', '-'))
    : !atk ? null
      : a === 'spell' || a === 'magia' ? atk.spell
        : a === 'melee' ? atk.melee
          : a === 'ranged' ? atk.ranged
            : a === 'finesse' ? Math.max(atk.melee, atk.ranged) : null
  const label = kind || (a === 'spell' || a === 'magia' ? 'Ataque de magia' : 'Ataque')
  const die = dieIconHtml(20, '', d20(n ?? 0), label, true)
  return `<span class="hs-atk-roll">${die}${n === null ? 'Jogada de ataque' : `<b>${signedTxt(n)}</b> para acertar`}</span>`
}
/** "1d8+4" e o modificador → a expressão da bandeja ("1d8+4+3"). */
function rollExpr(d: DiceValue, modifier = ''): string {
  const extra = modifierValue(modifier)
  const n = d.plus + (extra ?? 0)
  return `${d.count}d${d.die}${n ? (n > 0 ? `+${n}` : `${n}`) : ''}`
}

/** {{damage modifier}}: "+ modificador de Força" etc. */
export function damageModifierText(mod: string): string {
  const m = norm(mod)
  if (!m) return ''
  if (m === 'melee') return '+ modificador de Força'
  if (m === 'ranged') return '+ modificador de Destreza'
  if (m === 'finesse') return '+ modificador de Força ou Destreza'
  if (m === 'spell' || m === 'spellcasting') return '+ modificador de conjuração'
  const a = ABILITIES.find(x => norm(x.label) === m || x.id === m || norm(x.short) === m)
  return `+ modificador de ${a ? a.label : mod.trim()}`
}

export interface DiceValue { count: number; die: number; plus: number; flat: string }
/** "1d4+1" → 1, 4, +1; "2" ou "+2" → valor fixo; "prof" → bônus de proficiência. */
export function parseValue(v: string): DiceValue {
  const s = v.replace(/\s+/g, '').replace('−', '-')
  const m = s.match(/^(\d*)d(\d+)([+-]\d+)?$/i)
  if (m) return { count: Number(m[1] || 1), die: Number(m[2]), plus: m[3] ? Number(m[3]) : 0, flat: '' }
  const p = norm(v)
  return { count: 0, die: 0, plus: 0, flat: p === 'prof' || p === 'proficiency' || p === 'proficiencia' ? 'Bônus de Proficiência' : v.trim() }
}
const plusText = (n: number) => (n ? ` ${n > 0 ? '+' : '−'} ${Math.abs(n)}` : '')

export interface InfoOptions { /** Rótulo do dano na bandeja ("Duas mãos", "Adicional"). */ label?: string; /** Alternativa (a arma versátil com as duas mãos): o ataque não a rola junto. */ alt?: boolean; modifier?: string; per?: string; save?: string; saveDc?: string; saveEffect?: string; delayed?: boolean; conditional?: boolean
  /**
   * Frase "1d12 + 4 (5~16) de Dano Perfurante." (padrão: marcação, ataques da ficha e itens). Com false,
   * o formato curto antigo ("… Perfurante", sem ponto).
   */
  sentence?: boolean
  /** Com `sentence`: fecha a frase com ponto (desligado quando o texto já pontua logo depois). */
  period?: boolean }

function saveText(o: InfoOptions): string {
  if (!o.save?.trim()) return ''
  const s = norm(o.save)
  if (s === 'no' || s === 'none' || s === 'nao') return ' (sem teste de resistência)'
  const a = ABILITIES.find(x => norm(x.label) === s || x.id === s || norm(x.short) === s)
  const name = a ? a.label : o.save.trim()
  const effect = ['half', 'halve', 'metade'].includes(norm(o.saveEffect ?? '')) ? 'reduzir à metade' : 'anular'
  return ` (${o.saveDc?.trim() ? `CD ${esc(o.saveDc.trim())} ` : ''}teste de ${esc(name)} para ${effect})`
}

/** {{damage info}}: a "pílula" do wiki — dado, valor (mín~máx), modificador, tipo, "por", teste. */
export function damageInfoHtml(value: string, type: string, o: InfoOptions = {}): string {
  const v = norm(value)
  const sentence = o.sentence !== false
  const end = sentence && o.period !== false ? '.' : ''
  if (v === 'weapon') return `<span class="hs-dmg-blob">Dano normal da arma${end}</span>`
  if (v === 'half weapon') return `<span class="hs-dmg-blob">½ dano normal da arma${end}</span>`
  if (v === 'unarmed') return `<span class="hs-dmg-blob">Dano desarmado <span class="hs-dmg-tail">${damageTypeHtml('bludgeoning')}${end}</span></span>`
  const key = damageKey(type)
  const d = parseValue(value)
  const main = d.die
    ? `${d.count}d${d.die}${plusText(d.plus)} (${d.count + d.plus}~${d.count * d.die + d.plus})`
    : d.flat
  const mod = damageModifierText(o.modifier ?? '')
  const healing = key === 'healing'
  const parts = [
    d.die ? dieIconHtml(d.die, type, rollExpr(d, o.modifier), o.label ? `${typeKind(type)} (${o.label})` : undefined, false, o.alt) : '',
    damageColour(type, [main, mod].filter(Boolean).join(' ')),
    healing ? damageTypeHtml(type, 'Pontos de Vida')
      : !sentence ? damageTypeHtml(type)
        // "de Dano Perfurante": o ícone e a cor do tipo vão na expressão toda; sem tipo, só "de Dano"
        : key || type.trim() ? `de ${damageTypeHtml(type, `Dano ${TYPES[key]?.label ?? type.trim()}`)}` : 'de Dano',
    o.per?.trim() ? `<span>por ${esc(o.per.trim())}</span>` : '',
    o.delayed ? '<span>(atrasado)</span>' : '',
    o.conditional ? '<span>(condicional)</span>' : '',
  ].filter(Boolean)
  // o blob é inline-flex com gap: o fim da frase (teste de resistência e ponto) entra no último pedaço,
  // senão o ponto vira um item à parte e aparece afastado ("Perfurante .")
  const tail = `${saveText(o)}${end}`
  if (tail && parts.length) parts.push(`<span class="hs-dmg-tail">${parts.pop()}${tail}</span>`)
  return `<span class="hs-dmg-blob">${parts.join(' ')}</span>`
}
/** {{healing info}}: dado de cura, valor (mín~máx), modificador, "por" e "Pontos de Vida". */
export const healingInfoHtml = (value: string, o: InfoOptions = {}) => damageInfoHtml(value, 'healing', o)
/** {{damage text}}: valor na cor do tipo, seguido do ícone e do nome ("Pontos de Vida" para cura). */
export function damageTextHtml(value: string, type: string): string {
  const healing = damageKey(type) === 'healing'
  const label = healing ? (value.trim() === '1' ? 'Ponto de Vida' : 'Pontos de Vida') : ''
  return `<span class="hs-dmg-text">${damageColour(type, value.trim())}&nbsp;${damageTypeHtml(type, label)}</span>`
}

/**
 * {{damage roll}} (do Hub, não do wiki): o dado do tipo, o valor na cor do tipo com ícone e nome, e a
 * média em letra pequena — "🎲 1d8 + 4 ⚔ Cortante (média 8)". Usado nos ataques das armas.
 */
export function damageRollHtml(value: string, type: string): string {
  const d = parseValue(value)
  const avg = d.die ? Math.max(1, Math.floor((d.count * (d.die + 1)) / 2 + d.plus)) : null
  const die = d.die ? dieIconHtml(d.die, type || 'physical', rollExpr(d)) : ''
  const body = damageKey(type) ? damageTextHtml(value, type) : `${esc(value.trim())} de dano`
  return `<span class="hs-dmg-roll">${die}${body}${avg !== null ? ` <small class="hs-dmg-avg">(média ${avg})</small>` : ''}</span>`
}
/** {{ui icon | Attack_Roll}}: um ícone da interface do BG3 (dnd/interface/<nome>_Icon.png). */
export function uiIconHtml(name: string): string {
  const n = name.trim().replace(/\s+/g, '_')
  if (!n) return ''
  const file = /\.(png|webp)$/i.test(n) ? n : /_icons?$/i.test(n) ? `${n}.png` : `${n}_Icon.png`
  return img(`dnd/interface/${file}`, 'hs-ui-ic', n.replace(/_Icons?(\.\w+)?$/i, '').replace(/_/g, ' '))
}

// ---------- marcações no texto ----------

const TEMPLATE = /\{\{\s*([a-z][a-z /_-]*?)\s*((?:\|[^{}]*)?)\}\}/gi

/**
 * Uma marcação {{nome | a | b | k = v}} → HTML; vazio se o nome não for conhecido. `period`: se a frase
 * do dano/cura termina com ponto (replaceTemplates decide pelo texto que vem depois; sozinha, termina).
 */
export function renderTemplate(name: string, rawArgs: string, period = true): string | null {
  const parts = rawArgs ? rawArgs.replace(/^\|/, '').split('|').map(x => x.trim()) : []
  const pos: string[] = []
  const named: Record<string, string> = {}
  for (const p of parts) {
    const m = p.match(/^([a-z ]+?)\s*=\s*(.*)$/i)
    if (m) named[norm(m[1])] = m[2].trim()
    else pos.push(p)
  }
  const opts: InfoOptions = {
    modifier: named.modifier, per: named.per, save: named.save, saveDc: named['save dc'], saveEffect: named['save effect'],
    delayed: pos[2] === 'delayed' || !!named.delayed, conditional: pos[2] === 'con' || !!named.con,
    // "ou" — uma alternativa (ex.: com as duas mãos): o ataque do bloco não a rola junto
    alt: pos[2] === 'alt' || pos[2] === 'ou' || !!named.alt || !!named.ou,
    sentence: true, period,
  }
  switch (norm(name).replace(/[_-]/g, ' ')) {
    case 'damage info': return damageInfoHtml(pos[0] ?? '', named.type ?? pos[1] ?? '', opts)
    case 'healing info': return healingInfoHtml(pos[0] ?? '', opts)
    case 'damage text': return damageTextHtml(pos[0] ?? '', pos[1] ?? '')
    case 'damage type': return damageTypeHtml(pos[0] ?? '', pos[1] ?? '')
    case 'damage colour': case 'damage color': return damageColour(pos[0] ?? '', pos[1] ?? pos[0] ?? '')
    case 'damage icon': return damageIconHtml(pos[0] ?? '')
    case 'damage modifier': return esc(damageModifierText(pos[0] ?? ''))
    case 'die icon': return dieIconHtml(pos[0] ?? '', pos[1] ?? '')
    case 'damage roll': return damageRollHtml(pos[0] ?? '', pos[1] ?? '')
    case 'ui icon': return uiIconHtml(pos[0] ?? '')
    case 'attack roll': return attackRollHtml(pos[0] ?? '')
    default: return null
  }
}
/**
 * Troca as marcações conhecidas por marcadores (keep devolve o marcador do HTML gerado); as desconhecidas
 * ficam como texto. Usado pelo markdown antes do escape.
 */
export function replaceTemplates(src: string, keep: (html: string) => string): string {
  return src.replace(TEMPLATE, (whole, name: string, args: string, at: number) => {
    const html = renderTemplate(name, args, endsSentence(src.slice(at + whole.length)))
    return html === null ? whole : keep(html)
  })
}
/**
 * A marcação fecha a frase? Sim no fim da linha/texto, no fim de uma célula de tabela (|) ou antes de
 * uma nova frase (maiúscula). Não se o texto já pontua logo depois (".", ",", ")"…) nem se a frase
 * continua ("… sofre {{damage info|1d8|fire}} extra", "… e {{damage info|…}}"). O fecho de ênfase
 * do markdown (* ou _) logo depois é pulado: "**{{…}}**." não ganha ponto duplo.
 */
export function endsSentence(after: string): boolean {
  const r = after.replace(/^[*_]+/, '')
  if (/^[ \t]*(\r?\n|\||$)/.test(r)) return true
  if (/^[ \t]*[.,;:!?…)\]}"'»”]/.test(r)) return false
  return /^[ \t]+\p{Lu}/u.test(r)
}
/** Só as marcações (sem markdown nem links): para textos curtos fora de uma página, como o cartão do item. */
export function renderTemplatesOnly(src: string): string {
  const tokens: string[] = []
  const s = esc(replaceTemplates(src, html => `\u0000${tokens.push(html) - 1}\u0000`))
  return s.replace(/\u0000(\d+)\u0000/g, (_, i: string) => tokens[Number(i)])
}

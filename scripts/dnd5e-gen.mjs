// Gera src/stories/systems/dnd5e.json: o modelo do sistema D&D 5E para as campanhas.
//   node scripts/dnd5e-gen.mjs
// Fontes (scripts/dnd5e/): srd/ (SRD 5.1, CC BY 4.0, via 5e-bits), pt/ (traduções feitas aqui; o que
// faltar sai em inglês) e indice.json (o resto do wikidot: só nome, livro e dados básicos, sem texto).
// Ícones: src/stories/img/dnd (raças, classes, antecedentes, talentos, magias), casados pelo nome em inglês.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIR = path.join(SITE, 'scripts/dnd5e')
const OUT = path.join(SITE, 'src/stories/systems/dnd5e.json')
const IMG = path.join(SITE, 'src/stories/img/dnd')
const read = f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))
const opt = f => (fs.existsSync(path.join(DIR, f)) ? read(f) : {})
/** Junta todos os pt/<prefixo>*.json (as traduções vêm em lotes). */
const optAll = prefix => Object.assign({}, ...fs.readdirSync(path.join(DIR, 'pt')).filter(f => f.startsWith(prefix) && f.endsWith('.json')).sort().map(f => read('pt/' + f)))

const SRC_SRD = 'SRD 5.1'
const srd = n => read(`srd/en-${n}.json`)
const ptSrd = n => (fs.existsSync(path.join(DIR, `srd/pt-${n}.json`)) ? read(`srd/pt-${n}.json`) : [])
const names = opt('pt/nomes.json')
const tTraits = optAll('tracos')        // { index: { name, desc } }
const tFeatures = optAll('caracteristicas') // { index: { name, desc } }
const tSpells = optAll('magias')        // { index: { desc, higher, material } }
const tClasses = optAll('classes')      // { index: { equipamento, intro } }
const tSubs = optAll('subclasses')      // { index: { desc } }
const tSubraces = optAll('subracas')    // { index: { desc } }
const tFeatsBgs = opt('pt/indice-talentos-antecedentes.json')
const tIndex = { ...opt('pt/indice-nomes.json'), spells: opt('pt/indice-magias.json'), subclasses: opt('pt/indice-subclasses.json'), feats: tFeatsBgs.feats ?? {}, backgrounds: tFeatsBgs.backgrounds ?? {} }
const tPrereq = tFeatsBgs.prereqs ?? {} // { spells|feats|backgrounds|races|subclasses: { slug: nome } }
const indice = opt('indice.json')
/** Junta os summaries/<prefixo>*.json (fora do SRD: resumos das regras escritos aqui, com as marcações). */
const resumosOf = prefix => {
  const dir = path.join(DIR, 'summaries')
  if (!fs.existsSync(dir)) return {}
  return Object.assign({}, ...fs.readdirSync(dir).filter(f => f.startsWith(prefix) && f.endsWith('.json')).sort().map(f => read('summaries/' + f)))
}
const rSpells = resumosOf('magias')  // { slug: { d: descrição, h: em níveis superiores } }
const rTraits = resumosOf('tracos')  // { 'races:slug' | 'subclasses:cls:slug' | 'backgrounds:slug' | 'feats:slug' | 'classes:slug': { 'Nome em inglês': texto } }
const resumoOf = (key, en) => rTraits[key]?.[en] ?? rTraits[key]?.[en.replace(/\s*\((Optional|UA)\)$/i, '').trim()] ?? ''

// ---------- utilidades ----------
export const slug = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'pagina'
const para = arr => (Array.isArray(arr) ? arr : [arr]).filter(Boolean).map(s => s.trim()).join('\n\n')
const NOW = 0 // datas fixas: o arquivo só muda quando o conteúdo muda
const pages = {}
function addPage(p) {
  if (pages[p.id]) throw new Error(`id repetido: ${p.id} (${pages[p.id].title} / ${p.title})`)
  pages[p.id] = { parent: null, summary: '', body: '', links: [], tags: [], image: '', created: NOW, updated: NOW, ...p }
}

// ---------- ícones (img/dnd) ----------
const files = dir => (fs.existsSync(path.join(IMG, dir)) ? fs.readdirSync(path.join(IMG, dir)) : [])
const norm = s => s.toLowerCase().replace(/armour/g, 'armor').replace(/defence/g, 'defense').replace(/colour/g, 'color').replace(/favour/g, 'favor').replace(/'s\b/g, '').replace(/[^a-z0-9]/g, '')
function iconIndex(dir, strip) {
  const m = new Map()
  for (const f of files(dir)) {
    const base = f.replace(/\.(png|webp)$/i, '').replace(strip, '')
    const k = norm(base)
    if (!m.has(k)) m.set(k, `dnd/${dir}/${f}`)
  }
  return m
}
const SPELL_IC = iconIndex('spells', /(_Unfaded)?_Icon$|_spell$/i)
const FEAT_IC = iconIndex('feats', /(_Feat)?_Icon$/i)
const iconFor = (map, ...names) => { for (const n of names) { const k = n && map.get(norm(n.replace(/^\w+'s /, ''))) || (n && map.get(norm(n))); if (k) return k } return '' }
// ícone da raça pelo nome em inglês, sem caixa nem pontuação ("Owlin" → Race_Owlin.png); apelidos para nomes escritos diferente no arquivo
const RACE_FILES = files('races')
const RACE_ALIAS = { aarakocra: 'aaracokra' }
const raceIcon = en => {
  const k = norm(en.replace(/\s*\(.*\)$/, ''))
  const f = RACE_FILES.find(x => norm(x.replace(/^Race_/, '').replace(/\.(png|webp)$/i, '')) === (RACE_ALIAS[k] ?? k))
  return f ? `dnd/races/${f}` : ''
}
const BADGES = files('classes/badge')
const classIcon = en => (BADGES.includes(`Class_${en}_Badge_Icon.png`) ? `dnd/classes/badge/Class_${en}_Badge_Icon.png` : '')
function subclassIcon(classEn, title) {
  const words = norm(title)
  const opts = BADGES.filter(f => f.startsWith(`Class_${classEn}_`) && f !== `Class_${classEn}_Badge_Icon.png`)
    .map(f => ({ f, key: norm(f.slice(`Class_${classEn}_`.length).replace('_Badge_Icon.png', '')) }))
    .filter(o => words.includes(o.key) || (o.key.endsWith('bloodline') && words.includes(o.key.replace('bloodline', ''))))
    .sort((a, b) => b.key.length - a.key.length)
  return opts[0] ? `dnd/classes/badge/${opts[0].f}` : ''
}
// ---------- marcações (damageinfo.ts): dano, cura e ataque mágico no texto, para rolar na bandeja ----------
const DMG_PT = { 'ácido': 'acid', fogo: 'fire', frio: 'cold', energia: 'force', veneno: 'poison', 'concussão': 'bludgeoning', 'elétrico': 'lightning', 'psíquico': 'psychic', 'necrótico': 'necrotic', radiante: 'radiant', perfurante: 'piercing', cortante: 'slashing', trovejante: 'thunder', 'trovão': 'thunder' }
const DMG_RE = new RegExp(String.raw`(\d+d\d+(?: ?\+ ?\d+)?) de dano (?:de |do tipo )?(${Object.keys(DMG_PT).join('|')})(?![a-zà-ú])`, 'g')
/**
 * O texto do SRD com as marcações: "8d6 de dano de fogo" → {{damage info|8d6|fire}}; "pontos de vida iguais a
 * 1d8 + seu modificador de atributo de conjuração" → {{healing info|1d8|modifier = spell}}; "ataque mágico à
 * distância" ganha {{attack roll|spell}} (clicar rola o ataque e o dano do mesmo bloco).
 */
export function markup(text) {
  if (!text || text.includes('{{')) return text
  return text
    .replace(DMG_RE, (_, dice, t) => `{{damage info|${dice.replace(/\s+/g, '')}|${DMG_PT[t]}}}`)
    .replace(/(pontos de vida (?:iguais|igual) a )(\d+d\d+) \+ seu modificador de (?:atributo|habilidade) de conjuração/g, (_, pre, d) => `${pre}{{healing info|${d}|modifier = spell}}`)
    .replace(/(pontos de vida (?:iguais|igual) a )(\d+d\d+)(?![\d{])/g, (_, pre, d) => `${pre}{{healing info|${d}}}`)
    .replace(/(ataque mágico (?:corpo a corpo|à distância))(?! \{\{)/g, '$1 {{attack roll|spell}}')
}

// ---------- concessões (os traços no formato da ficha: Page.grants) ----------
const ACTION_IC = iconIndex('actions', /(_Unfaded)?_Icon$/i)
const enVariants = en => { if (!en) return []; const a = en.replace(/\s*\([^)]*\)\s*$/, ''); const b = a.replace(/^[^:]+:\s*/, ''); return [...new Set([en, a, b])] }
// ícone pelo nome em inglês: características, ações, magias e o resto (perícias, sentidos, recursos, condições);
// o que conjura uma magia usa o ícone dela
const OTHER_IC = new Map([...['skills', 'senses', 'resources', 'conditions', 'attributes', 'proficiences'].flatMap(d => [...iconIndex(d, /(_Unfaded)?_Icon$/i)])])
const ICON_ALIAS = {
  'Armor of Shadows': 'Mage Armor', 'Beast Speech': 'Speak with Animals', 'Eldritch Sight': 'Detect Magic', 'Fiendish Vigor': 'False Life', 'Mask of Many Faces': 'Disguise Self',
  'Misty Visions': 'Silent Image', 'Thief of Five Fates': 'Bane', 'Mire the Mind': 'Slow', 'Sign of Ill Omen': 'Bestow Curse', 'Bewitching Whispers': 'Compulsion',
  'Dreadful Word': 'Confusion', 'Sculptor of Flesh': 'Polymorph', 'Ascendant Step': 'Levitate', 'Minions of Chaos': 'Conjure Elemental', 'Otherworldly Leap': 'Jump',
  'Whispers of the Grave': 'Speak with Dead', 'Chains of Carceri': 'Hold Monster', 'Master of Myriad Forms': 'Alter Self', 'Visions of Distant Realms': 'Arcane Eye',
  'Pact of the Chain': 'Find Familiar', 'Eldritch Spear': 'Eldritch Blast', 'Agonizing Blast': 'Agonising Blast', 'High Elf Cantrip': 'Fire Bolt', 'Infernal Legacy': 'Hellish Rebuke',
  'Holy Nimbus': 'Daylight', 'Purity of Spirit': 'Protection from Evil and Good', 'Dragon Wings': 'Fly', 'Empty Body': 'Invisibility', 'Tongue of the Sun and Moon': 'Tongues',
  'Cleansing Touch': 'Dispel Magic', 'Hurl Through Hell': 'Banishment', 'Keen Senses': 'Perception', 'Menacing': 'Intimidation', 'Stonecunning': 'History',
  "Artificer's Lore": 'History', 'Supreme Healing': 'Heal', 'Blessed Healer': 'Cure Wounds', 'Bonus Cantrip': 'Shillelagh', 'Beast Spells': 'Wild Shape',
  'Overchannel': 'Fireball', 'Signature Spell': 'Fireball', 'Spell Mastery': 'Magic Missile', 'Mystic Arcanum': 'Eldritch Blast', 'Eldritch Master': 'Eldritch Blast',
  'Breath Weapon': 'Fire Breath Cone', 'Sneak Attack': 'Rakish Sneak Attack Melee', 'Danger Sense': 'Perception', 'Second Wind': 'Cure Wounds', 'Darkvision': 'Darkvision',
  'Unarmored Defense': 'Mage Armor', 'Ki': 'Ki Restoration lesser', 'Font of Magic': 'Wild Magic Sorcery Points', 'Expertise': 'Infiltration Expertise', 'Defense': 'Shield', 'Dueling': 'Defensive Attack',
  'Vanish': 'Hide', 'Use Magic Device': 'Arcana', "Thieves' Cant": 'Deception', 'Peerless Skill': 'Bardic Inspiration', 'Superior Inspiration': 'Bardic Inspiration',
  'Divine Intervention Improvement': 'Divine Intervention', "Nature's Ward": 'Protection from Poison', 'Primeval Awareness': 'Detect Evil and Good', 'Feral Senses': 'Perception',
  'Draconic Presence': 'Fear', 'Dragon Ancestor': 'Dragon Breath', 'Pact of the Blade': 'Pact Weapon', 'Pact of the Tome': 'Guidance',
}
function lookupIcon(n) {
  const k = norm(n).replace(/iz(e|ing|ed)/g, 'is$1')
  for (const m of [FEAT_IC, ACTION_IC, SPELL_IC, OTHER_IC]) { const hit = m.get(norm(n)) || m.get(k); if (hit) return hit }
  if (k.length > 5) for (const m of [FEAT_IC, ACTION_IC, SPELL_IC, OTHER_IC]) for (const [key, v] of m) if (key.startsWith(k)) return v
  return ''
}
const grantIcon = (en, fallback) => { for (const n of enVariants(en)) { const hit = lookupIcon(ICON_ALIAS[n] ?? n) || lookupIcon(n); if (hit) return hit } return fallback || '' }
// em que lista da ficha: pelo texto (reação, ação bônus, ação); alguns casos fixos
const LIST_FIXED = { grappler: 'traits', 'martial-arts': 'traits', 'cunning-action': 'bonusActions', 'extra-attack-1': 'traits', 'barbarian-extra-attack': 'traits', 'action-surge-1-use': 'actions', 'reckless-attack': 'traits', 'sneak-attack': 'traits' }
function listOf(text, idx) {
  if (LIST_FIXED[idx]) return LIST_FIXED[idx]
  if (/(usar|use) (a )?sua reação/i.test(text)) return 'reactions'
  if (/como (uma )?ação bônus|(usar|use) uma ação bônus/i.test(text)) return 'bonusActions'
  if (/(^|[.!]\s+)Como ação\b|(usar|use) (a )?sua ação\b/i.test(text)) return 'actions'
  return 'traits'
}
function rechargeOf(text) {
  if (/descanso curto ou longo/i.test(text)) return 'curto'
  if (/descanso longo/i.test(text)) return 'longo'
  return ''
}
const grant = ({ name, text, en, idx = '', level = null, option = '', fallback = '' }) =>
  ({ name, text: markup(text), image: grantIcon(en, fallback), list: listOf(text, idx), level, recharge: rechargeOf(text), charges: null, option })

const bgIcon = en => (files('backgrounds').includes(`Background_${en.replace(/ /g, '_')}_Icon.png`) ? `dnd/backgrounds/Background_${en.replace(/ /g, '_')}_Icon.png` : '')

// ---------- traduções mecânicas (unidades, tempos, escolas) ----------
const num = n => String(n).replace('.', ',')
const feet = n => num(Math.round((n / 5) * 1.5 * 10) / 10)
const plural = (n, s, p) => `${n} ${Number(n) === 1 ? s : p}`
const TIME = [
  [/^1 action$/i, '1 ação'], [/^1 bonus action$/i, '1 ação bônus'], [/^1 reaction.*$/i, '1 reação'],
  [/^(\d+) minutes?$/i, (m, n) => plural(n, 'minuto', 'minutos')], [/^(\d+) hours?$/i, (m, n) => plural(n, 'hora', 'horas')],
  [/^(\d+) rounds?$/i, (m, n) => plural(n, 'rodada', 'rodadas')], [/^(\d+) days?$/i, (m, n) => plural(n, 'dia', 'dias')],
]
function trTime(s) { s = s.trim(); for (const [re, r] of TIME) if (re.test(s)) return s.replace(re, r); return s }
function trRange(s) {
  s = s.trim()
  const shape = { cone: 'cone', radius: 'raio', line: 'linha', cube: 'cubo', sphere: 'esfera', hemisphere: 'hemisfério', cylinder: 'cilindro' }
  return s
    .replace(/^Self\b/i, 'Pessoal').replace(/^Touch$/i, 'Toque').replace(/^Sight$/i, 'Visão').replace(/^Unlimited$/i, 'Ilimitado').replace(/^Special$/i, 'Especial')
    .replace(/(\d+)-(foot|feet) (cone|radius|line|cube|sphere|hemisphere|cylinder)/gi, (m, n, f, sh) => `${shape[sh.toLowerCase()]} de ${feet(+n)} metros`)
    .replace(/(\d+)-mile (radius)/gi, (m, n) => `raio de ${num(+n * 1.5)} quilômetros`)
    .replace(/(\d[\d,]*) (feet|foot)/gi, (m, n) => `${feet(+n.replace(/,/g, ''))} metros`)
    .replace(/(\d+) miles?/gi, (m, n) => `${num(+n * 1.5)} quilômetros`)
}
function trDuration(s) {
  s = s.trim()
  const d = s.replace(/^Concentration,?\s*/i, '').replace(/^up to /i, 'Até ').replace(/^Up to /, 'Até ')
  return d
    .replace(/Instantaneous/i, 'Instantânea').replace(/Until dispelled or triggered/i, 'Até ser dissipada ou ativada').replace(/Until dispelled/i, 'Até ser dissipada')
    .replace(/^Special$/i, 'Especial').replace(/(\d+) (minutes?|hours?|rounds?|days?)/gi, (m, n, u) => trTime(`${n} ${u}`))
    .replace(/ or /g, ' ou ')
}
const SCHOOLS = { abjuration: 'abjuracao', conjuration: 'conjuracao', divination: 'adivinhacao', enchantment: 'encantamento', evocation: 'evocacao', illusion: 'ilusao', necromancy: 'necromancia', transmutation: 'transmutacao' }
const ABIL = { STR: 'Força', DEX: 'Destreza', CON: 'Constituição', INT: 'Inteligência', WIS: 'Sabedoria', CHA: 'Carisma', str: 'Força', dex: 'Destreza', con: 'Constituição', int: 'Inteligência', wis: 'Sabedoria', cha: 'Carisma' }

// ---------- raças (SRD) ----------
const racesEn = srd('Races'), racesPt = ptSrd('Races'), traits = srd('Traits'), subracesEn = srd('Subraces')
const traitText = idx => { const t = tTraits[idx]; const en = traits.find(x => x.index === idx); return { name: t?.name ?? en?.name ?? idx, desc: t?.desc ?? para(en?.desc ?? []) } }
const RACE_EN = { dwarf: 'Dwarf', elf: 'Elf', halfling: 'Halfling', human: 'Human', dragonborn: 'Dragonborn', gnome: 'Gnome', 'half-elf': 'Half-Elf', 'half-orc': 'Half-Orc', tiefling: 'Tiefling', 'hill-dwarf': 'Hill Dwarf', 'high-elf': 'High Elf', 'lightfoot-halfling': 'Lightfoot Halfling', 'rock-gnome': 'Rock Gnome' }
const raceIds = {}
for (const en of racesEn) {
  const pt = racesPt.find(x => x.index === en.index) ?? en
  const title = names.races?.[en.index] ?? pt.name
  const id = slug(title)
  raceIds[en.index] = id
  const bonus = (pt.ability_bonuses ?? []).map(b => `${ABIL[b.ability_score.index] ?? b.ability_score.name} +${b.bonus}`).join(', ')
  const icon = raceIcon(RACE_EN[en.index])
  const grants = [
    bonus && grant({ name: 'Aumento no Valor de Atributo', text: `${bonus}.`, en: 'Ability Improvements', fallback: icon }),
    ...(en.traits ?? []).map(t => { const x = traitText(t.index); return grant({ name: x.name, text: x.desc, en: traits.find(y => y.index === t.index)?.name, idx: t.index, fallback: icon }) }),
  ].filter(Boolean)
  const body = [
    pt.age && `**Idade.** ${pt.age}`, pt.alignment && `**Tendência.** ${pt.alignment}`,
    pt.size_description && `**Tamanho.** ${pt.size_description}`,
    `**Deslocamento.** ${num(pt.speed && pt.speed < 20 ? pt.speed : feet(en.speed))} metros.`,
    pt.language_desc && `**Idiomas.** ${pt.language_desc}`,
  ].filter(Boolean).join('\n\n')
  addPage({ id, type: 'raca', title, image: icon, source: SRC_SRD, body, grants })
}
for (const en of subracesEn) {
  const title = names.subraces?.[en.index] ?? en.name
  const bonus = (en.ability_bonuses ?? []).map(b => `${ABIL[b.ability_score.index]} +${b.bonus}`).join(', ')
  const icon = raceIcon(RACE_EN[en.index])
  const grants = [
    bonus && grant({ name: 'Aumento no Valor de Atributo', text: `${bonus}.`, en: 'Ability Improvements', fallback: icon }),
    ...(en.racial_traits ?? []).map(t => { const x = traitText(t.index); return grant({ name: x.name, text: x.desc, en: traits.find(y => y.index === t.index)?.name, idx: t.index, fallback: icon }) }),
  ].filter(Boolean)
  const body = tSubraces[en.index]?.desc ?? para(en.desc)
  addPage({ id: slug(title), type: 'subraca', title, parent: raceIds[en.race.index], image: icon, source: SRC_SRD, body, grants })
}

// ---------- classes e subclasses (SRD) ----------
const classesEn = srd('Classes'), subclassesEn = srd('Subclasses'), features = srd('Features'), levels = srd('Levels')
const classIds = {}
// Características repetidas (mesmo texto em vários níveis) reaproveitam a tradução da primeira.
const featKey = f => f.desc.join(' ')
const featRep = {}
for (const f of features) if (tFeatures[f.index]) featRep[featKey(f)] ??= f.index
const SUFFIX = [
  [/^\((\d+) dice?\)$/, (_, n) => `(${n} ${n === '1' ? 'dado' : 'dados'})`],
  [/^\(CR ([\d/]+) or below\)$/, (_, n) => `(ND ${n} ou menor)`],
  [/^\(CR ([\d/]+) or below, no flying or swim speed\)$/, (_, n) => `(ND ${n} ou menor, sem voo nem natação)`],
  [/^\(CR ([\d/]+) or below, no flying speed\)$/, (_, n) => `(ND ${n} ou menor, sem voo)`],
  [/^\((\d+)\/rest\)$/, (_, n) => `(${n}/descanso)`],
  [/^\((\d+) uses?\)$/, (_, n) => `(${n} ${n === '1' ? 'uso' : 'usos'})`],
  [/^\((\d+) (?:types?|enemies)\)$/, (_, n) => `(${n} ${n === '1' ? 'inimigo' : 'inimigos'})`],
  [/^\((\d+) terrain types?\)$/, (_, n) => `(${n} ${n === '1' ? 'terreno' : 'terrenos'})`],
  [/^\((\d+)th level\)$/, (_, n) => `(${n}º nível)`],
  [/^\((d\d+|\d+)\)$/, (_, n) => `(${n})`],
]
const suffixPt = en => { const m = en.match(/\s(\([^)]*\))$/); if (!m) return ''; for (const [re, fn] of SUFFIX) if (re.test(m[1])) return ' ' + m[1].replace(re, fn); return '' }
/** `withSuffix`: na tabela de níveis, "Crítico Brutal (2 dados)"; nos títulos, só "Crítico Brutal". */
const featText = (f, withSuffix = false) => {
  const own = tFeatures[f.index], rep = own ?? tFeatures[featRep[featKey(f)]]
  if (!rep) return { name: f.name, desc: para(f.desc) }
  let name = rep.name
  if (!own && / feature$/.test(f.name)) name = `Característica de ${rep.name}`
  if (withSuffix && !/\(/.test(name)) name += suffixPt(f.name)
  return { name, desc: rep.desc }
}
/** Características em Markdown: sem repetir texto já mostrado, com as opções (estilos, invocações…) sob a característica-mãe. */
// O SRD deixa Magia Gêmea sem a característica-mãe (Metamagia).
const parentOf = f => f.parent?.index ?? (f.index === 'metamagic-twinned-spell' ? 'metamagic-1' : null)
/** As características como concessões: sem repetir texto, sem as "característica de X" (marcadores da subclasse), com as opções. */
const DRAGON_PT = { Black: 'Preto', Blue: 'Azul', Brass: 'Latão', Bronze: 'Bronze', Copper: 'Cobre', Gold: 'Ouro', Green: 'Verde', Red: 'Vermelho', Silver: 'Prata', White: 'Branco' }
const DAMAGE_PT = { Acid: 'ácido', Lightning: 'elétrico', Fire: 'fogo', Poison: 'veneno', Cold: 'frio' }
function featureGrants(list, fallback) {
  const seen = new Set(), out = []
  for (const f of list) {
    const k = featKey(f)
    if (seen.has(k) || / feature$/.test(f.name)) continue
    seen.add(k)
    const x = featText(f)
    out.push(grant({ name: x.name, text: x.desc, en: f.name, idx: f.index, level: f.level, fallback }))
    for (const kid of features.filter(y => parentOf(y) === f.index).sort((a, b) => a.level - b.level || featText(a).name.localeCompare(featText(b).name))) {
      const y = featText(kid)
      const dm = kid.name.match(/^Dragon Ancestor: (\w+) - (\w+) Damage$/)
      if (dm) y.name = `${y.name}: ${DRAGON_PT[dm[1]] ?? dm[1]} (${DAMAGE_PT[dm[2]] ?? dm[2]})`
      out.push(grant({ name: y.name, text: y.desc, en: kid.name, idx: kid.index, level: kid.level, option: x.name, fallback }))
    }
  }
  return out
}
function featuresMd(list) {
  const seen = new Set()
  return list.filter(f => { const k = featKey(f); if (seen.has(k)) return false; seen.add(k); return true }).map(f => {
    const x = featText(f)
    const kids = features.filter(k => parentOf(k) === f.index).sort((a, b) => a.level - b.level || featText(a).name.localeCompare(featText(b).name))
    const kidsMd = kids.map(k => { const y = featText(k); return `#### ${y.name}\n\n${y.desc}` })
    return [`### ${x.name}\n*${ord(f.level)} nível*\n\n${x.desc}`, ...kidsMd].join('\n\n')
  })
}
const ord = n => `${n}º`
const COLS = {
  rage_count: 'Fúrias', rage_damage_bonus: 'Dano de Fúria', brutal_critical_dice: 'Crítico Brutal', bardic_inspiration_die: 'Inspiração', song_of_rest_die: 'Canção de Descanso',
  magical_secrets_max_5: '', magical_secrets_max_7: '', magical_secrets_max_9: '', channel_divinity_charges: 'Canalizar Divindade', destroy_undead_cr: 'Destruir Mortos-Vivos (ND)',
  wild_shape_max_cr: 'Forma Selvagem (ND)', wild_shape_swim: '', wild_shape_fly: '', action_surges: 'Surtos de Ação', indomitable_uses: 'Indomável', extra_attacks: 'Ataques Extras',
  martial_arts: 'Artes Marciais', ki_points: 'Ki', unarmored_movement: 'Movimento sem Armadura', aura_range: 'Alcance da Aura', favored_enemies: 'Inimigos Favoritos',
  favored_terrain: 'Terrenos Favoritos', sneak_attack: 'Ataque Furtivo', sorcery_points: 'Pontos de Feitiçaria', metamagic_known: 'Metamágicas', invocations_known: 'Invocações',
  mystic_arcanum_level_6: '', mystic_arcanum_level_7: '', mystic_arcanum_level_8: '', mystic_arcanum_level_9: '', arcane_recovery_levels: 'Recuperação Arcana',
  creating_spell_slots: '', cantrips_known: 'Truques', spells_known: 'Magias Conhecidas', spell_slots_level_1: '1º', spell_slots_level_2: '2º', spell_slots_level_3: '3º',
  spell_slots_level_4: '4º', spell_slots_level_5: '5º', spell_slots_level_6: '6º', spell_slots_level_7: '7º', spell_slots_level_8: '8º', spell_slots_level_9: '9º',
}
function cell(v) {
  if (v === null || v === undefined) return '—'
  if (typeof v === 'object') return v.dice_count ? `${v.dice_count}d${v.dice_value}` : v.dice_value ? `1d${v.dice_value}` : '—'
  if (typeof v === 'number') return v ? String(v) : '—'
  return String(v)
}
const PROF = {
  'light-armor': 'armaduras leves', 'medium-armor': 'armaduras médias', 'heavy-armor': 'armaduras pesadas', 'all-armor': 'todas as armaduras', shields: 'escudos',
  'simple-weapons': 'armas simples', 'martial-weapons': 'armas marciais', 'hand-crossbows': 'bestas de mão', longswords: 'espadas longas', rapiers: 'rapieiras',
  shortswords: 'espadas curtas', clubs: 'clavas', daggers: 'adagas', javelins: 'azagaias', maces: 'maças', quarterstaffs: 'bordões', scimitars: 'cimitarras', sickles: 'foices',
  slings: 'fundas', spears: 'lanças', darts: 'dardos', 'crossbows-light': 'bestas leves', 'thieves-tools': 'ferramentas de ladrão', 'herbalism-kit': 'kit de herbalismo',
}
const SKILL = {
  'animal-handling': 'Lidar com Animais', athletics: 'Atletismo', intimidation: 'Intimidação', nature: 'Natureza', perception: 'Percepção', survival: 'Sobrevivência',
  acrobatics: 'Acrobacia', arcana: 'Arcanismo', deception: 'Enganação', history: 'História', insight: 'Intuição', investigation: 'Investigação', medicine: 'Medicina',
  performance: 'Atuação', persuasion: 'Persuasão', religion: 'Religião', 'sleight-of-hand': 'Prestidigitação', stealth: 'Furtividade',
}
const listPt = xs => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}`)
for (const c of classesEn) {
  const title = names.classes?.[c.index] ?? c.name
  const id = slug(title)
  classIds[c.index] = id
  const lname = title.toLowerCase()
  const hd = c.hit_die
  const profs = c.proficiencies.filter(p => !p.index.startsWith('saving-throw')).map(p => PROF[p.index] ?? p.name)
  const armor = profs.filter(p => /armadura|escudo/.test(p)), weapons = profs.filter(p => /arma|espada|rapieira|besta|clava|adaga|azagaia|maça|bordão|cimitarra|foice|funda|lança|dardo/.test(p) && !/armadura/.test(p)), tools = profs.filter(p => /ferramenta|kit/.test(p))
  const saves = c.saving_throws.map(s => ABIL[s.index])
  const skillChoice = c.proficiency_choices.find(ch => /skill/i.test(JSON.stringify(ch.from)))
  const skillOpts = skillChoice ? skillChoice.from.options.map(o => SKILL[(o.item?.index ?? '').replace('skill-', '')]).filter(Boolean) : []
  const lv = levels.filter(l => l.class.index === c.index && !l.subclass).sort((a, b) => a.level - b.level)
  const specKeys = [...new Set(lv.flatMap(l => Object.keys(l.class_specific ?? {})))].filter(k => COLS[k] !== '' && !/^creating_spell_slots/.test(k))
  const slotKeys = [...new Set(lv.flatMap(l => Object.keys(l.spellcasting ?? {})))].filter(k => COLS[k])
  const feats = features.filter(f => f.class.index === c.index && !f.subclass && !parentOf(f))
  const featName = idx => { const f = features.find(x => x.index === idx); return f ? featText(f, true).name : idx }
  const head = ['Nível', 'Bônus de Proficiência', 'Características', ...specKeys.map(k => COLS[k] ?? k), ...slotKeys.map(k => COLS[k])]
  const rows = lv.map(l => [ord(l.level), `+${l.prof_bonus}`, l.features.map(f => featName(f.index)).join(', ') || '—', ...specKeys.map(k => cell(l.class_specific?.[k])), ...slotKeys.map(k => cell(l.spellcasting?.[k]))])
  const table = [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`)].join('\n')
  const grants = featureGrants(feats.sort((a, b) => a.level - b.level), classIcon(c.name))
  const body = [
    tClasses[c.index]?.intro,
    '## Pontos de Vida',
    `**Dado de Vida:** 1d${hd} por nível de ${lname}\n\n**Pontos de Vida no 1º nível:** ${hd} + seu modificador de Constituição\n\n**Pontos de Vida nos níveis seguintes:** 1d${hd} (ou ${hd / 2 + 1}) + seu modificador de Constituição por nível de ${lname} após o 1º`,
    '## Proficiências',
    [`**Armaduras:** ${armor.length ? listPt(armor) : 'nenhuma'}`, `**Armas:** ${weapons.length ? listPt(weapons) : 'nenhuma'}`, `**Ferramentas:** ${tools.length ? listPt(tools) : 'nenhuma'}`,
      `**Salvaguardas:** ${listPt(saves)}`, skillChoice && `**Perícias:** escolha ${skillChoice.choose} entre ${listPt(skillOpts)}`].filter(Boolean).join('\n\n'),
    tClasses[c.index]?.equipamento && `## Equipamento\n\n${tClasses[c.index].equipamento}`,
    `## O ${title}\n\n${table}`,
  ].filter(Boolean).join('\n\n')
  const primary = { barbarian: 'Força', bard: 'Carisma', cleric: 'Sabedoria', druid: 'Sabedoria', fighter: 'Força ou Destreza', monk: 'Destreza e Sabedoria', paladin: 'Força e Carisma', ranger: 'Destreza e Sabedoria', rogue: 'Destreza', sorcerer: 'Carisma', warlock: 'Carisma', wizard: 'Inteligência' }[c.index] ?? ''
  addPage({ id, type: 'classe', title, image: classIcon(c.name), source: SRC_SRD, body, grants, cls: { hitDie: hd, primary, saves: c.saving_throws.map(s => s.index) } })
}
for (const s of subclassesEn) {
  const title = names.subclasses?.[s.index] ?? s.name
  const cid = classIds[s.class.index]
  const feats = features.filter(f => f.subclass?.index === s.index && !f.parent).sort((a, b) => a.level - b.level)
  const icon = subclassIcon(s.class.name, s.name)
  const body = tSubs[s.index]?.desc ?? para(s.desc)
  addPage({ id: `${cid}-${slug(title)}`, type: 'subclasse', title, parent: cid, image: icon, source: SRC_SRD, body, grants: featureGrants(feats, icon) })
}

// ---------- antecedente e talento (SRD, já em pt-BR) ----------
for (const b of ptSrd('Backgrounds')) {
  const en = srd('Backgrounds').find(x => x.index === b.index)
  const profs = (b.starting_proficiencies ?? []).map(p => p.name.replace(/^Perícia: /, '')).join(', ')
  const icon = bgIcon(en?.name ?? '')
  const grants = b.feature ? [grant({ name: b.feature.name, text: para(b.feature.desc), en: en?.feature?.name, fallback: icon })] : []
  const table = (t, label) => (t?.from?.options?.length ? `**${label}**\n\n${t.from.options.map((o, i) => `${i + 1}. ${o.string ?? o.desc ?? ''}`).join('\n')}` : '')
  const body = [
    profs && `**Proficiências em Perícias:** ${profs}`,
    b.language_options && `**Idiomas:** ${b.language_options.choose} à sua escolha`,
    '## Características Sugeridas',
    table(b.personality_traits, 'Traços de Personalidade'), table(b.ideals, 'Ideais'), table(b.bonds, 'Vínculos'), table(b.flaws, 'Defeitos'),
  ].filter(Boolean).join('\n\n')
  addPage({ id: `antecedente-${slug(b.name)}`, type: 'antecedente', title: b.name, image: icon, source: SRC_SRD, body, grants })
}
for (const f of ptSrd('Feats')) {
  const en = srd('Feats').find(x => x.index === f.index)
  const pre = (f.prerequisites ?? []).map(p => `${ABIL[p.ability_score?.index] ?? ''} ${p.minimum_score} ou mais`).join(', ')
  const icon = iconFor(FEAT_IC, en?.name)
  addPage({ id: `talento-${slug(f.name)}`, type: 'talento', title: f.name, image: icon, source: SRC_SRD, body: '', grants: [{ ...grant({ name: f.name, text: para(f.desc), en: en?.name, fallback: icon }), list: 'traits' }], feat: { prerequisite: pre, racial: false } })
}

// ---------- magias (SRD) ----------
const spellsEn = srd('Spells')
const spellBySlug = new Map()
const COMPONENT = { V: 'V', S: 'S', M: 'M' }
for (const s of spellsEn) {
  const t = tSpells[s.index] ?? {}
  const title = names.spells?.[s.index] ?? s.name
  const comps = s.components.map(c => COMPONENT[c]).join(', ') + (s.material ? ` (${t.material ?? s.material.replace(/\.$/, '')})` : '')
  const id = `magia-${slug(title)}`
  spellBySlug.set(s.index, id)
  addPage({
    id, type: 'magia', title, image: iconFor(SPELL_IC, s.name), source: SRC_SRD, body: markup(t.desc ?? para(s.desc)),
    spell: {
      level: s.level, school: SCHOOLS[s.school.index] ?? '', castingTime: trTime(s.casting_time), range: trRange(s.range), components: comps,
      duration: trDuration(s.duration), ritual: !!s.ritual, concentration: !!s.concentration,
      classes: (s.classes ?? []).map(c => classIds[c.index]).filter(Boolean), higherLevels: t.higher ?? para(s.higher_level ?? []),
    },
  })
}

// ---------- índice (fora do SRD: nome, livro e dados básicos, sem texto) ----------
const NO_TEXT = src => `Fora do SRD: aqui estão só o nome, os dados básicos e os nomes dos traços. O texto está em ${src || 'seu livro de origem'}: escreva-o no Mestre (Sistemas › D&D 5E, vale para todas as campanhas) ou na campanha; "Colar texto" preenche os traços de uma vez.`
const WIKIDOT = 'https://dnd5e.wikidot.com'
const linkBody = path => `[Ver na dnd5e.wikidot.com](${WIKIDOT}${path})`
/** Página com o resumo das regras (escrito aqui, não o texto do livro). */
const SUMMARY = src => `Fora do SRD: resumo das regras, escrito aqui. O texto completo está em ${src || 'seu livro de origem'}.`
const summaryOf = (src, grants) => (grants.some(g => g.text) ? SUMMARY(src) : NO_TEXT(src))

// ---------- esqueleto dos traços fora do SRD: só nomes e níveis (tracos-indice.json, de coletar-tracos.py) ----------
const tNames = read('tracos-indice.json')
const tNamesPt = opt('pt/indice-tracos.json')
const missingPt = new Set()
const namePt = en => { const k = en.replace(/[\uFFFD\u2019]/g, "'").replace(/\s*\((Optional|UA)\)$/i, '').trim(); if (tNamesPt[k]) return tNamesPt[k]; missingPt.add(k); return k }
// títulos que não são traços (regras, tabelas de sabor, cabeçalhos de lista)
const NOT_TRAIT = /^Restriction\b|Quirks$|^Firearm Properties$|Options$|^Arcane Shots$/i
// traços que são opções de uma escolha (o nome da escolha em inglês)
const RACE_OPTIONS = {
  eladrin: { Autumn: 'Fey Step', Winter: 'Fey Step', Spring: 'Fey Step', Summer: 'Fey Step' },
  shifter: { Beasthide: 'Shifting', Longtooth: 'Shifting', Swiftstride: 'Shifting', Wildhunt: 'Shifting' },
  kobold: { Craftiness: 'Kobold Legacy', Defiance: 'Kobold Legacy', 'Draconic Sorcery': 'Kobold Legacy' },
  hobgoblin: { Hospitality: 'Fey Gift', Passage: 'Fey Gift', Spite: 'Fey Gift' },
  aasimar: { 'Necrotic Shroud': 'Celestial Revelation', 'Radiant Consumption': 'Celestial Revelation', 'Radiant Soul': 'Celestial Revelation' },
}
// níveis que a página do wikidot não diz no texto
const FIXED_LEVELS = { 'barbarian:giant': [3, 3, 6, 10, 14] }
const BG_FIX = { sailor: "Ship's Passage", 'guild-artisan': 'Guild Membership', fisher: 'Harvest the Water', inheritor: 'Inheritance', ruined: 'Still Standing', rewarded: "Fortune's Favor", 'planar-philosopher': 'Conviction', 'dimir-operative': 'False Identity' }
function skeletonRace(slugEn, icon) {
  const opts = RACE_OPTIONS[slugEn] ?? {}
  return (tNames.races[slugEn] ?? []).filter(x => !NOT_TRAIT.test(x.n)).map(x =>
    grant({ name: namePt(x.n), text: resumoOf(`races:${slugEn}`, x.n), en: x.n, fallback: icon, option: opts[x.n] ? namePt(opts[x.n]) : '' }))
}
function skeletonLeveled(list, key, icon, rkey = key) {
  const items = (list ?? []).filter(x => !NOT_TRAIT.test(x.n))
  const fixed = FIXED_LEVELS[key]
  const first = Math.min(...items.map(x => x.lv).filter(Boolean), 20)
  let prev = first === 20 ? 1 : first
  return items.map((x, i) => {
    const lv = fixed?.[i] ?? x.lv ?? prev
    prev = lv
    return grant({ name: namePt(x.n), text: resumoOf(rkey, x.n), en: x.n, level: lv, fallback: icon })
  })
}
const optionGrants = (list, choiceEn, level, icon, rkey = '') => (list ?? []).filter(x => !NOT_TRAIT.test(x.n)).map(x =>
  grant({ name: namePt(x.n.replace(/\s*\(UA\)$/, '')), text: rkey ? resumoOf(rkey, x.n) : '', en: x.n, level, option: namePt(choiceEn), fallback: icon }))
const official = src => !!src && !/Unearthed Arcana|Homebrew|\(UA\)/i.test(src)
// material de terceiros, homebrew (HB), UA e entradas que não são páginas de opção
const THIRD_PARTY = /Tal'Dorei Campaign Setting Reborn|Runeterra|Exploring Eberron/i
const NOT_OPTIONS = new Set(['eldritch-invocations', 'optional-features'])
const okEntry = e => official(e.src) && !THIRD_PARTY.test(e.src) && !/\((HB|UA)\)/.test(e.n) && !/-ua$/.test(e.slug) && !NOT_OPTIONS.has(e.slug)
// o índice não trouxe o livro das subclasses de mago
const WIZARD_SRC = { abjuration: "Player's Handbook", conjuration: "Player's Handbook", divination: "Player's Handbook", enchantment: "Player's Handbook", evocation: "Player's Handbook", illusion: "Player's Handbook", necromancy: "Player's Handbook", transmutation: "Player's Handbook", bladesinging: "Tasha's Cauldron of Everything", 'order-of-scribes': "Tasha's Cauldron of Everything", 'war-magic': "Xanathar's Guide to Everything", chronurgy: "Explorer's Guide to Wildemount", graviturgy: "Explorer's Guide to Wildemount" }
for (const x of indice.subclasses ?? []) if (x.cls === 'wizard' && !x.src && WIZARD_SRC[x.slug]) x.src = WIZARD_SRC[x.slug]
const prereqPt = t => tPrereq[t] ?? t.replace(/(\w+) 13 or higher/, (_, a) => `${{ Strength: 'Força', Dexterity: 'Destreza', Constitution: 'Constituição', Intelligence: 'Inteligência', Wisdom: 'Sabedoria', Charisma: 'Carisma' }[a] ?? a} 13 ou mais`)
const tr = (kind, slugEn, en) => tIndex[kind]?.[slugEn] ?? en
const has = id => !!pages[id]
// classes fora do SRD (Artífice) para as listas de magias e subclasses
const EXTRA_CLASSES = { artificer: 'Artífice' }
for (const [en, pt] of Object.entries(EXTRA_CLASSES)) {
  const id = slug(pt); classIds[en] = id
  if (has(id)) continue
  const icon = classIcon('Artificer')
  const grants = [...skeletonLeveled(tNames.classes[en], en, icon, `classes:${en}`), ...optionGrants((tNames.subclasses[`${en}:infusions`] ?? []).filter(x => !/\(UA\)/.test(x.n)), 'Infuse Item', 2, icon, `classes:${en}:infusions`)]
  addPage({ id, type: 'classe', title: pt, image: icon, source: "Tasha's Cauldron of Everything", summary: summaryOf("Tasha's Cauldron of Everything", grants), body: linkBody(`/${en}`), grants, cls: { hitDie: 8, primary: 'Inteligência', saves: ['con', 'int'] } })
}
const CLASS_BY_EN = Object.fromEntries(Object.entries(classIds).map(([en, id]) => [en.replace(/-/g, ' '), id]))
const SRD_SPELL_ALIAS = { 'melfs-acid-arrow': 'acid-arrow', 'bigbys-hand': 'arcane-hand', 'mordenkainens-sword': 'arcane-sword', 'nystuls-magic-aura': 'arcanists-magic-aura', 'evards-black-tentacles': 'black-tentacles', 'mordenkainens-faithful-hound': 'faithful-hound', 'tensers-floating-disk': 'floating-disk', 'otilukes-freezing-sphere': 'freezing-sphere', 'tashas-hideous-laughter': 'hideous-laughter', 'drawmijs-instant-summons': 'instant-summons', 'ottos-irresistible-dance': 'irresistible-dance', 'mordenkainens-magnificent-mansion': 'magnificent-mansion', 'mordenkainens-private-sanctum': 'private-sanctum', 'otilukes-resilient-sphere': 'resilient-sphere', 'leomunds-secret-chest': 'secret-chest', 'rarys-telepathic-bond': 'telepathic-bond', 'leomunds-tiny-hut': 'tiny-hut' }
let skipped = 0
for (const s of indice.spells ?? []) {
  const srdIdx = SRD_SPELL_ALIAS[s.slug] ?? s.slug
  if (spellBySlug.has(srdIdx)) continue
  if (!okEntry(s)) { skipped++; continue }
  const title = tr('spells', s.slug, s.n)
  const id = `magia-${slug(title)}`
  if (has(id)) continue
  const comps = s.comp.replace(/\s+/g, ' ')
  const ritual = / R$/.test(s.time)
  const lists = s.lists.split(',').map(x => x.replace(/\(.*?\)/g, '').trim().toLowerCase()).map(x => CLASS_BY_EN[x]).filter(Boolean)
  addPage({
    id, type: 'magia', title, image: iconFor(SPELL_IC, s.n), source: s.src, summary: rSpells[s.slug] ? SUMMARY(s.src) : NO_TEXT(s.src),
    body: rSpells[s.slug] ? `${rSpells[s.slug].d}\n\n${linkBody(`/spell:${s.slug}`)}` : linkBody(`/spell:${s.slug}`),
    spell: { level: s.lv, school: SCHOOLS[s.school.split(' ')[0].toLowerCase()] ?? '', castingTime: trTime(s.time.replace(/ R$/, '')), range: trRange(s.range), components: comps,
      duration: trDuration(s.dur), ritual, concentration: /concentration/i.test(s.dur), classes: [...new Set(lists)], higherLevels: rSpells[s.slug]?.h ?? '' },
  })
}
const RACE_PT = tIndex.races ?? {}
// as páginas de raça do wikidot têm várias versões (livros diferentes): sem fonte única, "Vários livros"
const raceSrc = src => (src && official(src) ? src : 'Vários livros')
for (const r of indice.races ?? []) {
  if (Object.keys(RACE_EN).includes(r.slug)) continue
  const title = RACE_PT[r.slug] ?? r.n.replace(/\s*\([A-Z]+\)$/, '')
  const genasi = r.slug.startsWith('genasi-')
  if (genasi && !has('genasi')) addPage({ id: 'genasi', type: 'raca', title: 'Genasi', image: raceIcon('Genasi'), source: 'Vários livros', summary: NO_TEXT('Vários livros'), body: linkBody('/lineage:genasi'), grants: [] })
  const id = slug(title)
  if (has(id)) continue
  const src = raceSrc(r.src)
  const icon = raceIcon(genasi ? 'Genasi' : r.n)
  const grants = skeletonRace(r.slug, icon)
  addPage({ id, type: genasi ? 'subraca' : 'raca', parent: genasi ? 'genasi' : null, title, image: icon, source: src, summary: summaryOf(src, grants), body: linkBody(`/lineage:${r.slug}`), grants })
}
const SRD_BG = new Set(['acolyte']), SRD_FEAT = new Set(['grappler'])
for (const b of indice.backgrounds ?? []) {
  if (SRD_BG.has(b.slug) || !okEntry(b)) { if (!okEntry(b)) skipped++; continue }
  const title = tr('backgrounds', b.slug, b.n.replace(/^Background:\s*/, ''))
  const id = `antecedente-${slug(title)}`
  if (has(id)) continue
  const icon = bgIcon(b.n.replace(/^Background:\s*/, ''))
  const feat = BG_FIX[b.slug] ?? tNames.backgrounds[b.slug]
  const bgText = (feat && resumoOf(`backgrounds:${b.slug}`, feat)) || resumoOf(`backgrounds:${b.slug}`, '_')
  const grants = feat ? [grant({ name: namePt(feat), text: bgText, en: feat, fallback: icon })]
    : bgText ? [grant({ name: title, text: bgText, en: title, fallback: icon })] : []
  addPage({ id, type: 'antecedente', title, image: icon, source: b.src, summary: summaryOf(b.src, grants), body: linkBody(`/background:${b.slug}`), grants })
}
const RACE_WORDS = /dwarf|elf|halfling|human|dragonborn|gnome|half-elf|half-orc|tiefling|orc|kobold|goblin|aasimar|tabaxi|firbolg|goliath|genasi|lizardfolk|triton|yuan|tortle|kenku|aarakocra|bugbear|hobgoblin|gith|changeling|shifter|warforged|kalashtar|centaur|minotaur|satyr|fairy|harengon|owlin/i
for (const f of indice.feats ?? []) {
  if (SRD_FEAT.has(f.slug) || !okEntry(f)) { if (!okEntry(f)) skipped++; continue }
  const title = tr('feats', f.slug, f.n)
  const id = `talento-${slug(title)}`
  if (has(id)) continue
  const icon = iconFor(FEAT_IC, f.n)
  const grants = [{ ...grant({ name: title, text: resumoOf(`feats:${f.slug}`, '_'), en: f.n, fallback: icon }), list: 'traits' }]
  addPage({ id, type: 'talento', title, image: icon, source: f.src, summary: summaryOf(f.src, grants), body: linkBody(`/feat:${f.slug}`), grants, feat: { prerequisite: prereqPt(f.prereq), racial: RACE_WORDS.test(f.prereq) } })
}
const SRD_SUB = new Set(Object.keys(names.subclasses ?? {}))
for (const s of indice.subclasses ?? []) {
  const cid = classIds[s.cls]
  if (!cid || !okEntry(s)) { if (!okEntry(s)) skipped++; continue }
  const title = tr('subclasses', `${s.cls}:${s.slug}`, s.n.replace(/^[\w ]+:\s*/, ''))
  if (SRD_SUB.has(s.slug) || [...SRD_SUB].some(k => slug(s.n).includes(k) && subclassesEn.find(x => x.index === k)?.class.index === s.cls)) continue
  const id = `${cid}-${slug(title)}`
  if (has(id)) continue
  const clsEn = classesEn.find(c => c.index === s.cls)?.name ?? 'Artificer'
  const icon = subclassIcon(clsEn, s.n)
  const key = `${s.cls}:${s.slug}`
  const grants = skeletonLeveled(tNames.subclasses[key], key, icon, `subclasses:${key}`)
  if (key === 'monk:four-elements') grants.push(...optionGrants(tNames.subclasses['monk:four-elements:disciplines'], 'Disciple of the Elements', 3, icon, 'subclasses:monk:four-elements:disciplines'))
  addPage({ id, type: 'subclasse', title, parent: cid, image: icon, source: s.src, summary: summaryOf(s.src, grants), body: linkBody(`/${key}`), grants })
}

// nomes de traços ainda sem tradução (pt/indice-tracos.json): lista para traduzir
fs.writeFileSync(path.join(DIR, 'tracos-sem-traducao.json'), JSON.stringify([...missingPt].sort(), null, 1))

// ---------- arquivo ----------
const campaign = { id: 'dnd5e', name: 'D&D 5E', summary: 'O modelo do sistema: raças, classes, antecedentes, talentos e magias. Texto do SRD 5.1 (CC BY 4.0); o resto só como índice.', sheetStyle: 'classico', system: '', hidden: [], pages, created: NOW, updated: NOW }
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify({ format: 'campanhas', version: 1, campaign }))
const count = t => Object.values(pages).filter(p => p.type === t).length
const translated = { magias: Object.keys(tSpells).length, caracteristicas: Object.keys(tFeatures).length, tracos: Object.keys(tTraits).length }
console.log(`dnd5e.json: ${Object.keys(pages).length} páginas`, Object.fromEntries(['raca', 'subraca', 'classe', 'subclasse', 'antecedente', 'talento', 'magia'].map(t => [t, count(t)])),
  '| traduzidos', translated, '| fora (UA/homebrew):', skipped, '| sem ícone:', Object.values(pages).filter(p => !p.image).length)

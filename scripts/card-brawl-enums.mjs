// Gera src/games/card-brawl/engine/enums.ts a partir de data/constants.json (exportado do Godot).
// Os valores são os mesmos ints do jogo original, então cards.json pode ser lido sem tradução.
//   node scripts/card-brawl-enums.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const base = 'src/games/card-brawl/'
const k = JSON.parse(readFileSync(base + 'data/constants.json', 'utf8'))
const E = k.GameEnums
const ENUMS = ['CardType', 'Collection', 'Rarity', 'Element', 'CreatureClass', 'Alignment', 'CreatureType', 'Size',
  'ClassEffect', 'TriggerType', 'TargetShape', 'TargetSide', 'TargetFilter', 'EffectKind', 'StatusId', 'MatchPhase', 'ActionType']

let out = '// GERADO por scripts/card-brawl-enums.mjs a partir de data/constants.json. Não edite à mão.\n\n'
for (const name of ENUMS) {
  const table = E[name]
  if (!table) throw new Error('enum ausente: ' + name)
  out += `export const ${name} = {\n`
  for (const [key, value] of Object.entries(table)) out += `  ${key}: ${value},\n`
  out += `} as const\nexport type ${name} = (typeof ${name})[keyof typeof ${name}]\n\n`
}
// Tabelas de rótulos (PT-BR) usadas na interface: chave numérica → texto
for (const [name, value] of Object.entries(E)) {
  if (!name.endsWith('_LABELS') && !name.endsWith('_DESCRIPTIONS')) continue
  out += `export const ${name}: Record<number, string> = ${JSON.stringify(value)}\n`
}
out += `\nexport const SIZE_ORDER: Record<number, number> = ${JSON.stringify(E.SIZE_ORDER)}\n`
out += `export const ELEMENT_STATUS_LADDER: Record<number, number[]> = ${JSON.stringify(E.ELEMENT_STATUS_LADDER)}\n`
out += `export const COLLECTION_BY_ELEMENT: Record<number, number> = ${JSON.stringify(E.COLLECTION_BY_ELEMENT)}\n`
writeFileSync(base + 'engine/enums.ts', out)
console.log('enums.ts:', ENUMS.length, 'enums')

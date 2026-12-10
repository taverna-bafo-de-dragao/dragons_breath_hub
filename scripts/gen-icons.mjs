// Gera src/core/icons.js com os ícones de todos os sistemas do HUB:
//  - Projeto: Vanguarda: "Projeto Vanguarda - Relacao de Icones.csv" (também vira TERMS, a relação por seção);
//  - Desolação: src/systems/desolation/icons.json;
//  - qualquer nome de ícone MDI citado no código dos componentes e sistemas.
// Uso: node scripts/gen-icons.mjs
// Importa só os ícones usados (MDI e Font Awesome), para o bundle ficar enxuto.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as mdi from '@mdi/js'
import * as fa from '@fortawesome/free-solid-svg-icons'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const csvPath = path.resolve(root, '../dragons_breath_lore/systems/vanguard/docs/Projeto Vanguarda - Relacao de Icones.csv')
const rows = fs.readFileSync(csvPath, 'utf8').replace(/^﻿/, '').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split(';'))

const camel = (prefix, name) => prefix + name.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join('')
const used = new Set()
const terms = {}
for (const [secao, termo, icone, , cor] of rows) {
  if (!icone) continue
  let names = [icone]
  if (icone.includes('…')) names = Array.from({ length: 10 }, (_, i) => `numeric-${i}-circle`)
  names.forEach(n => used.add(n))
  ;(terms[secao] ||= {})[termo] = { i: icone.includes('…') ? 'numeric-N-circle' : icone, ...(cor && cor.startsWith('#') ? { c: cor } : cor ? { c: 'tipo' } : {}) }
}
// ícones extras usados pela interface (fora da relação)
for (const n of ['alphabet-greek', 'sigma', 'flash', 'check', 'clipboard-list', 'dice-d10', 'medal', 'card-account-details']) used.add(n)

// Desolação: relação própria em JSON
const deso = JSON.parse(fs.readFileSync(path.join(root, 'src/systems/desolation/icons.json'), 'utf8'))
for (const group of ['chapters', 'archetypes', 'headings', 'perks']) for (const n of Object.values(deso[group])) used.add(n)
for (const n of deso.extra) used.add(n)

// nomes citados no código ("icon: 'x'", name="x", ['x', ...]): só entram os que existem no MDI
const list = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? list(path.join(d, e.name)) : [path.join(d, e.name)])
const code = list(path.join(root, 'src')).filter(f => /.(vue|js)$/.test(f) && !f.endsWith('icons.js') && !/content/.test(f))
for (const f of code) for (const m of fs.readFileSync(f, 'utf8').matchAll(/['"]([a-z][a-z0-9]*(?:-[a-z0-9]+)+|[a-z]{3,})['"]/g)) if (mdi[camel('mdi', m[1])]) used.add(m[1])

const imports = { mdi: [], fa: [] }
const entries = []
const missing = []
for (const n of [...used].sort()) {
  if (n.startsWith('fa:')) {
    const id = camel('fa', n.slice(3))
    if (!fa[id]) { missing.push(n); continue }
    imports.fa.push(id)
    entries.push(`  '${n}': { w: ${fa[id].icon[0]}, h: ${fa[id].icon[1]}, d: ${id}.icon[4] }`)
  } else {
    const id = camel('mdi', n)
    if (!mdi[id]) { missing.push(n); continue }
    imports.mdi.push(id)
    entries.push(`  '${n}': ${id}`)
  }
}

const out = `// GERADO por scripts/gen-icons.mjs a partir da Relação de Ícones do projeto. Não edite à mão.
// Material Design Icons (Pictogrammers, Apache 2.0) · Font Awesome Free (CC BY 4.0)
import { ${imports.mdi.join(', ')} } from '@mdi/js'
import { ${imports.fa.join(', ')} } from '@fortawesome/free-solid-svg-icons'

export const PATHS = {
${entries.join(',\n')}
}

export const TERMS = ${JSON.stringify(terms, null, 2)}
`
fs.writeFileSync(path.join(root, 'src/core/icons.js'), out)
console.log(`${rows.length} registros, ${used.size} ícones, ${missing.length} ausentes${missing.length ? ': ' + missing.join(', ') : ''}`)

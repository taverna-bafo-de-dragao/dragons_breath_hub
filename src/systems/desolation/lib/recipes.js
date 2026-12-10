// Receitas de fabricação (:::receita Nome) no formato das fichas de poder: uma linha por
// propriedade (Tempo; Alcance, Duração, Ataque, Dano/Cura e CD só quando existem),
// Componentes e Descrição. Gera HTML para o livro (RecipeList) e para as Vantagens da ficha.
import { renderInline } from '../../../core/inline.js'
import { svg } from '../../../core/iconmap.js'

const ICON = {
  Tempo: 'clock-outline', Alcance: 'vector-line', Duração: 'timer-sand-empty',
  Ataque: 'crosshairs-gps', Dano: 'sword', Cura: 'plus-outline', CD: 'comment-check-outline', Componentes: 'package-variant'
}
const up = s => String(s).replace(/^([a-zà-ú])/, c => c.toUpperCase())

export function parseRecipe(node) {
  const f = {}
  let desc = ''
  for (const c of node.children || []) {
    if (c.t === 'ul') for (const it of c.items) { const m = it.md.match(/^\*\*([^*]+?):\*\*\s*(.*)$/); if (m) f[m[1]] = m[2] }
    else if (c.t === 'p') desc += (desc ? ' ' : '') + c.md
  }
  return { name: node.arg, f, desc: up(desc) }
}

const line = (label, value, icon = ICON[label], opts) =>
  value ? `<div class="rc-line"><span class="rc-l">${svg(icon)}${label}</span><span class="rc-v">${renderInline(value, opts)}</span></div>` : ''

export function recipeHtml(node) {
  const { name, f, desc } = parseRecipe(node)
  const alcance = [f['Alcance'], f['Área']].filter(Boolean).join(' · ')
  const ataqueIcon = /dist/i.test(f['Ataque'] || '') ? 'bow-arrow' : /corpo/i.test(f['Ataque'] || '') ? 'sword' : ICON.Ataque
  // CD: só o atributo da receita (a CD fixa, quando não é a da Receita, fica entre parênteses)
  const cd = f['Teste'] ? f['Teste'].replace(/ · CD da Receita$/, '').replace(/ · (CD \d+)$/, ' ($1)') : ''
  return `<article class="recipe">
    <header class="rc-head">${svg('hammer-wrench', { cls: 'mi rc-ic' })}<h4>${name}</h4>${f['Usos'] ? `<span class="rc-usos">${svg('counter')}${f['Usos']}</span>` : ''}</header>
    <div class="rc-lines">
      ${line('Tempo', f['Tempo'])}${line('Alcance', alcance)}${line('Duração', f['Duração'])}${line('Ataque', f['Ataque'], ataqueIcon)}${line('Dano', f['Dano'])}${line('Cura', f['Cura'])}${line('CD', cd)}
    </div>
    ${f['Componentes'] ? `<div class="rc-comp">${svg(ICON.Componentes)}<span class="rc-l">Componentes</span> ${renderInline(up(f['Componentes']), { noTerms: true })}</div>` : ''}
    <p class="rc-desc">${renderInline(desc)}</p>
  </article>`
}

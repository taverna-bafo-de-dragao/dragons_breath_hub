// Livro do Hipotéticos: capítulos (gerados por scripts/hipoteticos-content.mjs), Facções com seus
// Backgrounds (para a grade e a página inicial), mapa do Bostil e índice de busca.
import cap1 from '../content/cap1-regras.js'
import cap2 from '../content/cap2-hipotetico.js'
import cap3 from '../content/cap3-militantes.js'
import cap4 from '../content/cap4-campanha.js'
import cap5 from '../content/cap5-ataques.js'
import cap6 from '../content/cap6-bostil.js'
import cap7 from '../content/cap7-modos.js'
import cap8 from '../content/cap8-poderes.js'
import MAP_ROWS from '../content/bostil-mapa.js'
import { walk } from '../../../core/markdown.js'
import { plainText } from '../../../core/inline.js'
import { createBook } from '../../../core/book.js'

// acentos por capítulo: as cores das três Facções, o verde do dinheiro e o creme do papel (theme.css)
const ACCENT = { regras: 'amarelo', hipotetico: 'vermelho', militantes: 'amarelo', campanha: 'azul', ataques: 'vermelho', bostil: 'verde', modos: 'azul', poderes: 'creme' }

export const book = createBook([cap1, cap2, cap3, cap4, cap5, cap6, cap7, cap8], {
  universe: 'hipoteticos', accents: ACCENT, kinds: { backgrounds: 'Background' }
})
export const { chapters, chapterById } = book

// Facções: páginas do Cap. 3 com cor, Traço/Vício/Base e os 12 Backgrounds
export const factions = chapterById.militantes.pages.filter(p => p.attrs.cor).map(p => {
  const intro = p.blocks.find(b => b.t === 'p')
  const rules = (p.blocks.find(b => b.t === 'ul')?.items || []).map(it => {
    const m = it.md.match(/^\*\*([^*:]+):\*\*\s*(.*)$/)
    return m ? { k: m[1], v: m[2] } : { k: '', v: it.md }
  })
  const backgrounds = []
  walk(p.blocks, (b, ctx) => {
    if (ctx.box?.name !== 'backgrounds') return
    if (b.t === 'h') backgrounds.push({ name: b.text, id: b.id, img: b.attrs.img, d: Number(b.attrs.d), ps: [] })
    else if (b.t === 'p' && backgrounds.length) backgrounds.at(-1).ps.push(b.md)
  })
  for (const bg of backgrounds) {
    const [bonus, talent, roast] = bg.ps
    bg.bonus = bonus; bg.attr = bonus?.replace(/^\+1\s+/, '')
    bg.talent = talent; bg.roast = plainText(roast || '')
    delete bg.ps
  }
  const [lado, nome] = p.title.split(/:\s*/)
  return { id: p.id, title: p.title, lado, nome: nome || p.title, cor: p.attrs.cor, intro: intro ? plainText(intro.md) : '', rules, backgrounds }
})

// Mapa do Bostil: regiões lidas da tabela do Cap. 6; fronteiras do arquivo gerado a partir da tabela do livro
// (que não aparece mais na página)
function tableWith(blocks, first) {
  let found = null
  walk(blocks, b => { if (!found && b.t === 'table' && b.head[0] === first[0] && b.head[1] === first[1]) found = b })
  return found
}
const bostilBlocks = chapterById.bostil.pages[0].blocks
const regTable = tableWith(bostilBlocks, ['Região', 'Territórios'])
export const regions = regTable.rows.map(([nome, terr, urnas, total, regra]) => ({ nome, territorios: Number(terr), urnas: Number(urnas), total: Number(total), regra }))
const urnasDe = Object.fromEntries(regions.map(r => [r.nome, r.urnas]))
export const territories = MAP_ROWS.map(([regiao, t, adj]) => {
  const m = t.match(/^([A-Z]{2})\s+(.*)$/)
  const code = m ? m[1] : 'EX'
  return { code, nome: m ? m[2] : t, regiao, urnas: urnasDe[regiao] ?? 1, adj: /nenhum/i.test(adj) ? [] : adj.split(/\s*,\s*/) }
})

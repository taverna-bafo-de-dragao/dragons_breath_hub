// Livro do Desolação: capítulos, Arquétipos (para grades e atalhos) e índice de busca.
import cap1 from '../content/cap1-regras.js'
import cap2 from '../content/cap2-criacao.js'
import cap3 from '../content/cap3-arquetipos.js'
import cap4 from '../content/cap4-aptidoes.js'
import cap5 from '../content/cap5-sobrevivencia.js'
import cap6 from '../content/cap6-equipamento.js'
import cap8 from '../content/cap8-infectados.js'
import cap10 from '../content/cap10-oficina.js'
import { cidadela, mestre } from '../content/em-breve.js'
import { walk } from '../../../core/markdown.js'
import { plainText } from '../../../core/inline.js'
import { createBook } from '../../../core/book.js'

// acentos por capítulo: tons de ferrugem, sangue, osso e bile (theme.css)
const ACCENT = { regras: 'ferrugem', criacao: 'osso', arquetipos: 'sangue', aptidoes: 'ambar', sobrevivencia: 'bile', equipamento: 'aco', cidadela: 'osso', infectados: 'sangue', mestre: 'ferrugem', oficina: 'ambar' }

export const book = createBook([cap1, cap2, cap3, cap4, cap5, cap6, cidadela, cap8, mestre, cap10], {
  universe: 'desolacao', accents: ACCENT, kinds: { tabs: 'Especialidade', cards: 'Ficha', 'box:criatura': 'Criatura' }
})
export const { chapters, chapterById } = book

// Arquétipos: ficha do topo da página + Especialidades das abas
export const archetypes = chapterById.arquetipos.pages.filter(p => p.attrs.arquetipo).map(p => {
  const ficha = {}
  const box = p.blocks.find(b => b.t === 'box' && b.name === 'ficha')
  for (const bl of box?.children || []) if (bl.t === 'ul') for (const it of bl.items) {
    const m = it.md.match(/^\*\*([^*:]+):\*\*\s*(.*)$/); if (m) ficha[m[1]] = m[2]
  }
  const quote = p.blocks.find(b => b.t === 'p')
  const specs = []
  walk(p.blocks, (b, ctx) => { if (b.t === 'h' && b.level === 3 && ctx.box?.name === 'tabs') specs.push({ name: b.text, id: b.id, img: b.attrs.img }) })
  return { id: p.id, name: p.title, img: p.attrs.img, ficha, quote: quote ? plainText(quote.md).replace(/^"|"$/g, '') : '', specs }
})

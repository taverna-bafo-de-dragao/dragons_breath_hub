// Livro Básico do Projeto: Vanguarda: capítulos, arquétipos, origens, poderes e índice de busca.
import cap1 from '../content/cap1-regras.js'
import cap2 from '../content/cap2-origens.js'
import cap3 from '../content/cap3-arquetipos.js'
import cap3b from '../content/cap3b-controlador-invocador.js'
import cap3c from '../content/cap3c-campeao.js'
import cap3d from '../content/cap3d-guardiao-energia.js'
import cap3e from '../content/cap3e-especialista.js'
import cap3f from '../content/cap3f-sombra-mestre.js'
import cap3g from '../content/cap3g-artista-simbolo-rastreador.js'
import cap4, { powerLevels } from '../content/cap4-poderes.js'
import cap5 from '../content/cap5-criacao.js'
import cap6 from '../content/cap6-equipamento.js'
import { cenario, ameacas, mestre } from '../content/em-breve.js'
import powers from '../content/cap4-poderes-dados.js'
import { walk, slugify } from '../../../core/markdown.js'
import { createBook } from '../../../core/book.js'
import { plainText } from '../../../core/inline.js'

export { powers, powerLevels }

const ACCENT = { regras: 'amarelo', origens: 'azul', arquetipos: 'vermelho', poderes: 'violeta', criacao: 'verde', equipamento: 'ciano', cenario: 'azul', ameacas: 'vermelho', mestre: 'amarelo' }

const raw = [cap1, cap2, { ...cap3, md: [cap3.md, cap3b, cap3c, cap3d, cap3e, cap3f, cap3g].join('\n') }, cap4, cap5, cap6, cenario, ameacas, mestre]

export const book = createBook(raw, { universe: 'vanguarda', accents: ACCENT, kinds: { tabs: 'Especialização', cards: 'Linhagem' } })
export const { chapters, chapterById, resolve, pageHref } = book

// Arquétipos e Origens (para grades e atalhos)
export const archetypes = chapterById.arquetipos.pages.filter(p => p.attrs.arquetipo).map(p => {
  const ficha = {}
  walk(p.blocks, b => {
    if (b.t === 'box' && b.name === 'ficha') for (const bl of b.children) if (bl.t === 'ul') for (const it of bl.items) {
      const m = it.md.match(/^\*\*([^*:]+):\*\*\s*(.*)$/); if (m) ficha[m[1]] = m[2]
    }
  })
  const intro = p.blocks.find(b => b.t === 'p')
  const specs = []
  walk(p.blocks, (b, ctx) => { if (b.t === 'h' && b.level === 3 && ctx.box?.name === 'tabs') specs.push({ name: b.text, id: b.id, img: b.attrs.img }) })
  return { id: p.id, name: p.title, img: p.attrs.img, ficha, intro: intro ? plainText(intro.md) : '', specs }
})

export const origins = chapterById.origens.pages.filter(p => p.attrs.img).map(p => {
  const intro = p.blocks.find(b => b.t === 'p')
  const lineages = []
  walk(p.blocks, (b, ctx) => { if (b.t === 'h' && b.level === 3 && ctx.box?.name === 'cards') lineages.push({ name: b.text, id: b.id }) })
  return { id: p.id, name: p.title, img: p.attrs.img, cor: p.attrs.cor, intro: intro ? plainText(intro.md) : '', lineages }
})

// Poderes entram no índice de busca do livro
for (const p of powers) {
  book.searchIndex.push({ title: p.n, kind: p.lv === 0 ? 'Técnica' : `Poder · NP ${p.lv}`, context: p.cat, href: `/vanguarda/poderes/lista?p=${slugify(p.n)}`, text: plainText(p.e).slice(0, 600), power: true })
}
export const searchIndex = book.searchIndex

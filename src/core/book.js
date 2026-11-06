// Fábrica de livros: transforma os capítulos em Markdown de um universo em páginas navegáveis,
// sumário, resolução de rotas e índice de busca. Cada universo chama createBook com seu conteúdo.
import { parseChapter, tocOf, walk, slugify } from './markdown.js'
import { plainText } from './inline.js'

// raw: [{ id, num, title, short?, subtitle, md, soon? }]
// opts: { universe, accents: {capId: cor}, kinds: { tabs, cards } (rótulo de busca dos blocos) }
export function createBook(raw, { universe, accents = {}, kinds = {} } = {}) {
  const chapters = raw.map(c => {
    const pages = parseChapter(c.md || '').map(p => ({ ...p, toc: tocOf(p.blocks) }))
    return {
      id: c.id, num: c.num, title: c.title, short: c.short || c.title, subtitle: c.subtitle,
      accent: accents[c.id], soon: !!c.soon, pages, single: pages.length === 1 && !pages[0].id
    }
  })
  const chapterById = Object.fromEntries(chapters.map(c => [c.id, c]))

  function sectionExists(page, id) {
    let found = false
    walk(page.blocks, b => { if (b.t === 'h' && b.id === id) found = true })
    return found
  }

  // /:cap/:a?/:b? → { chapter, page, section }
  function resolve(capId, a, b) {
    const chapter = chapterById[capId]
    if (!chapter || !chapter.pages.length) return null
    if (chapter.single) return { chapter, page: chapter.pages[0], section: a || null }
    const page = chapter.pages.find(p => p.id === a)
    if (!page) {
      if (a) for (const p of chapter.pages) if (sectionExists(p, a)) return { chapter, page: p, section: a }
      return { chapter, page: chapter.pages[0], section: null }
    }
    return { chapter, page, section: b || null }
  }

  function pageHref(chapter, page, section) {
    let h = `/${universe}/${chapter.id}`
    if (!chapter.single && page?.id) h += `/${page.id}`
    if (section) h += `/${section}`
    return h
  }

  // uma entrada por título (com o texto até o próximo título)
  const searchIndex = []
  for (const ch of chapters) {
    for (const pg of ch.pages) {
      let cur = pg.id ? { title: pg.title, kind: ch.short, href: pageHref(ch, pg), text: [] } : null
      if (cur) searchIndex.push(cur)
      walk(pg.blocks, (b, ctx) => {
        // blocos com nome próprio (ex.: :::criatura Nome) viram entradas de busca quando o universo pede
        if (b.t === 'box' && b.arg && kinds['box:' + b.name]) {
          cur = { title: b.arg, kind: kinds['box:' + b.name], context: pg.title || ch.title, href: pageHref(ch, pg, slugify(b.arg)), text: [] }
          searchIndex.push(cur)
        } else if (b.t === 'h') {
          const kind = (ctx.box && kinds[ctx.box.name]) || ch.short
          cur = { title: b.text, kind, context: pg.title || ch.title, href: pageHref(ch, pg, b.id), text: [] }
          searchIndex.push(cur)
        } else if (cur) {
          if (b.t === 'p') cur.text.push(plainText(b.md))
          else if (b.t === 'ul' || b.t === 'ol') for (const it of b.items) cur.text.push(plainText(it.md))
          else if (b.t === 'table') for (const r of b.rows) cur.text.push(r.map(plainText).join(' · '))
        }
      })
    }
  }
  for (const e of searchIndex) e.text = e.text.join(' ').slice(0, 1200)

  return { universe, chapters, chapterById, resolve, pageHref, searchIndex }
}

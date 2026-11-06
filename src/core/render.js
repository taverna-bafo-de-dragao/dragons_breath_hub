// Converte a árvore de blocos em nós prontos para os componentes:
// gera o HTML inline, controla o glossário por seção e o nível de cada característica.
import { renderInline, stackProps } from './inline.js'
import { svg, headingIconInfo } from './iconmap.js'

export function renderTree(blocks, ctx = { seen: new Set() }, scope = { lvl: null }) {
  const out = []
  for (const b of blocks) {
    if (b.t === 'h') {
      if (b.level <= 2) { ctx.seen = new Set(); scope.lvl = null }
      else scope.lvl = b.lvl
      const hi = b.level >= 2 ? headingIconInfo(b.text) : null
      const ic = hi?.icon || null
      // títulos nunca mostram o ícone de dado (noDice); o ícone do título pode vir colorido
      out.push({ ...b, icon: ic, iconHtml: ic ? svg(ic, { cls: 'mi h-ic', color: hi.color }) : '', html: renderInline(b.text, { plain: true, noDice: true }), chHtml: b.ch ? renderInline(`{ch ${b.ch}}`, { plain: true }) : '', lvlEff: b.lvl })
      continue
    }
    if (b.t === 'p') {
      if (b.lvl) scope.lvl = b.lvl
      out.push({ ...b, html: renderInline(b.md, ctx), lvlEff: b.lvl || scope.lvl })
      continue
    }
    if (b.t === 'ul' || b.t === 'ol') {
      out.push({ ...b, lvlEff: scope.lvl, items: b.items.map(it => ({ md: it.md, html: renderInline(it.md, ctx), lvl: lvlFromItem(it.md), sub: it.sub?.map(s => ({ html: renderInline(s.md, ctx) })) })) })
      continue
    }
    if (b.t === 'table') {
      out.push({ ...b, lvlEff: scope.lvl, headHtml: b.head.map(h => renderInline(h, { plain: true })), rowsHtml: b.rows.map(r => r.map(c => stackProps(renderInline(c, { ...ctx, seen: null, noPowers: b.kind === 'progressao' })))) })
      continue
    }
    if (b.t === 'box') {
      const inner = b.name === 'tabs' || b.name === 'cards'
      const childScope = { lvl: inner ? null : scope.lvl }
      out.push({ ...b, lvlEff: scope.lvl, children: renderTree(b.children, ctx, childScope) })
      continue
    }
    out.push({ ...b, lvlEff: scope.lvl })
  }
  return out
}

function lvlFromItem(md) {
  const m = md.match(/^\*\*[^*]*\((\d+)º/)
  return m ? Number(m[1]) : null
}

// Separa os filhos de um bloco (tabs/cards) em grupos iniciados por ###.
export function splitByH3(children) {
  const groups = []
  let cur = null
  for (const c of children) {
    if (c.t === 'h' && c.level === 3) { cur = { head: c, blocks: [] }; groups.push(cur) }
    else if (cur) cur.blocks.push(c)
    else { cur = { head: null, blocks: [c] }; groups.push(cur) }
  }
  return groups
}

export const stripTags = s => String(s).replace(/<[^>]+>/g, '')

// Parser de Markdown do livro: transforma o texto dos capítulos em uma árvore de blocos
// que os componentes Vue renderizam. Suporta as extensões usadas no conteúdo:
//   # Página {#id img=... cor=... arquetipo}   → divide o capítulo em páginas
//   {tabela tipo}                               → marca a tabela seguinte (progressao, filtro, loja...)
//   :::nome argumento ... :::                   → blocos especiais (nota, dica, cards, tabs, widget...)
//   {ch N}                                      → custo em Cargas Heroicas

export function slugify(s) {
  return String(s)
    .replace(/\{ch[^}]*\}/g, '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function parseAttrs(s) {
  const attrs = {}
  for (const part of s.trim().split(/\s+/)) {
    if (!part) continue
    if (part.startsWith('#')) attrs.id = part.slice(1)
    else if (part.includes('=')) { const [k, v] = part.split('='); attrs[k] = v }
    else attrs[part] = true
  }
  return attrs
}

export function levelOf(text) {
  const m = String(text).match(/\((\d+)º/)
  return m ? Number(m[1]) : null
}

function parseHeading(line) {
  const m = line.match(/^(#{1,4})\s+(.*)$/)
  let text = m[2].trim()
  let attrs = {}
  let ch = null
  const am = text.match(/\s*\{(?!ch\b)([^}]*)\}\s*$/)
  if (am) { attrs = parseAttrs(am[1]); text = text.slice(0, am.index).trim() }
  const cm = text.match(/\s*\{ch\s*([^}]*)\}\s*$/)
  if (cm) { ch = cm[1].trim() || '·'; text = text.slice(0, cm.index).trim() }
  return { t: 'h', level: m[1].length, text, id: attrs.id || slugify(text), attrs, ch, lvl: levelOf(text) }
}

const isTableLine = l => /^\s*\|/.test(l)
const isListLine = l => /^\s*(- |\d+\. )/.test(l)

function splitRow(l) {
  const s = l.trim().replace(/^\|/, '').replace(/\|$/, '')
  return s.split('|').map(c => c.trim())
}

export function parseBlocks(src) {
  const lines = Array.isArray(src) ? src : String(src).replace(/\r/g, '').split('\n')
  const out = []
  let i = 0
  let pendingKind = null
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }

    // blocos ::: (com aninhamento)
    const open = line.match(/^:::(\w+)\s*(.*)$/)
    if (open) {
      let depth = 1; const inner = []; i++
      while (i < lines.length) {
        const l = lines[i]
        if (/^:::\w/.test(l)) depth++
        else if (/^:::\s*$/.test(l)) { depth--; if (depth === 0) { i++; break } }
        inner.push(l); i++
      }
      const name = open[1]; const arg = open[2].trim()
      if (name === 'widget') out.push({ t: 'widget', name: arg })
      else out.push({ t: 'box', name, arg, children: parseBlocks(inner) })
      continue
    }

    const dir = line.match(/^\{tabela\s+(\w+)\}\s*$/)
    if (dir) { pendingKind = dir[1]; i++; continue }

    if (/^#{1,4}\s/.test(line)) { out.push(parseHeading(line)); i++; continue }

    if (isTableLine(line)) {
      const rows = []
      while (i < lines.length && isTableLine(lines[i])) { rows.push(lines[i]); i++ }
      const head = splitRow(rows[0])
      const body = rows.slice(1).filter(r => !/^\s*\|\s*:?-{2,}/.test(r)).map(splitRow)
      out.push({ t: 'table', kind: pendingKind, head, rows: body })
      pendingKind = null
      continue
    }

    if (isListLine(line)) {
      const ordered = /^\s*\d+\. /.test(line)
      const items = []
      while (i < lines.length && isListLine(lines[i])) {
        const l = lines[i]
        const indent = l.match(/^\s*/)[0].length
        const text = l.replace(/^\s*(- |\d+\. )/, '')
        if (indent >= 2 && items.length) {
          const parent = items[items.length - 1]
          ;(parent.sub ||= []).push({ md: text })
        } else items.push({ md: text })
        i++
      }
      out.push({ t: ordered ? 'ol' : 'ul', items })
      continue
    }

    // parágrafo
    const buf = []
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|:::|\{tabela)/.test(lines[i]) && !isTableLine(lines[i]) && !isListLine(lines[i])) {
      buf.push(lines[i].trim()); i++
    }
    out.push({ t: 'p', md: buf.join(' '), lvl: levelOf((buf[0] || '').match(/^\*\*([^*]+)\*\*/)?.[1] || '') })
  }
  return out
}

// Divide o capítulo em páginas pelos títulos de nível 1.
export function parseChapter(md) {
  const blocks = parseBlocks(md)
  const pages = []
  let cur = null
  for (const b of blocks) {
    if (b.t === 'h' && b.level === 1) {
      cur = { id: b.id, title: b.text, attrs: b.attrs, blocks: [] }
      pages.push(cur)
    } else {
      if (!cur) { cur = { id: null, title: null, attrs: {}, blocks: [] }; pages.push(cur) }
      cur.blocks.push(b)
    }
  }
  return pages
}

// Coleta os títulos navegáveis de uma página (h2/h3 fora de blocos especiais).
export function tocOf(blocks) {
  const toc = []
  for (const b of blocks) {
    if (b.t === 'h' && (b.level === 2 || b.level === 3)) toc.push({ id: b.id, text: b.text, level: b.level })
  }
  return toc
}

// Percorre todos os blocos (inclusive aninhados), útil para busca.
export function walk(blocks, fn, ctx = {}) {
  for (const b of blocks) {
    fn(b, ctx)
    if (b.t === 'box') walk(b.children, fn, { ...ctx, box: b })
  }
}

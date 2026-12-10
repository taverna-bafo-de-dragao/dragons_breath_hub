// Campanhas: markdown das páginas, com escape de HTML e referências internas no estilo wiki.
//   [[id]]  [[Título da página]]  [[id|texto do link]]
// Suporta: # a ####, parágrafos, listas (- e 1.), citação (>), linha (---), **negrito**, *itálico*,
// `código` e [texto](https://…), e as marcações de dano e cura do bg3.wiki ({{damage info|1d8|Fire}},
// ver damageinfo.ts). Usado pelo gerenciador (prévia) e pela Wiki dos jogadores.
import { slugify } from './model'
import { replaceTemplates } from './damageinfo'
import type { Campaign, Page } from './types'

const esc = (s: string) => s.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!))

const REF = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g

/** Acha a página de uma referência: pelo id ou pelo título (sem acento, sem caixa). */
export function findRef(c: Campaign, target: string): Page | null {
  const t = target.trim()
  if (c.pages[t]) return c.pages[t]
  const slug = slugify(t)
  if (c.pages[slug]) return c.pages[slug]
  return Object.values(c.pages).find(p => slugify(p.title) === slug) ?? null
}

/** Os alvos de [[…]] num texto (como escritos). */
export const wikiRefs = (text: string): string[] => [...text.matchAll(REF)].map(m => m[1].trim())

/** Todo o texto livre da página: o corpo e as habilidades da ficha. */
export function textOf(p: Page): string {
  if (!p.sheet) return p.body
  // todas as fichas do personagem (a primeira e as outras)
  const texts = [p.sheet, ...(p.sheets ?? [])].flatMap(s => [s.legendaryIntro, ...[...s.traits, ...s.actions, ...s.bonusActions, ...s.reactions, ...s.legendary].map(f => f.text)])
  return [p.body, ...texts].join('\n')
}

/** Páginas que citam `id` no texto com [[…]] (corpo ou ficha). */
export function mentionsOf(c: Campaign, id: string): Page[] {
  return Object.values(c.pages).filter(p => p.id !== id && wikiRefs(textOf(p)).some(r => findRef(c, r)?.id === id))
}

export type HrefOf = (page: Page) => string

function inline(src: string, c: Campaign, href: HrefOf): string {
  // referências e links viram marcadores antes do escape, para não escapar o HTML que geramos
  const tokens: string[] = []
  const keep = (html: string) => `\u0000${tokens.push(html) - 1}\u0000`
  let s = replaceTemplates(src, keep)
  s = s.replace(REF, (_, target: string, text?: string) => {
    const p = findRef(c, target)
    const label = esc((text ?? (p ? p.title : target)).trim())
    // href vazio: a página existe mas não tem link aqui (as de regras, ocultas na Wiki dos jogadores)
    const to = p ? href(p) : ''
    return keep(p ? (to ? `<a class="hs-ref" href="${esc(to)}">${label}</a>` : `<span class="hs-ref">${label}</span>`) : `<span class="hs-ref hs-missing" title="Página não encontrada">${label}</span>`)
  })
  s = s.replace(/`([^`]+)`/g, (_, code: string) => keep(`<code>${esc(code)}</code>`))
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, text: string, url: string) => keep(`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`))
  s = esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
  return s.replace(/\u0000(\d+)\u0000/g, (_, i: string) => tokens[Number(i)])
}

/** Uma linha de markdown (negrito, itálico, código, links, [[…]]) → HTML seguro. */
export const renderInline = (src: string, c: Campaign, href: HrefOf): string => inline(src, c, href)

/** Markdown → HTML seguro (todo texto do usuário é escapado). */
export function renderMarkdown(src: string, c: Campaign, href: HrefOf): string {
  const lines = src.replace(/\r/g, '').split('\n')
  const out: string[] = []
  let i = 0
  const para: string[] = []
  const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(' '), c, href)}</p>`); para.length = 0 } }
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { flush(); i++; continue }
    const h = line.match(/^(#{1,4})\s+(.*)$/)
    if (h) { flush(); const n = h[1].length + 1; out.push(`<h${n}>${inline(h[2], c, href)}</h${n}>`); i++; continue }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) { flush(); out.push('<hr>'); i++; continue }
    if (/^\s*>/.test(line)) {
      flush()
      const q: string[] = []
      while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ''))
      out.push(`<blockquote>${renderMarkdown(q.join('\n'), c, href)}</blockquote>`)
      continue
    }
    // Tabela: | a | b | seguida de |---|---|
    if (/^\s*\|.*\|\s*$/.test(line) && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1] ?? '')) {
      flush()
      // o | dentro de [[id|texto]] não separa colunas
      const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split(/\|(?![^[]*\]\])/).map(x => inline(x.trim(), c, href))
      const head = cells(line)
      i += 2
      const rows: string[][] = []
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]))
      out.push(`<div class="hs-md-table"><table><thead><tr>${head.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)
      continue
    }
    const list = line.match(/^\s*(-|\*|\d+\.)\s+/)
    if (list) {
      flush()
      const ordered = /\d/.test(list[1])
      const items: string[] = []
      while (i < lines.length && /^\s*(-|\*|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*(-|\*|\d+\.)\s+/, ''))
      const tag = ordered ? 'ol' : 'ul'
      out.push(`<${tag}>${items.map(it => `<li>${inline(it, c, href)}</li>`).join('')}</${tag}>`)
      continue
    }
    para.push(line.trim())
    i++
  }
  flush()
  return out.join('\n')
}

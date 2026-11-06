// Renderização inline: Markdown simples → HTML, com enriquecimento interativo.
// Dados roláveis valem para todo universo; links de poderes, condições e termos
// com ícone vêm da configuração `inline` do universo ativo (veja universes/*/lib/terms.js).
import { svg } from './iconmap.js'
import { U, active, getUniverse } from './universe.js'
import { slugify } from './markdown.js'

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const DICE_RE = /(?<![\p{L}\p{N}])(\d*)d(4|6|8|10|12|20|100)((?:\s*[+−-]\s*\d+(?![\d,]|\s*d\d|\s*×))?)(?![\p{L}\p{N}])/gu

export function chBadge(v) {
  const val = v == null || v === '' || v === '·' ? '' : v
  return `<span class="ch" title="Carga Heroica${val ? ': custo ' + esc(val) : ''}">${svg('flash', { cls: 'mi' })}${val ? `<b>${esc(val)}</b>` : ''}</span>`
}

// Links internos do conteúdo (#/regras/...) ganham o prefixo do universo ativo.
function localHref(h) {
  if (!h.startsWith('#/')) return h
  const first = h.slice(2).split(/[/?#]/)[0]
  if (!active.id || getUniverse(first)) return h
  return `#/${active.id}${h.slice(1)}`
}

// Markdown inline básico.
function basic(md) {
  let s = esc(md)
  s = s.replace(/\{ch(?:\s+([^}]*))?\}/g, (_, v) => chBadge(v && v.trim()))
  // ícone avulso: {i:nome-do-icone} ou, com cor, {i:nome-do-icone#rrggbb} (sem "|", que quebraria tabelas)
  s = s.replace(/\{i:([a-z0-9-]+)(#[0-9a-fA-F]{3,8})?\}/g, (_, n, color) => `<span class="ic-inline">${svg(n, { color })}</span>`)
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, h) => {
    const ext = /^https?:/.test(h)
    return `<a href="${localHref(h)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`
  })
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
  return s
}

// Aplica fn apenas aos trechos de texto fora de <a>, <strong>, <button> e spans interativos.
function mapText(html, fn, { skipStrong = true } = {}) {
  const parts = html.split(/(<[^>]+>)/)
  const stack = []
  let skip = 0
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]
    if (!p) continue
    if (p[0] === '<') {
      const m = p.match(/^<(\/?)(\w+)/)
      if (!m || p.endsWith('/>')) continue
      if (m[1]) { if (stack.pop()) skip--; continue }
      const tag = m[2].toLowerCase()
      const skippable = tag === 'a' || tag === 'button' || tag === 'svg' || (skipStrong && tag === 'strong') ||
        (tag === 'span' && /class="(ch|cond|gl|ti)/.test(p))
      stack.push(skippable)
      if (skippable) skip++
      continue
    }
    if (skip === 0) parts[i] = fn(p)
  }
  return parts.join('')
}

export function renderInline(md, ctx = {}) {
  if (!md) return ''
  let html = basic(md)
  const cfg = U()?.inline
  // marcadores próprios do universo (ex.: {$5} → custo em Orçamento): [{ re, fn }]
  if (cfg?.tokens) for (const tk of cfg.tokens) html = html.replace(tk.re, tk.fn)
  // dados (o universo pode trocar "d6" pelo ícone do dado: inline.diceIcons); títulos pedem noDice
  if (!ctx.noDice) html = mapText(html, t => t.replace(DICE_RE, (m, n, f, mod) => {
    const expr = `${n || 1}d${f}${(mod || '').replace(/\s+/g, '').replace('−', '-')}`
    return `<button type="button" class="dice" data-roll="${expr}" title="Rolar ${expr}">${cfg?.diceIcons ? cfg.diceIcons(m) : m}</button>`
  }), { skipStrong: false })
  // símbolos que viram ícone (ex.: ◘ das Marcas), mesmo onde os termos estão desligados
  if (cfg?.symbols) html = mapText(html, t => t.replace(cfg.symbols.re, ch => {
    const [icon, title, color] = cfg.symbols.map[ch]
    return '<span class="sym" title="' + title + '">' + svg(icon, { color }) + '</span>'
  }), { skipStrong: false })
  if (ctx.plain || !cfg) return html
  // poderes
  if (cfg.powerRe && !ctx.noPowers) {
    html = mapText(html, t => t.replace(cfg.powerRe, m => {
      if (ctx.selfPower && m === ctx.selfPower) return m
      const slug = slugify(m)
      return `<a class="pw" href="${cfg.powerHref(slug)}" data-pw="${slug}">${m}</a>`
    }))
  }
  // condições
  if (cfg.conditionRe) {
    html = mapText(html, t => t.replace(cfg.conditionRe, m => {
      const k = cfg.conditionKey(m)
      return k ? `<span class="cond" data-c="${k}">${m}</span>` : m
    }))
  }
  // termos de regra: ícone + destaque, com tooltip do glossário quando houver
  if (cfg.terms && !ctx.noTerms) {
    html = mapText(html, t => termPass(t, cfg.terms))
    // termo inteiro em negrito (**Ação**, **Descanso Longo.**) também ganha o ícone
    html = html.replace(/<strong>([^<]+)<\/strong>/g, (m, inner) => {
      const core = inner.replace(/[.:,;]+$/, '')
      const r = termPass(core, cfg.terms)
      return /^<span class="ti[^>]*><svg[\s\S]*?<\/svg>[^<]*<\/span>$/.test(r) ? `<strong>${r}${inner.slice(core.length)}</strong>` : m
    })
  }
  return html
}

// ---------- termos com ícone ----------
// defs: [[regex, m => ({ icon, g, color, cls })], ...] → regex única com um grupo por termo
export function compileTerms(defs) {
  return { defs, re: new RegExp('(?<![\\p{L}\\p{N}])(?:' + defs.map(([r]) => `(${r})`).join('|') + ')(?![\\p{L}\\p{N}])', 'gu') }
}

// Termo destacado sempre com Iniciais Maiúsculas: "dano de ácido" → "Dano de Ácido"
const SMALL = new Set(['de', 'da', 'do', 'das', 'dos', 'a', 'à', 'ao', 'o', 'e', 'em', 'na', 'no', 'contra', 'com', 'por'])
export const titleTerm = s => s.split(' ').map((w, i) => i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ')

function termPass(t, { defs, re }) {
  return t.replace(re, (m, ...groups) => {
    const i = groups.findIndex((g, k) => k < defs.length && g !== undefined)
    if (i < 0) return m
    const r = defs[i][1](m)
    if (!r) return m
    const ic = r.icon ? svg(r.icon, { color: r.color }) : ''
    const style = r.color ? ` style="color:${r.color}"` : ''
    return `<span class="ti${r.cls ? ' ' + r.cls : ''}"${r.g ? ` data-g="${r.g}"` : ''}${style}>${ic}${r.html ?? titleTerm(m)}</span>`
  })
}

// Em células de tabela, uma lista de propriedades (+Recuo, −−Alcance...) fica uma por linha.
export const stackProps = html => html.replace(/(<\/span>), (?=<span class="ti[^"]*\bprop\b)/g, '$1<br>')

export function plainText(md) {
  return String(md || '')
    .replace(/\{ch(?:\s+([^}]*))?\}/g, (_, v) => v ? `(Carga Heroica ${v})` : '')
    .replace(/\{i:[^}]+\}\s*/g, '')
    .replace(/\{\$(\d+)\}/g, (_, n) => `${n} ${n === '1' ? 'unidade' : 'unidades'} de Orçamento`)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*?([^*]+)\*\*?/g, '$1')
}

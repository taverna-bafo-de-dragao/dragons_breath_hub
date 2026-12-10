// Motor de dados: interpreta expressões como "2d6+3", "1d20-1", "4d6kh3" (mantém os 3 maiores).
export function rollDie(f) {
  if (globalThis.crypto?.getRandomValues) {
    const a = new Uint32Array(1)
    const lim = Math.floor(0x100000000 / f) * f
    let v
    do { crypto.getRandomValues(a); v = a[0] } while (v >= lim)
    return (v % f) + 1
  }
  return Math.floor(Math.random() * f) + 1
}

export function parseExpr(expr) {
  const s = String(expr).toLowerCase().replace(/\s+/g, '').replace(/−/g, '-')
  if (!s) return null
  const terms = s.match(/[+-]?[^+-]+/g)
  if (!terms) return null
  const out = []
  for (const t of terms) {
    const sign = t.startsWith('-') ? -1 : 1
    const body = t.replace(/^[+-]/, '')
    const m = body.match(/^(\d*)d(\d+)(?:(kh|kl)(\d+))?$/)
    if (m) {
      const n = Math.min(Number(m[1] || 1), 100)
      const f = Number(m[2])
      if (!f || f > 1000) return null
      out.push({ type: 'dice', sign, n, f, keep: m[3] ? { mode: m[3], k: Number(m[4]) } : null })
    } else if (/^\d+$/.test(body)) out.push({ type: 'num', sign, v: Number(body) })
    else return null
  }
  return out
}

export function roll(expr, { adv = 0 } = {}) {
  const terms = parseExpr(expr)
  if (!terms) return null
  let total = 0
  const parts = []
  let natural = null
  for (const t of terms) {
    if (t.type === 'num') { total += t.sign * t.v; parts.push({ label: String(t.v), sign: t.sign }); continue }
    // Vantagem/Desvantagem só se aplica a um único d20
    if (t.f === 20 && t.n === 1 && adv !== 0 && !t.keep) {
      const k = Math.abs(adv) + 1
      const rolls = Array.from({ length: k }, () => rollDie(20))
      const pick = adv > 0 ? Math.max(...rolls) : Math.min(...rolls)
      natural = pick
      total += t.sign * pick
      parts.push({ label: `d20`, sign: t.sign, rolls, kept: [rolls.indexOf(pick)], adv })
      continue
    }
    const rolls = Array.from({ length: t.n }, () => rollDie(t.f))
    let kept = rolls.map((_, i) => i)
    if (t.keep) {
      const order = rolls.map((v, i) => [v, i]).sort((a, b) => t.keep.mode === 'kh' ? b[0] - a[0] : a[0] - b[0])
      kept = order.slice(0, t.keep.k).map(x => x[1])
    }
    const sum = kept.reduce((s, i) => s + rolls[i], 0)
    if (t.f === 20 && t.n === 1) natural = rolls[0]
    total += t.sign * sum
    parts.push({ label: `${t.n}d${t.f}`, sign: t.sign, rolls, kept })
  }
  // a vantagem só conta se foi aplicada (a um único d20)
  return { expr: String(expr), total, parts, natural, adv: parts.some(p => p.adv) ? adv : 0, at: Date.now() }
}

export const fmtMod = n => (n >= 0 ? '+' : '−') + Math.abs(n)
export const modOf = v => Math.floor((v - 10) / 2)
export const profOf = lvl => 2 + Math.floor((Math.max(1, lvl) - 1) / 3)

/** Acerto crítico: os dados do dano rolam em dobro ("1d8+4" → "2d8+4"); os valores fixos não mudam. */
export const critExpr = expr => String(expr).replace(/(\d*)d(\d+)/gi, (_, n, f) => `${(Number(n) || 1) * 2}d${f}`)

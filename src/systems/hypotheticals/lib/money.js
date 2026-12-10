// Orçamento: 1 unidade = R$ 100 mil. Sempre que um valor em unidades aparece, mostra-se o
// valor em reais com as unidades entre parênteses: "R$ 500 mil (5 unidades)".
export const UNIT = 100000

// 5 → "R$ 500 mil"; 24 → "R$ 2,4 milhões"; 10 → "R$ 1 milhão"
export function fmtMoney(units) {
  const n = Number(units) || 0
  const neg = n < 0 ? '−' : ''
  const a = Math.abs(n)
  if (a === 0) return 'R$ 0'
  if (a < 10) return `${neg}R$ ${a * 100} mil`
  const mi = (a / 10).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
  return `${neg}R$ ${mi} ${a >= 20 ? 'milhões' : 'milhão'}`
}
export const fmtUnitsWord = n => `${n} ${Math.abs(n) === 1 ? 'unidade' : 'unidades'}`
// 5 → "R$ 500 mil (5 unidades)"
export const fmtUnits = n => `${fmtMoney(n)} (${fmtUnitsWord(n)})`

// Estado global da interface (bandeja de dados, painéis, tooltips, preferências), comum a todos os sistemas.
import { reactive, watch } from 'vue'
import { roll, critExpr } from './dice.js'

function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback } catch { return fallback }
}
function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* armazenamento indisponível */ } }

export const store = reactive({
  dice: { open: false, history: [], adv: 0, last: null },
  search: { open: false },
  nav: { open: false },
  navMini: load('vg.navmini', false), // menu lateral recolhido: só os ícones
  tocHidden: load('vg.indice-recolhido', true), // índice da página (Nesta página): recolhido por padrão
  power: null,                  // slug do poder aberto no painel
  activeSection: null,          // seção visível (scrollspy)
  tip: null,                    // { x, y, w, html, kind }
  favorites: load('vg.favoritos', []),
  theme: load('vg.tema', 'escuro'),
  cart: load('vg.carrinho', []),
  heroLevel: load('vg.nivel', {}), // por arquétipo
  lastRead: (v => v && !v.path ? v : {})(load('vg.ultimo', {})) // por sistema: { id: { path, title, cap } }
})

watch(() => store.favorites, v => save('vg.favoritos', v), { deep: true })
watch(() => store.theme, v => { save('vg.tema', v); document.documentElement.dataset.theme = v === 'claro' ? 'light' : 'dark' }, { immediate: true })
watch(() => store.cart, v => save('vg.carrinho', v), { deep: true })
watch(() => store.heroLevel, v => save('vg.nivel', v), { deep: true })
watch(() => store.lastRead, v => save('vg.ultimo', v))
watch(() => store.navMini, v => save('vg.navmini', v))
watch(() => store.tocHidden, v => save('vg.indice-recolhido', v))

export function doRoll(expr, opts = {}) {
  const r = roll(expr, { adv: opts.adv ?? store.dice.adv })
  if (!r) return null
  r.label = opts.label || null
  // tipo do dado (a cor do ícone na bandeja: Fire, Physical, Healing…)
  r.type = opts.type || null
  // ataque: o dano rola logo abaixo; no 20 natural (crítico), com os dados em dobro
  if (opts.damage?.length) {
    const crit = r.natural === 20
    r.crit = crit
    r.damage = opts.damage.map(d => {
      const x = roll(crit ? critExpr(d.expr) : d.expr, { adv: 0 })
      if (!x) return null
      x.label = d.label || null
      x.type = d.type || null
      return x
    }).filter(Boolean)
  }
  store.dice.last = r
  store.dice.history.unshift(r)
  if (store.dice.history.length > 30) store.dice.history.length = 30
  store.dice.open = true
  return r
}

export function toggleFavorite(slug) {
  const i = store.favorites.indexOf(slug)
  if (i >= 0) store.favorites.splice(i, 1)
  else store.favorites.push(slug)
}

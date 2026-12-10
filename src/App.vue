<script setup>
import { computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TopBar from './components/TopBar.vue'
import SideNav from './components/SideNav.vue'
import DiceTray from './components/DiceTray.vue'
import SearchPalette from './components/SearchPalette.vue'
import TipLayer from './components/TipLayer.vue'
import { store, doRoll } from './core/store.js'
import { U, active, asset } from './core/sistema.js'

const route = useRoute()
const router = useRouter()
const inHub = computed(() => !active.id)
// páginas do Card Brawl (jogo, Wiki e Mestre): sem a barra do topo nem a bandeja de dados
const cardBrawl = computed(() => route.name === 'jogar' || String(route.name ?? '').startsWith('mestre') || (route.name === 'jogo' && route.params.g === 'card-brawl'))
const pageKey = computed(() => {
  if (route.name === 'jogo') return 'jogo/' + route.params.g
  if (route.name === 'jogar') return 'jogar'
  // Campanhas: a mesma tela entre páginas, para o editor não perder o que está aberto
  if (String(route.name ?? '').startsWith('campanhas')) return String(route.name)
  if (inHub.value) return 'hub'
  if (route.name === 'ficha') return active.id + '/ficha'
  if (route.name === 'construir') return active.id + '/construir'
  if (!route.params.cap) return active.id + '/home'
  const r = U()?.book.resolve(route.params.cap, route.params.a, route.params.b)
  return r ? active.id + '/' + r.chapter.id + '/' + (r.page.id || '') : route.fullPath
})

// identidade do sistema: tema (CSS), título da aba e favicon
watch(() => active.id, id => {
  const u = U()
  document.documentElement.dataset.sistema = id || 'hub'
  document.title = u?.docTitle || 'Taverna Bafo de Dragão - HUB'
  const ico = document.querySelector('link[rel="icon"]')
  if (ico) ico.href = u ? asset(u.favicon) : './img/favicon.png'
  store.power = null; store.search.open = false
}, { immediate: true })

// Hub e Wiki dos jogos não têm sistema ativo, então o watch acima não dispara entre eles:
// ao voltar para o Hub, a aba ficava com o título da última carta aberta.
watch(() => route.name, name => { if (name === 'hub') document.title = 'Taverna Bafo de Dragão - HUB' })

watch(() => route.fullPath, () => { store.nav.open = false; store.tip = null })
watch(() => route.path, () => { if (!route.query.p) store.power = null })

// Abre o painel de poder quando a rota traz ?p=slug
watch(() => route.query.p, p => { if (p && U()?.powers?.bySlug[p]) store.power = p }, { immediate: true })
watch(() => store.power, v => { if (!v && route.query.p) { const q = { ...route.query }; delete q.p; router.replace({ query: q }) } })

function onKey(e) {
  const typing = /input|textarea|select/i.test(e.target?.tagName || '')
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (U()) store.search.open = !store.search.open; return }
  if (e.key === 'Escape') { store.search.open = false; store.power = null; store.tip = null; store.nav.open = false; return }
  if (typing) return
  // dado rolável com o teclado (Enter/Espaço), como um botão
  if ((e.key === 'Enter' || e.key === ' ') && e.target?.matches?.('.dice[tabindex], [data-roll][tabindex]')) { e.preventDefault(); e.target.click(); return }
  if (e.key === '/' && U()) { e.preventDefault(); store.search.open = true }
  if (e.key.toLowerCase() === 'd' && !e.ctrlKey && !e.metaKey) store.dice.open = !store.dice.open
}

// Delegação: dados, poderes, condições e glossário em qualquer texto do livro
function onClick(e) {
  // dados do livro (.dice) e qualquer elemento com uma expressão de dados (data-roll), como os testes da ficha
  const dice = e.target.closest?.('.dice, [data-roll]')
  if (dice) {
    e.preventDefault()
    // rótulo: o do bloco (habilidade, magia, arma) e o do próprio dado ("Dano Perfurante"), se houver
    const block = dice.closest('[data-label]')
    const label = [block?.dataset.label, dice.dataset.kind].filter(Boolean).join(' · ')
    // jogada de ataque (arma ou magia): o dano do mesmo bloco rola junto, logo abaixo; as alternativas
    // (data-alt, como a arma versátil com as duas mãos) não: só a primeira conta
    const damage = dice.dataset.attack && block
      ? [...block.querySelectorAll('.dice[data-roll]:not([data-attack])')].filter(el => !el.dataset.alt).map(el => ({ expr: el.dataset.roll, label: el.dataset.kind, type: el.dataset.type }))
      : []
    // vantagem da ficha (itens e traços) somada à escolhida na bandeja: uma anula a outra
    const adv = dice.dataset.adv ? Math.sign(Number(dice.dataset.adv) + store.dice.adv) : undefined
    doRoll(dice.dataset.roll, { label: label || null, type: dice.dataset.type, damage, adv })
    return
  }
  const pw = e.target.closest?.('a.pw')
  if (pw && U()?.powers && !e.ctrlKey && !e.metaKey && e.button === 0) { e.preventDefault(); store.power = pw.dataset.pw; store.tip = null; return }
  const gl = e.target.closest?.('.gl, .ti[data-g]')
  const g = gl && U()?.glossary?.GLOSSARY[gl.dataset.g]
  if (g?.link && e.detail === 2) router.push(g.link.startsWith('/' + active.id) ? g.link : '/' + active.id + g.link)
}

let tipTimer = null
function showTip(el) {
  const u = U()
  if (!u) return
  let html = '', kind = ''
  if (el.matches('.cond')) { const c = u.glossary?.CONDITIONS[el.dataset.c]; if (!c) return; html = `<div class="tip-k">Condição</div><div class="tip-t">${c.name}</div><p>${c.def}</p>`; kind = 'cond' }
  else if (el.matches('.gl, .ti[data-g]')) { const g = u.glossary?.GLOSSARY[el.dataset.g]; if (!g) return; html = `<div class="tip-k">Regra</div><div class="tip-t">${g.term}</div><p>${g.def}</p>${g.link ? '<div class="tip-h">Clique duas vezes para abrir a regra</div>' : ''}`; kind = 'gl' }
  else if (el.matches('a.pw')) { const p = u.powers?.bySlug[el.dataset.pw]; if (!p) return; html = u.powers.summaryHtml(p); kind = 'pw' }
  else return
  const r = el.getBoundingClientRect()
  store.tip = { html, kind, x: r.left + r.width / 2, y: r.bottom, top: r.top }
}
function onOver(e) {
  const el = e.target.closest?.('.cond, .gl, .ti[data-g], a.pw')
  clearTimeout(tipTimer)
  if (!el) { tipTimer = setTimeout(() => { store.tip = null }, 120); return }
  tipTimer = setTimeout(() => showTip(el), 180)
}
function onFocusIn(e) { const el = e.target.closest?.('a.pw'); if (el) showTip(el) }
const onScroll = () => { if (store.tip) store.tip = null }

onMounted(() => {
  window.addEventListener('keydown', onKey)
  document.addEventListener('click', onClick)
  document.addEventListener('mouseover', onOver)
  document.addEventListener('focusin', onFocusIn)
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.removeEventListener('click', onClick)
  document.removeEventListener('mouseover', onOver)
  document.removeEventListener('focusin', onFocusIn)
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <div class="app" :class="{ 'nav-open': store.nav.open, 'in-hub': inHub, 'nav-mini': store.navMini, 'in-game': route.name === 'jogo' || route.name === 'jogar', 'full-game': route.name === 'jogar', 'no-topbar': cardBrawl }">
    <!-- O Card Brawl (jogo, Wiki, Mestre) ocupa a tela inteira: sem a barra do topo nem a bandeja de dados -->
    <TopBar v-if="!cardBrawl" />
    <div class="shell">
      <SideNav v-if="!inHub" />
      <main class="main" id="conteudo">
        <RouterView v-slot="{ Component }">
          <component :is="Component" :key="pageKey" class="page-in" />
        </RouterView>
      </main>
    </div>
    <div class="scrim" v-if="store.nav.open" @click="store.nav.open = false"></div>
    <DiceTray v-if="!cardBrawl" />
    <component v-if="U()?.powers?.drawer" :is="U().powers.drawer" />
    <SearchPalette v-if="!inHub" />
    <TipLayer />
  </div>
</template>

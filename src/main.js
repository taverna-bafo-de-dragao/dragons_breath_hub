import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import HubView from './hub/HubView.vue'
import SistemaHome from './components/SistemaHome.vue'
import ChapterView from './components/ChapterView.vue'
import SheetHost from './components/SheetHost.vue'
import BuilderHost from './components/BuilderHost.vue'
import { getGame } from './games/index.js'
// Campanhas (Wiki de Campanha): o gerenciador também é só do servidor local; os dados ficam no
// localStorage e são publicados exportando o JSON para dragons_breath_lore/campaigns/<id>.json.
const campanhasRoutes = import.meta.env.DEV
  ? [{ path: '/campanhas/mestre/:campanha?/:pagina?', name: 'campanhas-mestre', component: () => import('./stories/gm/MestreCampanhas.vue') }]
  : []
import './styles/main.css'
import './styles/sheet.css'
import './styles/wizard.css'
import './hub/hub.css'
import sistemas from './systems/index.js'
import { registerSistemas, getSistema, active } from './core/sistema.js'

registerSistemas(sistemas)

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'hub', component: HubView },
    ...campanhasRoutes,
    // Wiki dos jogadores: a campanha publicada em dragons_breath_lore/campaigns/<id>.json (no site publicado também)
    { path: '/campanhas/:campanha/:pagina?', name: 'campanhas-wiki', component: () => import('./stories/wiki/WikiCampanhas.vue') },
    { path: '/campanhas', redirect: '/' },
    // o modelo de um sistema (D&D 5E…), na mesma Wiki das campanhas
    // (só no npm run dev: é visão do Mestre; os jogadores veem o sistema pelas fichas)
    ...(import.meta.env.DEV ? [{ path: '/sistemas/:sistema/:pagina?', name: 'campanhas-sistema', component: () => import('./stories/wiki/WikiCampanhas.vue') }] : []),
    { path: '/sistemas', redirect: '/' },
    // Histórias virou Campanhas: links antigos continuam funcionando
    { path: '/historias/:rest(.*)*', redirect: to => '/campanhas/' + [].concat(to.params.rest ?? []).join('/') },
    // Os jogos moram fora do HUB: links antigos (#/jogos/<id>/...) seguem para o jogo publicado,
    // com a mesma rota (o Card Brawl manteve as rotas de quando morava aqui).
    { path: '/jogos/:g/:rest(.*)*', name: 'jogo', component: HubView, beforeEnter: to => {
      const g = getGame(to.params.g)
      if (g?.url) { window.location.replace(g.url + '#' + to.fullPath); return false }
      return { name: 'hub' }
    } },
    { path: '/:u', name: 'home', component: SistemaHome },
    { path: '/:u/ficha/:id?', name: 'ficha', component: SheetHost },
    { path: '/:u/construir/:id?', name: 'construir', component: BuilderHost },
    { path: '/:u/:cap/:a?/:b?', name: 'cap', component: ChapterView }
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    // a rolagem até a seção é feita pelo ChapterView depois de renderizar
    if (to.params.cap && to.params.u === from.params.u && to.params.cap === from.params.cap && to.params.a === from.params.a) return false
    return { top: 0 }
  }
})

// Ativa o sistema da rota. Links antigos, sem sistema (#/regras/...), seguem para a Vanguarda.
router.beforeEach(to => {
  if (to.name === 'hub' || to.name === 'jogo' || String(to.name).startsWith('campanhas')) { active.id = null; return true }
  const u = to.params.u
  if (getSistema(u)) { active.id = u; return true }
  const legacy = getSistema('vanguarda')
  if (legacy && (u === 'ficha' || legacy.book.chapterById[u])) return { path: '/vanguarda' + to.fullPath }
  return { name: 'hub' }
})

// Link antigo de jogo aberto direto (#/jogos/<id>/...): vai para o jogo publicado antes de montar o
// HUB; dentro do HUB, a rota 'jogo' faz o mesmo.
const oldGame = /^#(\/jogos\/([^/?#]+).*)$/.exec(window.location.hash)
const target = oldGame && getGame(oldGame[2])?.url
if (target) window.location.replace(target + '#' + oldGame[1])
else createApp(App).use(router).mount('#app')

import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import HubView from './hub/HubView.vue'
import SistemaHome from './components/SistemaHome.vue'
import ChapterView from './components/ChapterView.vue'
import SheetHost from './components/SheetHost.vue'
import BuilderHost from './components/BuilderHost.vue'
import WikiHost from './games/WikiHost.vue'
const GameHost = () => import('./games/card-brawl/play/GameHost.vue')
// Mestre (editor do jogo): só no servidor local (npm run dev). No build publicado esta lista é vazia,
// e o Vite deixa de fora todo o código do Mestre (editor, regras de carta, patch).
const masterRoutes = import.meta.env.DEV
  ? [
      { path: '/jogos/card-brawl/mestre', name: 'mestre', component: () => import('./games/card-brawl/master/MasterHome.vue') },
      { path: '/jogos/card-brawl/mestre/cartas', name: 'mestre-cartas', component: () => import('./games/card-brawl/master/MasterEditor.vue') },
      { path: '/jogos/card-brawl/mestre/oponentes/:id?', name: 'mestre-oponentes', component: () => import('./games/card-brawl/master/OpponentsEditor.vue') },
      { path: '/jogos/card-brawl/mestre/colecoes/:id?', name: 'mestre-colecoes', component: () => import('./games/card-brawl/master/CollectionsEditor.vue') },
      { path: '/jogos/card-brawl/mestre/animacoes', name: 'mestre-animacoes', component: () => import('./games/card-brawl/master/AnimationsEditor.vue') },
      { path: '/jogos/card-brawl/mestre/descricao', name: 'mestre-descricao', component: () => import('./games/card-brawl/master/TextsEditor.vue') },
      { path: '/jogos/card-brawl/mestre/icones', name: 'mestre-icones', component: () => import('./games/card-brawl/master/IconsEditor.vue') },
      { path: '/jogos/card-brawl/mestre/sons', name: 'mestre-sons', component: () => import('./games/card-brawl/master/SoundsEditor.vue') },
      { path: '/jogos/card-brawl/mestre/masmorras/:kind?/:id?', name: 'mestre-masmorras', component: () => import('./games/card-brawl/master/DungeonsEditor.vue') },
      { path: '/jogos/card-brawl/mestre/configuracoes', name: 'mestre-configuracoes', component: () => import('./games/card-brawl/master/ConfigEditor.vue') },
    ]
  : []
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
    { path: '/jogos/card-brawl/jogar/:screen?', name: 'jogar', component: GameHost },
    ...masterRoutes,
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
    { path: '/jogos/:g/wiki/:sec?/:id?', name: 'jogo', component: WikiHost },
    { path: '/jogos/:g', redirect: to => `/jogos/${to.params.g}/wiki` },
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
  if (to.name === 'hub' || to.name === 'jogo' || to.name === 'jogar' || String(to.name).startsWith('mestre') || String(to.name).startsWith('campanhas')) { active.id = null; return true }
  const u = to.params.u
  if (getSistema(u)) { active.id = u; return true }
  const legacy = getSistema('vanguarda')
  if (legacy && (u === 'ficha' || legacy.book.chapterById[u])) return { path: '/vanguarda' + to.fullPath }
  return { name: 'hub' }
})

createApp(App).use(router).mount('#app')

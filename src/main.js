import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import HubView from './hub/HubView.vue'
import UniverseHome from './components/UniverseHome.vue'
import ChapterView from './components/ChapterView.vue'
import SheetHost from './components/SheetHost.vue'
import BuilderHost from './components/BuilderHost.vue'
import WikiHost from './games/WikiHost.vue'
const GameHost = () => import('./games/card-brawl/play/GameHost.vue')
// Página do Mestre: editor de cartas. Sem link no jogo nem na Wiki; só pelo endereço.
const MasterEditor = () => import('./games/card-brawl/master/MasterEditor.vue')
const MasterHome = () => import('./games/card-brawl/master/MasterHome.vue')
const OpponentsEditor = () => import('./games/card-brawl/master/OpponentsEditor.vue')
const CollectionsEditor = () => import('./games/card-brawl/master/CollectionsEditor.vue')
const ConfigEditor = () => import('./games/card-brawl/master/ConfigEditor.vue')
const AnimationsEditor = () => import('./games/card-brawl/master/AnimationsEditor.vue')
const TextsEditor = () => import('./games/card-brawl/master/TextsEditor.vue')
const IconsEditor = () => import('./games/card-brawl/master/IconsEditor.vue')
import './styles/main.css'
import './styles/sheet.css'
import './styles/wizard.css'
import './hub/hub.css'
import universes from './universes/index.js'
import { registerUniverses, getUniverse, active } from './core/universe.js'

registerUniverses(universes)

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'hub', component: HubView },
    { path: '/jogos/card-brawl/jogar/:screen?', name: 'jogar', component: GameHost },
    { path: '/jogos/card-brawl/mestre', name: 'mestre', component: MasterHome },
    { path: '/jogos/card-brawl/mestre/cartas', name: 'mestre-cartas', component: MasterEditor },
    { path: '/jogos/card-brawl/mestre/oponentes/:id?', name: 'mestre-oponentes', component: OpponentsEditor },
    { path: '/jogos/card-brawl/mestre/colecoes/:id?', name: 'mestre-colecoes', component: CollectionsEditor },
    { path: '/jogos/card-brawl/mestre/animacoes', name: 'mestre-animacoes', component: AnimationsEditor },
    { path: '/jogos/card-brawl/mestre/descricao', name: 'mestre-descricao', component: TextsEditor },
    { path: '/jogos/card-brawl/mestre/icones', name: 'mestre-icones', component: IconsEditor },
    { path: '/jogos/card-brawl/mestre/configuracoes', name: 'mestre-configuracoes', component: ConfigEditor },
    { path: '/jogos/:g/wiki/:sec?/:id?', name: 'jogo', component: WikiHost },
    { path: '/jogos/:g', redirect: to => `/jogos/${to.params.g}/wiki` },
    { path: '/:u', name: 'home', component: UniverseHome },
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

// Ativa o universo da rota. Links antigos, sem universo (#/regras/...), seguem para a Vanguarda.
router.beforeEach(to => {
  if (to.name === 'hub' || to.name === 'jogo' || to.name === 'jogar' || String(to.name).startsWith('mestre')) { active.id = null; return true }
  const u = to.params.u
  if (getUniverse(u)) { active.id = u; return true }
  const legacy = getUniverse('vanguarda')
  if (legacy && (u === 'ficha' || legacy.book.chapterById[u])) return { path: '/vanguarda' + to.fullPath }
  return { name: 'hub' }
})

createApp(App).use(router).mount('#app')

// Universo: Projeto: Vanguarda — quadrinhos e super-heróis.
// Tudo que o núcleo do HUB precisa saber sobre este universo fica aqui.
import { book, archetypes, origins, powers } from './lib/book.js'
import { inline, powerBySlug } from './lib/terms.js'
import { CONDITIONS, GLOSSARY } from './lib/glossary.js'
import { headingIcon, chapterIcon, archetypeIcon, originIcon } from './lib/iconmap.js'
import { powerSummaryHtml } from './lib/powerfmt.js'
import HomeView from './components/HomeView.vue'
import SheetView from './components/SheetView.vue'
import PowerDrawer from './components/PowerDrawer.vue'
import PowerBrowser from './components/PowerBrowser.vue'
import OriginGrid from './components/OriginGrid.vue'
import ArchetypeGrid from './components/ArchetypeGrid.vue'
import LevelBar from './components/LevelBar.vue'
import Cargas from './components/widgets/WCargas.vue'
import Assinatura from './components/widgets/WAssinatura.vue'
import Sobrecarga from './components/widgets/WSobrecarga.vue'
import Parametros from './components/widgets/WParametros.vue'
import Pv from './components/widgets/WPv.vue'
import Xp from './components/widgets/WXp.vue'
import Creditos from './components/widgets/WCreditos.vue'
import Carrinho from './components/widgets/WCarrinho.vue'
import Estabilizacao from '../../components/widgets/WEstabilizacao.vue'

export default {
  id: 'vanguarda',
  name: 'Projeto: Vanguarda',
  brand: ['PROJETO:', 'VANGUARDA'],
  genre: 'Quadrinhos · super-heróis',
  tagline: 'Equipes de heróis enfrentam ameaças grandes demais para pessoas comuns.',
  pitch: 'Origens, Linhagens e 13 Arquétipos, mais de 500 poderes com Níveis de Poder e Cargas Heroicas para os momentos decisivos.',
  docTitle: 'Projeto: Vanguarda · Livro Básico',
  logo: 'logo-vanguard.png',
  emblem: 'logo-emblema.png',
  favicon: 'favicon.png',
  covers: origins.map(o => o.img),
  stats: () => [
    [book.chapters.filter(c => !c.soon).length, 'capítulos'],
    [archetypes.length, 'arquétipos'],
    [powers.length, 'poderes']
  ],

  book,
  inline,
  glossary: { CONDITIONS, GLOSSARY },
  icons: {
    heading: headingIcon,
    chapter: n => chapterIcon(n) || { 7: 'city-variant-outline', 8: 'emoticon-devil', 9: 'map-legend' }[n] || null,
    page: pg => archetypeIcon(pg?.title) || originIcon(pg?.title)
  },

  // páginas de Arquétipo: seletor de nível e subtítulo com a ficha
  archetype: {
    find: id => archetypes.find(a => a.id === id),
    subtitle: a => [a.ficha['Parâmetro principal'] && 'Parâmetro principal: ' + a.ficha['Parâmetro principal'], a.ficha['Matriz de Vitalidade'] && 'Matriz ' + a.ficha['Matriz de Vitalidade']].filter(Boolean).join(' · '),
    levelBar: LevelBar
  },

  powers: { bySlug: powerBySlug, summaryHtml: powerSummaryHtml, drawer: PowerDrawer, favorites: '/poderes/lista?fav=1' },
  home: HomeView,
  sheet: { component: SheetView, label: 'Ficha de personagem' },
  blocks: { poderes: PowerBrowser, origens: OriginGrid, arquetipos: ArchetypeGrid },
  widgets: {
    cargas: [Cargas, 'Reserva de Cargas Heroicas'], assinatura: [Assinatura, 'Assinatura de poder'], sobrecarga: [Sobrecarga, 'Teste de Sobrecarga'],
    parametros: [Parametros, 'Gerador de Parâmetros'], pv: [Pv, 'Calculadora de PV'], xp: [Xp, 'Nível por XP'],
    creditos: [Creditos, 'Créditos iniciais'], carrinho: [Carrinho, 'Carrinho de compras'],
    estabilizacao: [Estabilizacao, 'Testes de Estabilização']
  },
  search: {
    placeholder: 'Buscar regras, poderes, arquétipos, linhagens…',
    cards: 'Buscar por nome ou traço (ex.: voo, veneno, Visão Noturna)…',
    suggest: ['Vantagem e desvantagem', 'Cargas Heroicas', 'Condições', 'Sobrecarga (Eta, Η)', 'Fúria Incontrolável', 'Bola de Fogo', 'Criando um herói', 'Armas']
  }
}

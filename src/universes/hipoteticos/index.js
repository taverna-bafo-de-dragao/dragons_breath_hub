// Universo: Hipotéticos — sátira política no Bostil, com Militantes, Urnas e a Suprema Corte.
import { book, factions } from './lib/book.js'
import { inline, CONDITIONS, GLOSSARY } from './lib/terms.js'
import { headingIcon, chapterIcon, pageIcon } from './lib/iconmap.js'
import HomeView from './components/HomeView.vue'
import BackgroundGrid from './components/BackgroundGrid.vue'
import FactionGrid from './components/FactionGrid.vue'
import BostilMap from './components/BostilMap.vue'
import PowerCalc from './components/PowerCalc.vue'
import FormulaBox from './components/FormulaBox.vue'
import SheetView from './components/SheetView.vue'
import ApuracaoView from './components/ApuracaoView.vue'
import './theme.css'

export default {
  id: 'hipoteticos',
  name: 'Hipotéticos',
  brand: ['HIPOTÉTICOS'],
  genre: 'Sátira política · eleições',
  tagline: 'Militantes controlam candidatos exagerados e disputam as Urnas do Bostil, sob o martelo da Suprema Corte.',
  pitch: '3 Facções e 36 Backgrounds, seis atributos que são também Limites, Orçamento para Desviar, Processos para colecionar e Poderes feitos sob medida, sem licitação.',
  docTitle: 'Hipotéticos · Livro de Regras',
  logo: 'logo-hipoteticos.svg',
  emblem: 'emblema.png',
  favicon: 'favicon.png',
  covers: ['capa.jpg'],
  stats: () => [
    [book.chapters.length, 'capítulos'],
    [factions.length, 'Facções'],
    [factions.reduce((s, f) => s + f.backgrounds.length, 0), 'Backgrounds']
  ],

  book,
  inline,
  glossary: { CONDITIONS, GLOSSARY },
  icons: {
    heading: headingIcon,
    chapter: chapterIcon,
    page: pg => pageIcon(pg?.id)
  },
  home: HomeView,
  sheet: { component: SheetView, label: 'Ficha do Hipotético' },
  // ferramenta da Suprema Corte, logo abaixo da Ficha no menu (rota /hipoteticos/construir)
  builder: { component: ApuracaoView, label: 'Mapa de Apuração', icon: 'vote' },
  blocks: { backgrounds: BackgroundGrid, faccoes: FactionGrid, mapa: BostilMap, calculadora: PowerCalc, formula: FormulaBox },
  search: {
    placeholder: 'Buscar regras, Backgrounds, ações, Poderes…',
    cards: 'Buscar por nome ou Talento…',
    suggest: ['Desvio de Dinheiro', 'Processos', 'Cara de Pau', 'Ocupação', 'Internet', 'Impeachment', 'Tio do Zap', 'Efeitos Inconstitucionais']
  }
}

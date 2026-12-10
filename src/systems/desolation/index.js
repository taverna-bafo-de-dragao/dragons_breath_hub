// Sistema: Desolação — survival horror num apocalipse zumbi em São Paulo.
import { book, archetypes } from './lib/book.js'
import { inline } from './lib/terms.js'
import { CONDITIONS, GLOSSARY } from './lib/glossary.js'
import { headingIcon, chapterIcon, archetypeIcon } from './lib/iconmap.js'
import HomeView from './components/HomeView.vue'
import ArchetypeGrid from './components/ArchetypeGrid.vue'
import SpecProfile from './components/SpecProfile.vue'
import CreatureStats from './components/CreatureStats.vue'
import RecipeList from './components/RecipeList.vue'
import LevelBar from './components/LevelBar.vue'
import SheetView from './components/SheetView.vue'
import BuilderView from './components/BuilderView.vue'
import WeaponTypes from './components/WeaponTypes.vue'
import MeleeTypes from './components/MeleeTypes.vue'
import './theme.css'

export default {
  id: 'desolacao',
  name: 'Desolação',
  brand: ['DESOLAÇÃO'],
  genre: 'Survival horror · pós-apocalíptico',
  tagline: 'Um apocalipse zumbi em São Paulo, onde comida, água, sangue, sanidade e munição são recursos contados.',
  pitch: '18 Arquétipos e 54 Especialidades de antes do fim, Vantagens em níveis fixos, receitas de fabricação no lugar da magia e uma Infecção que nunca para.',
  docTitle: 'Desolação · Livro Básico',
  logo: 'logo-desolacao.jpg',
  emblem: 'emblema.png',
  favicon: 'favicon.png',
  covers: ['scenarios/av-paulista.jpg', 'scenarios/masp.jpg', 'scenarios/infectado.jpg'],
  stats: () => [
    [book.chapters.filter(c => !c.soon).length, 'capítulos'],
    [archetypes.length, 'Arquétipos'],
    [archetypes.reduce((s, a) => s + a.specs.length, 0), 'Especialidades']
  ],

  book,
  inline,
  glossary: { CONDITIONS, GLOSSARY },
  icons: {
    heading: headingIcon,
    chapter: chapterIcon,
    page: pg => archetypeIcon(pg?.title)
  },
  archetype: {
    find: id => archetypes.find(a => a.id === id),
    // sem subtítulo no topo (repetia o quadro); no quadro, estes campos viram listas sem ícone
    fichaLists: ['Vantagens do Arquétipo', 'Especialidades'],
    levelBar: LevelBar
  },
  home: HomeView,
  sheet: { component: SheetView, label: 'Ficha do sobrevivente' },
  builder: { component: BuilderView, label: 'Construir', icon: 'hammer-wrench' },
  blocks: { arquetipos: ArchetypeGrid, perfil: SpecProfile, criatura: CreatureStats, receitas: RecipeList, tiposdearma: WeaponTypes, tiposbrancos: MeleeTypes },
  search: {
    placeholder: 'Buscar regras, Arquétipos, armas, Infectados…',
    cards: 'Buscar por nome ou traço (ex.: ácido, agarrar, Ruído)…',
    suggest: ['Tiro na Cabeça', 'Ruído', 'Sanidade', 'Infecção', 'Tipo Sanguíneo', 'Militares', 'Arsenal', 'Nêmesis (ND 9)']
  }
}

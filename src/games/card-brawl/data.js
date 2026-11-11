// Dados da Wiki do Card Brawl Tactics.
// cards.json e as imagens são GERADOS pelo próprio jogo (tools/export_wiki.gd), não edite à mão:
//   cd "C:\Projetos\Card Brawl Tactics\card-brawl-tactics"
//   ..\Godot_v4.6.2-stable_win64_console.exe --headless --path . -s res://tools/export_wiki.gd -- "<Site>\public\wiki\card-brawl"
import { reactive } from 'vue'

const BASE = './wiki/card-brawl/'
export const img = f => (f ? BASE + 'img/' + f : '')

// Criaturas: organizadas pelas pastas de assets/characters do jogo.
export const CREATURE_GROUPS = [
  { id: 'animal', name: 'Animais', blurb: 'Feras e bichos do campo e da floresta.' },
  { id: 'demon', name: 'Demônios', blurb: 'Criaturas dos planos inferiores.' },
  { id: 'dragon', name: 'Dragões', blurb: 'Dragões, dracos e serpes.' },
  { id: 'holy', name: 'Sagrados', blurb: 'Soldados da fé, clérigos e seres celestiais.' },
  { id: 'humanoids', name: 'Humanoides', blurb: 'Goblins, halflings e homens-lagarto.' },
  { id: 'humanoids II', name: 'Humanoides II', blurb: 'Elfos, sereianos e gente comum.' },
  { id: 'magical', name: 'Mágicos', blurb: 'Elementais, fadas, golens e conjuradores.' },
  { id: 'monster', name: 'Monstros', blurb: 'Ogros, trolls, gosmas e aberrações.' },
  { id: 'undead', name: 'Mortos-vivos', blurb: 'Esqueletos, carniçais e outros que não descansam.' },
  { id: 'vermin', name: 'Vermes', blurb: 'Insetos, roedores e pragas.' }
]
export const OTHER_KINDS = [
  { id: 'magias', kind: 'Magia', name: 'Magias', blurb: 'Efeitos imediatos pagos com Energia Elemental.' },
  { id: 'equipamentos', kind: 'Equipamento', name: 'Equipamentos', blurb: 'Itens que se prendem a uma criatura e alteram seus atributos.' },
  { id: 'habilidades', kind: 'Habilidade', name: 'Habilidades', blurb: 'Técnicas de classe aprendidas por uma criatura.' },
  { id: 'missoes', kind: 'Missão', name: 'Missões', blurb: 'Objetivos que dão recompensa ao serem cumpridos.' },
  { id: 'cenarios', kind: 'Cenário', name: 'Cenários', blurb: 'Mudam as regras do tabuleiro inteiro.' }
]
export const slug = s => s.toLowerCase().replace(/\s+/g, '-')

export const RARITY_COLORS = { Comum: '#9aa3ad', Incomum: '#5fcf5a', Rara: '#4ea3ff', 'Muito Rara': '#b57bff', 'Lendária': '#ff9d2e' }
// Cores dos elementos: as do Godot (GameEnums.ELEMENT_TINTS, cada canal × 255), com Água em
// ciano, Eletricidade em azul, Arcano em vermelho e Veneno num verde mais escuro que o de Terra.
export const ELEMENT_COLORS = {
  Neutro: '#d9d9e0', Fogo: '#ff7326', 'Água': '#1fd1d1', Terra: '#8cbf4d', Ar: '#ccf2ff', Gelo: '#99e6ff', Eletricidade: '#3b6cff', Luz: '#fff7b3', Trevas: '#734da6', Arcano: '#e8343a', 'Psíquico': '#ff66bf', 'Ácido': '#bfd933', Veneno: '#2e8a3a'
}

export const wiki = reactive({ loaded: false, error: null, cards: [], byId: {}, glossary: null })
let loading = null
export function loadWiki() {
  if (!loading) {
    loading = fetch(BASE + 'cards.json')
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json() })
      .then(d => {
        const cards = d.cards.slice().sort((a, b) => a.lvl - b.lvl || a.name.localeCompare(b.name, 'pt'))
        wiki.cards = cards
        wiki.byId = Object.fromEntries(cards.map(c => [c.id, c]))
        wiki.glossary = d.glossary
        wiki.loaded = true
      })
      .catch(e => { wiki.error = String(e); loading = null })
  }
  return loading
}

// Seções da Wiki: criaturas por pasta, depois os outros tipos de carta.
export function sectionCards(sec) {
  const g = CREATURE_GROUPS.find(x => slug(x.id) === sec)
  if (g) return wiki.cards.filter(c => c.group === g.id)
  const k = OTHER_KINDS.find(x => x.id === sec)
  if (k) return wiki.cards.filter(c => c.kind === k.kind)
  if (sec === 'todas') return wiki.cards
  return []
}
export function sectionInfo(sec) {
  const g = CREATURE_GROUPS.find(x => slug(x.id) === sec)
  if (g) return { ...g, kicker: 'Criaturas' }
  const k = OTHER_KINDS.find(x => x.id === sec)
  if (k) return { ...k, kicker: 'Cartas' }
  if (sec === 'todas') return { name: 'Todas as cartas', kicker: 'Coleção completa', blurb: 'Todas as cartas do jogo, com busca e filtros.' }
  return null
}
export function sectionOf(card) {
  if (card.group) return slug(card.group)
  return OTHER_KINDS.find(k => k.kind === card.kind)?.id || 'todas'
}

// Texto livre de busca de uma carta
export const haystack = c => [c.name, c.typeLabel, c.element, c.rarity, c.description, c.effect?.text, c.creatureClass, c.creatureType,
  c.alignment, ...(c.classEffects || []), ...(c.entries || []).map(e => e.name + ' ' + e.description)].join(' ').toLowerCase()

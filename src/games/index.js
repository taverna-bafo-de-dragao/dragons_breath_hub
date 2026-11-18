// Jogos jogáveis no HUB. Cada jogo sempre abre sozinho, numa aba própria (botão Jogar), no
// endereço `src`. Opcionalmente tem uma Wiki em #/jogos/<id>/wiki.
// Card Brawl Tactics é feito em Web dentro do próprio HUB (src/games/card-brawl/play/, rota
// #/jogos/card-brawl/jogar); os arquivos de som e efeitos ficam em public/games/card-brawl-web/.
// Para adicionar um jogo: ponha a capa em public/img/jogos/ e acrescente-o aqui.
import { defineAsyncComponent } from 'vue'

const GAMES = [
  {
    id: 'card-brawl',
    name: 'Card Brawl Tactics',
    icon: './games/card-brawl-web/emblem-pixel.png',
    genre: 'Jogo de cartas tático',
    tagline: 'Monte seu baralho de 20 cartas e invoque criaturas numa grade 16×12.',
    pitch: 'Duelo em turnos contra a IA: cada carta é uma criatura, magia ou equipamento, e a posição no tabuleiro decide o combate. Coleção, loja de pacotes e baralhos próprios; roda direto no navegador e o progresso fica salvo neste navegador.',
    cover: './img/jogos/card-brawl.jpg',
    src: './#/jogos/card-brawl/jogar',
    wiki: defineAsyncComponent(() => import('./card-brawl/CardWiki.vue'))
  }
]

export default GAMES
export const getGame = id => GAMES.find(g => g.id === id) || null

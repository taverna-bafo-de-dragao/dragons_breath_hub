// Jogos da Taverna no HUB. Cada jogo mora no próprio repositório e é publicado à parte (veja o
// contrato de publicação em dragons_breath_games/docs/); aqui fica só o cartão, com os endereços.
// Os dados do cartão vêm do game.json publicado pelo jogo. Para adicionar um jogo: ponha a capa em
// public/img/games/ e acrescente-o aqui.

const CARD_BRAWL = 'https://taverna-bafo-de-dragao.github.io/dragons_breath_card_brawl_web/'

const GAMES = [
  {
    id: 'card-brawl',
    name: 'Card Brawl Tactics',
    url: CARD_BRAWL,
    icon: CARD_BRAWL + 'games/card-brawl-web/emblem-pixel.png',
    genre: 'Jogo de cartas tático',
    tagline: 'Monte seu baralho de 20 cartas e invoque criaturas numa grade 16×12.',
    pitch: 'Duelo em turnos contra a IA: cada carta é uma criatura, magia ou equipamento, e a posição no tabuleiro decide o combate. Coleção, loja de pacotes e baralhos próprios; roda direto no navegador e o progresso fica salvo neste navegador.',
    cover: './img/games/card-brawl.jpg',
    src: CARD_BRAWL + '#/jogos/card-brawl/jogar',
    wiki: CARD_BRAWL + '#/jogos/card-brawl/wiki'
  }
]

export default GAMES
export const getGame = id => GAMES.find(g => g.id === id) || null

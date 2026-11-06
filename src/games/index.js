// Jogos jogáveis no HUB. Cada jogo é um export Web (Godot) em public/games/<id>/ e sempre
// abre sozinho, numa aba própria (botão Jogar). Opcionalmente tem uma Wiki em #/jogos/<id>/wiki.
// Para adicionar um jogo: exporte para public/games/<id>/index.html, ponha a capa em
// public/img/jogos/ e acrescente-o aqui.
import { defineAsyncComponent } from 'vue'

const GAMES = [
  {
    id: 'card-brawl',
    name: 'Card Brawl Tactics',
    genre: 'Jogo de cartas tático',
    tagline: 'Monte seu baralho de 20 cartas e invoque criaturas numa grade 16×16.',
    pitch: 'Duelo em turnos contra a IA: cada carta é uma criatura, magia ou equipamento, e a posição no tabuleiro decide o combate. Roda direto no navegador; o progresso fica salvo neste navegador.',
    cover: './img/jogos/card-brawl.jpg',
    src: './games/card-brawl/index.html',
    wiki: defineAsyncComponent(() => import('./card-brawl/CardWiki.vue'))
  }
]

export default GAMES
export const getGame = id => GAMES.find(g => g.id === id) || null

# Lore: a Taverna Bafo de Dragão

A lore nasce de duas letras de música do autor: **"O Jogo de Cartas"** e **"O Torneio do Desejo"**.
Duas outras, **"A Taverna Bafo de Dragão"** e **"A Última Carta na Mesa"**, ainda estão em branco. Os
títulos já têm lugar aqui: o primeiro dá nome à taverna, e o segundo é o capítulo final da campanha.

Os textos que o jogo mostra estão em `data/lore.json`. Este documento explica o mundo e o que ainda
não está no jogo.

## A premissa, em uma frase

Numa taverna fora de todos os mapas, viajantes de todos os planos jogam cartas que guardam lendas.
Sem saber, cada partida é uma inscrição no Torneio do Desejo do Djinn.

## O mundo

### A Taverna Bafo de Dragão

- **Onde fica:** numa encruzilhada que nenhum mapa marca. Viajantes chegam por portas que não estavam
  ali na véspera.
- **Como é:** abarrotada e quente. O alaúde não para, o hidromel não acaba e sempre tem um corvo na
  janela.
- **O nome:** vem da lareira. Dizem que uma dragoa anciã a acendeu com o próprio sopro, e que o fogo
  nunca apagou. A dragoa é **Vermithrax, a Anciã**, que ainda aparece para jogar.
- **No porão** há uma porta de ferro que leva às Arenas do Torneio. Essas Arenas são as Masmorras
  (ver [MASMORRA.md](MASMORRA.md)).

### As cartas

- **Cada carta é uma história.** Heróis sem tumba, reis sem coroa, magos que perderam o nome: lendas
  que o tempo esqueceu e que ficaram presas em cartas.
- **Jogar uma carta é invocar a lenda.** Por isso quem joga é chamado de **invocador**, e as
  criaturas lutam no tabuleiro.
- **Ganhar uma partida é levar histórias.** O espólio da vitória, uma carta do baralho do perdedor,
  vem da aposta da taverna: "se ganhar, leva duas".

### O Contador de Histórias

- **Quem é:** o anfitrião da mesa principal. Coleciona cartas ("essa eu ainda não tinha!") e acha que
  as histórias valem mais que ouro.
- **O que faz:** recebe todo viajante com uma caneca e um desafio, narra cada jogada e provoca quem
  hesita. Diz que perder é uma lição, e às vezes divino.
- **No jogo:** é a voz da tela de resultado. O retrato dele é o mascote `halfling_bard`, o bardo
  halfling do menu.

### O Torneio do Desejo

- **Como começou:** os sinos de Sigil tocaram sem mãos, o Éter Astral prendeu a respiração e portais
  se abriram em todos os planos.
- **Para que serve:** o Djinn, senhor do Caos e da sorte, convocou um Torneio para equilibrar o Caos e
  a Ordem.
- **O prêmio:** o campeão ganha um Desejo, qualquer um: curar um mundo, trazer alguém de volta,
  reescrever a própria história.
- **O preço:** todo Desejo cobra o seu. Para o Djinn, o maior sacrifício não é morrer, é decidir.
- **Quem luta:** paladinos que nunca caíram, tiranos, magos que viram o fim das estrelas, mortos que
  lembram como era vencer. Antigos inimigos dividem a mesma mesa.
- **Onde lutam:** o Djinn tece Arenas com pedaços dos planos:
  - campos que flutuam no Limbo;
  - florestas mortas que brotam do núcleo da terra;
  - torres no Vazio, onde o som não existe.

### Os planos

Os planos dão a origem de cada oponente e o tema de cada Masmorra.

| Plano | Tom | Elementos que combinam |
|---|---|---|
| Plano Material | o mundo comum, de onde vem o viajante | todos |
| Sigil | a cidade das portas, onde os sinos tocaram | Arcano |
| Éter Astral | o espaço entre os planos | Ar, Arcano |
| Monte Celéstia | a montanha da fé e da Ordem | Luz |
| Avérnus | o primeiro círculo do Reino Infernal | Fogo |
| Reino Infernal | pactos, venenos e promessas quebradas | Veneno, Ácido |
| Abismo | a gargalhada sem fim, a fome | Trevas, Veneno |
| Limbo | o Caos em estado puro | Eletricidade, todos |
| Vazio | onde o som e o tempo desistem | Trevas, Arcano |
| Plano Sombrio | o reflexo frio do mundo | Trevas, Gelo |

## Os oponentes

Os 29 oponentes de `ai.json` são concorrentes do Torneio que passam pela taverna. Cada um tem uma
origem e uma fala, mostradas na tela de versus.

| Oponente | Origem | O que é na lore |
|---|---|---|
| Aldric, o Comandante | Plano Material | general que perdeu o exército e quer um de volta |
| Anon, o Sem-Nome | Plano Material | o mago que perdeu o nome num jogo que o Contador ensinou |
| Auriel, o Exaltado | Monte Celéstia | lâmina de fé descida da montanha |
| Bruknar, o Inabalável | Plano Material | o velho anão, freguês da casa, que nunca foi páreo para o Contador |
| Ferra, a Matilha | Florestas Mortas | caçadora que anda com o que sobrou da sua matilha |
| Górkan, o Alicerce | núcleo da terra | pedra que aprendeu a andar |
| Grohm, o Amálgama | Limbo | várias criaturas que o Caos juntou numa só |
| Ignar, a Fornalha | Avérnus | marchou com fogo nos pés |
| Kaltris, o Inverno | Plano Sombrio | especialista no feitiço gelado que congela cavaleiros |
| Krix, a Praga | Abismo | enxame que se apresenta como uma só voz |
| Lythien, a Vigilante | Éter Astral | sentinela que viu os portais se abrirem |
| Malzhek, o Voraz | Abismo | fome com garras |
| Mnemos, o Espelho | Plano Sombrio | joga as cartas do adversário de volta |
| Nerissa, a Correnteza | Plano Material | capitã de um navio que o mar levou |
| Noctis, o Umbral | Plano Sombrio | a sombra de alguém que não lembra quem era |
| Pippa, a Ligeira | Plano Material | a ladra que quer virar rei |
| Runa, a Decifradora | Sigil | lê as portas de Sigil, e leu demais |
| Sépsis, a Miasma | Reino Infernal | sopra promessas e veneno |
| Seraphel, a Aurora | Monte Celéstia | a Ordem em pessoa, desconfiada do Djinn |
| Ssarkh, o Escamado | Plano Material | guerreiro dos pântanos, de sangue frio |
| Sylph, o Sopro | Éter Astral | vento que ganhou vontade |
| Talassa, a Maré | Plano Material | quer reescrever um naufrágio |
| Titânia, a Trapaceira | Limbo | blefa melhor que o Contador, ou acha que blefa |
| Vermithrax, a Anciã | Plano Material | a dragoa que acendeu a lareira da taverna |
| Vharok, o Insepulto | Reino Infernal | herói sem tumba que lembra como era vencer |
| Vitríolo, o Solvente | Reino Infernal | dissolve contratos, e quem os assina |
| Yth'gol, o Insondável | Vazio | veio das torres onde o som não existe |
| Zaruk, o Trovão | Limbo | tempestade que acha que é o Djinn |
| Zekk, o Estilhaço | Limbo | um pedaço do Caos que se soltou |

Oponentes novos criados no Mestre aparecem sem origem e sem fala até ganharem uma entrada em
`data/lore.json`.

## A campanha em três atos

### Ato I: A Taverna

- **O que acontece:** o viajante chega, senta à mesa e aprende o jogo contra os fregueses.
- **No jogo:** são as partidas de **Jogar** que já existem. A Masmorra 0, o Porão da Taverna, é o
  tutorial do modo Masmorra.

### Ato II: O Torneio

- **O que acontece:** o viajante desce pelo porão e entra nas Arenas, uma por plano. Cada Arena
  termina num chefe, concorrente do Torneio.
- **No jogo:** as Masmorras 1 a 6 de [MASMORRA.md](MASMORRA.md), seção 7.

### Ato III: A Última Carta na Mesa

- **A revelação:** o Contador de Histórias é o Djinn disfarçado. A risada das duas canções é a mesma.
- **O que isso explica:** ele coleciona as cartas porque cada uma é uma alma do Torneio. Por isso "no
  fim da noite, é você quem vai perder".
- **A partida final:** é contra ele, na mesa da taverna, que agora é Sigil.
- **O Desejo:** quem vence escolhe um Desejo. Cada escolha tem um preço, e cada uma dá uma variação
  do epílogo.
- **Depois do fim:** a campanha recomeça mais difícil. Lendas não morrem, apenas mudam de forma.

A revelação **não aparece no jogo** até o Ato III existir. A tela de História mostra o capítulo "A
Última Carta na Mesa" trancado, com a frase "Ainda restam histórias para contar…".

## Onde a lore aparece no jogo

| Lugar | O que mostra |
|---|---|
| Menu | o subtítulo "Taverna Bafo de Dragão" e o botão **História** |
| Tela de História | os capítulos de `lore.json`, com o último trancado |
| Tela de versus | a origem e a fala do oponente |
| Tela de resultado | uma frase do Contador, de vitória ou de derrota |

## Próximos passos de lore

- **A letra "A Taverna Bafo de Dragão":** quando existir, revisar o capítulo 1, os fregueses e a
  lareira.
- **A letra "A Última Carta na Mesa":** quando existir, escrever o Ato III a partir dela.
- **Editar a lore no Mestre:** origem e fala na página de Oponentes, e os capítulos na página
  Descrição.
- **Falas dos chefes:** uma fala por chefe de Masmorra, mais longa que a de versus.

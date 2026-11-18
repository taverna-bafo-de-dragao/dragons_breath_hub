# Modo Masmorra: documento de design

O modo Masmorra é a base da campanha e o que tira o jogo do beta. Este documento não trata da
história: como as Masmorras entram nela ainda não está decidido (ver a decisão D7 e
[LORE.md](LORE.md)).

Este documento diz o que o modo faz, o que o Mestre configura e em que ordem construir. As decisões
ainda em aberto estão no fim, em [Decisões em aberto](#decisões-em-aberto).

## 1. Visão geral

1. No menu, o jogador escolhe **Masmorra**. O jogo sorteia uma Masmorra entre as liberadas da lista do
   Mestre e gera o mapa a partir de uma *seed*.
2. O jogador anda com o sprite do seu avatar pelo mapa (WASD ou setas). O mapa é feito de salas
   ligadas por corredores.
3. Ao entrar numa sala, o que ela esconde se revela: nada, um item, um Grupo de Inimigos ou um
   Invocador. Inimigos começam uma batalha no tabuleiro normal.
4. O PV do invocador **não volta** ao fim de cada batalha. A incursão acaba quando o jogador vence o
   chefe da sala final ou chega a 0 PV.

Uma ida à Masmorra se chama **incursão**.

## 2. O mapa

### 2.1 Salas

Cada sala é um grid próprio, com a forma de uma área de efeito. As formas reaproveitam a geometria
de `engine/targeting.ts` (`TargetShape`), então uma sala de Cone tem o mesmo desenho de um efeito de
Cone de mesmo raio.

| Forma | `TargetShape` | Raio |
|---|---|---|
| Quadrado | `SQUARE` | 1 a 12 |
| Círculo (Explosão) | `BLAST` | 2 a 6 |
| Cone | `CONE` | 2 a 6 |
| Cruz | `CROSS` | 2 a 6 |

O raio conta como nas áreas de efeito: um Quadrado de raio 1 tem 3×3 casas, um de raio 12 tem 25×25.

O grid da sala serve **só para explorar**. A batalha acontece no tabuleiro normal (16×12), com o
cenário da Masmorra. Ver a decisão D1.

### 2.2 Corredores

- Um corredor é uma `LINE` de 1 a 9 casas, reta ou com uma curva.
- Liga uma porta de uma sala a uma porta de outra.
- Corredores não escondem nada. A ideia de armadilhas em corredores fica para depois.

### 2.3 Portas e chaves

- Toda ligação entre sala e corredor tem uma porta. A porta pode estar aberta ou trancada.
- Uma porta trancada pede uma chave de um tipo: **bronze**, **prata** ou **ouro**. A lista de tipos é
  configurável, com cor e ícone.
- A chave é gasta ao abrir a porta.
- Uma porta trancada mostra o tipo de chave que pede, mesmo antes de o jogador ter a chave.

### 2.4 Geração

O gerador é uma função pura `(masmorra, seed) → mapa`, que dá para testar sem tela.

1. **Sorteia o número de salas** entre o mínimo e o máximo da Masmorra.
2. **Monta uma árvore de salas** a partir da Entrada. Cada sala nova sorteia forma e raio da tabela
   de Salas e se liga a uma sala já existente por um corredor. As peças não podem se sobrepor: se uma
   não couber, o gerador tenta outra posição e depois outra sala. Com chance configurável, liga duas
   salas próximas por mais um corredor, para o mapa não ser só uma árvore.
3. **Escolhe a sala do chefe:** a mais distante da Entrada, contando corredores.
4. **Tranca portas em camadas.** Para cada porta a trancar, a chave vai para uma sala que o jogador
   alcança **sem passar por essa porta**. Repete do bronze ao ouro. Esta é a regra que garante que
   toda Masmorra tem saída. A porta da sala do chefe pode ser sempre a de ouro.
5. **Distribui o conteúdo:** Grupos, Invocadores e Itens, sorteados com peso das tabelas da
   Masmorra, sem passar dos totais configurados. A Entrada fica sempre vazia.
6. **Garante as poções:** pelo menos uma a cada N salas, contando a partir da Entrada (`N` é
   configurável). Isso segura a espiral de PV (seção 4).

A mesma seed com a mesma Masmorra gera sempre o mesmo mapa. O Mestre pode digitar uma seed para
repetir um mapa.

## 3. Conteúdo das salas

| Conteúdo | O que faz |
|---|---|
| **Vazia** | Nada. |
| **Item** | Um pickup do pixelfx. Ao pisar, toca `pickups/collect-burst` e aplica o efeito (seção 5). |
| **Grupo de Inimigos** | Começa uma batalha. Criaturas soltas, sem invocador: baralho de 10 cartas, 10 PV, não dão carta. |
| **Invocador** | Começa uma batalha contra um oponente padrão sorteado, igual a uma partida normal. |
| **Chefe** | A sala final. Um Invocador fixo configurado na Masmorra, com fala própria na tela de versus. Vencer o chefe conclui a incursão. |

A sala só revela o que tem quando o jogador entra nela (névoa de guerra). Os itens Mapa e Tocha
mudam isso (seção 5).

## 4. Regras da incursão

- **O PV se mantém entre batalhas.** O jogador entra em cada batalha com o PV com que saiu da
  anterior. O PV máximo é o de sempre (`CONFIG`).
- **Subir de nível cura todo o PV.** O nível é o nível de conta, e o EXP vem das batalhas como hoje.
- **A 0 PV, a incursão termina em derrota.** O jogador fica com as moedas e o EXP ganhos e perde os
  itens guardados.
- **Vencer o chefe conclui a incursão.** O jogador recebe a recompensa da Masmorra e libera a
  próxima, se houver campanha (seção 7).
- **Fugir:** na tela de exploração, o jogador pode sair da Masmorra a qualquer momento, com as mesmas
  perdas de uma derrota, menos a perda de PV. Ver a decisão D3.
- **Cenário:** se a Masmorra tem um cenário, ele já está ativo no início de cada batalha da incursão.
- **Salvar:** a incursão fica salva no `localStorage` (`card-brawl/masmorra`): a seed, as salas
  visitadas, as portas abertas, o inventário, o PV e a posição do jogador. Fechar o jogo no meio não
  perde a incursão. Uma batalha interrompida no meio recomeça do zero.

## 5. Itens

Cada item é um pickup do pixelfx com um efeito, um valor e um momento.

- **Na hora:** o efeito vale ao pegar.
- **Na próxima batalha:** o item vai para o inventário e é gasto no começo da próxima batalha.

O inventário aparece na tela de exploração e, durante a batalha, como linha extra no painel do
invocador.

| Efeito | Pickup sugerido | Momento | Valor |
|---|---|---|---|
| Cura total | `pickups/potion` | na hora | — |
| Chave | `pickups/key-glint` (cor pelo tipo) | guardado até a porta | tipo da chave |
| Bônus de PV | `pickups/heart-pickup` | próxima batalha | PV a mais |
| Bônus de EXP | `pickups/xp-orb` | próxima batalha | EXP a mais |
| Energia elemental | `pickups/crystal-shard` (cor do elemento) | próxima batalha | energia de um elemento sorteado ao pegar |
| Moedas | `pickups/coin-spin` | na hora | moedas |

Outras ideias, que precisam de um efeito novo no código:

| Efeito | Pickup sugerido | O que faz |
|---|---|---|
| Mapa | `pickups/gem-spin` | Mostra todas as salas e portas (o conteúdo continua escondido). |
| Tocha | `pickups/power-star` | Revela o conteúdo das salas vizinhas. |
| Pergaminho | `pickups/loot-beam` | Uma carta de magia sorteada entra na mão inicial da próxima batalha. |
| Baú | `pickups/chest-open` | Moedas e um item sorteado. Com chance configurável, é um mímico e começa uma batalha. |

## 6. O que o Mestre configura

São cinco registros novos, cada um com página própria no Mestre, no botão **Novo** e no Patch
(`npm run patch`). Ficam em `data/dungeons.json`.

### Masmorra

| Campo | Exemplo |
|---|---|
| `id`, nome | `limbo`, "Campos do Limbo" |
| Texto de entrada | um parágrafo mostrado ao entrar |
| Cenário | carta de cenário ativa em toda batalha, ou nenhum |
| Elemento-tema | usado para colorir o mapa e sortear Grupos do elemento |
| Salas (mín./máx.) | 6 a 10 |
| Tabela de Salas | ids de Sala com peso |
| Tabela de Grupos | ids de Grupo com peso, e total máximo |
| Invocadores | quantos oponentes padrão podem aparecer |
| Tabela de Itens | ids de Item com peso, e total máximo |
| Portas trancadas | quantas de cada tipo de chave |
| Poção a cada N salas | 4 |
| Chefe | id de um oponente (`ai.json`) e a fala de versus |
| Recompensa | moedas e uma carta (fixa ou sorteada de uma coleção) |
| Requisito | Masmorra anterior concluída, ou nível de conta |

### Sala

| Campo | Exemplo |
|---|---|
| `id`, nome | `cripta-cruz`, "Cripta em Cruz" |
| Forma | Quadrado, Círculo, Cone, Cruz |
| Raio (mín./máx.) | 2 a 4 |
| Conteúdo possível | vazia, item, grupo, invocador, com peso |
| Ladrilho | textura do chão, opcional |

### Corredor

Fica nos parâmetros da Masmorra, não precisa de registro próprio: tamanho mínimo e máximo (1 a 9) e
chance de curva.

### Grupo de Inimigos

| Campo | Exemplo |
|---|---|
| `id`, nome | `matilha-limbo`, "Matilha do Limbo" |
| Baralho | 10 cartas fixas, ou sorteado de coleções e elementos (como um perfil de oponente) |
| Personalidade da IA | um arquétipo de `ai.json` |
| PV | 10 |
| Nível | para o EXP e para a tela de versus |
| EXP que dá | multiplicador sobre o padrão |
| Dá carta | não, por padrão |
| Avatar | criatura usada como retrato |

### Item

| Campo | Exemplo |
|---|---|
| `id`, nome | `pocao`, "Poção" |
| Pickup | qualquer animação `pickups/*` do pixelfx, com prévia |
| Tinta | cor opcional (chaves, cristais) |
| Efeito | da lista fechada da seção 5 |
| Valor | depende do efeito |
| Momento | na hora ou na próxima batalha |
| Peso | para sorteio |

## 7. A campanha

- **A campanha é uma lista ordenada de Masmorras**, mostrada num mapa simples.
- **O mapa é aleatório, a ordem é fixa.** Cada Masmorra gera um mapa novo a cada incursão, mas a
  sequência é sempre a mesma.
- **Cada Masmorra termina num chefe** e libera a próxima.
- **Os nomes, temas, chefes e textos** de cada Masmorra dependem da decisão D7.

## 8. Telas

- **Menu:** botão **Masmorra**, ao lado de **Jogar**.
- **Mapa da campanha:** as Masmorras em ordem, as concluídas e as bloqueadas, e a incursão em
  andamento, se houver.
- **Exploração:** uma cena PixiJS própria (como `BoardScene`), com câmera que segue o sprite. Mostra
  as salas visitadas, a névoa, as portas com a cor da chave e, num HUD, o PV, o inventário e o botão
  Fugir.
- **Batalha:** a partida de sempre, entrando pela tela de versus. No versus, o Grupo aparece com o
  nome dele e o chefe com a fala dele.
- **Fim da incursão:** o que foi ganho, no estilo da tela de resultado.

## 9. O que muda no código atual

- **`MatchSetup` ganha campos:** o PV inicial de cada lado, os bônus do inventário (PV, EXP, energia)
  e o cenário ativo. Os três precisam ir também para o Worker da IA, que repete a partida pela seed.
- **O fim da partida devolve o PV final** do jogador para a incursão.
- **A recompensa de uma batalha** respeita o "não dá carta" do Grupo de Inimigos.
- **Oponentes com baralho de 10 cartas.** Hoje o baralho tem 20 cartas. Precisa conferir se alguma
  regra conta com isso, como a compra inicial e o fim do baralho (o jogo não tem regra de baralho
  vazio).

## 10. Ordem de construção

1. **Dados e Mestre** (feito): `data/dungeons.json`, `dungeon/data.ts`, a página Mestre ›
   Masmorras (`master/DungeonsEditor.vue`), o botão Novo e o Patch.
2. **Gerador** (feito): `dungeon/generator.ts`, a função pura da seção 2.4, com testes em
   `engine/__tests__/dungeonGenerator.test.ts`: toda chave antes da sua porta, nenhuma
   sobreposição, totais respeitados, mesma seed gera o mesmo mapa. O Mestre mostra a prévia do mapa
   com a seed.
3. **Exploração** (feito): `dungeon/run.ts` (regras da incursão, com testes em
   `engine/__tests__/dungeonRun.test.ts`) e a tela `play/dungeon/` (escolha da Masmorra e do
   baralho, mapa com névoa, sprite, portas, itens, HUD, Fugir, salvamento em `card-brawl/masmorra`).
   A tela é feita em Vue/SVG, não PixiJS: o mapa é pequeno e não precisa do motor do tabuleiro.
   Grupo, Invocador e Chefe barram a sala até a etapa 4.
4. **Ligação com a batalha** (feito): `play/dungeon/battle.ts` monta a partida da sala e aplica o
   resultado; o motor ganhou `MatchExtras` (PV inicial, PV e energia a mais, cenário em jogo), que o
   Worker da IA recebe pelo `MatchSetup`. Testes em `engine/__tests__/dungeonBattle.test.ts`.
   - O Bônus de EXP vale como EXP de conta a mais na recompensa da batalha.
   - O cenário da Masmorra entra como do oponente (o "dono" da Masmorra).
   - Sair do tabuleiro no meio da partida não muda a incursão: a batalha recomeça do zero.
5. **Campanha** (feito): `dungeon/campaign.ts` (ordem, liberação, prêmio, conclusões em
   `card-brawl/masmorra-feitas`) e o mapa da campanha em `play/dungeon/DungeonScreen.vue`, com a
   incursão em andamento, o texto de entrada e o prêmio. Testes em
   `engine/__tests__/dungeonCampaign.test.ts`.
   - A ordem vem do campo `order` da Masmorra (Mestre › Masmorras › Ordem na campanha).
   - Concluir de novo dá as moedas outra vez; a carta só vem na primeira conclusão.
   - Os nomes, temas e textos das Masmorras da campanha continuam em aberto (decisão D7).

As etapas 1 e 2 dão para testar sem tela nenhuma. A etapa 3 é a maior.

## Decisões em aberto

| # | Decisão | Recomendação |
|---|---|---|
| D1 | O grid da sala também é o tabuleiro da batalha? | Não. Explorar na sala, lutar no tabuleiro 16×12. Tabuleiros em forma de Cone ou Cruz mexeriam em fileiras de invocação, alcance e IA. |
| D2 | O PV máximo da incursão é o da partida normal? | Sim, para não mexer no equilíbrio das cartas. |
| D3 | Fugir custa o quê? | Perder os itens guardados, ficar com moedas e EXP. |
| D4 | Os Grupos de Inimigos usam uma personalidade de IA própria? | Usar os arquétipos existentes. Um baralho de 10 já os deixa mais fracos. |
| D5 | O jogador escolhe o baralho na entrada e fica com ele a incursão toda? | Sim. Trocar de baralho no meio tira o peso do PV que não volta. |
| D6 | Inimigos reaparecem numa sala já limpa? | Não. |
| D7 | Como as Masmorras entram na história da Taverna Bafo de Dragão? | A decidir pelo autor. As letras ainda não falam de Masmorras. |

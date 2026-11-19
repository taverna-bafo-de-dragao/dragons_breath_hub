# Card Brawl Tactics: arquitetura para sair do Hub

Este documento propõe como transformar o Card Brawl Tactics de uma página do Hub num jogo próprio:
com multiplayer, com as regras e o progresso protegidos num servidor e publicado nas lojas. O
visual atual (Vue + PixiJS) e o motor em TypeScript ficam.

As decisões que dependem do autor estão em [Decisões em aberto](#decisões-em-aberto). Valores de
lojas e de hospedagem são aproximados e devem ser conferidos antes de contratar.

## 1. Onde estamos

| Peça | Hoje |
|---|---|
| Motor | `engine/`: cerca de 6.100 linhas de TypeScript puro. Não usa Vue nem o navegador; o progresso grava num `KeyValueStore`, que no jogo é o `localStorage` e nos testes é um `Map`. Partida determinística: seed + ações reproduzem tudo. |
| IA | `engine/ai/`, rodando num Web Worker que espelha a partida pela seed e pelas ações aceitas. |
| Cliente | Vue 3 + PixiJS 8 + Vite, cerca de 20 mil linhas no total do jogo. Tabuleiro em PixiJS, menus e HUD em HTML/CSS. |
| Dados | `data/*.json` (as cartas sozinhas têm 1,3 MB). Assets em `public/games/card-brawl-web/` (49 MB) e Wiki em `public/wiki/card-brawl/` (5,8 MB). |
| Mestre | Páginas de edição dentro do próprio site (não têm link, mas vão no build) e o patch aplicado pelo servidor de desenvolvimento. |
| Testes | Mais de 500, em `engine/__tests__/`. |
| Publicação | Arquivos estáticos no GitHub Pages, dentro do Hub. O build já ofusca o código do jogo. |

**O que isso não permite:**
- multiplayer, porque não há servidor;
- proteger regras, IA e progresso, porque tudo roda e fica salvo no navegador, e quem quiser pode
  ler ou editar;
- publicar nas lojas, porque o jogo está preso ao site do Hub.

## 2. Decisão

Manter o motor em TypeScript e o visual web, e separar o jogo do Hub em três partes:

1. **Um cliente** que só desenha e envia intenções. O mesmo código vira a versão web, a de desktop
   (Steam) e a de celular.
2. **Um servidor** que é a autoridade: roda as partidas online, a IA, a economia e guarda contas e
   progresso. Ele usa o mesmo pacote de motor que o cliente.
3. **O Mestre** como ferramenta só de desenvolvimento, fora dos builds do jogo.

**Por que não refazer numa engine e portar para a web:**
- não resolve o multiplayer, que precisa de servidor de qualquer jeito;
- não resolve o código exposto, porque exportações web de engines também podem ser extraídas;
- perde o visual que já existe e repete a experiência do Godot.

O motor determinístico em TypeScript é a maior vantagem atual: roda igual no navegador, no
servidor e nos testes.

## 3. Organização do código

Um repositório próprio para o jogo, em monorepo:

```
card-brawl/
  packages/
    engine/      regras, IA, economia e dados (o engine/ e o data/ de hoje), sem navegador
    protocol/    os tipos das mensagens entre cliente e servidor
  apps/
    client/      o jogo (Vue + PixiJS); gera os builds web, desktop e celular
    server/      Node: contas, partidas, IA, economia
    master/      o Mestre, só local (edita os dados de packages/engine)
```

- **Hub:** fica só com o link do jogo e com a Wiki, que passa a ler os dados do pacote de motor.
- **Testes:** os de hoje vão para `packages/engine` sem mudar, e passam a rodar no CI a cada commit.

## 4. O servidor

### 4.1 Peças

| Peça | Recomendação | Por quê |
|---|---|---|
| Linguagem | Node + TypeScript | Roda o pacote de motor como está. |
| Partidas | WebSocket com salas: Colyseus, ou o pacote `ws` com salas próprias | O Colyseus já traz salas, matchmaking e reconexão. A sincronização de estado dele não é necessária: o jogo manda os próprios eventos. |
| Contas, progresso, loja | HTTP (Fastify ou Express) | Rotas simples: entrar, salvar, comprar pacote. |
| Banco | PostgreSQL | Contas, coleção, baralhos, moedas, conclusões da Masmorra. |
| Hospedagem | Uma máquina pequena (VPS) ou um serviço como Fly.io, Railway ou Render | Um jogo de turnos usa pouca CPU; começa com uma instância só. |

### 4.2 Partida online: o servidor como autoridade

O modelo atual (cada lado reproduz a partida pela seed e pelas ações) **não serve** para jogar
contra pessoas. Com a seed, cada cliente saberia a ordem do baralho e a mão do outro. Por isso:

1. O cliente manda uma **intenção** (`MatchAction`, o mesmo objeto de hoje).
2. O servidor valida com `MatchManager.submit`, que já recusa ações inválidas com um motivo.
3. O servidor manda a cada jogador os **eventos** da ação e um **retrato do estado** filtrados
   para ele.

O cliente desenha o que recebe. A fila de animações do tabuleiro já trabalha com eventos
(`MatchController.absorb`), então essa parte quase não muda.

**O que o filtro esconde de cada jogador:**
- a mão do adversário (só a quantidade de cartas);
- a ordem e o conteúdo dos dois baralhos (só a quantidade);
- as cartas compradas pelo adversário, no evento de compra;
- as criaturas escondidas do adversário (Furtividade, Invisível). Hoje o cliente só deixa de
  desenhar, mas a posição está no estado. Ver a decisão D4.

**O que precisa ser feito no motor:**
- serializar e reconstruir o `MatchState` a partir de JSON (hoje só existe `clone`);
- uma função de filtro por jogador, com testes que garantem que nada escondido vaza.

**O que fica igual:**
- as regras;
- a escolha de alvo pendente, que já espera a resposta do jogador ("awaiting");
- o desempate determinístico da IA.

**Itens novos de partida online:**
- tempo de turno;
- reconexão, que reenvia o retrato do estado;
- desistência.

### 4.3 Partida contra a IA e Masmorra

Há dois caminhos:

| | No servidor | No cliente, conferida depois |
|---|---|---|
| Como | A IA joga no servidor, como uma partida online contra um robô. | O cliente joga offline e envia o registro da partida (seed + ações). O servidor refaz a partida com o mesmo motor, roda a IA de novo para conferir as jogadas dela e só então dá as recompensas. |
| Offline | Não | Sim |
| Proteção | Total | As regras e a IA ficam no cliente (o código fica visível), mas não dá para trapacear nas recompensas: uma partida forjada não bate na conferência. |
| Custo de servidor | Maior (a IA roda lá) | Menor (só confere no fim) |

A recomendação é o segundo caminho. Ele aproveita o motor determinístico e mantém a campanha
jogável sem internet.

### 4.4 Contas e progresso

- **Para onde vai:** o progresso que hoje fica no `localStorage` vai para o servidor: moedas,
  coleção, baralhos, nível, habilidades, conclusões da Masmorra e a incursão salva.
- **Quem decide:** loja, pacotes e recompensas são calculados no servidor. O cliente só pede e
  mostra.
- **Formas de entrar:**
  - convidado (identificador do aparelho, que pode virar conta depois);
  - e-mail;
  - conta Steam na versão Steam;
  - Apple ou Google nos celulares.
- **Migração:** quem já tem progresso no navegador importa uma vez, com limites, para não virar
  porta de trapaça.

## 5. O que fica protegido e o que não

| Fica no servidor (protegido) | Fica no cliente (visível, sem problema) |
|---|---|
| Partidas online e o que cada um não pode ver | Visual, animações, sons |
| Economia: moedas, pacotes, recompensas | Dados das cartas (precisam aparecer na tela) |
| Contas e progresso | Motor e IA das partidas offline (conferidas pelo servidor) |
| Conferência das partidas contra a IA | |

- **Ofuscação:** a de hoje continua, mas só atrasa quem quer copiar. A proteção real é a
  autoridade do servidor.
- **Mestre:** sai dos builds do jogo.

## 6. Distribuição

O mesmo cliente gera todas as versões. Cada plataforma muda só a casca e alguns detalhes.

### 6.1 Resumo

| Plataforma | Dá? | Ferramenta | Custo para publicar | Parte da loja nas vendas |
|---|---|---|---|---|
| Navegador (site próprio, itch.io) | Sim | Build web (Vite) | Grátis | itch.io: o autor escolhe |
| Portais web (CrazyGames, Poki) | Sim | Build web + SDK do portal | Grátis (aprovação do portal) | Divisão de receita de anúncios |
| Steam (Windows, Mac, Linux, Steam Deck) | Sim | Electron (recomendado) ou Tauri | 100 dólares por jogo | 30% |
| Epic, GOG | Sim | O mesmo build da Steam | Varia | Epic: 12%; GOG: varia |
| Android (Google Play) | Sim | Capacitor | 25 dólares, uma vez | 15% a 30% |
| iOS (App Store) | Sim | Capacitor | 99 dólares por ano | 15% a 30% |
| Switch, PlayStation, Xbox | Não diretamente | Port nativo | Kit de desenvolvimento e aprovação de cada fabricante | Varia |

### 6.2 Desktop: Steam e outras lojas de PC

- **Electron ou Tauri** (decisão D1):

  | | Electron | Tauri |
  |---|---|---|
  | Navegador embutido | Leva o Chromium junto | Usa o do sistema (Edge no Windows, Safari no Mac, WebKitGTK no Linux) |
  | Tamanho do jogo | Maior (cerca de 100 MB a mais) | Pequeno |
  | Comportamento | Igual em Windows, Mac, Linux e Steam Deck | Pode variar entre sistemas; WebGL no Linux e no Steam Deck é o ponto fraco |
  | Integração com a Steam | Madura (`steamworks.js`) | Possível, menos usada |

  Recomendação: **Electron**, porque o tabuleiro em PixiJS precisa de WebGL igual em todo lugar,
  inclusive no Steam Deck.

- **Steamworks:** conquistas, nuvem da Steam para o save offline, entrada com a conta Steam e
  overlay. O overlay em Electron exige ajustes conhecidos; vale testar cedo.
- **Steam Deck:** para ganhar o selo "Verificado", o jogo precisa funcionar todo com controle, sem
  mouse. Hoje ele depende do mouse: é o maior trabalho da versão Steam. A tela sensível ao toque
  ajuda, mas não basta para o selo.
- **Cuidados:** desligar no Electron o acesso do jogo ao Node (`contextIsolation`, sem
  `nodeIntegration`). O pacote do Electron pode ser aberto como um site, e mais uma vez a
  proteção vem do servidor.
- **Caminho comum:** publicar primeiro em Acesso Antecipado com a campanha e a Masmorra (offline)
  e ligar o multiplayer depois.

### 6.3 Celular: Android e iOS

- **Capacitor** empacota o build web num app nativo, que roda no navegador embutido do sistema.
  WebGL e PixiJS funcionam nos dois.
- **Tela:**
  - fixar a tela deitada;
  - respeitar as áreas seguras (entalhe, barra de gestos);
  - tamanho de toque mínimo para cartas e botões.

  A escala do HUD que já existe ajuda.
- **Som:** os celulares só tocam som depois de um toque do jogador. O jogo já espera o primeiro
  clique para a tela cheia e deve fazer o mesmo com o áudio.
- **Desempenho:** testar o tabuleiro e as animações do pixelfx em celulares medianos. Pode ser
  preciso reduzir efeitos ou a resolução das animações.
- **Regras das lojas:**
  - se o jogo vender moedas ou pacotes por dinheiro de verdade, Apple e Google exigem o sistema de
    compra delas, com a parte delas;
  - moedas que só se ganham jogando não têm essa exigência;
  - a Apple recusa apps que pareçam só um site embrulhado, mas um jogo completo não tem esse
    problema.
- **Tamanho:** com 49 MB de assets, o app fica dentro dos limites das duas lojas.

### 6.4 Web

- **Fica como hoje**, num endereço próprio do jogo; o Hub passa a ter só o link. O multiplayer
  funciona também no navegador.
- **itch.io:** recebe o mesmo build num zip, como jogo HTML5.
- **Portais web (CrazyGames, Poki):** pedem o SDK deles (anúncios, pausa, carregamento) e um limite
  de tamanho no primeiro carregamento. Os 49 MB de assets precisariam carregar aos poucos.

### 6.5 Consoles

Switch, PlayStation e Xbox não rodam Electron nem Capacitor. Chegar a eles exige um port nativo
(por exemplo, para Unity ou Godot). Isso fica para depois, se o jogo pedir.

As regras em TypeScript, com mais de 500 testes, servem de especificação exata para reescrever o
motor e encurtam esse port. Foi o caminho de Vampire Survivors, que saiu em JavaScript na Steam e
só depois foi portado para chegar aos consoles.

## 7. Custos mensais e únicos (aproximados)

| Item | Custo |
|---|---|
| Servidor (uma instância pequena) | Cerca de 5 a 25 dólares por mês |
| Banco PostgreSQL gerenciado | De 0 (planos gratuitos) a cerca de 20 dólares por mês |
| Domínio do jogo | Cerca de 15 dólares por ano |
| Steam | 100 dólares por jogo, uma vez |
| Apple | 99 dólares por ano |
| Google Play | 25 dólares, uma vez |
| Certificado de assinatura de código para Windows (evita o alerta do SmartScreen) | Opcional, de dezenas a algumas centenas de dólares por ano |

## 8. Etapas

Cada etapa entrega algo jogável e pode parar ali.

| # | Etapa | Entrega | Tamanho |
|---|---|---|---|
| 0 | **Repositório próprio e pacote do motor** | Monorepo, testes no CI, Hub só com o link e a Wiki | P |
| 1 | **Casca de jogo e sensação de jogo** | Tela cheia, menus como cenas, impacto, sons, teclado e controle | M |
| 2 | **Versão desktop offline** | Build Electron, página na Steam, Acesso Antecipado com campanha e Masmorra | M |
| 3 | **Contas e progresso no servidor** | Entrar, salvar na nuvem, loja e recompensas no servidor, conferência das partidas contra a IA | G |
| 4 | **Partidas online** | Salas, matchmaking, filtro por jogador, tempo de turno, reconexão | G |
| 5 | **Celular** | Builds Capacitor, ajustes de toque e desempenho, lojas | M |
| 6 | **Consoles (opcional)** | Port nativo | G |

P, M e G indicam o tamanho relativo, não um prazo.

- **Etapas 1 e 2:** juntas já levam o jogo à Steam sem servidor.
- **Etapa 3:** é o pré-requisito da etapa 4 e de qualquer venda com dinheiro.

## Decisões em aberto

| # | Decisão | Recomendação |
|---|---|---|
| D1 | Electron ou Tauri para desktop? | Electron: o WebGL igual em todo lugar, inclusive no Steam Deck. |
| D2 | Colyseus ou WebSocket próprio? | Colyseus para salas, matchmaking e reconexão; os eventos do jogo seguem próprios. |
| D3 | Partidas contra a IA: no servidor ou no cliente conferidas depois? | No cliente, conferidas (offline e mais barato). |
| D4 | Criaturas escondidas no online: o retrato do estado as omite? | Sim. Andar para a casa de uma criatura escondida é recusado pelo servidor, o que a revela. É o comportamento esperado de um esconderijo. |
| D5 | O jogo vai vender moedas ou pacotes por dinheiro? | Decidir antes da etapa 3: muda as regras das lojas de celular e o cuidado com a economia. |
| D6 | Formas de entrar | Convidado e e-mail primeiro; Steam, Apple e Google em cada versão. |
| D7 | O progresso de hoje (no navegador) migra? | Sim, uma vez por conta e com limites. |
| D8 | Steam Deck "Verificado" na primeira versão? | Não. Lançar como "Jogável" e fazer o controle completo depois. |

# Taverna Bafo de Dragão — Hub

Site em Vue 3 + Vite que reúne vários sistemas de RPG, cada um com seu livro, suas regras e seu visual. A página inicial é o seletor de sistemas.

## A lore fica em outro projeto

As campanhas publicadas, os mundos e o material de origem dos sistemas ficam em [`dragons_breath_lore`](https://github.com/taverna-bafo-de-dragao/dragons_breath_lore), que precisa estar **ao lado** deste projeto:

```
C:\Projetos\
  dragons_breath_hub\     este projeto
  dragons_breath_lore\    a lore
```

Outro lugar: defina `LORE_DIR` (caminho relativo a este projeto ou absoluto). O que o Hub usa da lore:

| Lore | Uso no Hub |
|---|---|
| `campaigns/<id>.json` | Wiki das campanhas. Servido em `stories/<id>.json` no `npm run dev` e copiado para `dist/stories/` no build |
| `campaigns/_history/<id>/` | Versão anterior, gravada pelo botão **Publicar** do gerenciador |
| `systems/<sistema>/` | Fonte dos scripts de conteúdo e imagens (`scripts/*.mjs`) |

O Hub é o único projeto que grava na lore, e só em `campaigns/`. Depois de publicar, faça o commit no repositório da lore.

| Sistema | Gênero | Rota |
|---|---|---|
| Projeto: Vanguarda | Quadrinhos, super-heróis | `#/vanguarda` |
| Desolação | Survival horror, pós-apocalíptico | `#/desolacao` |
| Hipotéticos | Sátira política, eleições | `#/hipoteticos` |

Abaixo dos sistemas fica a seção **Jogos**. Os jogos não moram no Hub: cada um tem o próprio repositório e é publicado à parte ([dragons_breath_games](https://github.com/taverna-bafo-de-dragao/dragons_breath_games)). O Hub só mostra o cartão do jogo, com os botões Jogar e Wiki apontando para o endereço publicado; a lista fica em `src/games/index.js`. Links antigos (`#/jogos/<id>/...`) seguem para o jogo publicado.

| Jogo | Publicado em |
|---|---|
| Card Brawl Tactics | https://taverna-bafo-de-dragao.github.io/dragons_breath_card_brawl_web/ |

## Rodar

```bash
npm install
npm run dev
```

Abre em http://localhost:5173. Para gerar a versão estática (pasta `dist/`, funciona em qualquer hospedagem estática):

```bash
npm run build
```

## Publicar

O Hub fica em https://taverna-bafo-de-dragao.github.io/dragons_breath_hub/ (GitHub Pages, branch `gh-pages`). O build é feito nesta máquina, porque precisa da lore, que é privada:

```bash
npm run publish:pages      # build + commit na gh-pages
git push origin gh-pages   # publica
```

## Estrutura

```
src/
  main.js, App.vue       rotas (/, /:sistema, /:sistema/:capítulo/...) e casca do site
  core/                  motor comum: Markdown, renderização inline, livro, busca, dados, estado, ícones
    sistema.js          registro dos sistemas e sistema ativo (U(), up(), asset())
    book.js              createBook(): capítulos → páginas, sumário, rotas e índice de busca
  components/            layout e blocos comuns (navegação, capítulo, tabelas, abas, cards, widgets de d20)
  hub/                   seletor de sistemas (HubView.vue, hub.css)
  stories/               Wiki das campanhas: gm/ (gerenciador do Mestre), wiki/, systems/ (modelos D&D 5E e editions/), img/
  games/index.js         cartões dos jogos (endereços dos jogos publicados)
  systems/
    index.js             lista dos sistemas do HUB
    vanguard/            content/, lib/ (livro, termos, ícones, ficha), components/ (poderes, ficha), styles/
    desolation/          content/, lib/ (livro, termos, glossário, ícones), components/, theme.css, icons.json
    hypotheticals/       content/ (gerado), lib/ (livro, termos e glossário, ícones), components/ (Backgrounds, mapa, calculadora), theme.css
  styles/main.css        estilos comuns (o tema padrão é o da Vanguarda)
public/img/<pasta>/     artes de cada sistema (vanguard, desolation, hypotheticals); public/img/stories e games: capas do Hub
scripts/                 gen-icons.mjs, logo.mjs (Vanguarda), desolacao-img.mjs, hipoteticos-content.mjs, hipoteticos-img.mjs
```

Cada sistema exporta em `systems/<pasta>/index.js` um objeto com: identidade (nome, gênero, logo, emblema, capas), `book` (feito com `createBook`), `inline` (condições, termos com ícone e, se houver, links de poderes), `glossary`, `icons`, `home`, `blocks` (blocos especiais do Markdown), `widgets`, `search` e, opcionalmente, `sheet` (ficha) e `powers` (navegador e painel de poderes).

### Adicionar um sistema

1. Crie `src/systems/<pasta>/` (nome em inglês) com `index.js`, o conteúdo em `content/` e o tema em `theme.css` (variáveis sob `:root[data-sistema="<id>"]`).
2. Ponha as imagens em `public/img/<pasta>/` (pasta em inglês; ligue o id à pasta em `IMG_DIR`, `src/core/sistema.js`).
3. Acrescente o sistema em `src/systems/index.js`.
4. Rode `node scripts/gen-icons.mjs` para incluir os ícones novos.

## Extensões do Markdown usadas no conteúdo

| Sintaxe | Efeito |
|---|---|
| `# Título {#id img=... cor=... arquetipo}` | Nova página do capítulo (com arte e cor) |
| `{tabela progressao\|filtro\|loja\|rolavel\|acumulativa\|linhagens}` | Comportamento interativo da tabela seguinte |
| `:::nota Título` / `:::dica` / `:::bloco` | Caixas de destaque |
| `:::cards` / `:::tabs` | Cards e abas, separados por `###` |
| `:::ficha` | Lista `**Chave:** valor` exibida como ficha |
| `:::widget nome` | Calculadoras e simuladores (`vantagem`, `estabilizacao`, `sobrecarga`…) |
| `{ch N}` | Custo em Cargas Heroicas (Vanguarda) |

Links internos do conteúdo (`#/regras/...`) ganham sozinhos o prefixo do sistema ativo.

## Ícones e imagens

- `scripts/gen-icons.mjs` gera `src/core/icons.js` só com os ícones usados: a relação da Vanguarda (`../dragons_breath_lore/systems/vanguard/docs/Projeto Vanguarda - Relacao de Icones.csv`), a do Desolação (`src/systems/desolation/icons.json`) e os nomes MDI citados no código. Rode de novo sempre que uma relação mudar:

```bash
node scripts/gen-icons.mjs
```

- `scripts/logo.mjs` gera os logos da Vanguarda em `public/img/vanguard/`.
- `scripts/desolacao-img.mjs` prepara as imagens do Desolação a partir de `../dragons_breath_lore/systems/desolation/images`: retratos das Especialidades, cenários convertidos para preto e branco (usados como fundo), logo, emblema e favicon.
- `scripts/hipoteticos-content.mjs` importa o livro `../dragons_breath_lore/systems/hypotheticals/Hipotéticos — Livro de Regras.md` para `src/systems/hypotheticals/content/` (limpa a formatação, divide em capítulos, transforma as tabelas de Backgrounds em cartões e insere o mapa e a calculadora). Rode de novo sempre que o livro mudar; não edite os capítulos gerados à mão.
- `scripts/hipoteticos-img.mjs` prepara as artes de `../dragons_breath_lore/systems/hypotheticals/art`: retratos dos Backgrounds, candidatos de exemplo, capa, emblema (a urna da capa) e favicon. O logo é `public/img/hypotheticals/logo-hipoteticos.svg`.
- Créditos: inclui material do System Reference Document 5.1 (SRD 5.1), da Wizards of the Coast LLC, licenciado sob a Creative Commons Atribuição 4.0 Internacional (https://creativecommons.org/licenses/by/4.0/legalcode). Ícones: Material Design Icons (Pictogrammers, Apache 2.0) e Font Awesome Free (CC BY 4.0). O crédito do SRD aparece no rodapé do HUB e precisa continuar lá. Mapa do Bostil (Hipotéticos): @svg-maps/brazil (Victor Cazanave), baseado em MapSVG, CC BY 4.0, em src/systems/hypotheticals/lib/brasil-map.js; o crédito aparece embaixo do mapa.

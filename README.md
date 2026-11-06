# HUB — Livros básicos interativos

Site em Vue 3 + Vite que reúne vários universos de RPG, cada um com seu livro, suas regras e seu visual. A página inicial é o seletor de universos.

| Universo | Gênero | Rota |
|---|---|---|
| Projeto: Vanguarda | Quadrinhos, super-heróis | `#/vanguarda` |
| Desolação | Survival horror, pós-apocalíptico | `#/desolacao` |
| Hipotéticos | Sátira política, eleições | `#/hipoteticos` |

Abaixo dos universos fica a seção **Jogos**. Cada jogo é um export Web do Godot em `public/games/<id>/`, aberto sozinho em nova aba pelo botão Jogar; a lista fica em `src/games/index.js`.

| Jogo | Arquivos | Wiki |
|---|---|---|
| Card Brawl Tactics | `public/games/card-brawl/` | `#/jogos/card-brawl/wiki` (dados em `public/wiki/card-brawl/`) |

O export e os dados da Wiki são **gerados pelo projeto do jogo**; não edite à mão. Na pasta do projeto Godot:

```bash
../Godot_v4.6.2-stable_win64_console.exe --headless --path . --export-release "Web"
```

```bash
../Godot_v4.6.2-stable_win64_console.exe --headless --path . -s res://tools/export_wiki.gd -- "<caminho do Site>/public/wiki/card-brawl"
```

O `index.pck` do jogo tem cerca de 73 MB (abaixo do limite de 100 MB por arquivo do GitHub).

## Rodar

```bash
npm install
npm run dev
```

Abre em http://localhost:5173. Para gerar a versão estática (pasta `dist/`, funciona em qualquer hospedagem estática):

```bash
npm run build
```

## Estrutura

```
src/
  main.js, App.vue       rotas (/, /:universo, /:universo/:capítulo/...) e casca do site
  core/                  motor comum: Markdown, renderização inline, livro, busca, dados, estado, ícones
    universe.js          registro dos universos e universo ativo (U(), up(), asset())
    book.js              createBook(): capítulos → páginas, sumário, rotas e índice de busca
  components/            layout e blocos comuns (navegação, capítulo, tabelas, abas, cards, widgets de d20)
  hub/                   seletor de universos (HubView.vue, hub.css)
  universes/
    index.js             lista dos universos do HUB
    vanguarda/           content/, lib/ (livro, termos, ícones, ficha), components/ (poderes, ficha), styles/
    desolacao/           content/, lib/ (livro, termos, glossário, ícones), components/, theme.css, icons.json
    hipoteticos/         content/ (gerado), lib/ (livro, termos e glossário, ícones), components/ (Backgrounds, mapa, calculadora), theme.css
  styles/main.css        estilos comuns (o tema padrão é o da Vanguarda)
public/img/<universo>/   artes de cada universo
scripts/                 gen-icons.mjs, logo.mjs (Vanguarda), desolacao-img.mjs, hipoteticos-content.mjs, hipoteticos-img.mjs
```

Cada universo exporta em `universes/<id>/index.js` um objeto com: identidade (nome, gênero, logo, emblema, capas), `book` (feito com `createBook`), `inline` (condições, termos com ícone e, se houver, links de poderes), `glossary`, `icons`, `home`, `blocks` (blocos especiais do Markdown), `widgets`, `search` e, opcionalmente, `sheet` (ficha) e `powers` (navegador e painel de poderes).

### Adicionar um universo

1. Crie `src/universes/<id>/` com `index.js`, o conteúdo em `content/` e o tema em `theme.css` (variáveis sob `:root[data-universe="<id>"]`).
2. Ponha as imagens em `public/img/<id>/`.
3. Acrescente o universo em `src/universes/index.js`.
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

Links internos do conteúdo (`#/regras/...`) ganham sozinhos o prefixo do universo ativo.

## Ícones e imagens

- `scripts/gen-icons.mjs` gera `src/core/icons.js` só com os ícones usados: a relação da Vanguarda (`../Claude outputs/Projeto Vanguarda - Relacao de Icones.csv`), a do Desolação (`src/universes/desolacao/icons.json`) e os nomes MDI citados no código. Rode de novo sempre que uma relação mudar:

```bash
node scripts/gen-icons.mjs
```

- `scripts/logo.mjs` gera os logos da Vanguarda em `public/img/vanguarda/`.
- `scripts/desolacao-img.mjs` prepara as imagens do Desolação a partir de `../Desolação/Imagens`: retratos das Especialidades, cenários convertidos para preto e branco (usados como fundo), logo, emblema e favicon.
- `scripts/hipoteticos-content.mjs` importa o livro `../Hipotéticos/Hipotéticos — Livro de Regras.md` para `src/universes/hipoteticos/content/` (limpa a formatação, divide em capítulos, transforma as tabelas de Backgrounds em cartões e insere o mapa e a calculadora). Rode de novo sempre que o livro mudar; não edite os capítulos gerados à mão.
- `scripts/hipoteticos-img.mjs` prepara as artes de `../Hipotéticos/Artes`: retratos dos Backgrounds, candidatos de exemplo, capa, emblema (a urna da capa) e favicon. O logo é `public/img/hipoteticos/logo-hipoteticos.svg`.
- Créditos: inclui material do System Reference Document 5.1 (SRD 5.1), da Wizards of the Coast LLC, licenciado sob a Creative Commons Atribuição 4.0 Internacional (https://creativecommons.org/licenses/by/4.0/legalcode). Ícones: Material Design Icons (Pictogrammers, Apache 2.0) e Font Awesome Free (CC BY 4.0). O crédito do SRD aparece no rodapé do HUB e precisa continuar lá. Mapa do Bostil (Hipotéticos): @svg-maps/brazil (Victor Cazanave), baseado em MapSVG, CC BY 4.0, em src/universes/hipoteticos/lib/brasil-map.js; o crédito aparece embaixo do mapa.

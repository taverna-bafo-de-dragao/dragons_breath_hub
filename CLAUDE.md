# dragons_breath_hub

Site da Taverna Bafo de Dragão: wikis das campanhas, livros dos sistemas de RPG e catálogo de jogos. Estrutura e comandos no [README](README.md).

## Regras deste projeto

- Toda tarefa com mais de um passo usa **pelo menos 2 subagentes** (skill `taverna-delegacao`). Os agentes do projeto ficam em `.claude/agents/`.
- A lore vem de `C:\Projetos\dragons_breath_lore` (veja a skill `taverna-lore`). O Hub só grava lá em `campaigns/`, pelo botão Publicar. Depois de publicar, lembre o autor de commitar na lore.
- Jogos: o Hub só lista os jogos em `src/games/index.js`, com o endereço publicado de cada um (contrato de publicação em `dragons_breath_games/docs/`). Código de jogo não volta para cá.
- Testes: `npm test`. Build: `npm run build`. Os dois precisam da lore ao lado.

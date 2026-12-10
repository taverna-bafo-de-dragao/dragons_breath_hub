# dragons_breath_hub

Site da Taverna Bafo de Dragão: wikis das campanhas, livros dos sistemas de RPG e catálogo de jogos. Estrutura e comandos no [README](README.md).

## Regras deste projeto

- Toda tarefa com mais de um passo usa **pelo menos 2 subagentes** (skill `taverna-delegacao`). Os agentes do projeto ficam em `.claude/agents/`.
- A lore vem de `C:\Projetos\dragons_breath_lore` (veja a skill `taverna-lore`). O Hub só grava lá em `campaigns/`, pelo botão Publicar. Depois de publicar, lembre o autor de commitar na lore.
- Jogos: o Hub lista os jogos em `src/games/index.js`. O destino é cada jogo ser publicado no próprio repositório e o Hub só apontar para a URL (`src`). O Card Brawl ainda mora em `src/games/card-brawl` até ser extraído.
- Testes: `npm test`. Build: `npm run build`. Os dois precisam da lore ao lado.
- Falha conhecida: `scenarios.test.ts > #19 Ambiente: objetos > somem quando outro cenário entra` já falhava antes da separação.

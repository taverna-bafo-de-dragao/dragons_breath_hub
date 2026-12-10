# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-16 19:11 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 2 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Configurações do motor

Novos valores padrão para `CONFIG_DEFAULTS` em `src/games/card-brawl/engine/config.ts`.

| Chave | Nome | Antes | Depois |
|---|---|---|---|
| `starting_coins` | Moedas iniciais | 1000 | 100000 |
| `starting_level` | Nível inicial | 1 | 100 |

```json
{
  "starting_coins": 100000,
  "starting_level": 100
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {},
  "opponents": {},
  "newCollections": {},
  "collections": {},
  "config": {
    "starting_coins": 100000,
    "starting_level": 100
  },
  "animations": {},
  "effectAnimations": {
    "classEffects": {},
    "statuses": {}
  },
  "texts": {},
  "icons": {},
  "sounds": {}
}
```

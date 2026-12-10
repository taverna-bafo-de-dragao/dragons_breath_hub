# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-16 21:21 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 2 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Configurações do motor

Novos valores padrão para `CONFIG_DEFAULTS` em `src/games/card-brawl/engine/config.ts`.

| Chave | Nome | Antes | Depois |
|---|---|---|---|
| `ui_card_present_scale` | Tamanho | 1.7 | 2 |
| `ui_card_present_y` | Posição vertical | 0 | -10 |

```json
{
  "ui_card_present_scale": 2,
  "ui_card_present_y": -10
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
    "ui_card_present_scale": 2,
    "ui_card_present_y": -10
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

# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 15:06 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações de efeitos de classe e condições

Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.

```json
{
  "classEffects": {},
  "statuses": {
    "2": {
      "animation": "pixelfx:status/bleeding",
      "color": null,
      "fps": 15
    },
    "11": {
      "animation": "pixelfx:status/poisoned",
      "color": null,
      "fps": 15,
      "tint": "#ff4d4d"
    },
    "12": {
      "animation": "pixelfx:status/bleeding",
      "color": null,
      "fps": 15
    }
  }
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
  "config": {},
  "animations": {},
  "effectAnimations": {
    "classEffects": {},
    "statuses": {
      "2": {
        "animation": "pixelfx:status/bleeding",
        "color": null,
        "fps": 15
      },
      "11": {
        "animation": "pixelfx:status/poisoned",
        "color": null,
        "fps": 15,
        "tint": "#ff4d4d"
      },
      "12": {
        "animation": "pixelfx:status/bleeding",
        "color": null,
        "fps": 15
      }
    }
  },
  "texts": {},
  "icons": {},
  "sounds": {}
}
```

# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 17:27 (UTC) pela página do Mestre. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações de efeitos de classe e condições

Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.

```json
{
  "classEffects": {
    "15": {
      "animation": "pixelfx:holy/heal-aoe",
      "color": 4,
      "fps": 15
    }
  },
  "statuses": {
    "40": {
      "animation": "pixelfx:status/cursed",
      "color": null,
      "fps": 15
    },
    "41": {
      "animation": "pixelfx:shadow/necro-skulls",
      "color": null,
      "fps": 15,
      "tint": "#4900d1"
    },
    "45": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 4,
      "fps": 15
    },
    "52": {
      "animation": "pixelfx:holy/resurrection",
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
    "classEffects": {
      "15": {
        "animation": "pixelfx:holy/heal-aoe",
        "color": 4,
        "fps": 15
      }
    },
    "statuses": {
      "40": {
        "animation": "pixelfx:status/cursed",
        "color": null,
        "fps": 15
      },
      "41": {
        "animation": "pixelfx:shadow/necro-skulls",
        "color": null,
        "fps": 15,
        "tint": "#4900d1"
      },
      "45": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 4,
        "fps": 15
      },
      "52": {
        "animation": "pixelfx:holy/resurrection",
        "color": null,
        "fps": 15
      }
    }
  },
  "texts": {},
  "icons": {}
}
```

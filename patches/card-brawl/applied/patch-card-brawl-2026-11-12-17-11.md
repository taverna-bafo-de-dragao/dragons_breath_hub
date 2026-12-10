# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 17:11 (UTC) pela página do Mestre. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações de efeitos de classe e condições

Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.

```json
{
  "classEffects": {
    "0": {
      "animation": null,
      "color": null,
      "fps": 15
    },
    "1": {
      "animation": null,
      "color": null,
      "fps": 15
    },
    "2": {
      "animation": null,
      "color": null,
      "fps": 15
    },
    "3": {
      "animation": "pixelfx:status/rage",
      "color": 7,
      "fps": 15
    },
    "4": {
      "animation": null,
      "color": null,
      "fps": 15
    },
    "5": {
      "animation": null,
      "color": null,
      "fps": 15
    },
    "6": {
      "animation": "pixelfx:status/haste",
      "color": 3,
      "fps": 15
    },
    "7": {
      "animation": null,
      "color": null,
      "fps": 15
    },
    "8": {
      "animation": "pixelfx:explosions/smoke-bomb",
      "color": null,
      "fps": 15
    },
    "9": {
      "animation": null,
      "color": null,
      "fps": 15
    },
    "10": {
      "animation": null,
      "color": null,
      "fps": 15
    },
    "11": {
      "animation": null,
      "color": null,
      "fps": 15
    },
    "12": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 8,
      "fps": 15
    },
    "14": {
      "animation": null,
      "color": null,
      "fps": 15
    },
    "15": {
      "animation": null,
      "color": null,
      "fps": 15
    },
    "17": {
      "animation": null,
      "color": null,
      "fps": 15
    },
    "18": {
      "animation": "pixelfx:holy/blessing",
      "color": null,
      "fps": 15
    },
    "19": {
      "animation": null,
      "color": 4,
      "fps": 15
    }
  },
  "statuses": {}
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
      "0": {
        "animation": null,
        "color": null,
        "fps": 15
      },
      "1": {
        "animation": null,
        "color": null,
        "fps": 15
      },
      "2": {
        "animation": null,
        "color": null,
        "fps": 15
      },
      "3": {
        "animation": "pixelfx:status/rage",
        "color": 7,
        "fps": 15
      },
      "4": {
        "animation": null,
        "color": null,
        "fps": 15
      },
      "5": {
        "animation": null,
        "color": null,
        "fps": 15
      },
      "6": {
        "animation": "pixelfx:status/haste",
        "color": 3,
        "fps": 15
      },
      "7": {
        "animation": null,
        "color": null,
        "fps": 15
      },
      "8": {
        "animation": "pixelfx:explosions/smoke-bomb",
        "color": null,
        "fps": 15
      },
      "9": {
        "animation": null,
        "color": null,
        "fps": 15
      },
      "10": {
        "animation": null,
        "color": null,
        "fps": 15
      },
      "11": {
        "animation": null,
        "color": null,
        "fps": 15
      },
      "12": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 8,
        "fps": 15
      },
      "14": {
        "animation": null,
        "color": null,
        "fps": 15
      },
      "15": {
        "animation": null,
        "color": null,
        "fps": 15
      },
      "17": {
        "animation": null,
        "color": null,
        "fps": 15
      },
      "18": {
        "animation": "pixelfx:holy/blessing",
        "color": null,
        "fps": 15
      },
      "19": {
        "animation": null,
        "color": 4,
        "fps": 15
      }
    },
    "statuses": {}
  },
  "texts": {},
  "icons": {}
}
```

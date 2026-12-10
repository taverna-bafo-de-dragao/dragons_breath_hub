# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 17:23 (UTC) pela página do Mestre. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações de efeitos de classe e condições

Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.

```json
{
  "classEffects": {},
  "statuses": {
    "16": {
      "animation": "pixelfx:status/burning",
      "color": null,
      "fps": 15
    },
    "17": {
      "animation": "pixelfx:spawn/dissolve-burn",
      "color": null,
      "fps": 15
    },
    "18": {
      "animation": "pixelfx:status/frozen",
      "color": null,
      "fps": 15
    },
    "20": {
      "animation": "pixelfx:spawn/shatter-death",
      "color": null,
      "fps": 15
    },
    "22": {
      "animation": "pixelfx:lightning/electrified",
      "color": null,
      "fps": 15
    },
    "25": {
      "animation": "pixelfx:nature/leaf-storm",
      "color": 5,
      "fps": 15
    },
    "26": {
      "animation": "pixelfx:nature/tornado",
      "color": 5,
      "fps": 15
    },
    "27": {
      "animation": "pixelfx:nature/earth-spike",
      "color": 3,
      "fps": 15
    },
    "28": {
      "animation": "pixelfx:nature/spore-burst",
      "color": 3,
      "fps": 15
    },
    "29": {
      "animation": "pixelfx:nature/root-snare",
      "color": 3,
      "fps": 15
    },
    "30": {
      "animation": "pixelfx:water/splash",
      "color": null,
      "fps": 15
    },
    "31": {
      "animation": "pixelfx:water/geyser",
      "color": null,
      "fps": 15
    },
    "32": {
      "animation": "pixelfx:water/whirlpool",
      "color": null,
      "fps": 15
    },
    "33": {
      "animation": "pixelfx:water/wave-crash",
      "color": null,
      "fps": 15
    },
    "36": {
      "animation": "pixelfx:spawn/dissolve-burn",
      "color": null,
      "fps": 15,
      "tint": "#bfd933"
    },
    "38": {
      "animation": "pixelfx:status/poisoned",
      "color": null,
      "fps": 15
    },
    "39": {
      "animation": "pixelfx:spawn/disintegrate",
      "color": 3,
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
      "16": {
        "animation": "pixelfx:status/burning",
        "color": null,
        "fps": 15
      },
      "17": {
        "animation": "pixelfx:spawn/dissolve-burn",
        "color": null,
        "fps": 15
      },
      "18": {
        "animation": "pixelfx:status/frozen",
        "color": null,
        "fps": 15
      },
      "20": {
        "animation": "pixelfx:spawn/shatter-death",
        "color": null,
        "fps": 15
      },
      "22": {
        "animation": "pixelfx:lightning/electrified",
        "color": null,
        "fps": 15
      },
      "25": {
        "animation": "pixelfx:nature/leaf-storm",
        "color": 5,
        "fps": 15
      },
      "26": {
        "animation": "pixelfx:nature/tornado",
        "color": 5,
        "fps": 15
      },
      "27": {
        "animation": "pixelfx:nature/earth-spike",
        "color": 3,
        "fps": 15
      },
      "28": {
        "animation": "pixelfx:nature/spore-burst",
        "color": 3,
        "fps": 15
      },
      "29": {
        "animation": "pixelfx:nature/root-snare",
        "color": 3,
        "fps": 15
      },
      "30": {
        "animation": "pixelfx:water/splash",
        "color": null,
        "fps": 15
      },
      "31": {
        "animation": "pixelfx:water/geyser",
        "color": null,
        "fps": 15
      },
      "32": {
        "animation": "pixelfx:water/whirlpool",
        "color": null,
        "fps": 15
      },
      "33": {
        "animation": "pixelfx:water/wave-crash",
        "color": null,
        "fps": 15
      },
      "36": {
        "animation": "pixelfx:spawn/dissolve-burn",
        "color": null,
        "fps": 15,
        "tint": "#bfd933"
      },
      "38": {
        "animation": "pixelfx:status/poisoned",
        "color": null,
        "fps": 15
      },
      "39": {
        "animation": "pixelfx:spawn/disintegrate",
        "color": 3,
        "fps": 15
      }
    }
  },
  "texts": {},
  "icons": {}
}
```

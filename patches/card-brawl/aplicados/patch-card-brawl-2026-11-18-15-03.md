# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 15:03 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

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
    "5": {
      "animation": "pixelfx:status/confused",
      "color": null,
      "fps": 15,
      "tint": "#ff66bf"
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
    },
    "15": {
      "animation": "pixelfx:status/burning",
      "color": null,
      "fps": 15,
      "tint": "#ff7326"
    },
    "16": {
      "animation": "pixelfx:status/burning",
      "color": null,
      "fps": 15,
      "tint": "#ff7326"
    },
    "17": {
      "animation": "pixelfx:spawn/dissolve-burn",
      "color": null,
      "fps": 15,
      "tint": "#ff7326"
    },
    "18": {
      "animation": "pixelfx:status/slowed",
      "color": null,
      "fps": 15,
      "tint": "#99e6ff"
    },
    "19": {
      "animation": "pixelfx:status/frozen",
      "color": null,
      "fps": 15,
      "tint": "#99e6ff"
    },
    "20": {
      "animation": "pixelfx:spawn/shatter-death",
      "color": null,
      "fps": 15,
      "tint": "#99e6ff"
    },
    "21": {
      "animation": "pixelfx:lightning/electrified",
      "color": null,
      "fps": 15,
      "tint": "#3b6cff"
    },
    "22": {
      "animation": "pixelfx:lightning/electrified",
      "color": null,
      "fps": 15,
      "tint": "#3b6cff"
    },
    "23": {
      "animation": "pixelfx:lightning/thunderclap",
      "color": null,
      "fps": 15,
      "tint": "#3b6cff"
    },
    "24": {
      "animation": "pixelfx:nature/leaf-storm",
      "color": 5,
      "fps": 15,
      "tint": "#ccf2ff"
    },
    "25": {
      "animation": "pixelfx:nature/leaf-storm",
      "color": 5,
      "fps": 15,
      "tint": "#ccf2ff"
    },
    "26": {
      "animation": "pixelfx:nature/leaf-storm",
      "color": 5,
      "fps": 15,
      "tint": "#ccf2ff"
    },
    "27": {
      "animation": "pixelfx:nature/root-snare",
      "color": 3,
      "fps": 15,
      "tint": "#8cbf4d"
    },
    "28": {
      "animation": "pixelfx:nature/root-snare",
      "color": 3,
      "fps": 15,
      "tint": "#8cbf4d"
    },
    "29": {
      "animation": "pixelfx:nature/root-snare",
      "color": 3,
      "fps": 15,
      "tint": "#8cbf4d"
    },
    "30": {
      "animation": "pixelfx:water/whirlpool",
      "color": null,
      "fps": 15,
      "tint": "#1fd1d1"
    },
    "31": {
      "animation": "pixelfx:water/whirlpool",
      "color": null,
      "fps": 15,
      "tint": "#1fd1d1"
    },
    "32": {
      "animation": "pixelfx:shadow/void-orb",
      "color": null,
      "fps": 15,
      "tint": "#e8343a"
    },
    "33": {
      "animation": "pixelfx:water/whirlpool",
      "color": null,
      "fps": 15
    },
    "34": {
      "animation": "pixelfx:status/bleeding",
      "color": null,
      "fps": 15,
      "tint": "#bfd933"
    },
    "35": {
      "animation": "pixelfx:status/bleeding",
      "color": null,
      "fps": 15,
      "tint": "#bfd933"
    },
    "36": {
      "animation": "pixelfx:spawn/disintegrate",
      "color": null,
      "fps": 15,
      "tint": "#bfd933"
    },
    "37": {
      "animation": "pixelfx:status/poisoned",
      "color": null,
      "fps": 15,
      "tint": "#2e8a3a"
    },
    "38": {
      "animation": "pixelfx:status/poisoned",
      "color": null,
      "fps": 15,
      "tint": "#2e8a3a"
    },
    "39": {
      "animation": "pixelfx:spawn/dissolve-burn",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a"
    },
    "40": {
      "animation": "pixelfx:status/cursed",
      "color": null,
      "fps": 15,
      "tint": "#734da6"
    },
    "41": {
      "animation": "pixelfx:status/cursed",
      "color": null,
      "fps": 15,
      "tint": "#734da6"
    },
    "42": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": null,
      "fps": 15,
      "tint": "#734da6"
    },
    "43": {
      "animation": "pixelfx:status/poisoned",
      "color": null,
      "fps": 15,
      "tint": "#fff7b3"
    },
    "44": {
      "animation": "pixelfx:status/poisoned",
      "color": null,
      "fps": 15,
      "tint": "#fff7b3"
    },
    "45": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3"
    },
    "46": {
      "animation": "pixelfx:status/confused",
      "color": null,
      "fps": 15,
      "tint": "#ff66bf"
    },
    "47": {
      "animation": "pixelfx:status/rage",
      "color": null,
      "fps": 15,
      "tint": "#ff66bf"
    },
    "48": {
      "animation": "pixelfx:holy/divine-shield",
      "color": 2,
      "fps": 15
    },
    "51": {
      "animation": "pixelfx:spawn/poof",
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
      "5": {
        "animation": "pixelfx:status/confused",
        "color": null,
        "fps": 15,
        "tint": "#ff66bf"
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
      },
      "15": {
        "animation": "pixelfx:status/burning",
        "color": null,
        "fps": 15,
        "tint": "#ff7326"
      },
      "16": {
        "animation": "pixelfx:status/burning",
        "color": null,
        "fps": 15,
        "tint": "#ff7326"
      },
      "17": {
        "animation": "pixelfx:spawn/dissolve-burn",
        "color": null,
        "fps": 15,
        "tint": "#ff7326"
      },
      "18": {
        "animation": "pixelfx:status/slowed",
        "color": null,
        "fps": 15,
        "tint": "#99e6ff"
      },
      "19": {
        "animation": "pixelfx:status/frozen",
        "color": null,
        "fps": 15,
        "tint": "#99e6ff"
      },
      "20": {
        "animation": "pixelfx:spawn/shatter-death",
        "color": null,
        "fps": 15,
        "tint": "#99e6ff"
      },
      "21": {
        "animation": "pixelfx:lightning/electrified",
        "color": null,
        "fps": 15,
        "tint": "#3b6cff"
      },
      "22": {
        "animation": "pixelfx:lightning/electrified",
        "color": null,
        "fps": 15,
        "tint": "#3b6cff"
      },
      "23": {
        "animation": "pixelfx:lightning/thunderclap",
        "color": null,
        "fps": 15,
        "tint": "#3b6cff"
      },
      "24": {
        "animation": "pixelfx:nature/leaf-storm",
        "color": 5,
        "fps": 15,
        "tint": "#ccf2ff"
      },
      "25": {
        "animation": "pixelfx:nature/leaf-storm",
        "color": 5,
        "fps": 15,
        "tint": "#ccf2ff"
      },
      "26": {
        "animation": "pixelfx:nature/leaf-storm",
        "color": 5,
        "fps": 15,
        "tint": "#ccf2ff"
      },
      "27": {
        "animation": "pixelfx:nature/root-snare",
        "color": 3,
        "fps": 15,
        "tint": "#8cbf4d"
      },
      "28": {
        "animation": "pixelfx:nature/root-snare",
        "color": 3,
        "fps": 15,
        "tint": "#8cbf4d"
      },
      "29": {
        "animation": "pixelfx:nature/root-snare",
        "color": 3,
        "fps": 15,
        "tint": "#8cbf4d"
      },
      "30": {
        "animation": "pixelfx:water/whirlpool",
        "color": null,
        "fps": 15,
        "tint": "#1fd1d1"
      },
      "31": {
        "animation": "pixelfx:water/whirlpool",
        "color": null,
        "fps": 15,
        "tint": "#1fd1d1"
      },
      "32": {
        "animation": "pixelfx:shadow/void-orb",
        "color": null,
        "fps": 15,
        "tint": "#e8343a"
      },
      "33": {
        "animation": "pixelfx:water/whirlpool",
        "color": null,
        "fps": 15
      },
      "34": {
        "animation": "pixelfx:status/bleeding",
        "color": null,
        "fps": 15,
        "tint": "#bfd933"
      },
      "35": {
        "animation": "pixelfx:status/bleeding",
        "color": null,
        "fps": 15,
        "tint": "#bfd933"
      },
      "36": {
        "animation": "pixelfx:spawn/disintegrate",
        "color": null,
        "fps": 15,
        "tint": "#bfd933"
      },
      "37": {
        "animation": "pixelfx:status/poisoned",
        "color": null,
        "fps": 15,
        "tint": "#2e8a3a"
      },
      "38": {
        "animation": "pixelfx:status/poisoned",
        "color": null,
        "fps": 15,
        "tint": "#2e8a3a"
      },
      "39": {
        "animation": "pixelfx:spawn/dissolve-burn",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a"
      },
      "40": {
        "animation": "pixelfx:status/cursed",
        "color": null,
        "fps": 15,
        "tint": "#734da6"
      },
      "41": {
        "animation": "pixelfx:status/cursed",
        "color": null,
        "fps": 15,
        "tint": "#734da6"
      },
      "42": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": null,
        "fps": 15,
        "tint": "#734da6"
      },
      "43": {
        "animation": "pixelfx:status/poisoned",
        "color": null,
        "fps": 15,
        "tint": "#fff7b3"
      },
      "44": {
        "animation": "pixelfx:status/poisoned",
        "color": null,
        "fps": 15,
        "tint": "#fff7b3"
      },
      "45": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3"
      },
      "46": {
        "animation": "pixelfx:status/confused",
        "color": null,
        "fps": 15,
        "tint": "#ff66bf"
      },
      "47": {
        "animation": "pixelfx:status/rage",
        "color": null,
        "fps": 15,
        "tint": "#ff66bf"
      },
      "48": {
        "animation": "pixelfx:holy/divine-shield",
        "color": 2,
        "fps": 15
      },
      "51": {
        "animation": "pixelfx:spawn/poof",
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

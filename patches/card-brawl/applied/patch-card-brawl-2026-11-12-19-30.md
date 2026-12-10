# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 19:30 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.2. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações de efeitos de classe e condições

Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.

```json
{
  "classEffects": {
    "0": {
      "animation": "pixelfx:impacts/hit-flash",
      "color": 7,
      "fps": 15
    },
    "1": {
      "animation": "pixelfx:impacts/parry",
      "color": 7,
      "fps": 15
    },
    "2": {
      "animation": "pixelfx:arcane/blink-in",
      "color": 7,
      "fps": 15
    },
    "4": {
      "animation": "pixelfx:impacts/ground-slam",
      "color": 7,
      "fps": 15
    },
    "5": {
      "animation": "pixelfx:arcane/blink-in",
      "color": 3,
      "fps": 15
    },
    "7": {
      "animation": "pixelfx:status/slowed",
      "color": 3,
      "fps": 15
    },
    "8": {
      "animation": "pixelfx:explosions/smoke-bomb",
      "color": 3,
      "fps": 15
    },
    "9": {
      "animation": "pixelfx:melee/double-slash",
      "color": 3,
      "fps": 15
    },
    "10": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 8,
      "fps": 15
    },
    "11": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 8,
      "fps": 15
    },
    "13": {
      "animation": "pixelfx:arcane/magic-circle-cast",
      "color": 8,
      "fps": 15
    },
    "14": {
      "animation": "pixelfx:arcane/blink-in",
      "color": 8,
      "fps": 15
    },
    "17": {
      "animation": "pixelfx:arcane/blink-in",
      "color": 4,
      "fps": 15
    },
    "19": {
      "animation": "pixelfx:holy/heal",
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
        "animation": "pixelfx:impacts/hit-flash",
        "color": 7,
        "fps": 15
      },
      "1": {
        "animation": "pixelfx:impacts/parry",
        "color": 7,
        "fps": 15
      },
      "2": {
        "animation": "pixelfx:arcane/blink-in",
        "color": 7,
        "fps": 15
      },
      "4": {
        "animation": "pixelfx:impacts/ground-slam",
        "color": 7,
        "fps": 15
      },
      "5": {
        "animation": "pixelfx:arcane/blink-in",
        "color": 3,
        "fps": 15
      },
      "7": {
        "animation": "pixelfx:status/slowed",
        "color": 3,
        "fps": 15
      },
      "8": {
        "animation": "pixelfx:explosions/smoke-bomb",
        "color": 3,
        "fps": 15
      },
      "9": {
        "animation": "pixelfx:melee/double-slash",
        "color": 3,
        "fps": 15
      },
      "10": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 8,
        "fps": 15
      },
      "11": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 8,
        "fps": 15
      },
      "13": {
        "animation": "pixelfx:arcane/magic-circle-cast",
        "color": 8,
        "fps": 15
      },
      "14": {
        "animation": "pixelfx:arcane/blink-in",
        "color": 8,
        "fps": 15
      },
      "17": {
        "animation": "pixelfx:arcane/blink-in",
        "color": 4,
        "fps": 15
      },
      "19": {
        "animation": "pixelfx:holy/heal",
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

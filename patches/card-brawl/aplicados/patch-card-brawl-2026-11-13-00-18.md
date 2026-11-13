# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-13 00:18 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.2. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
  "0": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#d9d9e0"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:holy/heal-aoe",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0"
    },
    "attack": {
      "animation": "pixelfx:melee/sword-slash",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#d9d9e0"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0"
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
  "animations": {
    "0": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#d9d9e0"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:holy/heal-aoe",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0"
      },
      "attack": {
        "animation": "pixelfx:melee/sword-slash",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#d9d9e0"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0"
      }
    }
  },
  "effectAnimations": {
    "classEffects": {},
    "statuses": {}
  },
  "texts": {},
  "icons": {}
}
```

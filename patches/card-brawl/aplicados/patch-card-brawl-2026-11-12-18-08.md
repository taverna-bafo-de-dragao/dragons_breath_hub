# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 18:08 (UTC) pela página do Mestre. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
  "1": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 0,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:fire/flame-pillar",
      "color": null,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:fire/fire-breath",
      "color": 0,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 0,
      "fps": 15
    }
  }
}
```

# Animações de efeitos de classe e condições

Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.

```json
{
  "classEffects": {
    "8": {
      "animation": "pixelfx:nature/poison-cloud",
      "color": null,
      "fps": 15,
      "tint": "#676565"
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
  "animations": {
    "1": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 0,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:fire/flame-pillar",
        "color": null,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:fire/fire-breath",
        "color": 0,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 0,
        "fps": 15
      }
    }
  },
  "effectAnimations": {
    "classEffects": {
      "8": {
        "animation": "pixelfx:nature/poison-cloud",
        "color": null,
        "fps": 15,
        "tint": "#676565"
      }
    },
    "statuses": {}
  },
  "texts": {},
  "icons": {}
}
```

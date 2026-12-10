# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 18:53 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.2. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
  "3": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 3,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:nature/earth-spike",
      "color": 3,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:nature/thorns",
      "color": 3,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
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
  "animations": {
    "3": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 3,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:nature/earth-spike",
        "color": 3,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:nature/thorns",
        "color": 3,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 3,
        "fps": 15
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

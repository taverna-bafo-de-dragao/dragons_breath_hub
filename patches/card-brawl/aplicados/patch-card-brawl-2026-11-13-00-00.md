# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-13 00:00 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.2. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações de efeitos de classe e condições

Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.

```json
{
  "classEffects": {
    "0": {
      "animation": "pixelfx:shadow/curse",
      "color": 7,
      "fps": 15
    },
    "1": {
      "animation": "pixelfx:impacts/shield-block",
      "color": 7,
      "fps": 15
    },
    "2": {
      "animation": "pixelfx:arcane/blink-out",
      "color": 7,
      "fps": 15
    },
    "5": {
      "animation": "pixelfx:arcane/blink-out",
      "color": 3,
      "fps": 15
    },
    "17": {
      "animation": "pixelfx:arcane/blink-out",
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
        "animation": "pixelfx:shadow/curse",
        "color": 7,
        "fps": 15
      },
      "1": {
        "animation": "pixelfx:impacts/shield-block",
        "color": 7,
        "fps": 15
      },
      "2": {
        "animation": "pixelfx:arcane/blink-out",
        "color": 7,
        "fps": 15
      },
      "5": {
        "animation": "pixelfx:arcane/blink-out",
        "color": 3,
        "fps": 15
      },
      "17": {
        "animation": "pixelfx:arcane/blink-out",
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

# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 21:53 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Masmorra

Em `src/games/card-brawl/data/dungeons.json` (tipo → id → registro). `null` = o registro sai do arquivo.

## Masmorra: Masmorra de Exemplo (`masmorra_exemplo`, alterado)

| Campo | Antes | Depois |
|---|---|---|
| `scenario` | `null` | `"scenario_forest"` |
| `rooms_max` | `9` | `12` |
| `rooms` | `[]` | `[{"id":"camara_quadrada","weight":3},{"id":"galeria_cone","weight":1},{"id":"salao_circular","weight":2}]` |
| `groups_max` | `3` | `5` |
| `items_max` | `4` | `12` |
| `potion_every` | `4` | `8` |
| `corridor_min` | `2` | `3` |
| `corridor_max` | `5` | `6` |
| `corridor_bend` | `0.3` | `0.5` |
| `extra_links` | `0.15` | `0.5` |
| `boss.line` | `""` | `"OLÁ AMIGO!"` |

```json
{
  "id": "masmorra_exemplo",
  "name": "Masmorra de Exemplo",
  "intro": "",
  "scenario": "scenario_forest",
  "element": 3,
  "rooms_min": 6,
  "rooms_max": 12,
  "rooms": [
    {
      "id": "camara_quadrada",
      "weight": 3
    },
    {
      "id": "galeria_cone",
      "weight": 1
    },
    {
      "id": "salao_circular",
      "weight": 2
    }
  ],
  "groups": [],
  "groups_max": 5,
  "summoners_max": 1,
  "items": [
    {
      "id": "pocao",
      "weight": 2
    },
    {
      "id": "orbe_exp",
      "weight": 2
    },
    {
      "id": "coracao",
      "weight": 2
    },
    {
      "id": "cristal",
      "weight": 2
    }
  ],
  "items_max": 12,
  "locks": {
    "bronze": 1,
    "prata": 1,
    "ouro": 1
  },
  "potion_every": 8,
  "corridor_min": 3,
  "corridor_max": 6,
  "corridor_bend": 0.5,
  "extra_links": 0.5,
  "boss": {
    "opponent": "malzhek_the_ravenous",
    "line": "OLÁ AMIGO!"
  },
  "reward": {
    "coins": 250,
    "card": null,
    "collection": 0
  },
  "requires": {
    "dungeon": null,
    "level": 1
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
    "statuses": {}
  },
  "texts": {},
  "icons": {},
  "sounds": {},
  "screens": {},
  "dungeons": {
    "dungeons": {
      "masmorra_exemplo": {
        "id": "masmorra_exemplo",
        "name": "Masmorra de Exemplo",
        "intro": "",
        "scenario": "scenario_forest",
        "element": 3,
        "rooms_min": 6,
        "rooms_max": 12,
        "rooms": [
          {
            "id": "camara_quadrada",
            "weight": 3
          },
          {
            "id": "galeria_cone",
            "weight": 1
          },
          {
            "id": "salao_circular",
            "weight": 2
          }
        ],
        "groups": [],
        "groups_max": 5,
        "summoners_max": 1,
        "items": [
          {
            "id": "pocao",
            "weight": 2
          },
          {
            "id": "orbe_exp",
            "weight": 2
          },
          {
            "id": "coracao",
            "weight": 2
          },
          {
            "id": "cristal",
            "weight": 2
          }
        ],
        "items_max": 12,
        "locks": {
          "bronze": 1,
          "prata": 1,
          "ouro": 1
        },
        "potion_every": 8,
        "corridor_min": 3,
        "corridor_max": 6,
        "corridor_bend": 0.5,
        "extra_links": 0.5,
        "boss": {
          "opponent": "malzhek_the_ravenous",
          "line": "OLÁ AMIGO!"
        },
        "reward": {
          "coins": 250,
          "card": null,
          "collection": 0
        },
        "requires": {
          "dungeon": null,
          "level": 1
        }
      }
    },
    "rooms": {},
    "groups": {},
    "items": {},
    "keys": {}
  }
}
```

# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 21:21 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Masmorra

Em `src/games/card-brawl/data/dungeons.json` (tipo → id → registro). `null` = o registro sai do arquivo.

## Masmorra: Masmorra de Exemplo (`masmorra_exemplo`, alterado)

| Campo | Antes | Depois |
|---|---|---|
| `element` | `0` | `3` |
| `items` | `[]` | `[{"id":"pocao","weight":2},{"id":"orbe_exp","weight":2},{"id":"coracao","weight":2},{"id":"cristal","weight":2}]` |
| `locks.prata` | `0` | `1` |
| `locks.ouro` | `0` | `1` |
| `boss.opponent` | `null` | `"malzhek_the_ravenous"` |
| `reward.coins` | `100` | `250` |
| `reward.collection` | `null` | `0` |

```json
{
  "id": "masmorra_exemplo",
  "name": "Masmorra de Exemplo",
  "intro": "",
  "scenario": null,
  "element": 3,
  "rooms_min": 6,
  "rooms_max": 9,
  "rooms": [],
  "groups": [],
  "groups_max": 3,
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
  "items_max": 4,
  "locks": {
    "bronze": 1,
    "prata": 1,
    "ouro": 1
  },
  "potion_every": 4,
  "corridor_min": 2,
  "corridor_max": 5,
  "corridor_bend": 0.3,
  "extra_links": 0.15,
  "boss": {
    "opponent": "malzhek_the_ravenous",
    "line": ""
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
        "scenario": null,
        "element": 3,
        "rooms_min": 6,
        "rooms_max": 9,
        "rooms": [],
        "groups": [],
        "groups_max": 3,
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
        "items_max": 4,
        "locks": {
          "bronze": 1,
          "prata": 1,
          "ouro": 1
        },
        "potion_every": 4,
        "corridor_min": 2,
        "corridor_max": 5,
        "corridor_bend": 0.3,
        "extra_links": 0.15,
        "boss": {
          "opponent": "malzhek_the_ravenous",
          "line": ""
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

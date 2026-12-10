# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 22:11 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Masmorra

Em `src/games/card-brawl/data/dungeons.json` (tipo → id → registro). `null` = o registro sai do arquivo.

## Masmorra: Masmorra de Exemplo (`masmorra_exemplo`, alterado)

| Campo | Antes | Depois |
|---|---|---|
| `groups_max` | `5` | `12` |
| `summoners_max` | `1` | `4` |
| `items[0]` | `{"id":"pocao","weight":2}` | — |
| `items[1]` | `{"id":"orbe_exp","weight":2}` | — |
| `items[2]` | `{"id":"coracao","weight":2}` | — |
| `items[3]` | `{"id":"cristal","weight":2}` | — |
| `items_max` | `12` | `24` |
| `potion_every` | `8` | `12` |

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
  "groups_max": 12,
  "summoners_max": 4,
  "items": [],
  "items_max": 24,
  "locks": {
    "bronze": 1,
    "prata": 1,
    "ouro": 1
  },
  "potion_every": 12,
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

## Sala: Galeria em Cone (`galeria_cone`, alterado)

| Campo | Antes | Depois |
|---|---|---|
| `contents.empty` | `2` | `3` |
| `contents.item` | `1` | `5` |

```json
{
  "id": "galeria_cone",
  "name": "Galeria em Cone",
  "shape": 4,
  "radius_min": 3,
  "radius_max": 5,
  "weight": 1,
  "contents": {
    "empty": 3,
    "item": 5,
    "group": 2,
    "summoner": 0
  },
  "floor": null
}
```

## Sala: Câmara Quadrada (`camara_quadrada`, alterado)

| Campo | Antes | Depois |
|---|---|---|
| `contents.empty` | `2` | `0` |
| `contents.item` | `2` | `5` |
| `contents.group` | `3` | `5` |
| `contents.summoner` | `1` | `2.5` |

```json
{
  "id": "camara_quadrada",
  "name": "Câmara Quadrada",
  "shape": 8,
  "radius_min": 2,
  "radius_max": 4,
  "weight": 3,
  "contents": {
    "empty": 0,
    "item": 5,
    "group": 5,
    "summoner": 2.5
  },
  "floor": null
}
```

## Sala: Cripta em Cruz (`cripta_cruz`, alterado)

| Campo | Antes | Depois |
|---|---|---|
| `radius_max` | `4` | `2` |

```json
{
  "id": "cripta_cruz",
  "name": "Cripta em Cruz",
  "shape": 5,
  "radius_min": 2,
  "radius_max": 2,
  "weight": 1,
  "contents": {
    "empty": 1,
    "item": 3,
    "group": 1,
    "summoner": 0
  },
  "floor": null
}
```

## Sala: Salão Circular (`salao_circular`, alterado)

| Campo | Antes | Depois |
|---|---|---|
| `radius_max` | `4` | `3` |
| `contents.empty` | `1` | `0` |
| `contents.item` | `2` | `3` |
| `contents.group` | `2` | `3` |
| `contents.summoner` | `1` | `1.5` |

```json
{
  "id": "salao_circular",
  "name": "Salão Circular",
  "shape": 6,
  "radius_min": 2,
  "radius_max": 3,
  "weight": 2,
  "contents": {
    "empty": 0,
    "item": 3,
    "group": 3,
    "summoner": 1.5
  },
  "floor": null
}
```

## Grupo de Inimigos: Bando Goblin (`bando_goblin`, alterado)

| Campo | Antes | Depois |
|---|---|---|
| `collections` | `[26]` | `[26,22,40]` |
| `exp_multiplier` | `0.5` | `1` |

```json
{
  "id": "bando_goblin",
  "name": "Bando Goblin",
  "cards": [],
  "collections": [
    26,
    22,
    40
  ],
  "personality": "swarm",
  "hp": 10,
  "level": 1,
  "exp_multiplier": 1,
  "gives_card": false,
  "avatar": "goblin_fighter"
}
```

## Item: Coração (`coracao`, alterado)

| Campo | Antes | Depois |
|---|---|---|
| `weight` | `2` | `3` |

```json
{
  "id": "coracao",
  "name": "Coração",
  "pickup": "pickups/heart-pickup",
  "tint": null,
  "effect": "hp_bonus",
  "value": 3,
  "key": null,
  "weight": 3
}
```

## Item: Poção (`pocao`, alterado)

| Campo | Antes | Depois |
|---|---|---|
| `weight` | `2` | `3` |

```json
{
  "id": "pocao",
  "name": "Poção",
  "pickup": "pickups/potion",
  "tint": null,
  "effect": "heal",
  "value": 0,
  "key": null,
  "weight": 3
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
        "groups_max": 12,
        "summoners_max": 4,
        "items": [],
        "items_max": 24,
        "locks": {
          "bronze": 1,
          "prata": 1,
          "ouro": 1
        },
        "potion_every": 12,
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
    "rooms": {
      "galeria_cone": {
        "id": "galeria_cone",
        "name": "Galeria em Cone",
        "shape": 4,
        "radius_min": 3,
        "radius_max": 5,
        "weight": 1,
        "contents": {
          "empty": 3,
          "item": 5,
          "group": 2,
          "summoner": 0
        },
        "floor": null
      },
      "camara_quadrada": {
        "id": "camara_quadrada",
        "name": "Câmara Quadrada",
        "shape": 8,
        "radius_min": 2,
        "radius_max": 4,
        "weight": 3,
        "contents": {
          "empty": 0,
          "item": 5,
          "group": 5,
          "summoner": 2.5
        },
        "floor": null
      },
      "cripta_cruz": {
        "id": "cripta_cruz",
        "name": "Cripta em Cruz",
        "shape": 5,
        "radius_min": 2,
        "radius_max": 2,
        "weight": 1,
        "contents": {
          "empty": 1,
          "item": 3,
          "group": 1,
          "summoner": 0
        },
        "floor": null
      },
      "salao_circular": {
        "id": "salao_circular",
        "name": "Salão Circular",
        "shape": 6,
        "radius_min": 2,
        "radius_max": 3,
        "weight": 2,
        "contents": {
          "empty": 0,
          "item": 3,
          "group": 3,
          "summoner": 1.5
        },
        "floor": null
      }
    },
    "groups": {
      "bando_goblin": {
        "id": "bando_goblin",
        "name": "Bando Goblin",
        "cards": [],
        "collections": [
          26,
          22,
          40
        ],
        "personality": "swarm",
        "hp": 10,
        "level": 1,
        "exp_multiplier": 1,
        "gives_card": false,
        "avatar": "goblin_fighter"
      }
    },
    "items": {
      "coracao": {
        "id": "coracao",
        "name": "Coração",
        "pickup": "pickups/heart-pickup",
        "tint": null,
        "effect": "hp_bonus",
        "value": 3,
        "key": null,
        "weight": 3
      },
      "pocao": {
        "id": "pocao",
        "name": "Poção",
        "pickup": "pickups/potion",
        "tint": null,
        "effect": "heal",
        "value": 0,
        "key": null,
        "weight": 3
      }
    },
    "keys": {}
  }
}
```

# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 16:52 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Torre do Mago (`scenario_wizards_tower`)

Tipo: ScenarioCard · 2 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `weather_tint` | — | `"#e8343a"` |
| `environment` | — | `{"objects":[{"name":"Golem Adormecido","count":8,"size":2,"hp":8,"sprite":"res://assets/characters/magical/iron golem/IronGolem.png","color":"#7a7f8a","icon":null}],"regions":[{"count":2,"min_radius":2,"max_radius":3,"shape":6,"color":"#e8343a","effects":[{"$class":"SwapEffect","with_source":true,"kind":11}]}]}` |

```json
{
  "$class": "ScenarioCard",
  "element": 9,
  "duration_turns": -1,
  "replaces_previous": true,
  "id": "scenario_wizards_tower",
  "display_name": "Torre do Mago",
  "description": "Permanente · Qualquer · criaturas de Arcano · ATK +1 DEF +1",
  "art": "res://assets/icons/16x16/fa13.png",
  "lvl": 3,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Torre do Mago",
    "trigger": 13,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 7,
      "side": 0,
      "filter": 4,
      "filter_value": 9,
      "max_targets": -1,
      "radius": 1,
      "can_target_summoner": false
    },
    "effects": [
      {
        "$class": "StatModifierEffect",
        "atk_delta": 1,
        "def_delta": 1,
        "vel_delta": 0,
        "range_delta": 0,
        "def_delta_heals": true,
        "kind": 13
      }
    ],
    "continuous": true
  },
  "collections": [],
  "rarity": 0,
  "splash_art": null,
  "voice": null,
  "theme": null,
  "summon_animation_enabled": true,
  "summon_animation": null,
  "summon_screen_animation": false,
  "summon_animation_color": 5,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": null,
  "effect_screen_animation": false,
  "effect_animation_color": 7,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "scenarios/scenario_wizards_tower.tres",
  "weather_tint": "#e8343a",
  "environment": {
    "objects": [
      {
        "name": "Golem Adormecido",
        "count": 8,
        "size": 2,
        "hp": 8,
        "sprite": "res://assets/characters/magical/iron golem/IronGolem.png",
        "color": "#7a7f8a",
        "icon": null
      }
    ],
    "regions": [
      {
        "count": 2,
        "min_radius": 2,
        "max_radius": 3,
        "shape": 6,
        "color": "#e8343a",
        "effects": [
          {
            "$class": "SwapEffect",
            "with_source": true,
            "kind": 11
          }
        ]
      }
    ]
  }
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
    "scenario_wizards_tower": {
      "$class": "ScenarioCard",
      "element": 9,
      "duration_turns": -1,
      "replaces_previous": true,
      "id": "scenario_wizards_tower",
      "display_name": "Torre do Mago",
      "description": "Permanente · Qualquer · criaturas de Arcano · ATK +1 DEF +1",
      "art": "res://assets/icons/16x16/fa13.png",
      "lvl": 3,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Torre do Mago",
        "trigger": 13,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 7,
          "side": 0,
          "filter": 4,
          "filter_value": 9,
          "max_targets": -1,
          "radius": 1,
          "can_target_summoner": false
        },
        "effects": [
          {
            "$class": "StatModifierEffect",
            "atk_delta": 1,
            "def_delta": 1,
            "vel_delta": 0,
            "range_delta": 0,
            "def_delta_heals": true,
            "kind": 13
          }
        ],
        "continuous": true
      },
      "collections": [],
      "rarity": 0,
      "splash_art": null,
      "voice": null,
      "theme": null,
      "summon_animation_enabled": true,
      "summon_animation": null,
      "summon_screen_animation": false,
      "summon_animation_color": 5,
      "summon_animation_fps": 15,
      "summon_sound": null,
      "effect_animation_enabled": true,
      "effect_animation": null,
      "effect_screen_animation": false,
      "effect_animation_color": 7,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "scenarios/scenario_wizards_tower.tres",
      "weather_tint": "#e8343a",
      "environment": {
        "objects": [
          {
            "name": "Golem Adormecido",
            "count": 8,
            "size": 2,
            "hp": 8,
            "sprite": "res://assets/characters/magical/iron golem/IronGolem.png",
            "color": "#7a7f8a",
            "icon": null
          }
        ],
        "regions": [
          {
            "count": 2,
            "min_radius": 2,
            "max_radius": 3,
            "shape": 6,
            "color": "#e8343a",
            "effects": [
              {
                "$class": "SwapEffect",
                "with_source": true,
                "kind": 11
              }
            ]
          }
        ]
      }
    }
  },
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
  "screens": {}
}
```

# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 21:58 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Floresta (`scenario_forest`)

Tipo: ScenarioCard · 3 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `environment.objects[0].icon` | — | `"mdi:mdiPineTreeVariant"` |
| `environment.objects[0].icon_path` | — | `"M19 12L12 2L5 12H6.86L3 18H10V22H14V18H21L17.14 12H19Z"` |
| `environment.regions[0].shape` | `4` | `6` |

```json
{
  "$class": "ScenarioCard",
  "element": 3,
  "duration_turns": -1,
  "replaces_previous": true,
  "id": "scenario_forest",
  "display_name": "Floresta",
  "description": "Permanente · Qualquer · criaturas de Terra · ATK +1 DEF +1",
  "art": "res://assets/icons/16x16/fa13.png",
  "lvl": 3,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Floresta",
    "trigger": 13,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 7,
      "side": 0,
      "filter": 4,
      "filter_value": 3,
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
  "file": "scenarios/scenario_forest.tres",
  "weather_tint": "#8cbf4d",
  "environment": {
    "objects": [
      {
        "name": "Árvore",
        "count": 6,
        "size": 2,
        "hp": 12,
        "sprite": null,
        "color": "#8cbf4d",
        "icon": "mdi:mdiPineTreeVariant",
        "icon_path": "M19 12L12 2L5 12H6.86L3 18H10V22H14V18H21L17.14 12H19Z"
      }
    ],
    "regions": [
      {
        "count": 1,
        "min_radius": 2,
        "max_radius": 3,
        "shape": 6,
        "color": "#1fd1d1",
        "effects": [
          {
            "$class": "ApplyStatusEffect",
            "status_id": 30,
            "duration": 1,
            "stacks": 1,
            "element": 2,
            "remove_instead": false,
            "kind": 19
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
    "scenario_forest": {
      "$class": "ScenarioCard",
      "element": 3,
      "duration_turns": -1,
      "replaces_previous": true,
      "id": "scenario_forest",
      "display_name": "Floresta",
      "description": "Permanente · Qualquer · criaturas de Terra · ATK +1 DEF +1",
      "art": "res://assets/icons/16x16/fa13.png",
      "lvl": 3,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Floresta",
        "trigger": 13,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 7,
          "side": 0,
          "filter": 4,
          "filter_value": 3,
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
      "file": "scenarios/scenario_forest.tres",
      "weather_tint": "#8cbf4d",
      "environment": {
        "objects": [
          {
            "name": "Árvore",
            "count": 6,
            "size": 2,
            "hp": 12,
            "sprite": null,
            "color": "#8cbf4d",
            "icon": "mdi:mdiPineTreeVariant",
            "icon_path": "M19 12L12 2L5 12H6.86L3 18H10V22H14V18H21L17.14 12H19Z"
          }
        ],
        "regions": [
          {
            "count": 1,
            "min_radius": 2,
            "max_radius": 3,
            "shape": 6,
            "color": "#1fd1d1",
            "effects": [
              {
                "$class": "ApplyStatusEffect",
                "status_id": 30,
                "duration": 1,
                "stacks": 1,
                "element": 2,
                "remove_instead": false,
                "kind": 19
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
  "screens": {},
  "dungeons": {
    "dungeons": {},
    "rooms": {},
    "groups": {},
    "items": {},
    "keys": {}
  }
}
```

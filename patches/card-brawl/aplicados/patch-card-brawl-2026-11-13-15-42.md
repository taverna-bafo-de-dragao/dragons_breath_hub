# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-13 15:42 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 2 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Céu Aberto (`scenario_open_sky`)

Tipo: ScenarioCard · 10 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `element` | `4` | `3` |
| `description` | `"Permanente · Qualquer · criaturas de Ar · ATK +1 DEF +1"` | `"Cenário para Teste"` |
| `lvl` | `3` | `2` |
| `special_effect.pattern.filter_value` | `4` | `3` |
| `special_effect.effects[0]` | `{"$class":"StatModifierEffect","atk_delta":1,"def_delta":1,"vel_delta":0,"range_delta":0,"def_delta_heals":true,"kind":13}` | — |
| `effect_animation` | `null` | `"pixelfx:water/splash"` |
| `weather` | `"pixelfx:weather/god-rays"` | `"pixelfx:weather/cherry-blossoms"` |
| `environment` | — | `{"objects":[{"name":"Árvore","count":6,"size":1,"hp":12,"sprite":null,"color":"#8cbf4d","icon":"mdi:mdiPineTree","icon_path":"M10,21V18H3L8,13H5L10,8H7L12,3L17,8H14L19,13H16L21,18H14V21H10Z"},{"name":"Rocha","count":6,"size":2,"hp":12,"sprite":null,"color":"#d9d9e0","icon":"mdi:mdiTerrain","icon_path":"M14,6L10.25,11L13.1,14.8L11.5,16C9.81,13.75 7,10 7,10L1,18H23L14,6Z"}],"regions":[{"count":3,"min_radius":1,"max_radius":3,"shape":4,"color":"#1fd1d1","effects":[{"$class":"ApplyStatusEffect","status_id":30,"duration":1,"stacks":1,"element":2,"remove_instead":false,"kind":19}]}]}` |
| `weather_tint` | — | `"#8cbf4d"` |
| `effect_animation_tint` | — | `"#1fd1d1"` |

```json
{
  "$class": "ScenarioCard",
  "element": 3,
  "duration_turns": -1,
  "replaces_previous": true,
  "id": "scenario_open_sky",
  "display_name": "Céu Aberto",
  "description": "Cenário para Teste",
  "art": "res://assets/icons/16x16/fa13.png",
  "lvl": 2,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Céu Aberto",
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
    "effects": [],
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
  "effect_animation": "pixelfx:water/splash",
  "effect_screen_animation": false,
  "effect_animation_color": 7,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "scenarios/scenario_open_sky.tres",
  "weather": "pixelfx:weather/cherry-blossoms",
  "environment": {
    "objects": [
      {
        "name": "Árvore",
        "count": 6,
        "size": 1,
        "hp": 12,
        "sprite": null,
        "color": "#8cbf4d",
        "icon": "mdi:mdiPineTree",
        "icon_path": "M10,21V18H3L8,13H5L10,8H7L12,3L17,8H14L19,13H16L21,18H14V21H10Z"
      },
      {
        "name": "Rocha",
        "count": 6,
        "size": 2,
        "hp": 12,
        "sprite": null,
        "color": "#d9d9e0",
        "icon": "mdi:mdiTerrain",
        "icon_path": "M14,6L10.25,11L13.1,14.8L11.5,16C9.81,13.75 7,10 7,10L1,18H23L14,6Z"
      }
    ],
    "regions": [
      {
        "count": 3,
        "min_radius": 1,
        "max_radius": 3,
        "shape": 4,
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
  },
  "weather_tint": "#8cbf4d",
  "effect_animation_tint": "#1fd1d1"
}
```

## Halfling Assassino (`halfling_assassin`)

Tipo: CreatureCard · 8 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `attack_animation` | `"pixelfx:melee/dagger-flurry"` | `"pixelfx:melee/thrust"` |
| `special_effect.display_name` | `"Assassinar"` | `"Adaga Envenenada"` |
| `special_effect.effects[0].amount` | `4` | `1` |
| `effect_animation` | `null` | `"pixelfx:melee/thrust"` |
| `effect_animation_tint` | — | `"#2e8a3a"` |
| `attack_animation_tint` | — | `"#d9d9e0"` |
| `activation_animation` | — | `"pixelfx:arcane/blink-out"` |
| `activation_animation_tint` | — | `"#2e8a3a"` |

```json
{
  "$class": "CreatureCard",
  "atk": 6,
  "def": 5,
  "vel": 3,
  "size": 3,
  "creature_class": 1,
  "alignment": 1,
  "creature_type": 9,
  "element": 12,
  "class_effects": [
    8
  ],
  "immune_to": [],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": "pixelfx:melee/thrust",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "halfling_assassin",
  "display_name": "Halfling Assassino",
  "description": "",
  "art": "res://assets/characters/humanoids/halfling assassin/HalflingAssassin.png",
  "lvl": 3,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Adaga Envenenada",
    "trigger": 3,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 1,
      "side": 2,
      "filter": 0,
      "max_targets": 1,
      "radius": 1,
      "can_target_summoner": false
    },
    "effects": [
      {
        "$class": "DamageEffect",
        "amount": 1,
        "element": 12,
        "kind": 0
      }
    ],
    "continuous": false
  },
  "collections": [
    0,
    23,
    24
  ],
  "rarity": 2,
  "splash_art": "res://assets/characters/humanoids/halfling assassin/HalflingAssassin.jpg",
  "voice": null,
  "theme": null,
  "summon_animation_enabled": true,
  "summon_animation": null,
  "summon_screen_animation": false,
  "summon_animation_color": null,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": "pixelfx:melee/thrust",
  "effect_screen_animation": false,
  "effect_animation_color": 3,
  "effect_animation_fps": 7,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "creatures/halfling_assassin.tres",
  "attack_animation_color": 3,
  "effect_animation_tint": "#2e8a3a",
  "attack_animation_tint": "#d9d9e0",
  "activation_animation": "pixelfx:arcane/blink-out",
  "activation_animation_tint": "#2e8a3a"
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
    "scenario_open_sky": {
      "$class": "ScenarioCard",
      "element": 3,
      "duration_turns": -1,
      "replaces_previous": true,
      "id": "scenario_open_sky",
      "display_name": "Céu Aberto",
      "description": "Cenário para Teste",
      "art": "res://assets/icons/16x16/fa13.png",
      "lvl": 2,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Céu Aberto",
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
        "effects": [],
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
      "effect_animation": "pixelfx:water/splash",
      "effect_screen_animation": false,
      "effect_animation_color": 7,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "scenarios/scenario_open_sky.tres",
      "weather": "pixelfx:weather/cherry-blossoms",
      "environment": {
        "objects": [
          {
            "name": "Árvore",
            "count": 6,
            "size": 1,
            "hp": 12,
            "sprite": null,
            "color": "#8cbf4d",
            "icon": "mdi:mdiPineTree",
            "icon_path": "M10,21V18H3L8,13H5L10,8H7L12,3L17,8H14L19,13H16L21,18H14V21H10Z"
          },
          {
            "name": "Rocha",
            "count": 6,
            "size": 2,
            "hp": 12,
            "sprite": null,
            "color": "#d9d9e0",
            "icon": "mdi:mdiTerrain",
            "icon_path": "M14,6L10.25,11L13.1,14.8L11.5,16C9.81,13.75 7,10 7,10L1,18H23L14,6Z"
          }
        ],
        "regions": [
          {
            "count": 3,
            "min_radius": 1,
            "max_radius": 3,
            "shape": 4,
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
      },
      "weather_tint": "#8cbf4d",
      "effect_animation_tint": "#1fd1d1"
    },
    "halfling_assassin": {
      "$class": "CreatureCard",
      "atk": 6,
      "def": 5,
      "vel": 3,
      "size": 3,
      "creature_class": 1,
      "alignment": 1,
      "creature_type": 9,
      "element": 12,
      "class_effects": [
        8
      ],
      "immune_to": [],
      "sprite_frame_count": 4,
      "sprite_frame_size": [
        16,
        16
      ],
      "attack_animation_enabled": true,
      "attack_animation": "pixelfx:melee/thrust",
      "attack_screen_animation": false,
      "attack_animation_fps": 15,
      "hit_sound": null,
      "id": "halfling_assassin",
      "display_name": "Halfling Assassino",
      "description": "",
      "art": "res://assets/characters/humanoids/halfling assassin/HalflingAssassin.png",
      "lvl": 3,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Adaga Envenenada",
        "trigger": 3,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 1,
          "side": 2,
          "filter": 0,
          "max_targets": 1,
          "radius": 1,
          "can_target_summoner": false
        },
        "effects": [
          {
            "$class": "DamageEffect",
            "amount": 1,
            "element": 12,
            "kind": 0
          }
        ],
        "continuous": false
      },
      "collections": [
        0,
        23,
        24
      ],
      "rarity": 2,
      "splash_art": "res://assets/characters/humanoids/halfling assassin/HalflingAssassin.jpg",
      "voice": null,
      "theme": null,
      "summon_animation_enabled": true,
      "summon_animation": null,
      "summon_screen_animation": false,
      "summon_animation_color": null,
      "summon_animation_fps": 15,
      "summon_sound": null,
      "effect_animation_enabled": true,
      "effect_animation": "pixelfx:melee/thrust",
      "effect_screen_animation": false,
      "effect_animation_color": 3,
      "effect_animation_fps": 7,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "creatures/halfling_assassin.tres",
      "attack_animation_color": 3,
      "effect_animation_tint": "#2e8a3a",
      "attack_animation_tint": "#d9d9e0",
      "activation_animation": "pixelfx:arcane/blink-out",
      "activation_animation_tint": "#2e8a3a"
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
  "icons": {}
}
```

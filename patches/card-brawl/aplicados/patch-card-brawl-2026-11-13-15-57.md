# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-13 15:57 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 6 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Céu Aberto (`scenario_open_sky`)

Tipo: ScenarioCard · 12 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `lvl` | `2` | `3` |
| `environment.objects[1].hp` | `12` | `24` |
| `environment.regions[0].count` | `3` | `2` |
| `environment.regions[0].max_radius` | `3` | `2` |
| `environment.regions[0].effects[0].$class` | `"ApplyStatusEffect"` | `"DamageEffect"` |
| `environment.regions[0].effects[0].status_id` | `30` | — |
| `environment.regions[0].effects[0].duration` | `1` | — |
| `environment.regions[0].effects[0].stacks` | `1` | — |
| `environment.regions[0].effects[0].remove_instead` | `false` | — |
| `environment.regions[0].effects[0].kind` | `19` | `0` |
| `environment.regions[0].effects[0].amount` | — | `0` |
| `extra_elements` | — | `[2]` |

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
  "lvl": 3,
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
        "hp": 24,
        "sprite": null,
        "color": "#d9d9e0",
        "icon": "mdi:mdiTerrain",
        "icon_path": "M14,6L10.25,11L13.1,14.8L11.5,16C9.81,13.75 7,10 7,10L1,18H23L14,6Z"
      }
    ],
    "regions": [
      {
        "count": 2,
        "min_radius": 1,
        "max_radius": 2,
        "shape": 6,
        "color": "#1fd1d1",
        "effects": [
          {
            "$class": "DamageEffect",
            "amount": 0,
            "element": 2,
            "kind": 0
          }
        ]
      }
    ]
  },
  "weather_tint": "#8cbf4d",
  "effect_animation_tint": "#1fd1d1",
  "extra_elements": [
    2
  ]
}
```

## Halfling Fundeiro (`halfling_slinger`)

Tipo: CreatureCard · 2 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `attack_animation` | `"pixelfx:nature/boulder"` | `"pixelfx:impacts/bullet-impact"` |
| `attack_animation_tint` | — | `"#8cbf4d"` |

```json
{
  "$class": "CreatureCard",
  "atk": 1,
  "def": 1,
  "vel": 3,
  "size": 3,
  "creature_class": 1,
  "alignment": 1,
  "creature_type": 9,
  "element": 3,
  "class_effects": [
    5
  ],
  "immune_to": [],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": "pixelfx:impacts/bullet-impact",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "halfling_slinger",
  "display_name": "Halfling Fundeiro",
  "description": "",
  "art": "res://assets/characters/humanoids/halfling slinger/HalflingSlinger.png",
  "lvl": 1,
  "special_effect": null,
  "collections": [
    0,
    23,
    24
  ],
  "rarity": 0,
  "splash_art": "res://assets/characters/humanoids/halfling slinger/HalflingSlinger.jpg",
  "voice": null,
  "theme": null,
  "summon_animation_enabled": true,
  "summon_animation": null,
  "summon_screen_animation": false,
  "summon_animation_color": null,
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
  "file": "creatures/halfling_slinger.tres",
  "attack_animation_color": 3,
  "attack_animation_tint": "#8cbf4d"
}
```

## Halfling Ladino (`halfling_rogue`)

Tipo: CreatureCard · 2 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `attack_animation` | `null` | `"pixelfx:melee/thrust"` |
| `attack_animation_tint` | — | `"#d9d9e0"` |

```json
{
  "$class": "CreatureCard",
  "atk": 2,
  "def": 1,
  "vel": 3,
  "size": 3,
  "creature_class": 1,
  "alignment": 1,
  "creature_type": 9,
  "element": 0,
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
  "id": "halfling_rogue",
  "display_name": "Halfling Ladino",
  "description": "",
  "art": "res://assets/characters/humanoids/halfling rogue/HalflingRogue.png",
  "lvl": 1,
  "special_effect": null,
  "collections": [
    0,
    23,
    24
  ],
  "rarity": 0,
  "splash_art": "res://assets/characters/humanoids/halfling rogue/HalflingRogue.jpg",
  "voice": null,
  "theme": null,
  "summon_animation_enabled": true,
  "summon_animation": null,
  "summon_screen_animation": false,
  "summon_animation_color": null,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": false,
  "effect_animation": null,
  "effect_screen_animation": false,
  "effect_animation_color": 0,
  "effect_animation_fps": 7,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "creatures/halfling_rogue.tres",
  "attack_animation_tint": "#d9d9e0"
}
```

## Halfling Patrulheiro (`halfling_ranger`)

Tipo: CreatureCard · 2 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `attack_animation_color` | `3` | `null` |
| `attack_animation_tint` | — | `"#8cbf4d"` |

```json
{
  "$class": "CreatureCard",
  "atk": 3,
  "def": 1,
  "vel": 3,
  "size": 3,
  "creature_class": 1,
  "alignment": 1,
  "creature_type": 9,
  "element": 3,
  "class_effects": [
    5
  ],
  "immune_to": [],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": "pixelfx:projectiles/arrow",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "halfling_ranger",
  "display_name": "Halfling Patrulheiro",
  "description": "Humanoide · Terra",
  "art": "res://assets/characters/humanoids/halfling ranger/HalflingRanger.png",
  "lvl": 1,
  "special_effect": null,
  "collections": [
    0,
    23,
    24
  ],
  "rarity": 0,
  "splash_art": "res://assets/characters/humanoids/halfling ranger/HalflingRanger.jpg",
  "voice": null,
  "theme": null,
  "summon_animation_enabled": true,
  "summon_animation": null,
  "summon_screen_animation": false,
  "summon_animation_color": null,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": false,
  "effect_animation": null,
  "effect_screen_animation": false,
  "effect_animation_color": 7,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "creatures/halfling_ranger.tres",
  "attack_animation_color": null,
  "attack_animation_tint": "#8cbf4d"
}
```

## Halfling Bardo (`halfling_bard`)

Tipo: CreatureCard · 4 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `attack_animation` | `null` | `"pixelfx:projectiles/magic-missile"` |
| `effect_animation_mode` | `"projectile"` | `"target"` |
| `attack_animation_tint` | — | `"#ff66bf"` |
| `attack_animation_mode` | — | `"target"` |

```json
{
  "$class": "CreatureCard",
  "atk": 3,
  "def": 5,
  "vel": 3,
  "size": 3,
  "creature_class": 3,
  "alignment": 2,
  "creature_type": 9,
  "element": 10,
  "class_effects": [
    17,
    5
  ],
  "immune_to": [],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": "pixelfx:projectiles/magic-missile",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "halfling_bard",
  "display_name": "Halfling Bardo",
  "description": "",
  "art": "res://assets/characters/humanoids/halfling bard/HalflingBard.png",
  "lvl": 5,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Poder da Música",
    "trigger": 1,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 7,
      "side": 2,
      "filter": 0,
      "max_targets": -1,
      "radius": 1,
      "can_target_summoner": false
    },
    "effects": [
      {
        "$class": "DamageEffect",
        "amount": 3,
        "element": 10,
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
  "rarity": 3,
  "splash_art": "res://assets/characters/humanoids/halfling bard/HalflingBard.jpg",
  "voice": "res://sounds/voices/HalflingBard.mp3",
  "theme": null,
  "summon_animation_enabled": true,
  "summon_animation": null,
  "summon_screen_animation": false,
  "summon_animation_color": 5,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": "pixelfx:projectiles/magic-missile",
  "effect_screen_animation": false,
  "effect_animation_color": null,
  "effect_animation_fps": 7,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "creatures/halfling_bard.tres",
  "extra_classes": [
    3,
    1
  ],
  "effect_animation_tint": "#ff66bf",
  "effect_animation_mode": "target",
  "attack_animation_tint": "#ff66bf",
  "attack_animation_mode": "target"
}
```

## Herói Halfling (`halfling_hero`)

Tipo: CreatureCard · 3 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `special_effect.trigger` | `12` | `1` |
| `effect_animation_tint` | — | `"#8cbf4d"` |
| `attack_animation_tint` | — | `"#8cbf4d"` |

```json
{
  "$class": "CreatureCard",
  "atk": 5,
  "def": 5,
  "vel": 3,
  "size": 3,
  "creature_class": 3,
  "alignment": 1,
  "creature_type": 9,
  "element": 3,
  "class_effects": [
    19,
    10,
    14
  ],
  "immune_to": [
    5,
    10,
    46
  ],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": "pixelfx:nature/leaf-storm",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "halfling_hero",
  "display_name": "Herói Halfling",
  "description": "",
  "art": "res://assets/characters/humanoids/halfling hero/HalflingHero.png",
  "lvl": 8,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Maçãs Mágicas",
    "trigger": 1,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 7,
      "side": 1,
      "filter": 0,
      "max_targets": -1,
      "radius": 1,
      "can_target_summoner": false
    },
    "effects": [
      {
        "$class": "HealEffect",
        "amount": 3,
        "use_source_lvl": false,
        "kind": 1
      },
      {
        "$class": "StatModifierEffect",
        "atk_delta": 1,
        "def_delta": 1,
        "vel_delta": 1,
        "range_delta": 0,
        "def_delta_heals": true,
        "kind": 13
      }
    ],
    "continuous": true
  },
  "collections": [
    0,
    23,
    9,
    13
  ],
  "rarity": 4,
  "splash_art": "res://assets/characters/humanoids/halfling hero/HalflingHero.jpg",
  "voice": "res://sounds/voices/HalflingHero.mp3",
  "theme": "res://music/themes/HalflingHero.mp3",
  "summon_animation_enabled": true,
  "summon_animation": "pixelfx:arcane/rune-circle",
  "summon_screen_animation": false,
  "summon_animation_color": 3,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": "pixelfx:holy/heal",
  "effect_screen_animation": false,
  "effect_animation_color": 3,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "",
  "back_layout_name": "",
  "file": "creatures/halfling_hero.tres",
  "extra_classes": [
    2
  ],
  "summon_animation_extra": [
    {
      "animation": "pixelfx:nature/leaf-storm",
      "color": 3,
      "fps": 15,
      "tint": null
    }
  ],
  "attack_animation_color": 3,
  "elemental_energy": {
    "3": 2
  },
  "extra_elements": [
    4
  ],
  "effect_animation_tint": "#8cbf4d",
  "attack_animation_tint": "#8cbf4d"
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
      "lvl": 3,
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
            "hp": 24,
            "sprite": null,
            "color": "#d9d9e0",
            "icon": "mdi:mdiTerrain",
            "icon_path": "M14,6L10.25,11L13.1,14.8L11.5,16C9.81,13.75 7,10 7,10L1,18H23L14,6Z"
          }
        ],
        "regions": [
          {
            "count": 2,
            "min_radius": 1,
            "max_radius": 2,
            "shape": 6,
            "color": "#1fd1d1",
            "effects": [
              {
                "$class": "DamageEffect",
                "amount": 0,
                "element": 2,
                "kind": 0
              }
            ]
          }
        ]
      },
      "weather_tint": "#8cbf4d",
      "effect_animation_tint": "#1fd1d1",
      "extra_elements": [
        2
      ]
    },
    "halfling_slinger": {
      "$class": "CreatureCard",
      "atk": 1,
      "def": 1,
      "vel": 3,
      "size": 3,
      "creature_class": 1,
      "alignment": 1,
      "creature_type": 9,
      "element": 3,
      "class_effects": [
        5
      ],
      "immune_to": [],
      "sprite_frame_count": 4,
      "sprite_frame_size": [
        16,
        16
      ],
      "attack_animation_enabled": true,
      "attack_animation": "pixelfx:impacts/bullet-impact",
      "attack_screen_animation": false,
      "attack_animation_fps": 15,
      "hit_sound": null,
      "id": "halfling_slinger",
      "display_name": "Halfling Fundeiro",
      "description": "",
      "art": "res://assets/characters/humanoids/halfling slinger/HalflingSlinger.png",
      "lvl": 1,
      "special_effect": null,
      "collections": [
        0,
        23,
        24
      ],
      "rarity": 0,
      "splash_art": "res://assets/characters/humanoids/halfling slinger/HalflingSlinger.jpg",
      "voice": null,
      "theme": null,
      "summon_animation_enabled": true,
      "summon_animation": null,
      "summon_screen_animation": false,
      "summon_animation_color": null,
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
      "file": "creatures/halfling_slinger.tres",
      "attack_animation_color": 3,
      "attack_animation_tint": "#8cbf4d"
    },
    "halfling_rogue": {
      "$class": "CreatureCard",
      "atk": 2,
      "def": 1,
      "vel": 3,
      "size": 3,
      "creature_class": 1,
      "alignment": 1,
      "creature_type": 9,
      "element": 0,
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
      "id": "halfling_rogue",
      "display_name": "Halfling Ladino",
      "description": "",
      "art": "res://assets/characters/humanoids/halfling rogue/HalflingRogue.png",
      "lvl": 1,
      "special_effect": null,
      "collections": [
        0,
        23,
        24
      ],
      "rarity": 0,
      "splash_art": "res://assets/characters/humanoids/halfling rogue/HalflingRogue.jpg",
      "voice": null,
      "theme": null,
      "summon_animation_enabled": true,
      "summon_animation": null,
      "summon_screen_animation": false,
      "summon_animation_color": null,
      "summon_animation_fps": 15,
      "summon_sound": null,
      "effect_animation_enabled": false,
      "effect_animation": null,
      "effect_screen_animation": false,
      "effect_animation_color": 0,
      "effect_animation_fps": 7,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "creatures/halfling_rogue.tres",
      "attack_animation_tint": "#d9d9e0"
    },
    "halfling_ranger": {
      "$class": "CreatureCard",
      "atk": 3,
      "def": 1,
      "vel": 3,
      "size": 3,
      "creature_class": 1,
      "alignment": 1,
      "creature_type": 9,
      "element": 3,
      "class_effects": [
        5
      ],
      "immune_to": [],
      "sprite_frame_count": 4,
      "sprite_frame_size": [
        16,
        16
      ],
      "attack_animation_enabled": true,
      "attack_animation": "pixelfx:projectiles/arrow",
      "attack_screen_animation": false,
      "attack_animation_fps": 15,
      "hit_sound": null,
      "id": "halfling_ranger",
      "display_name": "Halfling Patrulheiro",
      "description": "Humanoide · Terra",
      "art": "res://assets/characters/humanoids/halfling ranger/HalflingRanger.png",
      "lvl": 1,
      "special_effect": null,
      "collections": [
        0,
        23,
        24
      ],
      "rarity": 0,
      "splash_art": "res://assets/characters/humanoids/halfling ranger/HalflingRanger.jpg",
      "voice": null,
      "theme": null,
      "summon_animation_enabled": true,
      "summon_animation": null,
      "summon_screen_animation": false,
      "summon_animation_color": null,
      "summon_animation_fps": 15,
      "summon_sound": null,
      "effect_animation_enabled": false,
      "effect_animation": null,
      "effect_screen_animation": false,
      "effect_animation_color": 7,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "creatures/halfling_ranger.tres",
      "attack_animation_color": null,
      "attack_animation_tint": "#8cbf4d"
    },
    "halfling_bard": {
      "$class": "CreatureCard",
      "atk": 3,
      "def": 5,
      "vel": 3,
      "size": 3,
      "creature_class": 3,
      "alignment": 2,
      "creature_type": 9,
      "element": 10,
      "class_effects": [
        17,
        5
      ],
      "immune_to": [],
      "sprite_frame_count": 4,
      "sprite_frame_size": [
        16,
        16
      ],
      "attack_animation_enabled": true,
      "attack_animation": "pixelfx:projectiles/magic-missile",
      "attack_screen_animation": false,
      "attack_animation_fps": 15,
      "hit_sound": null,
      "id": "halfling_bard",
      "display_name": "Halfling Bardo",
      "description": "",
      "art": "res://assets/characters/humanoids/halfling bard/HalflingBard.png",
      "lvl": 5,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Poder da Música",
        "trigger": 1,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 7,
          "side": 2,
          "filter": 0,
          "max_targets": -1,
          "radius": 1,
          "can_target_summoner": false
        },
        "effects": [
          {
            "$class": "DamageEffect",
            "amount": 3,
            "element": 10,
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
      "rarity": 3,
      "splash_art": "res://assets/characters/humanoids/halfling bard/HalflingBard.jpg",
      "voice": "res://sounds/voices/HalflingBard.mp3",
      "theme": null,
      "summon_animation_enabled": true,
      "summon_animation": null,
      "summon_screen_animation": false,
      "summon_animation_color": 5,
      "summon_animation_fps": 15,
      "summon_sound": null,
      "effect_animation_enabled": true,
      "effect_animation": "pixelfx:projectiles/magic-missile",
      "effect_screen_animation": false,
      "effect_animation_color": null,
      "effect_animation_fps": 7,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "creatures/halfling_bard.tres",
      "extra_classes": [
        3,
        1
      ],
      "effect_animation_tint": "#ff66bf",
      "effect_animation_mode": "target",
      "attack_animation_tint": "#ff66bf",
      "attack_animation_mode": "target"
    },
    "halfling_hero": {
      "$class": "CreatureCard",
      "atk": 5,
      "def": 5,
      "vel": 3,
      "size": 3,
      "creature_class": 3,
      "alignment": 1,
      "creature_type": 9,
      "element": 3,
      "class_effects": [
        19,
        10,
        14
      ],
      "immune_to": [
        5,
        10,
        46
      ],
      "sprite_frame_count": 4,
      "sprite_frame_size": [
        16,
        16
      ],
      "attack_animation_enabled": true,
      "attack_animation": "pixelfx:nature/leaf-storm",
      "attack_screen_animation": false,
      "attack_animation_fps": 15,
      "hit_sound": null,
      "id": "halfling_hero",
      "display_name": "Herói Halfling",
      "description": "",
      "art": "res://assets/characters/humanoids/halfling hero/HalflingHero.png",
      "lvl": 8,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Maçãs Mágicas",
        "trigger": 1,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 7,
          "side": 1,
          "filter": 0,
          "max_targets": -1,
          "radius": 1,
          "can_target_summoner": false
        },
        "effects": [
          {
            "$class": "HealEffect",
            "amount": 3,
            "use_source_lvl": false,
            "kind": 1
          },
          {
            "$class": "StatModifierEffect",
            "atk_delta": 1,
            "def_delta": 1,
            "vel_delta": 1,
            "range_delta": 0,
            "def_delta_heals": true,
            "kind": 13
          }
        ],
        "continuous": true
      },
      "collections": [
        0,
        23,
        9,
        13
      ],
      "rarity": 4,
      "splash_art": "res://assets/characters/humanoids/halfling hero/HalflingHero.jpg",
      "voice": "res://sounds/voices/HalflingHero.mp3",
      "theme": "res://music/themes/HalflingHero.mp3",
      "summon_animation_enabled": true,
      "summon_animation": "pixelfx:arcane/rune-circle",
      "summon_screen_animation": false,
      "summon_animation_color": 3,
      "summon_animation_fps": 15,
      "summon_sound": null,
      "effect_animation_enabled": true,
      "effect_animation": "pixelfx:holy/heal",
      "effect_screen_animation": false,
      "effect_animation_color": 3,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "",
      "back_layout_name": "",
      "file": "creatures/halfling_hero.tres",
      "extra_classes": [
        2
      ],
      "summon_animation_extra": [
        {
          "animation": "pixelfx:nature/leaf-storm",
          "color": 3,
          "fps": 15,
          "tint": null
        }
      ],
      "attack_animation_color": 3,
      "elemental_energy": {
        "3": 2
      },
      "extra_elements": [
        4
      ],
      "effect_animation_tint": "#8cbf4d",
      "attack_animation_tint": "#8cbf4d"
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

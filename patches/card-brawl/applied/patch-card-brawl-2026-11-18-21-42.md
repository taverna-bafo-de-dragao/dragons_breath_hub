# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 21:42 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 2 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Halfling Fundeiro (`halfling_slinger`)

Tipo: CreatureCard · 1 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `effect_animation_enabled` | `true` | `false` |

```json
{
  "$class": "CreatureCard",
  "atk": 1,
  "def": 3,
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
  "effect_animation_enabled": false,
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

## Herói Halfling (`halfling_hero`)

Tipo: CreatureCard · 1 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `effect_animation` | `"pixelfx:holy/heal"` | `"pixelfx:nature/leaf-storm"` |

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
  "effect_animation": "pixelfx:nature/leaf-storm",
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
    "halfling_slinger": {
      "$class": "CreatureCard",
      "atk": 1,
      "def": 3,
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
      "effect_animation_enabled": false,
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
      "effect_animation": "pixelfx:nature/leaf-storm",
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

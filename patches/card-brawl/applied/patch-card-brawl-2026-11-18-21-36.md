# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 21:36 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 5 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Halfling Ladino (`halfling_rogue`)

Tipo: CreatureCard · 2 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `def` | `1` | `2` |
| `class_effects` | `[8]` | `[7]` |

```json
{
  "$class": "CreatureCard",
  "atk": 2,
  "def": 2,
  "vel": 3,
  "size": 3,
  "creature_class": 1,
  "alignment": 1,
  "creature_type": 9,
  "element": 0,
  "class_effects": [
    7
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

## Halfling Fundeiro (`halfling_slinger`)

Tipo: CreatureCard · 2 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `def` | `1` | `3` |
| `attack_animation` | `"pixelfx:impacts/bullet-impact"` | `"pixelfx:projectiles/arrow"` |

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

## Halfling Assassino (`halfling_assassin`)

Tipo: CreatureCard · 2 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `atk` | `6` | `4` |
| `def` | `5` | `3` |

```json
{
  "$class": "CreatureCard",
  "atk": 4,
  "def": 3,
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

## Halfling Patrulheiro (`halfling_ranger`)

Tipo: CreatureCard · 2 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `def` | `1` | `3` |
| `lvl` | `1` | `2` |

```json
{
  "$class": "CreatureCard",
  "atk": 3,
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
  "id": "halfling_ranger",
  "display_name": "Halfling Patrulheiro",
  "description": "Humanoide · Terra",
  "art": "res://assets/characters/humanoids/halfling ranger/HalflingRanger.png",
  "lvl": 2,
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

Tipo: CreatureCard · 6 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `lvl` | `5` | `6` |
| `special_effect.pattern.shape` | `7` | `1` |
| `special_effect.pattern.max_targets` | `-1` | `3` |
| `special_effect.effects[0].amount` | `3` | `1` |
| `special_effect.effects[1]` | — | `{"$class":"ApplyStatusEffect","status_id":9,"duration":3,"stacks":1,"element":10,"remove_instead":false,"kind":19}` |
| `effect_animation_mode` | `"attack"` | `"projectile"` |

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
  "lvl": 6,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Poder da Música",
    "trigger": 1,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 1,
      "side": 2,
      "filter": 0,
      "max_targets": 3,
      "radius": 1,
      "can_target_summoner": false
    },
    "effects": [
      {
        "$class": "DamageEffect",
        "amount": 1,
        "element": 10,
        "kind": 0
      },
      {
        "$class": "ApplyStatusEffect",
        "status_id": 9,
        "duration": 3,
        "stacks": 1,
        "element": 10,
        "remove_instead": false,
        "kind": 19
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
  "effect_animation_mode": "projectile",
  "attack_animation_tint": "#ff66bf",
  "attack_animation_mode": "target"
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
    "halfling_rogue": {
      "$class": "CreatureCard",
      "atk": 2,
      "def": 2,
      "vel": 3,
      "size": 3,
      "creature_class": 1,
      "alignment": 1,
      "creature_type": 9,
      "element": 0,
      "class_effects": [
        7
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
    "halfling_assassin": {
      "$class": "CreatureCard",
      "atk": 4,
      "def": 3,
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
    },
    "halfling_ranger": {
      "$class": "CreatureCard",
      "atk": 3,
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
      "id": "halfling_ranger",
      "display_name": "Halfling Patrulheiro",
      "description": "Humanoide · Terra",
      "art": "res://assets/characters/humanoids/halfling ranger/HalflingRanger.png",
      "lvl": 2,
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
      "lvl": 6,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Poder da Música",
        "trigger": 1,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 1,
          "side": 2,
          "filter": 0,
          "max_targets": 3,
          "radius": 1,
          "can_target_summoner": false
        },
        "effects": [
          {
            "$class": "DamageEffect",
            "amount": 1,
            "element": 10,
            "kind": 0
          },
          {
            "$class": "ApplyStatusEffect",
            "status_id": 9,
            "duration": 3,
            "stacks": 1,
            "element": 10,
            "remove_instead": false,
            "kind": 19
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
      "effect_animation_mode": "projectile",
      "attack_animation_tint": "#ff66bf",
      "attack_animation_mode": "target"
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

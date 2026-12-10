# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 18:41 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.2. 6 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Halfling Patrulheiro (`halfling_ranger`)

Tipo: CreatureCard · 4 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `attack_animation` | `null` | `"pixelfx:projectiles/arrow"` |
| `summon_animation_color` | `5` | `null` |
| `effect_animation_enabled` | `true` | `false` |
| `attack_animation_color` | — | `3` |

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
  "attack_animation_color": 3
}
```

## Halfling Fundeiro (`halfling_slinger`)

Tipo: CreatureCard · 3 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `attack_animation` | `null` | `"pixelfx:nature/boulder"` |
| `summon_animation_color` | `5` | `null` |
| `attack_animation_color` | — | `3` |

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
  "attack_animation": "pixelfx:nature/boulder",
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
  "attack_animation_color": 3
}
```

## Halfling Ladino (`halfling_rogue`)

Tipo: CreatureCard · 2 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `summon_animation_color` | `5` | `null` |
| `effect_animation_enabled` | `true` | `false` |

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
  "attack_animation": null,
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
  "file": "creatures/halfling_rogue.tres"
}
```

## Halfling Assassino (`halfling_assassin`)

Tipo: CreatureCard · 4 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `attack_animation` | `null` | `"pixelfx:melee/dagger-flurry"` |
| `summon_animation_color` | `5` | `null` |
| `effect_animation_color` | `0` | `3` |
| `attack_animation_color` | — | `3` |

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
  "attack_animation": "pixelfx:melee/dagger-flurry",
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
    "display_name": "Assassinar",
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
        "amount": 4,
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
  "effect_animation": null,
  "effect_screen_animation": false,
  "effect_animation_color": 3,
  "effect_animation_fps": 7,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "creatures/halfling_assassin.tres",
  "attack_animation_color": 3
}
```

## Herói Halfling (`halfling_hero`)

Tipo: CreatureCard · 4 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `class_effects` | `[19,16,10]` | `[19,10,14]` |
| `lvl` | `6` | `8` |
| `elemental_energy` | — | `{"3":2}` |
| `extra_elements` | — | `[4]` |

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
    "trigger": 12,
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
  ]
}
```

## Halfling Bardo (`halfling_bard`)

Tipo: CreatureCard · 4 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `atk` | `2` | `3` |
| `creature_class` | `3` | `2` |
| `lvl` | `1` | `2` |
| `extra_classes` | — | `[2,3]` |

```json
{
  "$class": "CreatureCard",
  "atk": 3,
  "def": 2,
  "vel": 3,
  "size": 3,
  "creature_class": 2,
  "alignment": 2,
  "creature_type": 9,
  "element": 10,
  "class_effects": [
    17,
    10
  ],
  "immune_to": [],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": null,
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "halfling_bard",
  "display_name": "Halfling Bardo",
  "description": "Humanoide · Psíquico",
  "art": "res://assets/characters/humanoids/halfling bard/HalflingBard.png",
  "lvl": 2,
  "special_effect": null,
  "collections": [
    0,
    23,
    24
  ],
  "rarity": 1,
  "splash_art": "res://assets/characters/humanoids/halfling bard/HalflingBard.jpg",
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
  "effect_animation_color": 0,
  "effect_animation_fps": 7,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "creatures/halfling_bard.tres",
  "extra_classes": [
    2,
    3
  ]
}
```

# Animações de efeitos de classe e condições

Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.

```json
{
  "classEffects": {
    "18": {
      "animation": "pixelfx:holy/halo",
      "color": null,
      "fps": 15
    }
  },
  "statuses": {
    "27": {
      "animation": "pixelfx:nature/root-snare",
      "color": 3,
      "fps": 15
    },
    "28": {
      "animation": "pixelfx:nature/root-snare",
      "color": 3,
      "fps": 15
    }
  }
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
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
      "attack_animation_color": 3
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
      "attack_animation": "pixelfx:nature/boulder",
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
      "attack_animation_color": 3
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
      "attack_animation": null,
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
      "file": "creatures/halfling_rogue.tres"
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
      "attack_animation": "pixelfx:melee/dagger-flurry",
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
        "display_name": "Assassinar",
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
            "amount": 4,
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
      "effect_animation": null,
      "effect_screen_animation": false,
      "effect_animation_color": 3,
      "effect_animation_fps": 7,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "creatures/halfling_assassin.tres",
      "attack_animation_color": 3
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
        "trigger": 12,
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
      ]
    },
    "halfling_bard": {
      "$class": "CreatureCard",
      "atk": 3,
      "def": 2,
      "vel": 3,
      "size": 3,
      "creature_class": 2,
      "alignment": 2,
      "creature_type": 9,
      "element": 10,
      "class_effects": [
        17,
        10
      ],
      "immune_to": [],
      "sprite_frame_count": 4,
      "sprite_frame_size": [
        16,
        16
      ],
      "attack_animation_enabled": true,
      "attack_animation": null,
      "attack_screen_animation": false,
      "attack_animation_fps": 15,
      "hit_sound": null,
      "id": "halfling_bard",
      "display_name": "Halfling Bardo",
      "description": "Humanoide · Psíquico",
      "art": "res://assets/characters/humanoids/halfling bard/HalflingBard.png",
      "lvl": 2,
      "special_effect": null,
      "collections": [
        0,
        23,
        24
      ],
      "rarity": 1,
      "splash_art": "res://assets/characters/humanoids/halfling bard/HalflingBard.jpg",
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
      "effect_animation_color": 0,
      "effect_animation_fps": 7,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "creatures/halfling_bard.tres",
      "extra_classes": [
        2,
        3
      ]
    }
  },
  "opponents": {},
  "newCollections": {},
  "collections": {},
  "config": {},
  "animations": {},
  "effectAnimations": {
    "classEffects": {
      "18": {
        "animation": "pixelfx:holy/halo",
        "color": null,
        "fps": 15
      }
    },
    "statuses": {
      "27": {
        "animation": "pixelfx:nature/root-snare",
        "color": 3,
        "fps": 15
      },
      "28": {
        "animation": "pixelfx:nature/root-snare",
        "color": 3,
        "fps": 15
      }
    }
  },
  "texts": {},
  "icons": {}
}
```

# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 18:03 (UTC) pela página do Mestre. 3 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Herói Lagarto (`lizardfolk_hero`)

Tipo: CreatureCard · 10 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `attack_animation` | `"res://assets/animations/effects/293.png"` | `"pixelfx:melee/dagger-flurry"` |
| `summon_animation` | `"res://assets/animations/effects/26.png"` | `"pixelfx:arcane/rune-circle"` |
| `summon_animation_color` | `2` | `8` |
| `effect_animation` | `"res://assets/animations/effects/196.png"` | `"pixelfx:lightning/lightning-strike"` |
| `effect_animation_color` | `2` | `null` |
| `summon_animation_extra[0].animation` | `"res://assets/animations/effects/133.png"` | `"pixelfx:lightning/lightning-strike"` |
| `summon_animation_extra[0].color` | `2` | `null` |
| `summon_animation_extra[1]` | `{"animation":"res://assets/animations/effects/527.png","color":2,"fps":15}` | — |
| `attack_animation_color` | `2` | `8` |
| `effect_animation_extra` | `[{"animation":"res://assets/animations/effects/506.png","color":2,"fps":15},{"animation":"res://assets/animations/effects/293.png","color":2,"fps":15}]` | — |

```json
{
  "$class": "CreatureCard",
  "atk": 6,
  "def": 6,
  "vel": 3,
  "size": 0,
  "creature_class": 1,
  "alignment": 2,
  "creature_type": 9,
  "element": 6,
  "class_effects": [
    9,
    8,
    7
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
  "id": "lizardfolk_hero",
  "display_name": "Herói Lagarto",
  "description": "",
  "art": "res://assets/characters/humanoids/lizardfolk hero/LizardfolkHero.png",
  "lvl": 5,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Golpe Relâmpago",
    "trigger": 4,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 2,
      "side": 2,
      "filter": 0,
      "max_targets": 1,
      "radius": 3,
      "can_target_summoner": false
    },
    "effects": [
      {
        "$class": "DamageEffect",
        "amount": 6,
        "element": 6,
        "kind": 0
      },
      {
        "$class": "ApplyStatusEffect",
        "status_id": 22,
        "duration": 1,
        "stacks": 1,
        "element": 0,
        "remove_instead": false,
        "kind": 19
      }
    ],
    "continuous": false
  },
  "collections": [
    0,
    23,
    25,
    7
  ],
  "rarity": 4,
  "splash_art": "res://assets/characters/humanoids/lizardfolk hero/LizardFolkHero.jpg",
  "voice": "res://sounds/voices/LizardfolkHero.mp3",
  "theme": "res://music/themes/LizardfolkHero.mp3",
  "summon_animation_enabled": true,
  "summon_animation": "pixelfx:arcane/rune-circle",
  "summon_screen_animation": false,
  "summon_animation_color": 8,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": "pixelfx:lightning/lightning-strike",
  "effect_screen_animation": false,
  "effect_animation_color": null,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "",
  "back_layout_name": "",
  "file": "creatures/lizardfolk_hero.tres",
  "summon_animation_extra": [
    {
      "animation": "pixelfx:lightning/lightning-strike",
      "color": null,
      "fps": 15
    }
  ],
  "attack_animation_color": 8
}
```

## Herói Paladino (`paladin_hero`)

Tipo: CreatureCard · 10 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `immune_to` | `[9,47,46,5]` | `[9]` |
| `attack_animation` | `"res://assets/animations/effects/242.png"` | `"pixelfx:melee/sword-slash"` |
| `lvl` | `6` | `8` |
| `summon_animation` | `"res://assets/animations/effects/26.png"` | `"pixelfx:arcane/rune-circle"` |
| `effect_animation` | `"res://assets/animations/effects/241.png"` | `"pixelfx:arcane/blink-out"` |
| `summon_animation_extra[0].animation` | `"res://assets/animations/effects/672.png"` | `"pixelfx:holy/holy-pillar"` |
| `summon_animation_extra[1].animation` | `"res://assets/animations/effects/673.png"` | `"pixelfx:holy/resurrection"` |
| `effect_animation_extra` | `[{"animation":"res://assets/animations/effects/240.png","color":2,"fps":15}]` | — |
| `extra_classes` | — | `[0]` |
| `elemental_energy` | — | `{"7":2}` |

```json
{
  "$class": "CreatureCard",
  "atk": 6,
  "def": 10,
  "vel": 3,
  "size": 0,
  "creature_class": 3,
  "alignment": 0,
  "creature_type": 9,
  "element": 7,
  "class_effects": [
    1,
    19,
    16
  ],
  "immune_to": [
    9
  ],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": "pixelfx:melee/sword-slash",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "paladin_hero",
  "display_name": "Herói Paladino",
  "description": "",
  "art": "res://assets/characters/holy/Paladin Hero/Paladin Hero.png",
  "lvl": 8,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Espada da Aurora",
    "trigger": 1,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 2,
      "side": 2,
      "filter": 0,
      "max_targets": -1,
      "radius": 2,
      "can_target_summoner": false,
      "filter_value": 2
    },
    "effects": [
      {
        "$class": "DamageEffect",
        "amount": 3,
        "element": 7,
        "kind": 19
      },
      {
        "$class": "ApplyStatusEffect",
        "status_id": 50,
        "duration": 3,
        "stacks": 1,
        "element": 7,
        "remove_instead": false,
        "kind": 19
      }
    ],
    "continuous": false
  },
  "collections": [
    0,
    17,
    9,
    23,
    27,
    28
  ],
  "rarity": 4,
  "splash_art": "res://assets/characters/holy/Paladin Hero/PaladinHero.png",
  "voice": "res://sounds/voices/PaladinHero.mp3",
  "theme": "res://music/themes/Lucios.mp3",
  "summon_animation_enabled": true,
  "summon_animation": "pixelfx:arcane/rune-circle",
  "summon_screen_animation": false,
  "summon_animation_color": 2,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": "pixelfx:arcane/blink-out",
  "effect_screen_animation": false,
  "effect_animation_color": 2,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "",
  "back_layout_name": "",
  "file": "creatures/paladin_hero.tres",
  "summon_animation_extra": [
    {
      "animation": "pixelfx:holy/holy-pillar",
      "color": 2,
      "fps": 15
    },
    {
      "animation": "pixelfx:holy/resurrection",
      "color": 2,
      "fps": 15
    }
  ],
  "attack_animation_color": 2,
  "extra_classes": [
    0
  ],
  "elemental_energy": {
    "7": 2
  }
}
```

## Herói Halfling (`halfling_hero`)

Tipo: CreatureCard · 9 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `attack_animation` | `"res://assets/animations/effects/26.png"` | `"pixelfx:nature/leaf-storm"` |
| `lvl` | `5` | `6` |
| `summon_animation` | `"res://assets/animations/effects/26.png"` | `"pixelfx:arcane/rune-circle"` |
| `effect_animation` | `"res://assets/animations/effects/24.png"` | `"pixelfx:holy/heal"` |
| `summon_animation_extra[0].animation` | `"res://assets/animations/effects/24.png"` | `"pixelfx:nature/leaf-storm"` |
| `summon_animation_extra[0].tint` | — | `null` |
| `summon_animation_extra[1]` | `{"animation":"res://assets/animations/effects/655.png","color":3,"fps":15}` | — |
| `extra_classes` | — | `[2]` |
| `attack_animation_color` | — | `3` |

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
    16,
    10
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
  "lvl": 6,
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
  "attack_animation_color": 3
}
```

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
  "1": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 0,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:fire/fireball",
      "color": null,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:fire/fire-breath",
      "color": null,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 0,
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
    "lizardfolk_hero": {
      "$class": "CreatureCard",
      "atk": 6,
      "def": 6,
      "vel": 3,
      "size": 0,
      "creature_class": 1,
      "alignment": 2,
      "creature_type": 9,
      "element": 6,
      "class_effects": [
        9,
        8,
        7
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
      "id": "lizardfolk_hero",
      "display_name": "Herói Lagarto",
      "description": "",
      "art": "res://assets/characters/humanoids/lizardfolk hero/LizardfolkHero.png",
      "lvl": 5,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Golpe Relâmpago",
        "trigger": 4,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 2,
          "side": 2,
          "filter": 0,
          "max_targets": 1,
          "radius": 3,
          "can_target_summoner": false
        },
        "effects": [
          {
            "$class": "DamageEffect",
            "amount": 6,
            "element": 6,
            "kind": 0
          },
          {
            "$class": "ApplyStatusEffect",
            "status_id": 22,
            "duration": 1,
            "stacks": 1,
            "element": 0,
            "remove_instead": false,
            "kind": 19
          }
        ],
        "continuous": false
      },
      "collections": [
        0,
        23,
        25,
        7
      ],
      "rarity": 4,
      "splash_art": "res://assets/characters/humanoids/lizardfolk hero/LizardFolkHero.jpg",
      "voice": "res://sounds/voices/LizardfolkHero.mp3",
      "theme": "res://music/themes/LizardfolkHero.mp3",
      "summon_animation_enabled": true,
      "summon_animation": "pixelfx:arcane/rune-circle",
      "summon_screen_animation": false,
      "summon_animation_color": 8,
      "summon_animation_fps": 15,
      "summon_sound": null,
      "effect_animation_enabled": true,
      "effect_animation": "pixelfx:lightning/lightning-strike",
      "effect_screen_animation": false,
      "effect_animation_color": null,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "",
      "back_layout_name": "",
      "file": "creatures/lizardfolk_hero.tres",
      "summon_animation_extra": [
        {
          "animation": "pixelfx:lightning/lightning-strike",
          "color": null,
          "fps": 15
        }
      ],
      "attack_animation_color": 8
    },
    "paladin_hero": {
      "$class": "CreatureCard",
      "atk": 6,
      "def": 10,
      "vel": 3,
      "size": 0,
      "creature_class": 3,
      "alignment": 0,
      "creature_type": 9,
      "element": 7,
      "class_effects": [
        1,
        19,
        16
      ],
      "immune_to": [
        9
      ],
      "sprite_frame_count": 4,
      "sprite_frame_size": [
        16,
        16
      ],
      "attack_animation_enabled": true,
      "attack_animation": "pixelfx:melee/sword-slash",
      "attack_screen_animation": false,
      "attack_animation_fps": 15,
      "hit_sound": null,
      "id": "paladin_hero",
      "display_name": "Herói Paladino",
      "description": "",
      "art": "res://assets/characters/holy/Paladin Hero/Paladin Hero.png",
      "lvl": 8,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Espada da Aurora",
        "trigger": 1,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 2,
          "side": 2,
          "filter": 0,
          "max_targets": -1,
          "radius": 2,
          "can_target_summoner": false,
          "filter_value": 2
        },
        "effects": [
          {
            "$class": "DamageEffect",
            "amount": 3,
            "element": 7,
            "kind": 19
          },
          {
            "$class": "ApplyStatusEffect",
            "status_id": 50,
            "duration": 3,
            "stacks": 1,
            "element": 7,
            "remove_instead": false,
            "kind": 19
          }
        ],
        "continuous": false
      },
      "collections": [
        0,
        17,
        9,
        23,
        27,
        28
      ],
      "rarity": 4,
      "splash_art": "res://assets/characters/holy/Paladin Hero/PaladinHero.png",
      "voice": "res://sounds/voices/PaladinHero.mp3",
      "theme": "res://music/themes/Lucios.mp3",
      "summon_animation_enabled": true,
      "summon_animation": "pixelfx:arcane/rune-circle",
      "summon_screen_animation": false,
      "summon_animation_color": 2,
      "summon_animation_fps": 15,
      "summon_sound": null,
      "effect_animation_enabled": true,
      "effect_animation": "pixelfx:arcane/blink-out",
      "effect_screen_animation": false,
      "effect_animation_color": 2,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "",
      "back_layout_name": "",
      "file": "creatures/paladin_hero.tres",
      "summon_animation_extra": [
        {
          "animation": "pixelfx:holy/holy-pillar",
          "color": 2,
          "fps": 15
        },
        {
          "animation": "pixelfx:holy/resurrection",
          "color": 2,
          "fps": 15
        }
      ],
      "attack_animation_color": 2,
      "extra_classes": [
        0
      ],
      "elemental_energy": {
        "7": 2
      }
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
        16,
        10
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
      "lvl": 6,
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
      "attack_animation_color": 3
    }
  },
  "opponents": {},
  "newCollections": {},
  "collections": {},
  "config": {},
  "animations": {
    "1": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 0,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:fire/fireball",
        "color": null,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:fire/fire-breath",
        "color": null,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 0,
        "fps": 15
      }
    }
  },
  "effectAnimations": {
    "classEffects": {},
    "statuses": {}
  },
  "texts": {},
  "icons": {}
}
```

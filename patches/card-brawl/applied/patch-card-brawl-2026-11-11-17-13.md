# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-11 17:13 (UTC) pela página do Mestre. 3 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 1 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Herói Halfling (`halfling_hero`)

Tipo: CreatureCard · 15 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `atk` | `4` | `5` |
| `creature_class` | `1` | `3` |
| `alignment` | `2` | `1` |
| `class_effects` | `[6,9]` | `[19,16,10]` |
| `immune_to` | `[]` | `[5,10,46]` |
| `attack_animation` | `null` | `"res://assets/animations/effects/26.png"` |
| `lvl` | `2` | `5` |
| `special_effect` | `null` | `{"$class":"EffectDefinition","display_name":"Maçãs Mágicas","trigger":12,"pattern":{"$class":"TargetPattern","shape":7,"side":1,"filter":0,"max_targets":-1,"radius":1,"can_target_summoner":false},"effects":[{"$class":"HealEffect","amount":3,"use_source_lvl":false,"kind":1},{"$class":"StatModifierEffect","atk_delta":1,"def_delta":1,"vel_delta":1,"range_delta":0,"def_delta_heals":true,"kind":13}],"continuous":true}` |
| `collections` | `[0,23]` | `[0,23,9,13]` |
| `rarity` | `1` | `4` |
| `summon_animation` | `null` | `"res://assets/animations/effects/26.png"` |
| `summon_animation_color` | `5` | `3` |
| `effect_animation` | `null` | `"res://assets/animations/effects/24.png"` |
| `effect_animation_color` | `7` | `3` |
| `summon_animation_extra` | — | `[{"animation":"res://assets/animations/effects/24.png","color":3,"fps":15},{"animation":"res://assets/animations/effects/655.png","color":3,"fps":15}]` |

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
  "attack_animation": "res://assets/animations/effects/26.png",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "halfling_hero",
  "display_name": "Herói Halfling",
  "description": "",
  "art": "res://assets/characters/humanoids/halfling hero/HalflingHero.png",
  "lvl": 5,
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
  "summon_animation": "res://assets/animations/effects/26.png",
  "summon_screen_animation": false,
  "summon_animation_color": 3,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": "res://assets/animations/effects/24.png",
  "effect_screen_animation": false,
  "effect_animation_color": 3,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "",
  "back_layout_name": "",
  "file": "creatures/halfling_hero.tres",
  "summon_animation_extra": [
    {
      "animation": "res://assets/animations/effects/24.png",
      "color": 3,
      "fps": 15
    },
    {
      "animation": "res://assets/animations/effects/655.png",
      "color": 3,
      "fps": 15
    }
  ]
}
```

## Herói Paladino (`paladin_hero`)

Tipo: CreatureCard · 26 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `atk` | `5` | `6` |
| `class_effects` | `[1]` | `[1,19,16]` |
| `immune_to` | `[]` | `[9,47,46,5]` |
| `attack_animation` | `null` | `"res://assets/animations/effects/242.png"` |
| `lvl` | `4` | `6` |
| `special_effect.display_name` | `"Cura pelas Mãos"` | `"Espada da Aurora"` |
| `special_effect.pattern.shape` | `1` | `2` |
| `special_effect.pattern.side` | `1` | `2` |
| `special_effect.pattern.max_targets` | `1` | `-1` |
| `special_effect.pattern.radius` | `1` | `2` |
| `special_effect.pattern.filter_value` | — | `2` |
| `special_effect.effects[0].$class` | `"HealEffect"` | `"DamageEffect"` |
| `special_effect.effects[0].amount` | `4` | `3` |
| `special_effect.effects[0].use_source_lvl` | `false` | — |
| `special_effect.effects[0].kind` | `1` | `19` |
| `special_effect.effects[0].element` | — | `7` |
| `special_effect.effects[1]` | — | `{"$class":"ApplyStatusEffect","status_id":50,"duration":3,"stacks":1,"element":7,"remove_instead":false,"kind":19}` |
| `collections` | `[]` | `[0,17,9,23,27,28]` |
| `rarity` | `2` | `4` |
| `summon_animation` | `null` | `"res://assets/animations/effects/26.png"` |
| `summon_animation_color` | `5` | `2` |
| `effect_animation` | `null` | `"res://assets/animations/effects/241.png"` |
| `effect_animation_color` | `7` | `2` |
| `summon_animation_extra` | — | `[{"animation":"res://assets/animations/effects/672.png","color":2,"fps":15},{"animation":"res://assets/animations/effects/673.png","color":2,"fps":15}]` |
| `effect_animation_extra` | — | `[{"animation":"res://assets/animations/effects/240.png","color":2,"fps":15}]` |
| `attack_animation_color` | — | `2` |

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
    9,
    47,
    46,
    5
  ],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": "res://assets/animations/effects/242.png",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "paladin_hero",
  "display_name": "Herói Paladino",
  "description": "",
  "art": "res://assets/characters/holy/Paladin Hero/Paladin Hero.png",
  "lvl": 6,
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
  "summon_animation": "res://assets/animations/effects/26.png",
  "summon_screen_animation": false,
  "summon_animation_color": 2,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": "res://assets/animations/effects/241.png",
  "effect_screen_animation": false,
  "effect_animation_color": 2,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "",
  "back_layout_name": "",
  "file": "creatures/paladin_hero.tres",
  "summon_animation_extra": [
    {
      "animation": "res://assets/animations/effects/672.png",
      "color": 2,
      "fps": 15
    },
    {
      "animation": "res://assets/animations/effects/673.png",
      "color": 2,
      "fps": 15
    }
  ],
  "effect_animation_extra": [
    {
      "animation": "res://assets/animations/effects/240.png",
      "color": 2,
      "fps": 15
    }
  ],
  "attack_animation_color": 2
}
```

## Herói Lagarto (`lizardfolk_hero`)

Tipo: CreatureCard · 19 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `atk` | `5` | `6` |
| `def` | `10` | `6` |
| `class_effects` | `[9]` | `[9,8,7]` |
| `attack_animation` | `null` | `"res://assets/animations/effects/293.png"` |
| `description` | `"Humanoide · Eletricidade"` | `""` |
| `lvl` | `4` | `5` |
| `special_effect.trigger` | `3` | `4` |
| `special_effect.pattern.shape` | `1` | `2` |
| `special_effect.pattern.radius` | `1` | `3` |
| `special_effect.effects[0].amount` | `3` | `6` |
| `collections` | `[0,23,25]` | `[0,23,25,7]` |
| `rarity` | `2` | `4` |
| `summon_animation` | `null` | `"res://assets/animations/effects/26.png"` |
| `summon_animation_color` | `5` | `2` |
| `effect_animation` | `null` | `"res://assets/animations/effects/196.png"` |
| `effect_animation_color` | `7` | `2` |
| `summon_animation_extra` | — | `[{"animation":"res://assets/animations/effects/133.png","color":2,"fps":15},{"animation":"res://assets/animations/effects/527.png","color":2,"fps":15}]` |
| `attack_animation_color` | — | `2` |
| `effect_animation_extra` | — | `[{"animation":"res://assets/animations/effects/506.png","color":2,"fps":15},{"animation":"res://assets/animations/effects/293.png","color":2,"fps":15}]` |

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
  "attack_animation": "res://assets/animations/effects/293.png",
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
  "summon_animation": "res://assets/animations/effects/26.png",
  "summon_screen_animation": false,
  "summon_animation_color": 2,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": "res://assets/animations/effects/196.png",
  "effect_screen_animation": false,
  "effect_animation_color": 2,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "",
  "back_layout_name": "",
  "file": "creatures/lizardfolk_hero.tres",
  "summon_animation_extra": [
    {
      "animation": "res://assets/animations/effects/133.png",
      "color": 2,
      "fps": 15
    },
    {
      "animation": "res://assets/animations/effects/527.png",
      "color": 2,
      "fps": 15
    }
  ],
  "attack_animation_color": 2,
  "effect_animation_extra": [
    {
      "animation": "res://assets/animations/effects/506.png",
      "color": 2,
      "fps": 15
    },
    {
      "animation": "res://assets/animations/effects/293.png",
      "color": 2,
      "fps": 15
    }
  ]
}
```

# Configurações do motor

Novos valores padrão para `CONFIG_DEFAULTS` em `src/games/card-brawl/engine/config.ts`.

| Chave | Nome | Antes | Depois |
|---|---|---|---|
| `starting_coins` | Moedas iniciais | 3000 | 1000 |

```json
{
  "starting_coins": 1000
}
```

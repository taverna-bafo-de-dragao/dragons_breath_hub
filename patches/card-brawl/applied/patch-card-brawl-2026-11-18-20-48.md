# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 20:48 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 4 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Goblin Arqueiro (`goblin_archer`)

Tipo: CreatureCard · 2 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `attack_animation` | `null` | `"pixelfx:projectiles/arrow"` |
| `attack_animation_tint` | — | `"#8cbf4d"` |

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
  "id": "goblin_archer",
  "display_name": "Goblin Arqueiro",
  "description": "",
  "art": "res://assets/characters/humanoids/goblin archer/GoblinArcher.png",
  "lvl": 1,
  "special_effect": null,
  "collections": [
    0,
    23,
    26
  ],
  "rarity": 0,
  "splash_art": "res://assets/characters/humanoids/goblin archer/GoblinArcher.jpg",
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
  "file": "creatures/goblin_archer.tres",
  "attack_animation_tint": "#8cbf4d"
}
```

## Goblin Fanático (`goblin_fanatic`)

Tipo: CreatureCard · 4 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `def` | `2` | `5` |
| `attack_animation` | `null` | `"pixelfx:melee/hammer-smash"` |
| `lvl` | `1` | `2` |
| `attack_animation_tint` | — | `"#734da6"` |

```json
{
  "$class": "CreatureCard",
  "atk": 2,
  "def": 5,
  "vel": 3,
  "size": 3,
  "creature_class": 0,
  "alignment": 1,
  "creature_type": 9,
  "element": 8,
  "class_effects": [
    3
  ],
  "immune_to": [],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": "pixelfx:melee/hammer-smash",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "goblin_fanatic",
  "display_name": "Goblin Fanático",
  "description": "Humanoide · Trevas",
  "art": "res://assets/characters/humanoids/goblin fanatic/GoblinFanatic.png",
  "lvl": 2,
  "special_effect": null,
  "collections": [
    0,
    23,
    26
  ],
  "rarity": 0,
  "splash_art": "res://assets/characters/humanoids/goblin fanatic/GoblinFanatic.jpg",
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
  "file": "creatures/goblin_fanatic.tres",
  "attack_animation_tint": "#734da6"
}
```

## Goblin Guerreiro (`goblin_fighter`)

Tipo: CreatureCard · 4 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `def` | `1` | `3` |
| `class_effects` | `[0]` | `[1]` |
| `attack_animation` | `null` | `"pixelfx:melee/sword-slash"` |
| `attack_animation_tint` | — | `"#d9d9e0"` |

```json
{
  "$class": "CreatureCard",
  "atk": 2,
  "def": 3,
  "vel": 3,
  "size": 3,
  "creature_class": 0,
  "alignment": 1,
  "creature_type": 9,
  "element": 0,
  "class_effects": [
    1
  ],
  "immune_to": [],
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
  "id": "goblin_fighter",
  "display_name": "Goblin Guerreiro",
  "description": "",
  "art": "res://assets/characters/humanoids/goblin fighter/GoblinFighter.png",
  "lvl": 1,
  "special_effect": null,
  "collections": [
    0,
    23,
    26
  ],
  "rarity": 0,
  "splash_art": "res://assets/characters/humanoids/goblin fighter/GoblinFighter.jpg",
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
  "file": "creatures/goblin_fighter.tres",
  "attack_animation_tint": "#d9d9e0"
}
```

## Goblin Ocultista (`goblin_occultist`)

Tipo: CreatureCard · 12 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `atk` | `4` | `2` |
| `def` | `2` | `5` |
| `class_effects` | `[13,12]` | `[13,5]` |
| `attack_animation` | `null` | `"pixelfx:fire/fireball"` |
| `description` | `"Humanoide · Trevas"` | `""` |
| `lvl` | `2` | `5` |
| `special_effect` | `null` | `{"$class":"EffectDefinition","display_name":"Ritual Caótico","trigger":7,"pattern":{"$class":"TargetPattern","shape":7,"side":1,"filter":2,"max_targets":-1,"radius":0,"can_target_summoner":false,"filter_value":2},"effects":[{"$class":"StatModifierEffect","atk_delta":2,"def_delta":0,"vel_delta":0,"range_delta":0,"def_delta_heals":true,"kind":13},{"$class":"ClassEffectGrant","class_effect":16,"revoke":false,"kind":21}],"continuous":true}` |
| `rarity` | `1` | `2` |
| `effect_animation` | `null` | `"pixelfx:shadow/hex-sigil"` |
| `attack_animation_tint` | — | `"#734da6"` |
| `elemental_energy` | — | `{"8":2}` |
| `effect_animation_tint` | — | `"#734da6"` |

```json
{
  "$class": "CreatureCard",
  "atk": 2,
  "def": 5,
  "vel": 3,
  "size": 3,
  "creature_class": 2,
  "alignment": 1,
  "creature_type": 9,
  "element": 8,
  "class_effects": [
    13,
    5
  ],
  "immune_to": [],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": "pixelfx:fire/fireball",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "goblin_occultist",
  "display_name": "Goblin Ocultista",
  "description": "",
  "art": "res://assets/characters/humanoids/goblin occultist/GoblinOccultist.png",
  "lvl": 5,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Ritual Caótico",
    "trigger": 7,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 7,
      "side": 1,
      "filter": 2,
      "max_targets": -1,
      "radius": 0,
      "can_target_summoner": false,
      "filter_value": 2
    },
    "effects": [
      {
        "$class": "StatModifierEffect",
        "atk_delta": 2,
        "def_delta": 0,
        "vel_delta": 0,
        "range_delta": 0,
        "def_delta_heals": true,
        "kind": 13
      },
      {
        "$class": "ClassEffectGrant",
        "class_effect": 16,
        "revoke": false,
        "kind": 21
      }
    ],
    "continuous": true
  },
  "collections": [
    0,
    23,
    26
  ],
  "rarity": 2,
  "splash_art": "res://assets/characters/humanoids/goblin occultist/GoblinOccultist.jpg",
  "voice": null,
  "theme": null,
  "summon_animation_enabled": true,
  "summon_animation": null,
  "summon_screen_animation": false,
  "summon_animation_color": 5,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": "pixelfx:shadow/hex-sigil",
  "effect_screen_animation": false,
  "effect_animation_color": 7,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "creatures/goblin_occultist.tres",
  "attack_animation_tint": "#734da6",
  "elemental_energy": {
    "8": 2
  },
  "effect_animation_tint": "#734da6"
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
    "goblin_archer": {
      "$class": "CreatureCard",
      "atk": 2,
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
      "id": "goblin_archer",
      "display_name": "Goblin Arqueiro",
      "description": "",
      "art": "res://assets/characters/humanoids/goblin archer/GoblinArcher.png",
      "lvl": 1,
      "special_effect": null,
      "collections": [
        0,
        23,
        26
      ],
      "rarity": 0,
      "splash_art": "res://assets/characters/humanoids/goblin archer/GoblinArcher.jpg",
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
      "file": "creatures/goblin_archer.tres",
      "attack_animation_tint": "#8cbf4d"
    },
    "goblin_fanatic": {
      "$class": "CreatureCard",
      "atk": 2,
      "def": 5,
      "vel": 3,
      "size": 3,
      "creature_class": 0,
      "alignment": 1,
      "creature_type": 9,
      "element": 8,
      "class_effects": [
        3
      ],
      "immune_to": [],
      "sprite_frame_count": 4,
      "sprite_frame_size": [
        16,
        16
      ],
      "attack_animation_enabled": true,
      "attack_animation": "pixelfx:melee/hammer-smash",
      "attack_screen_animation": false,
      "attack_animation_fps": 15,
      "hit_sound": null,
      "id": "goblin_fanatic",
      "display_name": "Goblin Fanático",
      "description": "Humanoide · Trevas",
      "art": "res://assets/characters/humanoids/goblin fanatic/GoblinFanatic.png",
      "lvl": 2,
      "special_effect": null,
      "collections": [
        0,
        23,
        26
      ],
      "rarity": 0,
      "splash_art": "res://assets/characters/humanoids/goblin fanatic/GoblinFanatic.jpg",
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
      "file": "creatures/goblin_fanatic.tres",
      "attack_animation_tint": "#734da6"
    },
    "goblin_fighter": {
      "$class": "CreatureCard",
      "atk": 2,
      "def": 3,
      "vel": 3,
      "size": 3,
      "creature_class": 0,
      "alignment": 1,
      "creature_type": 9,
      "element": 0,
      "class_effects": [
        1
      ],
      "immune_to": [],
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
      "id": "goblin_fighter",
      "display_name": "Goblin Guerreiro",
      "description": "",
      "art": "res://assets/characters/humanoids/goblin fighter/GoblinFighter.png",
      "lvl": 1,
      "special_effect": null,
      "collections": [
        0,
        23,
        26
      ],
      "rarity": 0,
      "splash_art": "res://assets/characters/humanoids/goblin fighter/GoblinFighter.jpg",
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
      "file": "creatures/goblin_fighter.tres",
      "attack_animation_tint": "#d9d9e0"
    },
    "goblin_occultist": {
      "$class": "CreatureCard",
      "atk": 2,
      "def": 5,
      "vel": 3,
      "size": 3,
      "creature_class": 2,
      "alignment": 1,
      "creature_type": 9,
      "element": 8,
      "class_effects": [
        13,
        5
      ],
      "immune_to": [],
      "sprite_frame_count": 4,
      "sprite_frame_size": [
        16,
        16
      ],
      "attack_animation_enabled": true,
      "attack_animation": "pixelfx:fire/fireball",
      "attack_screen_animation": false,
      "attack_animation_fps": 15,
      "hit_sound": null,
      "id": "goblin_occultist",
      "display_name": "Goblin Ocultista",
      "description": "",
      "art": "res://assets/characters/humanoids/goblin occultist/GoblinOccultist.png",
      "lvl": 5,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Ritual Caótico",
        "trigger": 7,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 7,
          "side": 1,
          "filter": 2,
          "max_targets": -1,
          "radius": 0,
          "can_target_summoner": false,
          "filter_value": 2
        },
        "effects": [
          {
            "$class": "StatModifierEffect",
            "atk_delta": 2,
            "def_delta": 0,
            "vel_delta": 0,
            "range_delta": 0,
            "def_delta_heals": true,
            "kind": 13
          },
          {
            "$class": "ClassEffectGrant",
            "class_effect": 16,
            "revoke": false,
            "kind": 21
          }
        ],
        "continuous": true
      },
      "collections": [
        0,
        23,
        26
      ],
      "rarity": 2,
      "splash_art": "res://assets/characters/humanoids/goblin occultist/GoblinOccultist.jpg",
      "voice": null,
      "theme": null,
      "summon_animation_enabled": true,
      "summon_animation": null,
      "summon_screen_animation": false,
      "summon_animation_color": 5,
      "summon_animation_fps": 15,
      "summon_sound": null,
      "effect_animation_enabled": true,
      "effect_animation": "pixelfx:shadow/hex-sigil",
      "effect_screen_animation": false,
      "effect_animation_color": 7,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "creatures/goblin_occultist.tres",
      "attack_animation_tint": "#734da6",
      "elemental_energy": {
        "8": 2
      },
      "effect_animation_tint": "#734da6"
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

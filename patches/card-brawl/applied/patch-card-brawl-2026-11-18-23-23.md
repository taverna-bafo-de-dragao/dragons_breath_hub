# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 23:23 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Goblin Ocultista (`goblin_occultist`)

Tipo: CreatureCard · 26 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `class_effects` | `[13,5]` | `[13]` |
| `lvl` | `5` | `4` |
| `special_effect.trigger` | `1` | `7` |
| `special_effect.pattern.shape` | `7` | `2` |
| `special_effect.pattern.radius` | `0` | `4` |
| `special_effect.pattern.range` | `-1` | — |
| `special_effect.effects[0].$class` | `"StatModifierEffect"` | `"HealEffect"` |
| `special_effect.effects[0].atk_delta` | `2` | — |
| `special_effect.effects[0].def_delta` | `0` | — |
| `special_effect.effects[0].vel_delta` | `0` | — |
| `special_effect.effects[0].range_delta` | `0` | — |
| `special_effect.effects[0].def_delta_heals` | `true` | — |
| `special_effect.effects[0].kind` | `13` | `1` |
| `special_effect.effects[0].amount` | — | `2` |
| `special_effect.effects[0].use_source_lvl` | — | `false` |
| `special_effect.effects[1].$class` | `"ClassEffectGrant"` | `"ApplyStatusEffect"` |
| `special_effect.effects[1].class_effect` | `16` | — |
| `special_effect.effects[1].revoke` | `false` | — |
| `special_effect.effects[1].kind` | `21` | `19` |
| `special_effect.effects[1].status_id` | — | `52` |
| `special_effect.effects[1].duration` | — | `1` |
| `special_effect.effects[1].stacks` | — | `1` |
| `special_effect.effects[1].element` | — | `8` |
| `special_effect.effects[1].remove_instead` | — | `false` |
| `special_effect.continuous` | `true` | `false` |
| `effect_animation_extra` | — | `[{"animation":"pixelfx:holy/divine-shield","color":null,"fps":15,"tint":"#734da6"}]` |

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
    13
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
  "lvl": 4,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Ritual Caótico",
    "trigger": 7,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 2,
      "side": 1,
      "filter": 2,
      "max_targets": -1,
      "radius": 4,
      "can_target_summoner": false,
      "filter_value": 2
    },
    "effects": [
      {
        "$class": "HealEffect",
        "amount": 2,
        "use_source_lvl": false,
        "kind": 1
      },
      {
        "$class": "ApplyStatusEffect",
        "status_id": 52,
        "duration": 1,
        "stacks": 1,
        "element": 8,
        "remove_instead": false,
        "kind": 19
      }
    ],
    "continuous": false
  },
  "collections": [
    0,
    23,
    26
  ],
  "rarity": 3,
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
  "effect_animation_tint": "#734da6",
  "activation_animation_enabled": true,
  "effect_animation_extra": [
    {
      "animation": "pixelfx:holy/divine-shield",
      "color": null,
      "fps": 15,
      "tint": "#734da6"
    }
  ]
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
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
        13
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
      "lvl": 4,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Ritual Caótico",
        "trigger": 7,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 2,
          "side": 1,
          "filter": 2,
          "max_targets": -1,
          "radius": 4,
          "can_target_summoner": false,
          "filter_value": 2
        },
        "effects": [
          {
            "$class": "HealEffect",
            "amount": 2,
            "use_source_lvl": false,
            "kind": 1
          },
          {
            "$class": "ApplyStatusEffect",
            "status_id": 52,
            "duration": 1,
            "stacks": 1,
            "element": 8,
            "remove_instead": false,
            "kind": 19
          }
        ],
        "continuous": false
      },
      "collections": [
        0,
        23,
        26
      ],
      "rarity": 3,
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
      "effect_animation_tint": "#734da6",
      "activation_animation_enabled": true,
      "effect_animation_extra": [
        {
          "animation": "pixelfx:holy/divine-shield",
          "color": null,
          "fps": 15,
          "tint": "#734da6"
        }
      ]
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

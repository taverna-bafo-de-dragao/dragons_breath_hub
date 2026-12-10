# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 23:40 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Goblin Ocultista (`goblin_occultist`)

Tipo: CreatureCard · 9 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `special_effect.effects[1].$class` | `"ApplyStatusEffect"` | `"ClassEffectGrant"` |
| `special_effect.effects[1].status_id` | `52` | — |
| `special_effect.effects[1].duration` | `1` | — |
| `special_effect.effects[1].stacks` | `1` | — |
| `special_effect.effects[1].element` | `8` | — |
| `special_effect.effects[1].remove_instead` | `false` | — |
| `special_effect.effects[1].kind` | `19` | `21` |
| `special_effect.effects[1].class_effect` | — | `16` |
| `special_effect.effects[1].revoke` | — | `false` |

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
    10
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
        "$class": "ClassEffectGrant",
        "class_effect": 16,
        "revoke": false,
        "kind": 21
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
  "effect_animation": "pixelfx:shadow/curse",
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
  ],
  "activation_animation": "pixelfx:shadow/hex-sigil"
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
        13,
        10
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
            "$class": "ClassEffectGrant",
            "class_effect": 16,
            "revoke": false,
            "kind": 21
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
      "effect_animation": "pixelfx:shadow/curse",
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
      ],
      "activation_animation": "pixelfx:shadow/hex-sigil"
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

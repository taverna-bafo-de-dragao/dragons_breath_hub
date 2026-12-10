# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 21:09 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Goblin Ocultista (`goblin_occultist`)

Tipo: CreatureCard · 1 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `special_effect.trigger` | `7` | `1` |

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
    "trigger": 1,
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

# Animações de efeitos de classe e condições

Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.

```json
{
  "classEffects": {
    "5": {
      "animation": "pixelfx:projectiles/arrow",
      "color": 3,
      "fps": 15,
      "mode": "attack"
    },
    "13": {
      "animation": "pixelfx:spawn/spawn-portal",
      "color": 8,
      "fps": 15,
      "aim": "center"
    }
  },
  "statuses": {}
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
        "trigger": 1,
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
    "classEffects": {
      "5": {
        "animation": "pixelfx:projectiles/arrow",
        "color": 3,
        "fps": 15,
        "mode": "attack"
      },
      "13": {
        "animation": "pixelfx:spawn/spawn-portal",
        "color": 8,
        "fps": 15,
        "aim": "center"
      }
    },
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

# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 23:39 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.2. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Halfling Bardo (`halfling_bard`)

Tipo: CreatureCard · 12 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `def` | `2` | `5` |
| `creature_class` | `2` | `3` |
| `class_effects` | `[17,10]` | `[17,5]` |
| `description` | `"Humanoide · Psíquico"` | `""` |
| `lvl` | `2` | `5` |
| `special_effect` | `null` | `{"$class":"EffectDefinition","display_name":"Poder da Música","trigger":1,"pattern":{"$class":"TargetPattern","shape":7,"side":2,"filter":0,"max_targets":-1,"radius":1,"can_target_summoner":false},"effects":[{"$class":"DamageEffect","amount":3,"element":10,"kind":0}],"continuous":false}` |
| `rarity` | `1` | `3` |
| `voice` | `null` | `"res://sounds/voices/HalflingBard.mp3"` |
| `effect_animation` | `null` | `"pixelfx:projectiles/magic-missile"` |
| `effect_animation_color` | `0` | `null` |
| `extra_classes` | `[2,3]` | `[3,1]` |
| `effect_animation_tint` | — | `"#ff66bf"` |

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
  "attack_animation": null,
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
  "effect_animation_tint": "#ff66bf"
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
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
      "attack_animation": null,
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
      "effect_animation_tint": "#ff66bf"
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

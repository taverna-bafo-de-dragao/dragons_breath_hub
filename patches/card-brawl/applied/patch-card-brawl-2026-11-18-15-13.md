# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 15:13 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Feiticeira Hábil (`deft_sorceress`)

Tipo: CreatureCard · 7 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `attack_animation` | `null` | `"pixelfx:fire/fire-breath"` |
| `effect_animation` | `null` | `"pixelfx:fire/fireball"` |
| `effect_animation_extra` | — | `[{"animation":"pixelfx:fire/fire-ring","color":null,"fps":15,"tint":"#ff7326"}]` |
| `activation_animation_tint` | — | `"#ff7326"` |
| `effect_animation_tint` | — | `"#ff7326"` |
| `attack_animation_tint` | — | `"#ff7326"` |
| `attack_animation_mode` | — | `"attack"` |

```json
{
  "$class": "CreatureCard",
  "atk": 5,
  "def": 2,
  "vel": 3,
  "size": 0,
  "creature_class": 2,
  "alignment": 1,
  "creature_type": 9,
  "element": 9,
  "class_effects": [
    12
  ],
  "immune_to": [],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": "pixelfx:fire/fire-breath",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "deft_sorceress",
  "display_name": "Feiticeira Hábil",
  "description": "Humanoide · Arcano",
  "art": "res://assets/characters/magical/deft sorceress/DeftSorceress.png",
  "lvl": 4,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Bola de Fogo",
    "trigger": 1,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 6,
      "side": 2,
      "filter": 0,
      "max_targets": -1,
      "radius": 1,
      "can_target_summoner": false,
      "range": 6
    },
    "effects": [
      {
        "$class": "DamageEffect",
        "amount": 6,
        "element": 1,
        "kind": 0
      }
    ],
    "continuous": false
  },
  "collections": [],
  "rarity": 2,
  "splash_art": null,
  "voice": null,
  "theme": null,
  "summon_animation_enabled": true,
  "summon_animation": null,
  "summon_screen_animation": false,
  "summon_animation_color": 5,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": "pixelfx:fire/fireball",
  "effect_screen_animation": false,
  "effect_animation_color": 7,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "creatures/deft_sorceress.tres",
  "effect_animation_extra": [
    {
      "animation": "pixelfx:fire/fire-ring",
      "color": null,
      "fps": 15,
      "tint": "#ff7326"
    }
  ],
  "activation_animation_tint": "#ff7326",
  "effect_animation_tint": "#ff7326",
  "attack_animation_tint": "#ff7326",
  "attack_animation_mode": "attack"
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
    "deft_sorceress": {
      "$class": "CreatureCard",
      "atk": 5,
      "def": 2,
      "vel": 3,
      "size": 0,
      "creature_class": 2,
      "alignment": 1,
      "creature_type": 9,
      "element": 9,
      "class_effects": [
        12
      ],
      "immune_to": [],
      "sprite_frame_count": 4,
      "sprite_frame_size": [
        16,
        16
      ],
      "attack_animation_enabled": true,
      "attack_animation": "pixelfx:fire/fire-breath",
      "attack_screen_animation": false,
      "attack_animation_fps": 15,
      "hit_sound": null,
      "id": "deft_sorceress",
      "display_name": "Feiticeira Hábil",
      "description": "Humanoide · Arcano",
      "art": "res://assets/characters/magical/deft sorceress/DeftSorceress.png",
      "lvl": 4,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Bola de Fogo",
        "trigger": 1,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 6,
          "side": 2,
          "filter": 0,
          "max_targets": -1,
          "radius": 1,
          "can_target_summoner": false,
          "range": 6
        },
        "effects": [
          {
            "$class": "DamageEffect",
            "amount": 6,
            "element": 1,
            "kind": 0
          }
        ],
        "continuous": false
      },
      "collections": [],
      "rarity": 2,
      "splash_art": null,
      "voice": null,
      "theme": null,
      "summon_animation_enabled": true,
      "summon_animation": null,
      "summon_screen_animation": false,
      "summon_animation_color": 5,
      "summon_animation_fps": 15,
      "summon_sound": null,
      "effect_animation_enabled": true,
      "effect_animation": "pixelfx:fire/fireball",
      "effect_screen_animation": false,
      "effect_animation_color": 7,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "creatures/deft_sorceress.tres",
      "effect_animation_extra": [
        {
          "animation": "pixelfx:fire/fire-ring",
          "color": null,
          "fps": 15,
          "tint": "#ff7326"
        }
      ],
      "activation_animation_tint": "#ff7326",
      "effect_animation_tint": "#ff7326",
      "attack_animation_tint": "#ff7326",
      "attack_animation_mode": "attack"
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
  "sounds": {}
}
```

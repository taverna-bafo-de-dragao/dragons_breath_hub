# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-16 19:24 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Herói Tortle (`tortle_hero`)

Tipo: CreatureCard · 8 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `lvl` | `8` | `7` |
| `special_effect.pattern.radius` | `1` | `3` |
| `effect_animation` | `"pixelfx:projectiles/rocket"` | `"pixelfx:projectiles/homing-missile"` |
| `effect_animation_extra[0].animation` | `"pixelfx:explosions/nuke"` | `"pixelfx:explosions/big-explosion"` |
| `elemental_energy.9` | `3` | `2` |
| `summon_animation_extra[0].animation` | `"pixelfx:projectiles/rocket"` | `"pixelfx:projectiles/flare"` |
| `summon_animation_extra[0].tint` | `null` | `"#e8343a"` |
| `summon_animation_extra[1]` | — | `{"animation":"pixelfx:impacts/heavy-landing","color":null,"fps":15,"tint":"#e8343a"}` |

```json
{
  "$class": "CreatureCard",
  "atk": 5,
  "def": 8,
  "vel": 3,
  "size": 0,
  "creature_class": 1,
  "alignment": 0,
  "creature_type": 9,
  "element": 9,
  "class_effects": [
    5,
    8
  ],
  "immune_to": [],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": "pixelfx:projectiles/muzzle-shotgun",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "tortle_hero",
  "display_name": "Herói Tortle",
  "description": "Humanoide · Eletricidade",
  "art": "res://assets/characters/humanoids/tortle hero/TortleHero.png",
  "lvl": 7,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "O Estrondo da Forja",
    "trigger": 1,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 2,
      "side": 2,
      "filter": 0,
      "max_targets": -1,
      "radius": 3,
      "can_target_summoner": false
    },
    "effects": [
      {
        "$class": "DamageEffect",
        "amount": 5,
        "element": 9,
        "kind": 0
      },
      {
        "$class": "PushPullEffect",
        "distance": 3,
        "pull": false,
        "kind": 17
      }
    ],
    "continuous": false
  },
  "collections": [
    0,
    23,
    7
  ],
  "rarity": 4,
  "splash_art": null,
  "voice": null,
  "theme": null,
  "summon_animation_enabled": true,
  "summon_animation": null,
  "summon_screen_animation": false,
  "summon_animation_color": 8,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": "pixelfx:projectiles/homing-missile",
  "effect_screen_animation": false,
  "effect_animation_color": null,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "",
  "back_layout_name": "",
  "file": "creatures/tortle_hero.tres",
  "effect_animation_tint": "#e8343a",
  "summon_animation_tint": "#e8343a",
  "activation_animation_tint": "#e8343a",
  "attack_animation_tint": "#e8343a",
  "attack_animation_sound": "sfx/punch90_ogg/magic/magic_arcane_impact_03.ogg",
  "effect_animation_extra": [
    {
      "animation": "pixelfx:explosions/big-explosion",
      "color": null,
      "fps": 15,
      "tint": "#e8343a"
    }
  ],
  "summon_animation_extra": [
    {
      "animation": "pixelfx:projectiles/flare",
      "color": null,
      "fps": 15,
      "tint": "#e8343a"
    },
    {
      "animation": "pixelfx:impacts/heavy-landing",
      "color": null,
      "fps": 15,
      "tint": "#e8343a"
    }
  ],
  "elemental_energy": {
    "9": 2
  }
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
    "tortle_hero": {
      "$class": "CreatureCard",
      "atk": 5,
      "def": 8,
      "vel": 3,
      "size": 0,
      "creature_class": 1,
      "alignment": 0,
      "creature_type": 9,
      "element": 9,
      "class_effects": [
        5,
        8
      ],
      "immune_to": [],
      "sprite_frame_count": 4,
      "sprite_frame_size": [
        16,
        16
      ],
      "attack_animation_enabled": true,
      "attack_animation": "pixelfx:projectiles/muzzle-shotgun",
      "attack_screen_animation": false,
      "attack_animation_fps": 15,
      "hit_sound": null,
      "id": "tortle_hero",
      "display_name": "Herói Tortle",
      "description": "Humanoide · Eletricidade",
      "art": "res://assets/characters/humanoids/tortle hero/TortleHero.png",
      "lvl": 7,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "O Estrondo da Forja",
        "trigger": 1,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 2,
          "side": 2,
          "filter": 0,
          "max_targets": -1,
          "radius": 3,
          "can_target_summoner": false
        },
        "effects": [
          {
            "$class": "DamageEffect",
            "amount": 5,
            "element": 9,
            "kind": 0
          },
          {
            "$class": "PushPullEffect",
            "distance": 3,
            "pull": false,
            "kind": 17
          }
        ],
        "continuous": false
      },
      "collections": [
        0,
        23,
        7
      ],
      "rarity": 4,
      "splash_art": null,
      "voice": null,
      "theme": null,
      "summon_animation_enabled": true,
      "summon_animation": null,
      "summon_screen_animation": false,
      "summon_animation_color": 8,
      "summon_animation_fps": 15,
      "summon_sound": null,
      "effect_animation_enabled": true,
      "effect_animation": "pixelfx:projectiles/homing-missile",
      "effect_screen_animation": false,
      "effect_animation_color": null,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "",
      "back_layout_name": "",
      "file": "creatures/tortle_hero.tres",
      "effect_animation_tint": "#e8343a",
      "summon_animation_tint": "#e8343a",
      "activation_animation_tint": "#e8343a",
      "attack_animation_tint": "#e8343a",
      "attack_animation_sound": "sfx/punch90_ogg/magic/magic_arcane_impact_03.ogg",
      "effect_animation_extra": [
        {
          "animation": "pixelfx:explosions/big-explosion",
          "color": null,
          "fps": 15,
          "tint": "#e8343a"
        }
      ],
      "summon_animation_extra": [
        {
          "animation": "pixelfx:projectiles/flare",
          "color": null,
          "fps": 15,
          "tint": "#e8343a"
        },
        {
          "animation": "pixelfx:impacts/heavy-landing",
          "color": null,
          "fps": 15,
          "tint": "#e8343a"
        }
      ],
      "elemental_energy": {
        "9": 2
      }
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

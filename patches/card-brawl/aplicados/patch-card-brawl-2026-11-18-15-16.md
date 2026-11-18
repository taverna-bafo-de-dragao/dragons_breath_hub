# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 15:16 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 3 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Elfo Encantador (`elf_enchanter`)

Tipo: CreatureCard · 2 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `atk` | `4` | `3` |
| `lvl` | `3` | `2` |

```json
{
  "$class": "CreatureCard",
  "atk": 3,
  "def": 2,
  "vel": 3,
  "size": 0,
  "creature_class": 2,
  "alignment": 1,
  "creature_type": 9,
  "element": 9,
  "class_effects": [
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
  "id": "elf_enchanter",
  "display_name": "Elfo Encantador",
  "description": "Humanoide · Arcano",
  "art": "res://assets/characters/humanoids II/Elf Enchanter/ElfEnchanter.png",
  "lvl": 2,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Encantar",
    "trigger": 1,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 2,
      "side": 2,
      "filter": 0,
      "max_targets": 1,
      "radius": 2,
      "can_target_summoner": false
    },
    "effects": [
      {
        "$class": "ApplyStatusEffect",
        "status_id": 9,
        "duration": 2,
        "stacks": 1,
        "element": 0,
        "remove_instead": false,
        "kind": 19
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
  "effect_animation": null,
  "effect_screen_animation": false,
  "effect_animation_color": 7,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "creatures/elf_enchanter.tres"
}
```

## Fada Mágico (`magical_fairy`)

Tipo: CreatureCard · 1 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `class_effects` | `[5]` | `[6]` |

```json
{
  "$class": "CreatureCard",
  "atk": 1,
  "def": 1,
  "vel": 3,
  "size": 3,
  "creature_class": 2,
  "alignment": 1,
  "creature_type": 7,
  "element": 9,
  "class_effects": [
    6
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
  "id": "magical_fairy",
  "display_name": "Fada Mágico",
  "description": "Fada · Arcano",
  "art": "res://assets/characters/magical/magical fairy/MagicalFairy.png",
  "lvl": 1,
  "special_effect": null,
  "collections": [],
  "rarity": 0,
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
  "effect_animation": null,
  "effect_screen_animation": false,
  "effect_animation_color": 7,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "creatures/magical_fairy.tres"
}
```

## Herói Tortle (`tortle_hero`)

Tipo: CreatureCard · 6 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `summon_animation` | `null` | `"pixelfx:projectiles/flare"` |
| `summon_animation_color` | `8` | `null` |
| `summon_animation_extra[0].animation` | `"pixelfx:impacts/heavy-landing"` | `"pixelfx:arcane/rune-circle"` |
| `summon_animation_extra[0].color` | `null` | `8` |
| `summon_animation_extra[0].mode` | `"target"` | — |
| `summon_animation_extra[1]` | — | `{"animation":"pixelfx:impacts/heavy-landing","color":null,"fps":15,"tint":"#e8343a","mode":"target"}` |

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
      "shape": 6,
      "side": 2,
      "filter": 0,
      "max_targets": -1,
      "radius": 2,
      "can_target_summoner": false,
      "range": 9
    },
    "effects": [
      {
        "$class": "DamageEffect",
        "amount": 3,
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
  "summon_animation": "pixelfx:projectiles/flare",
  "summon_screen_animation": false,
  "summon_animation_color": null,
  "summon_animation_fps": 15,
  "summon_sound": null,
  "effect_animation_enabled": true,
  "effect_animation": "pixelfx:projectiles/bullet-tracer",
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
      "animation": "pixelfx:explosions/small-explosion",
      "color": null,
      "fps": 15,
      "tint": "#e8343a",
      "mode": "target",
      "aim": "top"
    }
  ],
  "summon_animation_extra": [
    {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 8,
      "fps": 15,
      "tint": "#e8343a"
    },
    {
      "animation": "pixelfx:impacts/heavy-landing",
      "color": null,
      "fps": 15,
      "tint": "#e8343a",
      "mode": "target"
    }
  ],
  "elemental_energy": {
    "9": 2
  },
  "effect_animation_mode": "attack",
  "effect_animation_aim": "top"
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
    "elf_enchanter": {
      "$class": "CreatureCard",
      "atk": 3,
      "def": 2,
      "vel": 3,
      "size": 0,
      "creature_class": 2,
      "alignment": 1,
      "creature_type": 9,
      "element": 9,
      "class_effects": [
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
      "id": "elf_enchanter",
      "display_name": "Elfo Encantador",
      "description": "Humanoide · Arcano",
      "art": "res://assets/characters/humanoids II/Elf Enchanter/ElfEnchanter.png",
      "lvl": 2,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Encantar",
        "trigger": 1,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 2,
          "side": 2,
          "filter": 0,
          "max_targets": 1,
          "radius": 2,
          "can_target_summoner": false
        },
        "effects": [
          {
            "$class": "ApplyStatusEffect",
            "status_id": 9,
            "duration": 2,
            "stacks": 1,
            "element": 0,
            "remove_instead": false,
            "kind": 19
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
      "effect_animation": null,
      "effect_screen_animation": false,
      "effect_animation_color": 7,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "creatures/elf_enchanter.tres"
    },
    "magical_fairy": {
      "$class": "CreatureCard",
      "atk": 1,
      "def": 1,
      "vel": 3,
      "size": 3,
      "creature_class": 2,
      "alignment": 1,
      "creature_type": 7,
      "element": 9,
      "class_effects": [
        6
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
      "id": "magical_fairy",
      "display_name": "Fada Mágico",
      "description": "Fada · Arcano",
      "art": "res://assets/characters/magical/magical fairy/MagicalFairy.png",
      "lvl": 1,
      "special_effect": null,
      "collections": [],
      "rarity": 0,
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
      "effect_animation": null,
      "effect_screen_animation": false,
      "effect_animation_color": 7,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "creatures/magical_fairy.tres"
    },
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
          "shape": 6,
          "side": 2,
          "filter": 0,
          "max_targets": -1,
          "radius": 2,
          "can_target_summoner": false,
          "range": 9
        },
        "effects": [
          {
            "$class": "DamageEffect",
            "amount": 3,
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
      "summon_animation": "pixelfx:projectiles/flare",
      "summon_screen_animation": false,
      "summon_animation_color": null,
      "summon_animation_fps": 15,
      "summon_sound": null,
      "effect_animation_enabled": true,
      "effect_animation": "pixelfx:projectiles/bullet-tracer",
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
          "animation": "pixelfx:explosions/small-explosion",
          "color": null,
          "fps": 15,
          "tint": "#e8343a",
          "mode": "target",
          "aim": "top"
        }
      ],
      "summon_animation_extra": [
        {
          "animation": "pixelfx:arcane/rune-circle",
          "color": 8,
          "fps": 15,
          "tint": "#e8343a"
        },
        {
          "animation": "pixelfx:impacts/heavy-landing",
          "color": null,
          "fps": 15,
          "tint": "#e8343a",
          "mode": "target"
        }
      ],
      "elemental_energy": {
        "9": 2
      },
      "effect_animation_mode": "attack",
      "effect_animation_aim": "top"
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

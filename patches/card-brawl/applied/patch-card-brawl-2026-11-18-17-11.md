# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 17:11 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 2 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 5 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Herói Tortle (`tortle_hero`)

Tipo: CreatureCard · 1 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `effect_animation_aim` | — | `"top"` |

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
  "summon_animation": "pixelfx:arcane/rune-circle",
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
      "animation": "pixelfx:explosions/implosion",
      "color": null,
      "fps": 15,
      "tint": "#e8343a",
      "mode": "area"
    }
  ],
  "elemental_energy": {
    "9": 2
  },
  "effect_animation_mode": "area",
  "effect_animation_aim": "top"
}
```

## Elfo Dançarino de Lâminas (`elf_bladedancer`)

Tipo: CreatureCard · 1 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `special_effect.pattern.shape` | `0` | `2` |

```json
{
  "$class": "CreatureCard",
  "atk": 3,
  "def": 7,
  "vel": 3,
  "size": 0,
  "creature_class": 1,
  "alignment": 1,
  "creature_type": 9,
  "element": 9,
  "class_effects": [
    9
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
  "id": "elf_bladedancer",
  "display_name": "Elfo Dançarino de Lâminas",
  "description": "Humanoide · Arcano",
  "art": "res://assets/characters/humanoids II/Elf Bladedancer/ElfBladedancer.png",
  "lvl": 4,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Canção da Lâmina",
    "trigger": 7,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 2,
      "side": 2,
      "filter": 0,
      "max_targets": -1,
      "radius": 1,
      "can_target_summoner": false
    },
    "effects": [
      {
        "$class": "DamageEffect",
        "amount": 1,
        "element": 9,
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
  "effect_animation": "pixelfx:melee/sword-slash",
  "effect_screen_animation": false,
  "effect_animation_color": 7,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "creatures/elf_bladedancer.tres",
  "activation_animation": "pixelfx:water/whirlpool",
  "activation_animation_tint": "#e8343a",
  "effect_animation_tint": "#e8343a",
  "attack_animation_tint": "#e8343a"
}
```

# Configurações do motor

Novos valores padrão para `CONFIG_DEFAULTS` em `src/games/card-brawl/engine/config.ts`.

| Chave | Nome | Antes | Depois |
|---|---|---|---|
| `ai_summon_cells` | Casas de invocação | 8 | 10 |
| `ai_max_actions_per_turn` | Ações por turno | 24 | 25 |
| `ai_type_preference_scale` | Peso da preferência por tipo | 0.25 | 0.5 |
| `ai_stale_turns` | Turnos parados | 2 | 1 |
| `ai_pressure_step` | Passo da pressão | 2 | 3 |

```json
{
  "ai_summon_cells": 10,
  "ai_max_actions_per_turn": 25,
  "ai_type_preference_scale": 0.5,
  "ai_stale_turns": 1,
  "ai_pressure_step": 3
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
      "summon_animation": "pixelfx:arcane/rune-circle",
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
          "animation": "pixelfx:explosions/implosion",
          "color": null,
          "fps": 15,
          "tint": "#e8343a",
          "mode": "area"
        }
      ],
      "elemental_energy": {
        "9": 2
      },
      "effect_animation_mode": "area",
      "effect_animation_aim": "top"
    },
    "elf_bladedancer": {
      "$class": "CreatureCard",
      "atk": 3,
      "def": 7,
      "vel": 3,
      "size": 0,
      "creature_class": 1,
      "alignment": 1,
      "creature_type": 9,
      "element": 9,
      "class_effects": [
        9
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
      "id": "elf_bladedancer",
      "display_name": "Elfo Dançarino de Lâminas",
      "description": "Humanoide · Arcano",
      "art": "res://assets/characters/humanoids II/Elf Bladedancer/ElfBladedancer.png",
      "lvl": 4,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Canção da Lâmina",
        "trigger": 7,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 2,
          "side": 2,
          "filter": 0,
          "max_targets": -1,
          "radius": 1,
          "can_target_summoner": false
        },
        "effects": [
          {
            "$class": "DamageEffect",
            "amount": 1,
            "element": 9,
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
      "effect_animation": "pixelfx:melee/sword-slash",
      "effect_screen_animation": false,
      "effect_animation_color": 7,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "creatures/elf_bladedancer.tres",
      "activation_animation": "pixelfx:water/whirlpool",
      "activation_animation_tint": "#e8343a",
      "effect_animation_tint": "#e8343a",
      "attack_animation_tint": "#e8343a"
    }
  },
  "opponents": {},
  "newCollections": {},
  "collections": {},
  "config": {
    "ai_summon_cells": 10,
    "ai_max_actions_per_turn": 25,
    "ai_type_preference_scale": 0.5,
    "ai_stale_turns": 1,
    "ai_pressure_step": 3
  },
  "animations": {},
  "effectAnimations": {
    "classEffects": {},
    "statuses": {}
  },
  "texts": {},
  "icons": {},
  "sounds": {},
  "screens": {}
}
```

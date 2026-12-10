# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 16:43 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 2 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Herói Tortle (`tortle_hero`)

Tipo: CreatureCard · 6 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `effect_animation` | `"pixelfx:projectiles/bullet-tracer"` | `"pixelfx:projectiles/homing-missile"` |
| `effect_animation_extra[0].animation` | `"pixelfx:explosions/plasma-explosion"` | `"pixelfx:explosions/implosion"` |
| `effect_animation_extra[0].mode` | `"target"` | `"area"` |
| `effect_animation_extra[0].aim` | `"top"` | — |
| `effect_animation_aim` | `"top"` | — |
| `effect_animation_mode` | — | `"area"` |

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
  "effect_animation_mode": "area"
}
```

## Mísseis Mágicos (`spell_arcane_magic_missile`)

Tipo: SpellCard · 1 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `effect_animation` | `"pixelfx:arcane/arcane-missiles"` | `"pixelfx:projectiles/plasma-shot"` |

```json
{
  "$class": "SpellCard",
  "element": 9,
  "elemental_energy_cost": 1,
  "requires_aim": true,
  "id": "spell_arcane_magic_missile",
  "display_name": "Mísseis Mágicos",
  "description": "Área: Explosão · Inimigos · Causa 2 de dano mágico (Arcano)",
  "art": "res://assets/icons/16x16/fa12.png",
  "lvl": 5,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Mísseis Mágicos",
    "trigger": 13,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 1,
      "side": 2,
      "filter": 0,
      "max_targets": 4,
      "radius": 1,
      "can_target_summoner": true
    },
    "effects": [
      {
        "$class": "DamageEffect",
        "amount": 1,
        "element": 9,
        "kind": 0
      }
    ],
    "continuous": false,
    "cumulative": true
  },
  "collections": [],
  "rarity": 1,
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
  "effect_animation": "pixelfx:projectiles/plasma-shot",
  "effect_screen_animation": false,
  "effect_animation_color": 7,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "spells/spell_arcane_magic_missile.tres",
  "effect_animation_tint": "#e8343a",
  "activation_animation_tint": "#e8343a",
  "summon_animation_tint": "#e8343a"
}
```

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
  "9": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 7,
      "fps": 15,
      "tint": "#e8343a",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#e8343a",
          "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 7,
      "fps": 15,
      "tint": "#e8343a",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#e8343a",
          "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_meteor_storm_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_04.ogg",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:arcane/arcane-beam",
      "color": 7,
      "fps": 15,
      "tint": "#e8343a",
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 7,
      "fps": 15,
      "tint": "#e8343a",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#e8343a",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 7,
      "fps": 15,
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 7,
      "fps": 15,
      "tint": "#e8343a",
      "aim": "center",
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg"
    }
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
      "effect_animation_mode": "area"
    },
    "spell_arcane_magic_missile": {
      "$class": "SpellCard",
      "element": 9,
      "elemental_energy_cost": 1,
      "requires_aim": true,
      "id": "spell_arcane_magic_missile",
      "display_name": "Mísseis Mágicos",
      "description": "Área: Explosão · Inimigos · Causa 2 de dano mágico (Arcano)",
      "art": "res://assets/icons/16x16/fa12.png",
      "lvl": 5,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Mísseis Mágicos",
        "trigger": 13,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 1,
          "side": 2,
          "filter": 0,
          "max_targets": 4,
          "radius": 1,
          "can_target_summoner": true
        },
        "effects": [
          {
            "$class": "DamageEffect",
            "amount": 1,
            "element": 9,
            "kind": 0
          }
        ],
        "continuous": false,
        "cumulative": true
      },
      "collections": [],
      "rarity": 1,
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
      "effect_animation": "pixelfx:projectiles/plasma-shot",
      "effect_screen_animation": false,
      "effect_animation_color": 7,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "spells/spell_arcane_magic_missile.tres",
      "effect_animation_tint": "#e8343a",
      "activation_animation_tint": "#e8343a",
      "summon_animation_tint": "#e8343a"
    }
  },
  "opponents": {},
  "newCollections": {},
  "collections": {},
  "config": {},
  "animations": {
    "9": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 7,
        "fps": 15,
        "tint": "#e8343a",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#e8343a",
            "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 7,
        "fps": 15,
        "tint": "#e8343a",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#e8343a",
            "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_meteor_storm_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_04.ogg",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:arcane/arcane-beam",
        "color": 7,
        "fps": 15,
        "tint": "#e8343a",
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 7,
        "fps": 15,
        "tint": "#e8343a",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#e8343a",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 7,
        "fps": 15,
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 7,
        "fps": 15,
        "tint": "#e8343a",
        "aim": "center",
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg"
      }
    }
  },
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

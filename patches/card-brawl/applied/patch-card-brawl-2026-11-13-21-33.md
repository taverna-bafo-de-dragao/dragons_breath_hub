# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-13 21:33 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Halfling Bardo (`halfling_bard`)

Tipo: CreatureCard · 1 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `effect_animation_mode` | `"target"` | `"attack"` |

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
  "attack_animation": "pixelfx:projectiles/magic-missile",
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
  "effect_animation_tint": "#ff66bf",
  "effect_animation_mode": "attack",
  "attack_animation_tint": "#ff66bf",
  "attack_animation_mode": "target"
}
```

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
  "1": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 0,
      "fps": 15,
      "tint": "#ff7326",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#ff7326",
          "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:fire/fireball",
      "color": null,
      "fps": 15,
      "tint": "#ff7326",
      "sound": "sfx/punch90_ogg/magic/magic_fireball_cast_03.ogg",
      "extra": [
        {
          "animation": "pixelfx:fire/fire-ring",
          "color": null,
          "fps": 15,
          "tint": "#ff7326",
          "mode": "target",
          "sound": "sfx/punch90_ogg/magic/magic_fireball_impact_01.ogg"
        }
      ]
    },
    "attack": {
      "animation": "pixelfx:fire/fire-breath",
      "color": 0,
      "fps": 15,
      "tint": "#ff7326",
      "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_immolation_01.ogg",
      "mode": "attack"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 0,
      "fps": 15,
      "tint": "#ff7326",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#ff7326",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 0,
      "fps": 15,
      "tint": "#ff7326",
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 0,
      "fps": 15,
      "tint": "#ff7326",
      "aim": "center",
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_01.ogg"
    }
  },
  "5": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 2,
      "fps": 15,
      "tint": "#99e6ff",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#99e6ff",
          "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:ice/ice-lance",
      "color": null,
      "fps": 15,
      "tint": "#99e6ff",
      "extra": [
        {
          "animation": "pixelfx:ice/frost-nova",
          "color": null,
          "fps": 15,
          "tint": "#99e6ff",
          "mode": "area",
          "sound": "sfx/punch90_ogg/magic/magic_nature_cast_03.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_nature_ice_bolt_01.ogg"
    },
    "attack": {
      "animation": "pixelfx:ice/frost-breath",
      "color": null,
      "fps": 15,
      "tint": "#99e6ff",
      "sound": "sfx/punch90_ogg/magic/magic_nature_cast_04.ogg",
      "mode": "attack"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 2,
      "fps": 15,
      "tint": "#99e6ff",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#99e6ff",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 2,
      "fps": 15,
      "tint": "#99e6ff",
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 2,
      "fps": 15,
      "aim": "center",
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
      "tint": "#99e6ff"
    }
  }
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
      "attack_animation": "pixelfx:projectiles/magic-missile",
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
      "effect_animation_tint": "#ff66bf",
      "effect_animation_mode": "attack",
      "attack_animation_tint": "#ff66bf",
      "attack_animation_mode": "target"
    }
  },
  "opponents": {},
  "newCollections": {},
  "collections": {},
  "config": {},
  "animations": {
    "1": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 0,
        "fps": 15,
        "tint": "#ff7326",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#ff7326",
            "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:fire/fireball",
        "color": null,
        "fps": 15,
        "tint": "#ff7326",
        "sound": "sfx/punch90_ogg/magic/magic_fireball_cast_03.ogg",
        "extra": [
          {
            "animation": "pixelfx:fire/fire-ring",
            "color": null,
            "fps": 15,
            "tint": "#ff7326",
            "mode": "target",
            "sound": "sfx/punch90_ogg/magic/magic_fireball_impact_01.ogg"
          }
        ]
      },
      "attack": {
        "animation": "pixelfx:fire/fire-breath",
        "color": 0,
        "fps": 15,
        "tint": "#ff7326",
        "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_immolation_01.ogg",
        "mode": "attack"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 0,
        "fps": 15,
        "tint": "#ff7326",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#ff7326",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 0,
        "fps": 15,
        "tint": "#ff7326",
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 0,
        "fps": 15,
        "tint": "#ff7326",
        "aim": "center",
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_01.ogg"
      }
    },
    "5": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 2,
        "fps": 15,
        "tint": "#99e6ff",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#99e6ff",
            "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:ice/ice-lance",
        "color": null,
        "fps": 15,
        "tint": "#99e6ff",
        "extra": [
          {
            "animation": "pixelfx:ice/frost-nova",
            "color": null,
            "fps": 15,
            "tint": "#99e6ff",
            "mode": "area",
            "sound": "sfx/punch90_ogg/magic/magic_nature_cast_03.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_nature_ice_bolt_01.ogg"
      },
      "attack": {
        "animation": "pixelfx:ice/frost-breath",
        "color": null,
        "fps": 15,
        "tint": "#99e6ff",
        "sound": "sfx/punch90_ogg/magic/magic_nature_cast_04.ogg",
        "mode": "attack"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 2,
        "fps": 15,
        "tint": "#99e6ff",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#99e6ff",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 2,
        "fps": 15,
        "tint": "#99e6ff",
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 2,
        "fps": 15,
        "aim": "center",
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
        "tint": "#99e6ff"
      }
    }
  },
  "effectAnimations": {
    "classEffects": {},
    "statuses": {}
  },
  "texts": {},
  "icons": {},
  "sounds": {}
}
```

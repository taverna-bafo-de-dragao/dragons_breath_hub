# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 15:11 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Elfo Dançarino de Lâminas (`elf_bladedancer`)

Tipo: CreatureCard · 21 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `atk` | `4` | `3` |
| `alignment` | `2` | `1` |
| `attack_animation` | `null` | `"pixelfx:melee/sword-slash"` |
| `lvl` | `3` | `4` |
| `special_effect.trigger` | `1` | `7` |
| `special_effect.pattern.side` | `1` | `2` |
| `special_effect.pattern.max_targets` | `1` | `-1` |
| `special_effect.effects[0].$class` | `"StatModifierEffect"` | `"DamageEffect"` |
| `special_effect.effects[0].atk_delta` | `0` | — |
| `special_effect.effects[0].def_delta` | `2` | — |
| `special_effect.effects[0].vel_delta` | `0` | — |
| `special_effect.effects[0].range_delta` | `0` | — |
| `special_effect.effects[0].def_delta_heals` | `true` | — |
| `special_effect.effects[0].kind` | `13` | `0` |
| `special_effect.effects[0].amount` | — | `1` |
| `special_effect.effects[0].element` | — | `9` |
| `effect_animation` | `null` | `"pixelfx:melee/sword-slash"` |
| `activation_animation` | — | `"pixelfx:water/whirlpool"` |
| `activation_animation_tint` | — | `"#e8343a"` |
| `effect_animation_tint` | — | `"#e8343a"` |
| `attack_animation_tint` | — | `"#e8343a"` |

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
      "shape": 0,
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

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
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
          "shape": 0,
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

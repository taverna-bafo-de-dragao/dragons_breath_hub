# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-16 21:00 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Elfo Encantador (`elf_enchanter`)

Tipo: CreatureCard · 2 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `special_effect.pattern.shape` | `1` | `2` |
| `special_effect.pattern.radius` | `1` | `2` |

```json
{
  "$class": "CreatureCard",
  "atk": 4,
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
  "lvl": 3,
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

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
    "elf_enchanter": {
      "$class": "CreatureCard",
      "atk": 4,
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
      "lvl": 3,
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

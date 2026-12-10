# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 20:39 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Goblin Montador de Lobo (`goblin_wolf_rider`)

Tipo: CreatureCard · 11 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `atk` | `5` | `2` |
| `def` | `3` | `5` |
| `vel` | `2` | `3` |
| `size` | `1` | `0` |
| `class_effects` | `[2]` | `[2,6]` |
| `attack_animation` | `null` | `"pixelfx:melee/thrust"` |
| `lvl` | `2` | `3` |
| `rarity` | `0` | `1` |
| `extra_classes` | — | `[0]` |
| `effect_animation_tint` | — | `"#8cbf4d"` |
| `attack_animation_tint` | — | `"#8cbf4d"` |

```json
{
  "$class": "CreatureCard",
  "atk": 2,
  "def": 5,
  "vel": 3,
  "size": 0,
  "creature_class": 1,
  "alignment": 1,
  "creature_type": 9,
  "element": 3,
  "class_effects": [
    2,
    6
  ],
  "immune_to": [],
  "sprite_frame_count": 4,
  "sprite_frame_size": [
    16,
    16
  ],
  "attack_animation_enabled": true,
  "attack_animation": "pixelfx:melee/thrust",
  "attack_screen_animation": false,
  "attack_animation_fps": 15,
  "hit_sound": null,
  "id": "goblin_wolf_rider",
  "display_name": "Goblin Montador de Lobo",
  "description": "Humanoide · Terra",
  "art": "res://assets/characters/humanoids/goblin wolf rider/GoblinWolfRider.png",
  "lvl": 3,
  "special_effect": null,
  "collections": [
    0,
    23,
    26
  ],
  "rarity": 1,
  "splash_art": "res://assets/characters/humanoids/goblin wolf rider/GoblinWolfRider.jpg",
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
  "file": "creatures/goblin_wolf_rider.tres",
  "extra_classes": [
    0
  ],
  "effect_animation_tint": "#8cbf4d",
  "attack_animation_tint": "#8cbf4d"
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
    "goblin_wolf_rider": {
      "$class": "CreatureCard",
      "atk": 2,
      "def": 5,
      "vel": 3,
      "size": 0,
      "creature_class": 1,
      "alignment": 1,
      "creature_type": 9,
      "element": 3,
      "class_effects": [
        2,
        6
      ],
      "immune_to": [],
      "sprite_frame_count": 4,
      "sprite_frame_size": [
        16,
        16
      ],
      "attack_animation_enabled": true,
      "attack_animation": "pixelfx:melee/thrust",
      "attack_screen_animation": false,
      "attack_animation_fps": 15,
      "hit_sound": null,
      "id": "goblin_wolf_rider",
      "display_name": "Goblin Montador de Lobo",
      "description": "Humanoide · Terra",
      "art": "res://assets/characters/humanoids/goblin wolf rider/GoblinWolfRider.png",
      "lvl": 3,
      "special_effect": null,
      "collections": [
        0,
        23,
        26
      ],
      "rarity": 1,
      "splash_art": "res://assets/characters/humanoids/goblin wolf rider/GoblinWolfRider.jpg",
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
      "file": "creatures/goblin_wolf_rider.tres",
      "extra_classes": [
        0
      ],
      "effect_animation_tint": "#8cbf4d",
      "attack_animation_tint": "#8cbf4d"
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

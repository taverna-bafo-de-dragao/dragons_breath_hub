# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 21:28 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.2. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Céu Aberto (`scenario_open_sky`)

Tipo: ScenarioCard · 4 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `lvl` | `3` | `4` |
| `weather` | — | `"pixelfx:weather/god-rays"` |
| `extra_elements` | — | `[3]` |
| `environment` | — | `{"objects":[{"name":"Rocha","count":6,"size":2,"hp":12,"sprite":null,"color":"#7a7f8a"}],"regions":[]}` |

```json
{
  "$class": "ScenarioCard",
  "element": 4,
  "duration_turns": -1,
  "replaces_previous": true,
  "id": "scenario_open_sky",
  "display_name": "Céu Aberto",
  "description": "Permanente · Qualquer · criaturas de Ar · ATK +1 DEF +1",
  "art": "res://assets/icons/16x16/fa13.png",
  "lvl": 4,
  "special_effect": {
    "$class": "EffectDefinition",
    "display_name": "Céu Aberto",
    "trigger": 13,
    "pattern": {
      "$class": "TargetPattern",
      "shape": 7,
      "side": 0,
      "filter": 4,
      "filter_value": 4,
      "max_targets": -1,
      "radius": 1,
      "can_target_summoner": false
    },
    "effects": [
      {
        "$class": "StatModifierEffect",
        "atk_delta": 1,
        "def_delta": 1,
        "vel_delta": 0,
        "range_delta": 0,
        "def_delta_heals": true,
        "kind": 13
      }
    ],
    "continuous": true
  },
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
  "file": "scenarios/scenario_open_sky.tres",
  "weather": "pixelfx:weather/god-rays",
  "extra_elements": [
    3
  ],
  "environment": {
    "objects": [
      {
        "name": "Rocha",
        "count": 6,
        "size": 2,
        "hp": 12,
        "sprite": null,
        "color": "#7a7f8a"
      }
    ],
    "regions": []
  }
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
    "scenario_open_sky": {
      "$class": "ScenarioCard",
      "element": 4,
      "duration_turns": -1,
      "replaces_previous": true,
      "id": "scenario_open_sky",
      "display_name": "Céu Aberto",
      "description": "Permanente · Qualquer · criaturas de Ar · ATK +1 DEF +1",
      "art": "res://assets/icons/16x16/fa13.png",
      "lvl": 4,
      "special_effect": {
        "$class": "EffectDefinition",
        "display_name": "Céu Aberto",
        "trigger": 13,
        "pattern": {
          "$class": "TargetPattern",
          "shape": 7,
          "side": 0,
          "filter": 4,
          "filter_value": 4,
          "max_targets": -1,
          "radius": 1,
          "can_target_summoner": false
        },
        "effects": [
          {
            "$class": "StatModifierEffect",
            "atk_delta": 1,
            "def_delta": 1,
            "vel_delta": 0,
            "range_delta": 0,
            "def_delta_heals": true,
            "kind": 13
          }
        ],
        "continuous": true
      },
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
      "file": "scenarios/scenario_open_sky.tres",
      "weather": "pixelfx:weather/god-rays",
      "extra_elements": [
        3
      ],
      "environment": {
        "objects": [
          {
            "name": "Rocha",
            "count": 6,
            "size": 2,
            "hp": 12,
            "sprite": null,
            "color": "#7a7f8a"
          }
        ],
        "regions": []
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
  "icons": {}
}
```

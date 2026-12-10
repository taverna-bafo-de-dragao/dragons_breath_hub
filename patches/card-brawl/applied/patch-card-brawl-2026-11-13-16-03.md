# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-13 16:03 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Céu Aberto (`scenario_open_sky`)

Tipo: ScenarioCard · 8 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `element` | `3` | `0` |
| `description` | `"Cenário para Teste"` | `"Remove qualquer Efeito de Cenário"` |
| `lvl` | `3` | `1` |
| `special_effect` | `{"$class":"EffectDefinition","display_name":"Céu Aberto","trigger":13,"pattern":{"$class":"TargetPattern","shape":7,"side":0,"filter":4,"filter_value":3,"max_targets":-1,"radius":1,"can_target_summoner":false},"effects":[],"continuous":true}` | `null` |
| `weather` | `"pixelfx:weather/cherry-blossoms"` | `"none"` |
| `environment` | `{"objects":[{"name":"Árvore","count":6,"size":1,"hp":12,"sprite":null,"color":"#8cbf4d","icon":"mdi:mdiPineTree","icon_path":"M10,21V18H3L8,13H5L10,8H7L12,3L17,8H14L19,13H16L21,18H14V21H10Z"},{"name":"Rocha","count":6,"size":2,"hp":24,"sprite":null,"color":"#d9d9e0","icon":"mdi:mdiTerrain","icon_path":"M14,6L10.25,11L13.1,14.8L11.5,16C9.81,13.75 7,10 7,10L1,18H23L14,6Z"}],"regions":[{"count":2,"min_radius":1,"max_radius":2,"shape":6,"color":"#1fd1d1","effects":[{"$class":"DamageEffect","amount":0,"element":2,"kind":0}]}]}` | — |
| `weather_tint` | `"#8cbf4d"` | `"#d9d9e0"` |
| `extra_elements` | `[2]` | — |

```json
{
  "$class": "ScenarioCard",
  "element": 0,
  "duration_turns": -1,
  "replaces_previous": true,
  "id": "scenario_open_sky",
  "display_name": "Céu Aberto",
  "description": "Remove qualquer Efeito de Cenário",
  "art": "res://assets/icons/16x16/fa13.png",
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
  "effect_animation": "pixelfx:water/splash",
  "effect_screen_animation": false,
  "effect_animation_color": 7,
  "effect_animation_fps": 15,
  "effect_sound": null,
  "front_layout_name": "tactic_card",
  "back_layout_name": "",
  "file": "scenarios/scenario_open_sky.tres",
  "weather": "none",
  "weather_tint": "#d9d9e0",
  "effect_animation_tint": "#1fd1d1"
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
    "scenario_open_sky": {
      "$class": "ScenarioCard",
      "element": 0,
      "duration_turns": -1,
      "replaces_previous": true,
      "id": "scenario_open_sky",
      "display_name": "Céu Aberto",
      "description": "Remove qualquer Efeito de Cenário",
      "art": "res://assets/icons/16x16/fa13.png",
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
      "effect_animation": "pixelfx:water/splash",
      "effect_screen_animation": false,
      "effect_animation_color": 7,
      "effect_animation_fps": 15,
      "effect_sound": null,
      "front_layout_name": "tactic_card",
      "back_layout_name": "",
      "file": "scenarios/scenario_open_sky.tres",
      "weather": "none",
      "weather_tint": "#d9d9e0",
      "effect_animation_tint": "#1fd1d1"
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

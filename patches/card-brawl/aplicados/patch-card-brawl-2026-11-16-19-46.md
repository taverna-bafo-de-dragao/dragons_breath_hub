# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-16 19:46 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 1 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Mísseis Mágicos (`spell_arcane_magic_missile`)

Tipo: SpellCard · 6 campo(s) alterado(s)

| Campo | Antes | Depois |
|---|---|---|
| `special_effect.pattern.shape` | `6` | `1` |
| `special_effect.pattern.max_targets` | `-1` | `4` |
| `effect_animation` | `null` | `"pixelfx:projectiles/magic-missile"` |
| `effect_animation_tint` | — | `"#e8343a"` |
| `activation_animation_tint` | — | `"#e8343a"` |
| `summon_animation_tint` | — | `"#e8343a"` |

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
        "amount": 2,
        "element": 9,
        "kind": 0
      }
    ],
    "continuous": false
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
  "effect_animation": "pixelfx:projectiles/magic-missile",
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

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {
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
            "amount": 2,
            "element": 9,
            "kind": 0
          }
        ],
        "continuous": false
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
      "effect_animation": "pixelfx:projectiles/magic-missile",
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

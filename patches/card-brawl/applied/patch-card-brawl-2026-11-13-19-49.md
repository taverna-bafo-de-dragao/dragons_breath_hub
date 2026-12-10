# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-13 19:49 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
  "0": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#d9d9e0",
          "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:impacts/crit-hit",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0",
      "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_01.ogg"
    },
    "attack": {
      "animation": "pixelfx:melee/sword-slash",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0",
      "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#d9d9e0",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0",
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0",
      "aim": "center",
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_01.ogg"
    }
  },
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
      "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_immolation_01.ogg"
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
  }
}
```

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {},
  "opponents": {},
  "newCollections": {},
  "collections": {},
  "config": {},
  "animations": {
    "0": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#d9d9e0",
            "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:impacts/crit-hit",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0",
        "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_01.ogg"
      },
      "attack": {
        "animation": "pixelfx:melee/sword-slash",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0",
        "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#d9d9e0",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0",
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0",
        "aim": "center",
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_01.ogg"
      }
    },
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
        "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_immolation_01.ogg"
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

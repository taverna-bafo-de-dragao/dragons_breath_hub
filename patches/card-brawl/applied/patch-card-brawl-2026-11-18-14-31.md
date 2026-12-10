# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 14:31 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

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
          "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_meteor_storm_01.ogg",
          "mode": "area"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_04.ogg"
    },
    "attack": {
      "animation": "pixelfx:arcane/arcane-missiles",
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
  },
  "10": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#ff66bf",
          "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:projectiles/plasma-shot",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf",
      "aim": "center",
      "extra": [
        {
          "animation": "pixelfx:spawn/spawn-portal",
          "color": null,
          "fps": 15,
          "tint": "#ff66bf",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_03.ogg"
    },
    "attack": {
      "animation": "pixelfx:melee/whip-crack",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf",
      "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_03.ogg"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#ff66bf",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf",
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf",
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
  "cards": {},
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
            "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_meteor_storm_01.ogg",
            "mode": "area"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_04.ogg"
      },
      "attack": {
        "animation": "pixelfx:arcane/arcane-missiles",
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
    },
    "10": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#ff66bf",
            "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:projectiles/plasma-shot",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf",
        "aim": "center",
        "extra": [
          {
            "animation": "pixelfx:spawn/spawn-portal",
            "color": null,
            "fps": 15,
            "tint": "#ff66bf",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_03.ogg"
      },
      "attack": {
        "animation": "pixelfx:melee/whip-crack",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf",
        "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_03.ogg"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#ff66bf",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf",
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf",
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
  "sounds": {}
}
```

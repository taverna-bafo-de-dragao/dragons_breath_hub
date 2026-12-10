# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-13 20:47 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
  "6": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 8,
      "fps": 15,
      "tint": "#3b6cff",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#3b6cff",
          "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:lightning/chain-lightning",
      "color": null,
      "fps": 15,
      "tint": "#3b6cff",
      "extra": [
        {
          "animation": "pixelfx:lightning/thunderclap",
          "color": null,
          "fps": 15,
          "tint": null,
          "sound": "sfx/punch90_ogg/magic/magic_lightning_strike_02.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_electricity_arc_02.ogg"
    },
    "attack": {
      "animation": "pixelfx:lightning/chain-lightning",
      "color": null,
      "fps": 15,
      "tint": "#3b6cff",
      "sound": "sfx/punch90_ogg/magic/magic_electricity_arc_02.ogg"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 8,
      "fps": 15,
      "tint": "#3b6cff",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#3b6cff",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 8,
      "fps": 15,
      "tint": "#3b6cff",
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 8,
      "fps": 15,
      "tint": "#3b6cff",
      "aim": "center",
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg"
    }
  },
  "7": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#fff7b3",
          "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:holy/holy-pillar",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3",
      "mode": "area",
      "extra": [
        {
          "animation": "pixelfx:holy/heal-aoe",
          "color": null,
          "fps": 15,
          "tint": "#fff7b3",
          "sound": "sfx/punch90_ogg/magic/magic_buff_02.ogg",
          "mode": "area"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_buff_03.ogg"
    },
    "attack": {
      "animation": "pixelfx:projectiles/magic-missile",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3",
      "mode": "attack",
      "sound": "sfx/punch90_ogg/magic/magic_lightning_strike_05.ogg"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#fff7b3",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3",
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3",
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
    "6": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 8,
        "fps": 15,
        "tint": "#3b6cff",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#3b6cff",
            "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:lightning/chain-lightning",
        "color": null,
        "fps": 15,
        "tint": "#3b6cff",
        "extra": [
          {
            "animation": "pixelfx:lightning/thunderclap",
            "color": null,
            "fps": 15,
            "tint": null,
            "sound": "sfx/punch90_ogg/magic/magic_lightning_strike_02.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_electricity_arc_02.ogg"
      },
      "attack": {
        "animation": "pixelfx:lightning/chain-lightning",
        "color": null,
        "fps": 15,
        "tint": "#3b6cff",
        "sound": "sfx/punch90_ogg/magic/magic_electricity_arc_02.ogg"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 8,
        "fps": 15,
        "tint": "#3b6cff",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#3b6cff",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 8,
        "fps": 15,
        "tint": "#3b6cff",
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 8,
        "fps": 15,
        "tint": "#3b6cff",
        "aim": "center",
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg"
      }
    },
    "7": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#fff7b3",
            "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:holy/holy-pillar",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3",
        "mode": "area",
        "extra": [
          {
            "animation": "pixelfx:holy/heal-aoe",
            "color": null,
            "fps": 15,
            "tint": "#fff7b3",
            "sound": "sfx/punch90_ogg/magic/magic_buff_02.ogg",
            "mode": "area"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_buff_03.ogg"
      },
      "attack": {
        "animation": "pixelfx:projectiles/magic-missile",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3",
        "mode": "attack",
        "sound": "sfx/punch90_ogg/magic/magic_lightning_strike_05.ogg"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#fff7b3",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3",
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3",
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

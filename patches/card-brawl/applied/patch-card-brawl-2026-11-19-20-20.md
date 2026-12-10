# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-19 20:20 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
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
      "animation": "pixelfx:ice/snowflake-burst",
      "color": null,
      "fps": 15,
      "tint": "#99e6ff",
      "sound": "sfx/punch90_ogg/magic/magic_ice_impact_02.ogg"
    },
    "attack": {
      "animation": "pixelfx:melee/sword-slash",
      "color": null,
      "fps": 15,
      "tint": "#99e6ff",
      "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg",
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
  },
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
      "animation": "pixelfx:lightning/lightning-strike",
      "color": null,
      "fps": 15,
      "tint": "#3b6cff",
      "sound": "sfx/punch90_ogg/magic/magic_lightning_strike_04.ogg",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:melee/sword-slash",
      "color": null,
      "fps": 15,
      "tint": "#3b6cff",
      "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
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
      "animation": "pixelfx:holy/heal-aoe",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3",
      "mode": "area",
      "sound": "sfx/punch90_ogg/magic/magic_heal_01.ogg"
    },
    "attack": {
      "animation": "pixelfx:melee/sword-slash",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3",
      "mode": "attack",
      "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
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
  },
  "8": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 8,
      "fps": 15,
      "tint": "#734da6",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#734da6",
          "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:shadow/necro-skulls",
      "color": null,
      "fps": 15,
      "tint": "#734da6",
      "sound": "sfx/punch90_ogg/magic/magic_curse_01.ogg",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:melee/sword-slash",
      "color": null,
      "fps": 15,
      "tint": "#734da6",
      "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": null,
      "fps": 15,
      "tint": "#734da6",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#734da6",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 8,
      "fps": 15,
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg",
      "tint": "#734da6"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 8,
      "fps": 15,
      "tint": "#734da6",
      "aim": "center",
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg"
    }
  },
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
      "animation": "pixelfx:arcane/mana-burst",
      "color": 7,
      "fps": 15,
      "tint": "#e8343a",
      "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_meteor_storm_01.ogg",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:melee/sword-slash",
      "color": 7,
      "fps": 15,
      "tint": "#e8343a",
      "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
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
      "animation": "pixelfx:spawn/spawn-portal",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf",
      "aim": "center",
      "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_03.ogg",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:melee/sword-slash",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf",
      "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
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
  },
  "11": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 6,
      "fps": 15,
      "tint": "#bfd933",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#bfd933",
          "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:nature/acid-splash",
      "color": null,
      "fps": 15,
      "tint": "#bfd933",
      "sound": "sfx/punch90_ogg/magic/magic_nature_cast_01.ogg",
      "mode": "area",
      "aim": "top"
    },
    "attack": {
      "animation": "pixelfx:melee/sword-slash",
      "color": null,
      "fps": 15,
      "tint": "#bfd933",
      "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 6,
      "fps": 15,
      "tint": "#bfd933",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#bfd933",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 6,
      "fps": 15,
      "tint": "#bfd933",
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 6,
      "fps": 15,
      "tint": "#bfd933",
      "aim": "center",
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg"
    }
  },
  "12": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a",
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:nature/toxic-puddle",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a",
      "sound": "sfx/punch90_ogg/nature/bubbles_02.ogg",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:melee/sword-slash",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a",
      "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg",
      "mode": "attack"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#2e8a3a",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a",
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a",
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
        "animation": "pixelfx:ice/snowflake-burst",
        "color": null,
        "fps": 15,
        "tint": "#99e6ff",
        "sound": "sfx/punch90_ogg/magic/magic_ice_impact_02.ogg"
      },
      "attack": {
        "animation": "pixelfx:melee/sword-slash",
        "color": null,
        "fps": 15,
        "tint": "#99e6ff",
        "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg",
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
    },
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
        "animation": "pixelfx:lightning/lightning-strike",
        "color": null,
        "fps": 15,
        "tint": "#3b6cff",
        "sound": "sfx/punch90_ogg/magic/magic_lightning_strike_04.ogg",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:melee/sword-slash",
        "color": null,
        "fps": 15,
        "tint": "#3b6cff",
        "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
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
        "animation": "pixelfx:holy/heal-aoe",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3",
        "mode": "area",
        "sound": "sfx/punch90_ogg/magic/magic_heal_01.ogg"
      },
      "attack": {
        "animation": "pixelfx:melee/sword-slash",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3",
        "mode": "attack",
        "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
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
    },
    "8": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 8,
        "fps": 15,
        "tint": "#734da6",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#734da6",
            "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:shadow/necro-skulls",
        "color": null,
        "fps": 15,
        "tint": "#734da6",
        "sound": "sfx/punch90_ogg/magic/magic_curse_01.ogg",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:melee/sword-slash",
        "color": null,
        "fps": 15,
        "tint": "#734da6",
        "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": null,
        "fps": 15,
        "tint": "#734da6",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#734da6",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 8,
        "fps": 15,
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg",
        "tint": "#734da6"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 8,
        "fps": 15,
        "tint": "#734da6",
        "aim": "center",
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg"
      }
    },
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
        "animation": "pixelfx:arcane/mana-burst",
        "color": 7,
        "fps": 15,
        "tint": "#e8343a",
        "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_meteor_storm_01.ogg",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:melee/sword-slash",
        "color": 7,
        "fps": 15,
        "tint": "#e8343a",
        "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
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
        "animation": "pixelfx:spawn/spawn-portal",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf",
        "aim": "center",
        "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_03.ogg",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:melee/sword-slash",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf",
        "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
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
    },
    "11": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 6,
        "fps": 15,
        "tint": "#bfd933",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#bfd933",
            "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:nature/acid-splash",
        "color": null,
        "fps": 15,
        "tint": "#bfd933",
        "sound": "sfx/punch90_ogg/magic/magic_nature_cast_01.ogg",
        "mode": "area",
        "aim": "top"
      },
      "attack": {
        "animation": "pixelfx:melee/sword-slash",
        "color": null,
        "fps": 15,
        "tint": "#bfd933",
        "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 6,
        "fps": 15,
        "tint": "#bfd933",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#bfd933",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 6,
        "fps": 15,
        "tint": "#bfd933",
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 6,
        "fps": 15,
        "tint": "#bfd933",
        "aim": "center",
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg"
      }
    },
    "12": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a",
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:nature/toxic-puddle",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a",
        "sound": "sfx/punch90_ogg/nature/bubbles_02.ogg",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:melee/sword-slash",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a",
        "sound": "sfx/punch90_ogg/combat/combat_sword_flesh_01.ogg",
        "mode": "attack"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#2e8a3a",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a",
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a",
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

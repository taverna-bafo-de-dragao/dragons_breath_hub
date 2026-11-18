# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 17:22 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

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
      "animation": "pixelfx:impacts/crit-hit",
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
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_01.ogg",
      "mode": "projectile"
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
          "animation": "pixelfx:explosions/small-explosion",
          "color": null,
          "fps": 15,
          "tint": "#ff7326",
          "mode": "area",
          "sound": "sfx/punch90_ogg/magic/magic_fireball_impact_01.ogg"
        }
      ]
    },
    "attack": {
      "animation": "pixelfx:fire/fire-breath",
      "color": 0,
      "fps": 15,
      "tint": "#ff7326",
      "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_immolation_01.ogg",
      "mode": "attack"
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
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_01.ogg",
      "mode": "projectile"
    }
  },
  "2": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 2,
      "fps": 15,
      "tint": "#1fd1d1",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#1fd1d1",
          "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:water/water-orb",
      "color": null,
      "fps": 15,
      "tint": "#1fd1d1",
      "mode": "projectile",
      "extra": [
        {
          "animation": "pixelfx:water/whirlpool",
          "color": null,
          "fps": 15,
          "tint": "#1fd1d1",
          "sound": "sfx/punch90_ogg/magic/magic_water_impact_02.ogg",
          "mode": "area"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_water_impact_04.ogg"
    },
    "attack": {
      "animation": "pixelfx:water/wave-crash",
      "color": null,
      "fps": 15,
      "tint": "#1fd1d1",
      "mode": "attack",
      "sound": "sfx/punch90_ogg/magic/magic_water_impact_04.ogg"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 2,
      "fps": 15,
      "tint": "#1fd1d1",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#1fd1d1",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 2,
      "fps": 15,
      "tint": "#1fd1d1",
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 2,
      "fps": 15,
      "tint": "#1fd1d1",
      "aim": "center",
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
      "mode": "projectile"
    }
  },
  "3": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 3,
      "fps": 15,
      "tint": "#8cbf4d",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#8cbf4d",
          "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:nature/thorns",
      "color": 3,
      "fps": 15,
      "tint": "#8cbf4d",
      "mode": "projectile",
      "extra": [
        {
          "animation": "pixelfx:nature/earth-spike",
          "color": null,
          "fps": 15,
          "tint": "#8cbf4d",
          "sound": "sfx/punch90_ogg/magic/magic_earth_impact_01.ogg",
          "mode": "area"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_earth_cast_03.ogg"
    },
    "attack": {
      "animation": "pixelfx:nature/thorns",
      "color": 3,
      "fps": 15,
      "tint": "#8cbf4d",
      "sound": "sfx/punch90_ogg/magic/magic_nature_impact_01.ogg"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 3,
      "fps": 15,
      "tint": "#8cbf4d",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#8cbf4d",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 3,
      "fps": 15,
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 3,
      "fps": 15,
      "aim": "center",
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
      "mode": "projectile"
    }
  },
  "4": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 5,
      "fps": 15,
      "tint": "#ccf2ff",
      "extra": [
        {
          "animation": "pixelfx:arcane/blink-in",
          "color": null,
          "fps": 15,
          "tint": "#ccf2ff",
          "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
    },
    "effect": {
      "animation": "pixelfx:nature/tornado",
      "color": 5,
      "fps": 15,
      "tint": "#ccf2ff",
      "mode": "projectile",
      "extra": [
        {
          "animation": "pixelfx:nature/leaf-storm",
          "color": null,
          "fps": 15,
          "tint": "#ccf2ff",
          "sound": "sfx/punch90_ogg/magic/magic_wind_impact_02.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_wind_cast_02.ogg"
    },
    "attack": {
      "animation": "pixelfx:melee/spin-slash",
      "color": 5,
      "fps": 15,
      "tint": "#ccf2ff",
      "sound": "sfx/punch90_ogg/magic/magic_wind_impact_05.ogg"
    },
    "death": {
      "animation": "pixelfx:spawn/soul-rise",
      "color": 5,
      "fps": 15,
      "tint": "#ccf2ff",
      "extra": [
        {
          "animation": "pixelfx:arcane/mana-burst",
          "color": null,
          "fps": 15,
          "tint": "#ccf2ff",
          "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 5,
      "fps": 15,
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 5,
      "fps": 15,
      "aim": "center",
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
      "mode": "projectile"
    }
  },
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
      "animation": "pixelfx:ice/ice-lance",
      "color": null,
      "fps": 15,
      "tint": "#99e6ff",
      "extra": [
        {
          "animation": "pixelfx:ice/frost-nova",
          "color": null,
          "fps": 15,
          "tint": "#99e6ff",
          "mode": "area",
          "sound": "sfx/punch90_ogg/magic/magic_nature_cast_03.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/mom_spells/mom_nature_ice_bolt_01.ogg"
    },
    "attack": {
      "animation": "pixelfx:ice/frost-breath",
      "color": null,
      "fps": 15,
      "tint": "#99e6ff",
      "sound": "sfx/punch90_ogg/magic/magic_nature_cast_04.ogg",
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
      "tint": "#99e6ff",
      "mode": "projectile"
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
      "extra": [
        {
          "animation": "pixelfx:lightning/thunderclap",
          "color": null,
          "fps": 15,
          "tint": null,
          "sound": "sfx/punch90_ogg/magic/magic_lightning_strike_02.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_electricity_arc_02.ogg",
      "mode": "area"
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
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
      "mode": "projectile"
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
      "animation": "pixelfx:holy/smite",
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
          "sound": "sfx/punch90_ogg/magic/magic_buff_02.ogg"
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
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
      "mode": "projectile"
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
      "extra": [
        {
          "animation": "pixelfx:shadow/hex-sigil",
          "color": null,
          "fps": 15,
          "tint": "#734da6",
          "sound": "sfx/punch90_ogg/mom_spells/mom_death_life_drain_01.ogg"
        }
      ],
      "mode": "projectile"
    },
    "attack": {
      "animation": "pixelfx:shadow/life-steal",
      "color": null,
      "fps": 15,
      "tint": "#734da6",
      "sound": "sfx/punch90_ogg/mom_spells/mom_death_life_drain_01.ogg"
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
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
      "mode": "projectile"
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
          "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_meteor_storm_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_portal_open_04.ogg",
      "mode": "area"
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
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
      "mode": "projectile"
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
      "animation": "pixelfx:explosions/plasma-explosion",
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
      "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_03.ogg",
      "mode": "area"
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
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
      "mode": "projectile"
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
      "animation": "pixelfx:projectiles/energy-disc",
      "color": null,
      "fps": 15,
      "tint": "#bfd933",
      "extra": [
        {
          "animation": "pixelfx:nature/acid-splash",
          "color": null,
          "fps": 15,
          "tint": "#bfd933",
          "sound": "sfx/punch90_ogg/magic/magic_poison_impact_01.ogg",
          "mode": "area"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_nature_cast_01.ogg"
    },
    "attack": {
      "animation": "pixelfx:projectiles/bullet-tracer",
      "color": null,
      "fps": 15,
      "tint": "#bfd933",
      "sound": "sfx/punch90_ogg/magic/magic_nature_cast_01.ogg"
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
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
      "mode": "projectile"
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
      "animation": "pixelfx:nature/vine-whip",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a",
      "extra": [
        {
          "animation": "pixelfx:nature/toxic-puddle",
          "color": null,
          "fps": 15,
          "tint": "#2e8a3a",
          "sound": "sfx/punch90_ogg/nature/bubbles_02.ogg",
          "mode": "area"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_earth_cast_03.ogg",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:nature/vine-whip",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a",
      "sound": "sfx/punch90_ogg/combat/combat_dagger_stab_01.ogg",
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
      "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
      "mode": "projectile"
    }
  }
}
```

# Animações de efeitos de classe e condições

Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.

```json
{
  "classEffects": {
    "0": {
      "animation": "pixelfx:shadow/curse",
      "color": 7,
      "fps": 15,
      "mode": "status"
    },
    "1": {
      "animation": "pixelfx:arcane/blink-out",
      "color": 7,
      "fps": 15,
      "mode": "status"
    },
    "2": {
      "animation": "pixelfx:status/haste",
      "color": 7,
      "fps": 15,
      "mode": "status"
    },
    "13": {
      "animation": "pixelfx:spawn/summon-rise",
      "color": 8,
      "fps": 15,
      "aim": "center"
    }
  },
  "statuses": {}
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
        "animation": "pixelfx:impacts/crit-hit",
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
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_01.ogg",
        "mode": "projectile"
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
            "animation": "pixelfx:explosions/small-explosion",
            "color": null,
            "fps": 15,
            "tint": "#ff7326",
            "mode": "area",
            "sound": "sfx/punch90_ogg/magic/magic_fireball_impact_01.ogg"
          }
        ]
      },
      "attack": {
        "animation": "pixelfx:fire/fire-breath",
        "color": 0,
        "fps": 15,
        "tint": "#ff7326",
        "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_immolation_01.ogg",
        "mode": "attack"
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
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_01.ogg",
        "mode": "projectile"
      }
    },
    "2": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 2,
        "fps": 15,
        "tint": "#1fd1d1",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#1fd1d1",
            "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:water/water-orb",
        "color": null,
        "fps": 15,
        "tint": "#1fd1d1",
        "mode": "projectile",
        "extra": [
          {
            "animation": "pixelfx:water/whirlpool",
            "color": null,
            "fps": 15,
            "tint": "#1fd1d1",
            "sound": "sfx/punch90_ogg/magic/magic_water_impact_02.ogg",
            "mode": "area"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_water_impact_04.ogg"
      },
      "attack": {
        "animation": "pixelfx:water/wave-crash",
        "color": null,
        "fps": 15,
        "tint": "#1fd1d1",
        "mode": "attack",
        "sound": "sfx/punch90_ogg/magic/magic_water_impact_04.ogg"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 2,
        "fps": 15,
        "tint": "#1fd1d1",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#1fd1d1",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 2,
        "fps": 15,
        "tint": "#1fd1d1",
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 2,
        "fps": 15,
        "tint": "#1fd1d1",
        "aim": "center",
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
        "mode": "projectile"
      }
    },
    "3": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 3,
        "fps": 15,
        "tint": "#8cbf4d",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#8cbf4d",
            "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:nature/thorns",
        "color": 3,
        "fps": 15,
        "tint": "#8cbf4d",
        "mode": "projectile",
        "extra": [
          {
            "animation": "pixelfx:nature/earth-spike",
            "color": null,
            "fps": 15,
            "tint": "#8cbf4d",
            "sound": "sfx/punch90_ogg/magic/magic_earth_impact_01.ogg",
            "mode": "area"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_earth_cast_03.ogg"
      },
      "attack": {
        "animation": "pixelfx:nature/thorns",
        "color": 3,
        "fps": 15,
        "tint": "#8cbf4d",
        "sound": "sfx/punch90_ogg/magic/magic_nature_impact_01.ogg"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 3,
        "fps": 15,
        "tint": "#8cbf4d",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#8cbf4d",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 3,
        "fps": 15,
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 3,
        "fps": 15,
        "aim": "center",
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
        "mode": "projectile"
      }
    },
    "4": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 5,
        "fps": 15,
        "tint": "#ccf2ff",
        "extra": [
          {
            "animation": "pixelfx:arcane/blink-in",
            "color": null,
            "fps": 15,
            "tint": "#ccf2ff",
            "sound": "sfx/punch90_ogg/magic/magic_enchant_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_arcane_spell_of_return_01.ogg"
      },
      "effect": {
        "animation": "pixelfx:nature/tornado",
        "color": 5,
        "fps": 15,
        "tint": "#ccf2ff",
        "mode": "projectile",
        "extra": [
          {
            "animation": "pixelfx:nature/leaf-storm",
            "color": null,
            "fps": 15,
            "tint": "#ccf2ff",
            "sound": "sfx/punch90_ogg/magic/magic_wind_impact_02.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_wind_cast_02.ogg"
      },
      "attack": {
        "animation": "pixelfx:melee/spin-slash",
        "color": 5,
        "fps": 15,
        "tint": "#ccf2ff",
        "sound": "sfx/punch90_ogg/magic/magic_wind_impact_05.ogg"
      },
      "death": {
        "animation": "pixelfx:spawn/soul-rise",
        "color": 5,
        "fps": 15,
        "tint": "#ccf2ff",
        "extra": [
          {
            "animation": "pixelfx:arcane/mana-burst",
            "color": null,
            "fps": 15,
            "tint": "#ccf2ff",
            "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_04.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_barrier_break_02.ogg"
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 5,
        "fps": 15,
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_02.ogg"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 5,
        "fps": 15,
        "aim": "center",
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
        "mode": "projectile"
      }
    },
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
        "animation": "pixelfx:ice/ice-lance",
        "color": null,
        "fps": 15,
        "tint": "#99e6ff",
        "extra": [
          {
            "animation": "pixelfx:ice/frost-nova",
            "color": null,
            "fps": 15,
            "tint": "#99e6ff",
            "mode": "area",
            "sound": "sfx/punch90_ogg/magic/magic_nature_cast_03.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/mom_spells/mom_nature_ice_bolt_01.ogg"
      },
      "attack": {
        "animation": "pixelfx:ice/frost-breath",
        "color": null,
        "fps": 15,
        "tint": "#99e6ff",
        "sound": "sfx/punch90_ogg/magic/magic_nature_cast_04.ogg",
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
        "tint": "#99e6ff",
        "mode": "projectile"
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
        "extra": [
          {
            "animation": "pixelfx:lightning/thunderclap",
            "color": null,
            "fps": 15,
            "tint": null,
            "sound": "sfx/punch90_ogg/magic/magic_lightning_strike_02.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_electricity_arc_02.ogg",
        "mode": "area"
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
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
        "mode": "projectile"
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
        "animation": "pixelfx:holy/smite",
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
            "sound": "sfx/punch90_ogg/magic/magic_buff_02.ogg"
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
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
        "mode": "projectile"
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
        "extra": [
          {
            "animation": "pixelfx:shadow/hex-sigil",
            "color": null,
            "fps": 15,
            "tint": "#734da6",
            "sound": "sfx/punch90_ogg/mom_spells/mom_death_life_drain_01.ogg"
          }
        ],
        "mode": "projectile"
      },
      "attack": {
        "animation": "pixelfx:shadow/life-steal",
        "color": null,
        "fps": 15,
        "tint": "#734da6",
        "sound": "sfx/punch90_ogg/mom_spells/mom_death_life_drain_01.ogg"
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
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
        "mode": "projectile"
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
            "sound": "sfx/punch90_ogg/mom_spells/mom_chaos_meteor_storm_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_portal_open_04.ogg",
        "mode": "area"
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
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
        "mode": "projectile"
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
        "animation": "pixelfx:explosions/plasma-explosion",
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
        "sound": "sfx/punch90_ogg/magic/magic_arcane_impact_03.ogg",
        "mode": "area"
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
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
        "mode": "projectile"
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
        "animation": "pixelfx:projectiles/energy-disc",
        "color": null,
        "fps": 15,
        "tint": "#bfd933",
        "extra": [
          {
            "animation": "pixelfx:nature/acid-splash",
            "color": null,
            "fps": 15,
            "tint": "#bfd933",
            "sound": "sfx/punch90_ogg/magic/magic_poison_impact_01.ogg",
            "mode": "area"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_nature_cast_01.ogg"
      },
      "attack": {
        "animation": "pixelfx:projectiles/bullet-tracer",
        "color": null,
        "fps": 15,
        "tint": "#bfd933",
        "sound": "sfx/punch90_ogg/magic/magic_nature_cast_01.ogg"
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
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
        "mode": "projectile"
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
        "animation": "pixelfx:nature/vine-whip",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a",
        "extra": [
          {
            "animation": "pixelfx:nature/toxic-puddle",
            "color": null,
            "fps": 15,
            "tint": "#2e8a3a",
            "sound": "sfx/punch90_ogg/nature/bubbles_02.ogg",
            "mode": "area"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_earth_cast_03.ogg",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:nature/vine-whip",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a",
        "sound": "sfx/punch90_ogg/combat/combat_dagger_stab_01.ogg",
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
        "sound": "sfx/punch90_ogg/magic/magic_tesla_zap_02.ogg",
        "mode": "projectile"
      }
    }
  },
  "effectAnimations": {
    "classEffects": {
      "0": {
        "animation": "pixelfx:shadow/curse",
        "color": 7,
        "fps": 15,
        "mode": "status"
      },
      "1": {
        "animation": "pixelfx:arcane/blink-out",
        "color": 7,
        "fps": 15,
        "mode": "status"
      },
      "2": {
        "animation": "pixelfx:status/haste",
        "color": 7,
        "fps": 15,
        "mode": "status"
      },
      "13": {
        "animation": "pixelfx:spawn/summon-rise",
        "color": 8,
        "fps": 15,
        "aim": "center"
      }
    },
    "statuses": {}
  },
  "texts": {},
  "icons": {},
  "sounds": {},
  "screens": {}
}
```

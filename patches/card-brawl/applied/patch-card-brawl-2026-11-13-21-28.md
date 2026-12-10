# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-13 21:28 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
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
          "sound": "sfx/punch90_ogg/magic/magic_poison_impact_01.ogg"
        }
      ],
      "sound": "sfx/punch90_ogg/magic/magic_nature_cast_01.ogg"
    },
    "attack": {
      "animation": "pixelfx:projectiles/energy-disc",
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
      "animation": "pixelfx:nature/boulder",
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
      "sound": "sfx/punch90_ogg/magic/magic_earth_cast_03.ogg"
    },
    "attack": {
      "animation": "pixelfx:melee/thrust",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a",
      "sound": "sfx/punch90_ogg/combat/combat_dagger_stab_01.ogg"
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
            "sound": "sfx/punch90_ogg/magic/magic_poison_impact_01.ogg"
          }
        ],
        "sound": "sfx/punch90_ogg/magic/magic_nature_cast_01.ogg"
      },
      "attack": {
        "animation": "pixelfx:projectiles/energy-disc",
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
        "animation": "pixelfx:nature/boulder",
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
        "sound": "sfx/punch90_ogg/magic/magic_earth_cast_03.ogg"
      },
      "attack": {
        "animation": "pixelfx:melee/thrust",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a",
        "sound": "sfx/punch90_ogg/combat/combat_dagger_stab_01.ogg"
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
  "sounds": {}
}
```

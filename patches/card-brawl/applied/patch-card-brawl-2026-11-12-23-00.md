# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 23:00 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.2. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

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
          "tint": "#d9d9e0"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:holy/heal-aoe",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0"
    },
    "attack": {
      "animation": "pixelfx:projectiles/magic-missile",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0"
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
          "tint": "#d9d9e0"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 5,
      "fps": 15,
      "tint": "#d9d9e0"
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
          "tint": "#ff7326"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:fire/fire-ring",
      "color": null,
      "fps": 15,
      "tint": "#ff7326",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:fire/fireball",
      "color": 0,
      "fps": 15,
      "tint": "#ff7326"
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
          "tint": "#ff7326"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 0,
      "fps": 15,
      "tint": "#ff7326"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 0,
      "fps": 15,
      "tint": "#ff7326"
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
          "tint": "#1fd1d1"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:water/whirlpool",
      "color": null,
      "fps": 15,
      "tint": "#1fd1d1",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:projectiles/magic-missile",
      "color": null,
      "fps": 15,
      "tint": "#1fd1d1",
      "mode": "attack"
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
          "tint": "#1fd1d1"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 2,
      "fps": 15,
      "tint": "#1fd1d1"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 2,
      "fps": 15,
      "tint": "#1fd1d1"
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
          "tint": "#8cbf4d"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:nature/thorns",
      "color": 3,
      "fps": 15,
      "tint": "#8cbf4d",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:nature/vine-whip",
      "color": 3,
      "fps": 15,
      "tint": "#8cbf4d"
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
          "tint": "#8cbf4d"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 3,
      "fps": 15
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 3,
      "fps": 15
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
          "tint": "#ccf2ff"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:nature/tornado",
      "color": 5,
      "fps": 15,
      "tint": "#ccf2ff",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:projectiles/magic-missile",
      "color": 5,
      "fps": 15,
      "tint": "#ccf2ff"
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
          "tint": "#ccf2ff"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 5,
      "fps": 15
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 5,
      "fps": 15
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
          "tint": "#99e6ff"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:ice/frost-nova",
      "color": null,
      "fps": 15,
      "mode": "area",
      "tint": "#99e6ff"
    },
    "attack": {
      "animation": "pixelfx:ice/ice-lance",
      "color": null,
      "fps": 15,
      "tint": "#99e6ff"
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
          "tint": "#99e6ff"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 2,
      "fps": 15,
      "tint": "#99e6ff"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 2,
      "fps": 15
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
          "tint": "#3b6cff"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:lightning/charge-up",
      "color": null,
      "fps": 15,
      "mode": "area",
      "tint": "#3b6cff"
    },
    "attack": {
      "animation": "pixelfx:lightning/chain-lightning",
      "color": null,
      "fps": 15,
      "tint": "#3b6cff"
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
          "tint": "#3b6cff"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 8,
      "fps": 15,
      "tint": "#3b6cff"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 8,
      "fps": 15,
      "tint": "#3b6cff"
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
          "tint": "#fff7b3"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:holy/smite",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:projectiles/magic-missile",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3",
      "mode": "attack"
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
          "tint": "#fff7b3"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 4,
      "fps": 15,
      "tint": "#fff7b3"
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
          "tint": "#734da6"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:shadow/dark-explosion",
      "color": null,
      "fps": 15,
      "tint": "#734da6"
    },
    "attack": {
      "animation": "pixelfx:shadow/life-steal",
      "color": null,
      "fps": 15,
      "tint": "#734da6"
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
          "tint": "#734da6"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 8,
      "fps": 15
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 8,
      "fps": 15,
      "tint": "#734da6"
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
          "tint": "#e8343a"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:arcane/star-fall",
      "color": 7,
      "fps": 15,
      "tint": "#e8343a"
    },
    "attack": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 7,
      "fps": 15,
      "tint": "#e8343a"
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
          "tint": "#e8343a"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 7,
      "fps": 15
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 7,
      "fps": 15,
      "tint": "#e8343a"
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
          "tint": "#ff66bf"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:melee/whip-crack",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf"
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
          "tint": "#ff66bf"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf"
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
          "tint": "#bfd933"
        }
      ]
    },
    "effect": {
      "animation": "pixelfx:nature/acid-splash",
      "color": null,
      "fps": 15,
      "tint": "#bfd933",
      "mode": "area"
    },
    "attack": {
      "animation": "pixelfx:projectiles/magic-missile",
      "color": null,
      "fps": 15,
      "tint": "#bfd933"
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
          "tint": "#bfd933"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 6,
      "fps": 15,
      "tint": "#bfd933"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 6,
      "fps": 15,
      "tint": "#bfd933"
    }
  },
  "12": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a"
    },
    "effect": {
      "animation": "pixelfx:nature/toxic-puddle",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a"
    },
    "attack": {
      "animation": "pixelfx:melee/thrust",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a"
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
          "tint": "#2e8a3a"
        }
      ]
    },
    "activation": {
      "animation": "pixelfx:arcane/spell-charge",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a"
    },
    "summoner_damage": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 3,
      "fps": 15,
      "tint": "#2e8a3a"
    }
  }
}
```

# Animações de efeitos de classe e condições

Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.

```json
{
  "classEffects": {},
  "statuses": {
    "-1": {
      "animation": "pixelfx:impacts/hit-flash",
      "color": 7,
      "fps": 15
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
            "tint": "#d9d9e0"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:holy/heal-aoe",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0"
      },
      "attack": {
        "animation": "pixelfx:projectiles/magic-missile",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0"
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
            "tint": "#d9d9e0"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 5,
        "fps": 15,
        "tint": "#d9d9e0"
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
            "tint": "#ff7326"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:fire/fire-ring",
        "color": null,
        "fps": 15,
        "tint": "#ff7326",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:fire/fireball",
        "color": 0,
        "fps": 15,
        "tint": "#ff7326"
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
            "tint": "#ff7326"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 0,
        "fps": 15,
        "tint": "#ff7326"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 0,
        "fps": 15,
        "tint": "#ff7326"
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
            "tint": "#1fd1d1"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:water/whirlpool",
        "color": null,
        "fps": 15,
        "tint": "#1fd1d1",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:projectiles/magic-missile",
        "color": null,
        "fps": 15,
        "tint": "#1fd1d1",
        "mode": "attack"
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
            "tint": "#1fd1d1"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 2,
        "fps": 15,
        "tint": "#1fd1d1"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 2,
        "fps": 15,
        "tint": "#1fd1d1"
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
            "tint": "#8cbf4d"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:nature/thorns",
        "color": 3,
        "fps": 15,
        "tint": "#8cbf4d",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:nature/vine-whip",
        "color": 3,
        "fps": 15,
        "tint": "#8cbf4d"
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
            "tint": "#8cbf4d"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 3,
        "fps": 15
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 3,
        "fps": 15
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
            "tint": "#ccf2ff"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:nature/tornado",
        "color": 5,
        "fps": 15,
        "tint": "#ccf2ff",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:projectiles/magic-missile",
        "color": 5,
        "fps": 15,
        "tint": "#ccf2ff"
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
            "tint": "#ccf2ff"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 5,
        "fps": 15
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 5,
        "fps": 15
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
            "tint": "#99e6ff"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:ice/frost-nova",
        "color": null,
        "fps": 15,
        "mode": "area",
        "tint": "#99e6ff"
      },
      "attack": {
        "animation": "pixelfx:ice/ice-lance",
        "color": null,
        "fps": 15,
        "tint": "#99e6ff"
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
            "tint": "#99e6ff"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 2,
        "fps": 15,
        "tint": "#99e6ff"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 2,
        "fps": 15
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
            "tint": "#3b6cff"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:lightning/charge-up",
        "color": null,
        "fps": 15,
        "mode": "area",
        "tint": "#3b6cff"
      },
      "attack": {
        "animation": "pixelfx:lightning/chain-lightning",
        "color": null,
        "fps": 15,
        "tint": "#3b6cff"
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
            "tint": "#3b6cff"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 8,
        "fps": 15,
        "tint": "#3b6cff"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 8,
        "fps": 15,
        "tint": "#3b6cff"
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
            "tint": "#fff7b3"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:holy/smite",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:projectiles/magic-missile",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3",
        "mode": "attack"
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
            "tint": "#fff7b3"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 4,
        "fps": 15,
        "tint": "#fff7b3"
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
            "tint": "#734da6"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:shadow/dark-explosion",
        "color": null,
        "fps": 15,
        "tint": "#734da6"
      },
      "attack": {
        "animation": "pixelfx:shadow/life-steal",
        "color": null,
        "fps": 15,
        "tint": "#734da6"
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
            "tint": "#734da6"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 8,
        "fps": 15
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 8,
        "fps": 15,
        "tint": "#734da6"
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
            "tint": "#e8343a"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:arcane/star-fall",
        "color": 7,
        "fps": 15,
        "tint": "#e8343a"
      },
      "attack": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 7,
        "fps": 15,
        "tint": "#e8343a"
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
            "tint": "#e8343a"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 7,
        "fps": 15
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 7,
        "fps": 15,
        "tint": "#e8343a"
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
            "tint": "#ff66bf"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:melee/whip-crack",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf"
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
            "tint": "#ff66bf"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf"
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
            "tint": "#bfd933"
          }
        ]
      },
      "effect": {
        "animation": "pixelfx:nature/acid-splash",
        "color": null,
        "fps": 15,
        "tint": "#bfd933",
        "mode": "area"
      },
      "attack": {
        "animation": "pixelfx:projectiles/magic-missile",
        "color": null,
        "fps": 15,
        "tint": "#bfd933"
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
            "tint": "#bfd933"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 6,
        "fps": 15,
        "tint": "#bfd933"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 6,
        "fps": 15,
        "tint": "#bfd933"
      }
    },
    "12": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a"
      },
      "effect": {
        "animation": "pixelfx:nature/toxic-puddle",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a"
      },
      "attack": {
        "animation": "pixelfx:melee/thrust",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a"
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
            "tint": "#2e8a3a"
          }
        ]
      },
      "activation": {
        "animation": "pixelfx:arcane/spell-charge",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a"
      },
      "summoner_damage": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 3,
        "fps": 15,
        "tint": "#2e8a3a"
      }
    }
  },
  "effectAnimations": {
    "classEffects": {},
    "statuses": {
      "-1": {
        "animation": "pixelfx:impacts/hit-flash",
        "color": 7,
        "fps": 15
      }
    }
  },
  "texts": {},
  "icons": {}
}
```

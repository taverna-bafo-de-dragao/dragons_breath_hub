# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-13 01:28 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.2. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 2 configuração(ões).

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
      "animation": "pixelfx:melee/sword-slash",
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
      "tint": "#d9d9e0",
      "aim": "center"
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
      "tint": "#ff7326",
      "aim": "center"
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
      "tint": "#1fd1d1",
      "aim": "center"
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
      "fps": 15,
      "aim": "center"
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
      "fps": 15,
      "aim": "center"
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
      "fps": 15,
      "aim": "center"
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
      "tint": "#3b6cff",
      "aim": "center"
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
      "tint": "#fff7b3",
      "aim": "center"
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
      "tint": "#734da6",
      "aim": "center"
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
      "tint": "#e8343a",
      "aim": "center"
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
      "mode": "area",
      "aim": "center"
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
      "tint": "#ff66bf",
      "aim": "center"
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
      "tint": "#bfd933",
      "aim": "center"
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
      "tint": "#2e8a3a",
      "aim": "center"
    }
  }
}
```

# Configurações do motor

Novos valores padrão para `CONFIG_DEFAULTS` em `src/games/card-brawl/engine/config.ts`.

| Chave | Nome | Antes | Depois |
|---|---|---|---|
| `starting_coins` | Moedas iniciais | 3000 | 30000 |
| `starting_level` | Nível inicial | 1 | 100 |

```json
{
  "starting_coins": 30000,
  "starting_level": 100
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
  "config": {
    "starting_coins": 30000,
    "starting_level": 100
  },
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
        "animation": "pixelfx:melee/sword-slash",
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
        "tint": "#d9d9e0",
        "aim": "center"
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
        "tint": "#ff7326",
        "aim": "center"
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
        "tint": "#1fd1d1",
        "aim": "center"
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
        "fps": 15,
        "aim": "center"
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
        "fps": 15,
        "aim": "center"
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
        "fps": 15,
        "aim": "center"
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
        "tint": "#3b6cff",
        "aim": "center"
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
        "tint": "#fff7b3",
        "aim": "center"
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
        "tint": "#734da6",
        "aim": "center"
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
        "tint": "#e8343a",
        "aim": "center"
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
        "mode": "area",
        "aim": "center"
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
        "tint": "#ff66bf",
        "aim": "center"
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
        "tint": "#bfd933",
        "aim": "center"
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
        "tint": "#2e8a3a",
        "aim": "center"
      }
    }
  },
  "effectAnimations": {
    "classEffects": {},
    "statuses": {}
  },
  "texts": {},
  "icons": {}
}
```

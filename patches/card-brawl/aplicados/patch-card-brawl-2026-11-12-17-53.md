# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 17:53 (UTC) pela página do Mestre. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
  "0": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 5,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:impacts/crit-hit",
      "color": 5,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:impacts/hit-spark",
      "color": 5,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 5,
      "fps": 15
    }
  },
  "1": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 0,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:fire/fire-ring",
      "color": null,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:fire/fire-breath",
      "color": null,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 0,
      "fps": 15
    }
  },
  "2": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 2,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:water/splash",
      "color": null,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:water/water-jet",
      "color": null,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 2,
      "fps": 15
    }
  },
  "3": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 3,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:nature/quake",
      "color": 3,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:nature/thorns",
      "color": 3,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 3,
      "fps": 15
    }
  },
  "4": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 5,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:nature/leaf-storm",
      "color": 5,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:melee/spin-slash",
      "color": 5,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 5,
      "fps": 15
    }
  },
  "5": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 2,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:ice/snowflake-burst",
      "color": null,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:ice/frost-breath",
      "color": null,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 2,
      "fps": 15
    }
  },
  "6": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 8,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:lightning/lightning-strike",
      "color": null,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:lightning/chain-lightning",
      "color": null,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 8,
      "fps": 15
    }
  },
  "7": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 4,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:holy/heal-aoe",
      "color": 4,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:holy/smite",
      "color": 4,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 4,
      "fps": 15
    }
  },
  "8": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 8,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:shadow/grasping-hands",
      "color": null,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:shadow/shadow-flames",
      "color": null,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": null,
      "fps": 15
    }
  },
  "9": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 7,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:arcane/star-fall",
      "color": 7,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:arcane/arcane-missiles",
      "color": 7,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 7,
      "fps": 15
    }
  },
  "10": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf"
    },
    "effect": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf"
    },
    "attack": {
      "animation": "pixelfx:melee/whip-crack",
      "color": 1,
      "fps": 15,
      "tint": "#ff66bf"
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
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
      "tint": "#bfd933"
    },
    "effect": {
      "animation": "pixelfx:nature/acid-splash",
      "color": null,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:nature/acid-splash",
      "color": null,
      "fps": 15,
      "tint": "#bfd933"
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 6,
      "fps": 15,
      "tint": "#bfd933"
    }
  },
  "12": {
    "summon": {
      "animation": "pixelfx:arcane/rune-circle",
      "color": 3,
      "fps": 15
    },
    "effect": {
      "animation": "pixelfx:nature/toxic-puddle",
      "color": 3,
      "fps": 15
    },
    "attack": {
      "animation": "pixelfx:impacts/hit-spark",
      "color": 3,
      "fps": 15
    },
    "death": {
      "animation": "pixelfx:arcane/mana-burst",
      "color": 3,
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
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:impacts/crit-hit",
        "color": 5,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:impacts/hit-spark",
        "color": 5,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 5,
        "fps": 15
      }
    },
    "1": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 0,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:fire/fire-ring",
        "color": null,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:fire/fire-breath",
        "color": null,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 0,
        "fps": 15
      }
    },
    "2": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 2,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:water/splash",
        "color": null,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:water/water-jet",
        "color": null,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 2,
        "fps": 15
      }
    },
    "3": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 3,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:nature/quake",
        "color": 3,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:nature/thorns",
        "color": 3,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 3,
        "fps": 15
      }
    },
    "4": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 5,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:nature/leaf-storm",
        "color": 5,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:melee/spin-slash",
        "color": 5,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 5,
        "fps": 15
      }
    },
    "5": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 2,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:ice/snowflake-burst",
        "color": null,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:ice/frost-breath",
        "color": null,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 2,
        "fps": 15
      }
    },
    "6": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 8,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:lightning/lightning-strike",
        "color": null,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:lightning/chain-lightning",
        "color": null,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 8,
        "fps": 15
      }
    },
    "7": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 4,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:holy/heal-aoe",
        "color": 4,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:holy/smite",
        "color": 4,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 4,
        "fps": 15
      }
    },
    "8": {
      "summon": {
        "animation": "res://assets/animations/effects/26.png",
        "color": 8,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:shadow/grasping-hands",
        "color": null,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:shadow/shadow-flames",
        "color": null,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": null,
        "fps": 15
      }
    },
    "9": {
      "summon": {
        "animation": "res://assets/animations/effects/26.png",
        "color": 7,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:arcane/star-fall",
        "color": 7,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:arcane/arcane-missiles",
        "color": 7,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 7,
        "fps": 15
      }
    },
    "10": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf"
      },
      "effect": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf"
      },
      "attack": {
        "animation": "pixelfx:melee/whip-crack",
        "color": 1,
        "fps": 15,
        "tint": "#ff66bf"
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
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
        "tint": "#bfd933"
      },
      "effect": {
        "animation": "pixelfx:nature/acid-splash",
        "color": null,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:nature/acid-splash",
        "color": null,
        "fps": 15,
        "tint": "#bfd933"
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 6,
        "fps": 15,
        "tint": "#bfd933"
      }
    },
    "12": {
      "summon": {
        "animation": "pixelfx:arcane/rune-circle",
        "color": 3,
        "fps": 15
      },
      "effect": {
        "animation": "pixelfx:nature/toxic-puddle",
        "color": 3,
        "fps": 15
      },
      "attack": {
        "animation": "pixelfx:impacts/hit-spark",
        "color": 3,
        "fps": 15
      },
      "death": {
        "animation": "pixelfx:arcane/mana-burst",
        "color": 3,
        "fps": 15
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

# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-11 22:02 (UTC) pela página do Mestre. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
  "0": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 5,
      "fps": 15
    },
    "effect": {
      "animation": null,
      "color": 5,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 5,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
      "color": 5,
      "fps": 15
    }
  },
  "1": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 0,
      "fps": 15
    },
    "effect": {
      "animation": "res://assets/animations/effects/77.png",
      "color": 0,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 0,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
      "color": 0,
      "fps": 15
    }
  },
  "2": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 2,
      "fps": 15
    },
    "effect": {
      "animation": "res://assets/animations/effects/529.png",
      "color": 2,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 2,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
      "color": 2,
      "fps": 15
    }
  },
  "3": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 3,
      "fps": 15
    },
    "effect": {
      "animation": "res://assets/animations/effects/125.png",
      "color": 3,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 3,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
      "color": 3,
      "fps": 15
    }
  },
  "4": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 5,
      "fps": 15
    },
    "effect": {
      "animation": "res://assets/animations/effects/136.png",
      "color": 5,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 5,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
      "color": 5,
      "fps": 15
    }
  },
  "5": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 2,
      "fps": 15
    },
    "effect": {
      "animation": "res://assets/animations/effects/283.png",
      "color": 2,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 2,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
      "color": 2,
      "fps": 15
    }
  },
  "6": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 2,
      "fps": 15
    },
    "effect": {
      "animation": "res://assets/animations/effects/241.png",
      "color": 2,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 2,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
      "color": 2,
      "fps": 15
    }
  },
  "7": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 4,
      "fps": 15
    },
    "effect": {
      "animation": "res://assets/animations/effects/439.png",
      "color": 4,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 4,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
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
      "animation": "res://assets/animations/effects/286.png",
      "color": 8,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 8,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
      "color": 8,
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
      "animation": "res://assets/animations/effects/612.png",
      "color": 7,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 7,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
      "color": 7,
      "fps": 15
    }
  },
  "10": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 1,
      "fps": 15
    },
    "effect": {
      "animation": "res://assets/animations/effects/175.png",
      "color": 1,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 1,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
      "color": 1,
      "fps": 15
    }
  },
  "11": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 6,
      "fps": 15
    },
    "effect": {
      "animation": "res://assets/animations/effects/486.png",
      "color": 6,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 6,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
      "color": 6,
      "fps": 15
    }
  },
  "12": {
    "summon": {
      "animation": "res://assets/animations/effects/26.png",
      "color": 3,
      "fps": 15
    },
    "effect": {
      "animation": "res://assets/animations/effects/428.png",
      "color": 3,
      "fps": 15
    },
    "attack": {
      "animation": "res://assets/animations/effects/273.png",
      "color": 3,
      "fps": 15
    },
    "death": {
      "animation": "res://assets/animations/effects/633.png",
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
        "animation": "res://assets/animations/effects/26.png",
        "color": 5,
        "fps": 15
      },
      "effect": {
        "animation": null,
        "color": 5,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 5,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
        "color": 5,
        "fps": 15
      }
    },
    "1": {
      "summon": {
        "animation": "res://assets/animations/effects/26.png",
        "color": 0,
        "fps": 15
      },
      "effect": {
        "animation": "res://assets/animations/effects/77.png",
        "color": 0,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 0,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
        "color": 0,
        "fps": 15
      }
    },
    "2": {
      "summon": {
        "animation": "res://assets/animations/effects/26.png",
        "color": 2,
        "fps": 15
      },
      "effect": {
        "animation": "res://assets/animations/effects/529.png",
        "color": 2,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 2,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
        "color": 2,
        "fps": 15
      }
    },
    "3": {
      "summon": {
        "animation": "res://assets/animations/effects/26.png",
        "color": 3,
        "fps": 15
      },
      "effect": {
        "animation": "res://assets/animations/effects/125.png",
        "color": 3,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 3,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
        "color": 3,
        "fps": 15
      }
    },
    "4": {
      "summon": {
        "animation": "res://assets/animations/effects/26.png",
        "color": 5,
        "fps": 15
      },
      "effect": {
        "animation": "res://assets/animations/effects/136.png",
        "color": 5,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 5,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
        "color": 5,
        "fps": 15
      }
    },
    "5": {
      "summon": {
        "animation": "res://assets/animations/effects/26.png",
        "color": 2,
        "fps": 15
      },
      "effect": {
        "animation": "res://assets/animations/effects/283.png",
        "color": 2,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 2,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
        "color": 2,
        "fps": 15
      }
    },
    "6": {
      "summon": {
        "animation": "res://assets/animations/effects/26.png",
        "color": 2,
        "fps": 15
      },
      "effect": {
        "animation": "res://assets/animations/effects/241.png",
        "color": 2,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 2,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
        "color": 2,
        "fps": 15
      }
    },
    "7": {
      "summon": {
        "animation": "res://assets/animations/effects/26.png",
        "color": 4,
        "fps": 15
      },
      "effect": {
        "animation": "res://assets/animations/effects/439.png",
        "color": 4,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 4,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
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
        "animation": "res://assets/animations/effects/286.png",
        "color": 8,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 8,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
        "color": 8,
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
        "animation": "res://assets/animations/effects/612.png",
        "color": 7,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 7,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
        "color": 7,
        "fps": 15
      }
    },
    "10": {
      "summon": {
        "animation": "res://assets/animations/effects/26.png",
        "color": 1,
        "fps": 15
      },
      "effect": {
        "animation": "res://assets/animations/effects/175.png",
        "color": 1,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 1,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
        "color": 1,
        "fps": 15
      }
    },
    "11": {
      "summon": {
        "animation": "res://assets/animations/effects/26.png",
        "color": 6,
        "fps": 15
      },
      "effect": {
        "animation": "res://assets/animations/effects/486.png",
        "color": 6,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 6,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
        "color": 6,
        "fps": 15
      }
    },
    "12": {
      "summon": {
        "animation": "res://assets/animations/effects/26.png",
        "color": 3,
        "fps": 15
      },
      "effect": {
        "animation": "res://assets/animations/effects/428.png",
        "color": 3,
        "fps": 15
      },
      "attack": {
        "animation": "res://assets/animations/effects/273.png",
        "color": 3,
        "fps": 15
      },
      "death": {
        "animation": "res://assets/animations/effects/633.png",
        "color": 3,
        "fps": 15
      }
    }
  },
  "texts": {}
}
```

# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 23:11 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações padrão

Por elemento, em `src/games/card-brawl/data/animations.json`: a folha (`animation`), a linha de cor (`color`) e o FPS de invocação, efeito, ataque e morte.

```json
{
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
      "extra": [
        {
          "animation": "pixelfx:explosions/plasma-explosion",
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
        "extra": [
          {
            "animation": "pixelfx:explosions/plasma-explosion",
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

# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-13 16:07 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Ícones dos termos

Em `src/games/card-brawl/data/term_icons.json` (nome do termo → ícone: outro termo do jogo, ou `mdi:` com o desenho). `null` = volta ao ícone original.

| Termo | Ícone |
|---|---|
| VEL | Mover |
| Filtro: VEL até | Mover |
| Filtro: Nível até | mdi:mdiStar |
| Filtro: Qualquer | mdi:mdiMoonNew |

# Dados do patch

Lido por `npm run patch` (scripts/card-brawl-patch.mjs). Não edite.

```json card-brawl-patch
{
  "cards": {},
  "opponents": {},
  "newCollections": {},
  "collections": {},
  "config": {},
  "animations": {},
  "effectAnimations": {
    "classEffects": {},
    "statuses": {}
  },
  "texts": {},
  "icons": {
    "VEL": {
      "icon": "Mover"
    },
    "Filtro: VEL até": {
      "icon": "Mover"
    },
    "Filtro: Nível até": {
      "icon": "mdi:mdiStar",
      "path": "M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z"
    },
    "Filtro: Qualquer": {
      "icon": "mdi:mdiMoonNew",
      "path": "M12 20A8 8 0 1 1 20 12A8 8 0 0 1 12 20M12 2A10 10 0 1 0 22 12A10 10 0 0 0 12 2Z"
    }
  }
}
```

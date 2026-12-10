# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-13 16:09 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Animações de efeitos de classe e condições

Em `src/games/card-brawl/data/effect_animations.json`: por efeito de classe (`classEffects`) e por condição (`statuses`), a animação que toca no token.

```json
{
  "classEffects": {},
  "statuses": {
    "6": {
      "animation": "pixelfx:status/sleep",
      "color": null,
      "fps": 15
    },
    "48": {
      "animation": "pixelfx:holy/divine-shield",
      "color": 2,
      "fps": 15,
      "tint": "#e8343a"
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
  "animations": {},
  "effectAnimations": {
    "classEffects": {},
    "statuses": {
      "6": {
        "animation": "pixelfx:status/sleep",
        "color": null,
        "fps": 15
      },
      "48": {
        "animation": "pixelfx:holy/divine-shield",
        "color": 2,
        "fps": 15,
        "tint": "#e8343a"
      }
    }
  },
  "texts": {},
  "icons": {}
}
```

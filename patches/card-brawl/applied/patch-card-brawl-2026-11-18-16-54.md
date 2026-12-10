# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 16:54 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.3. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 3 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Configurações do motor

Novos valores padrão para `CONFIG_DEFAULTS` em `src/games/card-brawl/engine/config.ts`.

| Chave | Nome | Antes | Depois |
|---|---|---|---|
| `anim_pixelfx_size` | Tamanho dos efeitos pixelfx | 1.4 | 2 |
| `anim_pixelfx_speed` | Velocidade dos efeitos pixelfx | 1.5 | 1 |
| `anim_projectile_speed` | Velocidade dos projéteis | 9 | 12 |

```json
{
  "anim_pixelfx_size": 2,
  "anim_pixelfx_speed": 1,
  "anim_projectile_speed": 12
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
    "anim_pixelfx_size": 2,
    "anim_pixelfx_speed": 1,
    "anim_projectile_speed": 12
  },
  "animations": {},
  "effectAnimations": {
    "classEffects": {},
    "statuses": {}
  },
  "texts": {},
  "icons": {},
  "sounds": {},
  "screens": {}
}
```

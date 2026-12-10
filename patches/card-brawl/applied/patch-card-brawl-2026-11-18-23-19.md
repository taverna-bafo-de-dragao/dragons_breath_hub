# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-18 23:19 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.4. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Textos padrão

Descrições em `src/games/card-brawl/data/constants.json` (efeitos de classe, condições, ativadores e formas) e no glossário da Wiki; `npm run patch` grava os dois e refaz o enums.ts.

| Grupo | Nome | Antes | Depois |
|---|---|---|---|
| Efeitos de classe | Ameaçador | Inimigos que entram na sua Área de Ameaça (as casas em volta dela), andando, empurrados ou puxados, levam um ataque automático dela; sair é livre. Inimigos não podem ser invocados na área. Disparada, Furtividade e Invisível ignoram o ataque. | Causa dano à criaturas na sua Área de Ameaça |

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
  "texts": {
    "classEffects": {
      "0": "Causa dano à criaturas na sua Área de Ameaça"
    }
  },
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

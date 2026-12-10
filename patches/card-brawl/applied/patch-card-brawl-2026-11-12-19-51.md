# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 19:51 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.2. 0 carta(s), 0 oponente(s), 0 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

# Ícones dos termos

Em `src/games/card-brawl/data/term_icons.json` (nome do termo → ícone: outro termo do jogo, ou `mdi:` com o desenho). `null` = volta ao ícone original.

| Termo | Ícone |
|---|---|
| VEL | Evasão |
| Tipo: Celestial | Tendência: Leal |
| Tipo: Corruptor | Tipo: Monstro |
| Tipo: Elemental | Fúria |
| Tipo: Monstro | mdi:mdiSharkFinOutline |
| Tipo: Morto-Vivo | mdi:mdiGhost |
| Esmagamento | mdi:mdiAxeBattle |
| Concentração | mdi:mdiTimerSand |
| Iniciativa | mdi:mdiClockFast |
| Área: Explosão | mdi:mdiArrowExpandAll |
| Filtro: Qualquer | mdi:mdiAccount |
| Filtro: Tipo de criatura | Criatura |
| Filtro: Tendência | Tendência: Leal |
| Filtro: Classe | Marcial |
| Filtro: Elemento | Fúria |
| Filtro: Com condição | Cego |
| Filtro: Com efeito de classe | Investida |
| Filtro: Tamanho até | Tipo: Gigante |
| Filtro: VEL até | Evasão |
| Filtro: ATK até | Marcial |
| Filtro: DEF até | Guardião |
| Filtro: Nível até | Atordoado |
| Perfurado | mdi:mdiSpear |
| Atacar | Marcial |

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
      "icon": "Evasão"
    },
    "Tipo: Celestial": {
      "icon": "Tendência: Leal"
    },
    "Tipo: Corruptor": {
      "icon": "Tipo: Monstro"
    },
    "Tipo: Elemental": {
      "icon": "Fúria"
    },
    "Tipo: Monstro": {
      "icon": "mdi:mdiSharkFinOutline",
      "path": "M22 16V18H20C18.6 18 17.2 17.6 16 17C13.5 18.3 10.5 18.3 8 17C6.8 17.6 5.4 18 4 18H2V16H4C5.4 16 6.8 15.5 8 14.7C10.4 16.4 13.6 16.4 16 14.7C17.2 15.5 18.6 16 20 16H22M5.28 13.79C5.82 13.63 6.37 13.38 6.89 13.04L8 12.28C8.69 10 8.78 7.27 7.59 4.14C11.95 4.89 15.89 8.65 17.37 13.19C18.12 13.64 18.91 13.91 19.66 13.97C18.24 7.4 12.37 2 6 2C5.65 2 5.33 2.18 5.15 2.47C4.97 2.77 4.95 3.14 5.11 3.45C7.28 7.79 6.61 11.29 5.28 13.79M16 18.7C13.6 20.4 10.4 20.4 8 18.7C6.8 19.5 5.4 20 4 20H2V22H4C5.4 22 6.8 21.6 8 21C10.5 22.3 13.5 22.3 16 21C17.2 21.6 18.6 22 20 22H22V20H20C18.6 20 17.2 19.5 16 18.7Z"
    },
    "Tipo: Morto-Vivo": {
      "icon": "mdi:mdiGhost",
      "path": "M12,2A9,9 0 0,0 3,11V22L6,19L9,22L12,19L15,22L18,19L21,22V11A9,9 0 0,0 12,2M9,8A2,2 0 0,1 11,10A2,2 0 0,1 9,12A2,2 0 0,1 7,10A2,2 0 0,1 9,8M15,8A2,2 0 0,1 17,10A2,2 0 0,1 15,12A2,2 0 0,1 13,10A2,2 0 0,1 15,8Z"
    },
    "Esmagamento": {
      "icon": "mdi:mdiAxeBattle",
      "path": "M21.47 12.43C19.35 14.55 15.82 13.84 15.82 13.84V9.6L3.41 22L2 20.59L14.4 8.18H10.16C10.16 8.18 9.45 4.65 11.57 2.53C13.69 .406 17.23 1.11 17.23 1.11V5.36L17.94 4.65L19.35 6.06L18.64 6.77H22.89C22.89 6.77 23.59 10.31 21.47 12.43Z"
    },
    "Concentração": {
      "icon": "mdi:mdiTimerSand",
      "path": "M6,2H18V8H18V8L14,12L18,16V16H18V22H6V16H6V16L10,12L6,8V8H6V2M16,16.5L12,12.5L8,16.5V20H16V16.5M12,11.5L16,7.5V4H8V7.5L12,11.5M10,6H14V6.75L12,8.75L10,6.75V6Z"
    },
    "Iniciativa": {
      "icon": "mdi:mdiClockFast",
      "path": "M15,4A8,8 0 0,1 23,12A8,8 0 0,1 15,20A8,8 0 0,1 7,12A8,8 0 0,1 15,4M15,6A6,6 0 0,0 9,12A6,6 0 0,0 15,18A6,6 0 0,0 21,12A6,6 0 0,0 15,6M14,8H15.5V11.78L17.83,14.11L16.77,15.17L14,12.4V8M2,18A1,1 0 0,1 1,17A1,1 0 0,1 2,16H5.83C6.14,16.71 6.54,17.38 7,18H2M3,13A1,1 0 0,1 2,12A1,1 0 0,1 3,11H5.05L5,12L5.05,13H3M4,8A1,1 0 0,1 3,7A1,1 0 0,1 4,6H7C6.54,6.62 6.14,7.29 5.83,8H4Z"
    },
    "Área: Explosão": {
      "icon": "mdi:mdiArrowExpandAll",
      "path": "M9.5,13.09L10.91,14.5L6.41,19H10V21H3V14H5V17.59L9.5,13.09M10.91,9.5L9.5,10.91L5,6.41V10H3V3H10V5H6.41L10.91,9.5M14.5,13.09L19,17.59V14H21V21H14V19H17.59L13.09,14.5L14.5,13.09M13.09,9.5L17.59,5H14V3H21V10H19V6.41L14.5,10.91L13.09,9.5Z"
    },
    "Filtro: Qualquer": {
      "icon": "mdi:mdiAccount",
      "path": "M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z"
    },
    "Filtro: Tipo de criatura": {
      "icon": "Criatura"
    },
    "Filtro: Tendência": {
      "icon": "Tendência: Leal"
    },
    "Filtro: Classe": {
      "icon": "Marcial"
    },
    "Filtro: Elemento": {
      "icon": "Fúria"
    },
    "Filtro: Com condição": {
      "icon": "Cego"
    },
    "Filtro: Com efeito de classe": {
      "icon": "Investida"
    },
    "Filtro: Tamanho até": {
      "icon": "Tipo: Gigante"
    },
    "Filtro: VEL até": {
      "icon": "Evasão"
    },
    "Filtro: ATK até": {
      "icon": "Marcial"
    },
    "Filtro: DEF até": {
      "icon": "Guardião"
    },
    "Filtro: Nível até": {
      "icon": "Atordoado"
    },
    "Perfurado": {
      "icon": "mdi:mdiSpear",
      "path": "M16 9H16.41L3.41 22L2 20.59L15 7.59V9H16M16 4V8H20L22 2L16 4Z"
    },
    "Atacar": {
      "icon": "Marcial"
    }
  }
}
```

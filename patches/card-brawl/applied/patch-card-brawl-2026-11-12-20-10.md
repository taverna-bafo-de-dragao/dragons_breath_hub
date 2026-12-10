# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics

Gerado em 2026-11-12 20:10 (UTC) pela página do Mestre, versão do jogo 2.0.0-beta.2. 0 carta(s), 0 oponente(s), 42 coleção(ões) alterada(s), 0 coleção(ões) nova(s), 0 configuração(ões).

Cada seção traz as mudanças campo a campo e, no bloco `json`, a carta inteira como deve ficar em `src/games/card-brawl/data/cards.json` (a chave é o `id`).

## Coleções alteradas

Nome em `COLLECTION_LABELS` (engine/enums.ts), ícone em `icons.ts` (`mdi:` = ícone do Material Design; vazio = pelo nome) e o pacote em `src/games/card-brawl/data/shop.json` (`packs`, com `collection` e `description`). `pack: null` = a coleção não tem pacote na loja.

### Criaturas (coleção 0)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Criatura"` |
| `pacote` | `"(sem pacote)"` | `"pack_criaturas"` |
| `nome_do_pacote` | — | `"Criaturas"` |
| `preco` | — | `100` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `1` |

```json
{
  "id": 0,
  "label": "Criaturas",
  "icon": "Criatura",
  "description": "",
  "pack": {
    "id": "pack_criaturas",
    "display_name": "Criaturas",
    "required_account_level": 1,
    "price": 100,
    "card_count": 5,
    "description": "",
    "collection": 0
  }
}
```

### Cenários (coleção 3)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Cenário"` |
| `pacote` | `"(sem pacote)"` | `"pack_cenarios"` |
| `nome_do_pacote` | — | `"Cenários"` |
| `preco` | — | `500` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `3` |

```json
{
  "id": 3,
  "label": "Cenários",
  "icon": "Cenário",
  "description": "",
  "pack": {
    "id": "pack_cenarios",
    "display_name": "Cenários",
    "required_account_level": 3,
    "price": 500,
    "card_count": 5,
    "description": "",
    "collection": 3
  }
}
```

### Missões (coleção 5)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Missão"` |
| `preco` | `60` | `500` |
| `nivel_de_conta` | `4` | `3` |

```json
{
  "id": 5,
  "label": "Missões",
  "icon": "Missão",
  "description": "Missões para todo baralho.",
  "pack": {
    "id": "pack_quests",
    "display_name": "Missões",
    "required_account_level": 3,
    "price": 500,
    "card_count": 5,
    "description": "Missões para todo baralho.",
    "collection": 5
  }
}
```

### Marcial (coleção 6)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `70` | `250` |
| `nivel_de_conta` | `2` | `5` |

```json
{
  "id": 6,
  "label": "Marcial",
  "icon": "",
  "description": "Criaturas, habilidades e armas de quem luta de perto.",
  "pack": {
    "id": "pack_martial",
    "display_name": "Marcial",
    "required_account_level": 5,
    "price": 250,
    "card_count": 5,
    "description": "Criaturas, habilidades e armas de quem luta de perto.",
    "collection": 6
  }
}
```

### Especialista (coleção 7)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `70` | `250` |
| `nivel_de_conta` | `2` | `5` |

```json
{
  "id": 7,
  "label": "Especialista",
  "icon": "",
  "description": "Criaturas, habilidades e itens de especialistas.",
  "pack": {
    "id": "pack_specialist",
    "display_name": "Especialista",
    "required_account_level": 5,
    "price": 250,
    "card_count": 5,
    "description": "Criaturas, habilidades e itens de especialistas.",
    "collection": 7
  }
}
```

### Conjurador (coleção 8)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `70` | `250` |
| `nivel_de_conta` | `2` | `5` |

```json
{
  "id": 8,
  "label": "Conjurador",
  "icon": "",
  "description": "Criaturas, habilidades e itens de conjuradores.",
  "pack": {
    "id": "pack_conjurer",
    "display_name": "Conjurador",
    "required_account_level": 5,
    "price": 250,
    "card_count": 5,
    "description": "Criaturas, habilidades e itens de conjuradores.",
    "collection": 8
  }
}
```

### Guardião (coleção 9)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `70` | `250` |
| `nivel_de_conta` | `2` | `5` |

```json
{
  "id": 9,
  "label": "Guardião",
  "icon": "",
  "description": "Criaturas, habilidades e itens de guardiões.",
  "pack": {
    "id": "pack_guardian",
    "display_name": "Guardião",
    "required_account_level": 5,
    "price": 250,
    "card_count": 5,
    "description": "Criaturas, habilidades e itens de guardiões.",
    "collection": 9
  }
}
```

### Equipamentos (coleção 1)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Equipamento"` |
| `preco` | `60` | `250` |
| `nivel_de_conta` | `2` | `3` |

```json
{
  "id": 1,
  "label": "Equipamentos",
  "icon": "Equipamento",
  "description": "Equipamentos de todo tipo.",
  "pack": {
    "id": "pack_equipment",
    "display_name": "Arsenal",
    "required_account_level": 3,
    "price": 250,
    "card_count": 5,
    "description": "Equipamentos de todo tipo.",
    "collection": 1
  }
}
```

### Magias (coleção 2)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Magia"` |
| `pacote` | `"(sem pacote)"` | `"pack_magias"` |
| `nome_do_pacote` | — | `"Magias"` |
| `preco` | — | `250` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `3` |

```json
{
  "id": 2,
  "label": "Magias",
  "icon": "Magia",
  "description": "",
  "pack": {
    "id": "pack_magias",
    "display_name": "Magias",
    "required_account_level": 3,
    "price": 250,
    "card_count": 5,
    "description": "",
    "collection": 2
  }
}
```

### Habilidades (coleção 4)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Habilidade"` |
| `pacote` | `"(sem pacote)"` | `"pack_habilidades"` |
| `nome_do_pacote` | — | `"Habilidades"` |
| `preco` | — | `250` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `3` |

```json
{
  "id": 4,
  "label": "Habilidades",
  "icon": "Habilidade",
  "description": "",
  "pack": {
    "id": "pack_habilidades",
    "display_name": "Habilidades",
    "required_account_level": 3,
    "price": 250,
    "card_count": 5,
    "description": "",
    "collection": 4
  }
}
```

### Neutro (coleção 10)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `50` | `250` |
| `nivel_de_conta` | `1` | `7` |

```json
{
  "id": 10,
  "label": "Neutro",
  "icon": "",
  "description": "Criaturas, magias e cenários sem elemento.",
  "pack": {
    "id": "pack_neutral",
    "display_name": "Neutro",
    "required_account_level": 7,
    "price": 250,
    "card_count": 5,
    "description": "Criaturas, magias e cenários sem elemento.",
    "collection": 10
  }
}
```

### Fogo (coleção 11)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `50` | `500` |
| `nivel_de_conta` | `1` | `7` |

```json
{
  "id": 11,
  "label": "Fogo",
  "icon": "",
  "description": "Tudo o que é de Fogo.",
  "pack": {
    "id": "pack_fire",
    "display_name": "Fogo",
    "required_account_level": 7,
    "price": 500,
    "card_count": 5,
    "description": "Tudo o que é de Fogo.",
    "collection": 11
  }
}
```

### Água (coleção 12)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `50` | `500` |
| `nivel_de_conta` | `1` | `7` |

```json
{
  "id": 12,
  "label": "Água",
  "icon": "",
  "description": "Tudo o que é de Água.",
  "pack": {
    "id": "pack_water",
    "display_name": "Água",
    "required_account_level": 7,
    "price": 500,
    "card_count": 5,
    "description": "Tudo o que é de Água.",
    "collection": 12
  }
}
```

### Terra (coleção 13)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `50` | `500` |
| `nivel_de_conta` | `1` | `7` |

```json
{
  "id": 13,
  "label": "Terra",
  "icon": "",
  "description": "Tudo o que é de Terra.",
  "pack": {
    "id": "pack_earth",
    "display_name": "Terra",
    "required_account_level": 7,
    "price": 500,
    "card_count": 5,
    "description": "Tudo o que é de Terra.",
    "collection": 13
  }
}
```

### Ar (coleção 14)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `50` | `500` |
| `nivel_de_conta` | `1` | `7` |

```json
{
  "id": 14,
  "label": "Ar",
  "icon": "",
  "description": "Tudo o que é de Ar.",
  "pack": {
    "id": "pack_air",
    "display_name": "Ar",
    "required_account_level": 7,
    "price": 500,
    "card_count": 5,
    "description": "Tudo o que é de Ar.",
    "collection": 14
  }
}
```

### Gelo (coleção 15)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `75` | `500` |
| `nivel_de_conta` | `3` | `7` |

```json
{
  "id": 15,
  "label": "Gelo",
  "icon": "",
  "description": "Tudo o que é de Gelo.",
  "pack": {
    "id": "pack_ice",
    "display_name": "Gelo",
    "required_account_level": 7,
    "price": 500,
    "card_count": 5,
    "description": "Tudo o que é de Gelo.",
    "collection": 15
  }
}
```

### Eletricidade (coleção 16)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `75` | `500` |
| `nivel_de_conta` | `3` | `7` |

```json
{
  "id": 16,
  "label": "Eletricidade",
  "icon": "",
  "description": "Tudo o que é de Eletricidade.",
  "pack": {
    "id": "pack_lightning",
    "display_name": "Eletricidade",
    "required_account_level": 7,
    "price": 500,
    "card_count": 5,
    "description": "Tudo o que é de Eletricidade.",
    "collection": 16
  }
}
```

### Trevas (coleção 18)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `75` | `750` |
| `nivel_de_conta` | `3` | `7` |

```json
{
  "id": 18,
  "label": "Trevas",
  "icon": "",
  "description": "Tudo o que é das Trevas.",
  "pack": {
    "id": "pack_dark",
    "display_name": "Trevas",
    "required_account_level": 7,
    "price": 750,
    "card_count": 5,
    "description": "Tudo o que é das Trevas.",
    "collection": 18
  }
}
```

### Luz (coleção 17)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `75` | `750` |
| `nivel_de_conta` | `3` | `7` |

```json
{
  "id": 17,
  "label": "Luz",
  "icon": "",
  "description": "Tudo o que é de Luz.",
  "pack": {
    "id": "pack_light",
    "display_name": "Luz",
    "required_account_level": 7,
    "price": 750,
    "card_count": 5,
    "description": "Tudo o que é de Luz.",
    "collection": 17
  }
}
```

### Arcano (coleção 19)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `100` | `750` |
| `nivel_de_conta` | `5` | `7` |

```json
{
  "id": 19,
  "label": "Arcano",
  "icon": "",
  "description": "Tudo o que é Arcano.",
  "pack": {
    "id": "pack_arcane",
    "display_name": "Arcano",
    "required_account_level": 7,
    "price": 750,
    "card_count": 5,
    "description": "Tudo o que é Arcano.",
    "collection": 19
  }
}
```

### Psíquico (coleção 20)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `100` | `750` |
| `nivel_de_conta` | `5` | `7` |

```json
{
  "id": 20,
  "label": "Psíquico",
  "icon": "",
  "description": "Tudo o que é Psíquico.",
  "pack": {
    "id": "pack_psychic",
    "display_name": "Psíquico",
    "required_account_level": 7,
    "price": 750,
    "card_count": 5,
    "description": "Tudo o que é Psíquico.",
    "collection": 20
  }
}
```

### Ácido (coleção 21)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `100` | `750` |
| `nivel_de_conta` | `5` | `7` |

```json
{
  "id": 21,
  "label": "Ácido",
  "icon": "",
  "description": "Tudo o que é de Ácido.",
  "pack": {
    "id": "pack_acid",
    "display_name": "Ácido",
    "required_account_level": 7,
    "price": 750,
    "card_count": 5,
    "description": "Tudo o que é de Ácido.",
    "collection": 21
  }
}
```

### Veneno (coleção 22)

| Campo | Antes | Depois |
|---|---|---|
| `preco` | `100` | `750` |
| `nivel_de_conta` | `5` | `7` |

```json
{
  "id": 22,
  "label": "Veneno",
  "icon": "",
  "description": "Tudo o que é de Veneno.",
  "pack": {
    "id": "pack_poison",
    "display_name": "Veneno",
    "required_account_level": 7,
    "price": 750,
    "card_count": 5,
    "description": "Tudo o que é de Veneno.",
    "collection": 22
  }
}
```

### Humanoides (coleção 23)

| Campo | Antes | Depois |
|---|---|---|
| `nome` | `"Humanóides"` | `"Humanoides"` |
| `icone` | `"(pelo nome)"` | `"Tipo: Humanoide"` |
| `pacote` | `"(sem pacote)"` | `"pack_humanoides"` |
| `nome_do_pacote` | — | `"Humanoides"` |
| `preco` | — | `1000` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `10` |

```json
{
  "id": 23,
  "label": "Humanoides",
  "icon": "Tipo: Humanoide",
  "description": "",
  "pack": {
    "id": "pack_humanoides",
    "display_name": "Humanoides",
    "required_account_level": 10,
    "price": 1000,
    "card_count": 5,
    "description": "",
    "collection": 23
  }
}
```

### Halflings (coleção 24)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"mdi:mdiSmokingPipe"` |
| `preco` | `40` | `1500` |
| `nivel_de_conta` | `1` | `10` |

```json
{
  "id": 24,
  "label": "Halflings",
  "icon": "mdi:mdiSmokingPipe",
  "description": "O povo pequeno e suas missões.",
  "pack": {
    "id": "pack_halflings",
    "display_name": "Halflings",
    "required_account_level": 10,
    "price": 1500,
    "card_count": 5,
    "description": "O povo pequeno e suas missões.",
    "collection": 24
  }
}
```

### Lagartos (coleção 25)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"mdi:mdiSpear"` |
| `preco` | `40` | `1500` |
| `nivel_de_conta` | `1` | `10` |

```json
{
  "id": 25,
  "label": "Lagartos",
  "icon": "mdi:mdiSpear",
  "description": "Lagartos e suas missões.",
  "pack": {
    "id": "pack_lizardfolk",
    "display_name": "Povo-Lagarto",
    "required_account_level": 10,
    "price": 1500,
    "card_count": 5,
    "description": "Lagartos e suas missões.",
    "collection": 25
  }
}
```

### Goblins (coleção 26)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"mdi:mdiBowArrow"` |
| `preco` | `40` | `1500` |
| `nivel_de_conta` | `1` | `10` |

```json
{
  "id": 26,
  "label": "Goblins",
  "icon": "mdi:mdiBowArrow",
  "description": "Goblins e suas missões.",
  "pack": {
    "id": "pack_goblins",
    "display_name": "Goblins",
    "required_account_level": 10,
    "price": 1500,
    "card_count": 5,
    "description": "Goblins e suas missões.",
    "collection": 26
  }
}
```

### Sagrado (coleção 27)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"mdi:mdiFlare"` |
| `pacote` | `"(sem pacote)"` | `"pack_sagrado"` |
| `nome_do_pacote` | — | `"Sagrado"` |
| `preco` | — | `1000` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `10` |

```json
{
  "id": 27,
  "label": "Sagrado",
  "icon": "mdi:mdiFlare",
  "description": "",
  "pack": {
    "id": "pack_sagrado",
    "display_name": "Sagrado",
    "required_account_level": 10,
    "price": 1000,
    "card_count": 5,
    "description": "",
    "collection": 27
  }
}
```

### Acólitos (coleção 29)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"mdi:mdiBookCross"` |
| `pacote` | `"(sem pacote)"` | `"pack_acolitos"` |
| `nome_do_pacote` | — | `"Acólitos"` |
| `preco` | — | `1500` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `10` |

```json
{
  "id": 29,
  "label": "Acólitos",
  "icon": "mdi:mdiBookCross",
  "description": "",
  "pack": {
    "id": "pack_acolitos",
    "display_name": "Acólitos",
    "required_account_level": 10,
    "price": 1500,
    "card_count": 5,
    "description": "",
    "collection": 29
  }
}
```

### Elfos (coleção 30)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"mdi:mdiPineTree"` |
| `pacote` | `"(sem pacote)"` | `"pack_elfos"` |
| `nome_do_pacote` | — | `"Elfos"` |
| `preco` | — | `1500` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `10` |

```json
{
  "id": 30,
  "label": "Elfos",
  "icon": "mdi:mdiPineTree",
  "description": "",
  "pack": {
    "id": "pack_elfos",
    "display_name": "Elfos",
    "required_account_level": 10,
    "price": 1500,
    "card_count": 5,
    "description": "",
    "collection": 30
  }
}
```

### Merfolk (coleção 31)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"mdi:mdiWaves"` |
| `pacote` | `"(sem pacote)"` | `"pack_merfolk"` |
| `nome_do_pacote` | — | `"Merfolk"` |
| `preco` | — | `1500` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `10` |

```json
{
  "id": 31,
  "label": "Merfolk",
  "icon": "mdi:mdiWaves",
  "description": "",
  "pack": {
    "id": "pack_merfolk",
    "display_name": "Merfolk",
    "required_account_level": 10,
    "price": 1500,
    "card_count": 5,
    "description": "",
    "collection": 31
  }
}
```

### Cavaleiros (coleção 28)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Defensor"` |
| `pacote` | `"(sem pacote)"` | `"pack_cavaleiros"` |
| `nome_do_pacote` | — | `"Cavaleiros"` |
| `preco` | — | `1500` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `10` |

```json
{
  "id": 28,
  "label": "Cavaleiros",
  "icon": "Defensor",
  "description": "",
  "pack": {
    "id": "pack_cavaleiros",
    "display_name": "Cavaleiros",
    "required_account_level": 10,
    "price": 1500,
    "card_count": 5,
    "description": "",
    "collection": 28
  }
}
```

### Dragões (coleção 34)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Tipo: Dragão"` |
| `pacote` | `"(sem pacote)"` | `"pack_dragoes"` |
| `nome_do_pacote` | — | `"Dragões"` |
| `preco` | — | `2000` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `15` |

```json
{
  "id": 34,
  "label": "Dragões",
  "icon": "Tipo: Dragão",
  "description": "",
  "pack": {
    "id": "pack_dragoes",
    "display_name": "Dragões",
    "required_account_level": 15,
    "price": 2000,
    "card_count": 5,
    "description": "",
    "collection": 34
  }
}
```

### Demônios (coleção 33)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Tipo: Corruptor"` |
| `pacote` | `"(sem pacote)"` | `"pack_demonios"` |
| `nome_do_pacote` | — | `"Demônios"` |
| `preco` | — | `2000` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `15` |

```json
{
  "id": 33,
  "label": "Demônios",
  "icon": "Tipo: Corruptor",
  "description": "",
  "pack": {
    "id": "pack_demonios",
    "display_name": "Demônios",
    "required_account_level": 15,
    "price": 2000,
    "card_count": 5,
    "description": "",
    "collection": 33
  }
}
```

### Celestiais (coleção 32)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Tendência: Leal"` |
| `pacote` | `"(sem pacote)"` | `"pack_celestiais"` |
| `nome_do_pacote` | — | `"Celestiais"` |
| `preco` | — | `2000` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `15` |

```json
{
  "id": 32,
  "label": "Celestiais",
  "icon": "Tendência: Leal",
  "description": "",
  "pack": {
    "id": "pack_celestiais",
    "display_name": "Celestiais",
    "required_account_level": 15,
    "price": 2000,
    "card_count": 5,
    "description": "",
    "collection": 32
  }
}
```

### Elementais (coleção 35)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Tipo: Elemental"` |
| `pacote` | `"(sem pacote)"` | `"pack_elementais"` |
| `nome_do_pacote` | — | `"Elementais"` |
| `preco` | — | `2000` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `15` |

```json
{
  "id": 35,
  "label": "Elementais",
  "icon": "Tipo: Elemental",
  "description": "",
  "pack": {
    "id": "pack_elementais",
    "display_name": "Elementais",
    "required_account_level": 15,
    "price": 2000,
    "card_count": 5,
    "description": "",
    "collection": 35
  }
}
```

### Feéricos (coleção 36)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Tipo: Fada"` |
| `pacote` | `"(sem pacote)"` | `"pack_feericos"` |
| `nome_do_pacote` | — | `"Feéricos"` |
| `preco` | — | `2000` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `15` |

```json
{
  "id": 36,
  "label": "Feéricos",
  "icon": "Tipo: Fada",
  "description": "",
  "pack": {
    "id": "pack_feericos",
    "display_name": "Feéricos",
    "required_account_level": 15,
    "price": 2000,
    "card_count": 5,
    "description": "",
    "collection": 36
  }
}
```

### Gigantes (coleção 37)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Tipo: Gigante"` |
| `pacote` | `"(sem pacote)"` | `"pack_gigantes"` |
| `nome_do_pacote` | — | `"Gigantes"` |
| `preco` | — | `2000` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `15` |

```json
{
  "id": 37,
  "label": "Gigantes",
  "icon": "Tipo: Gigante",
  "description": "",
  "pack": {
    "id": "pack_gigantes",
    "display_name": "Gigantes",
    "required_account_level": 15,
    "price": 2000,
    "card_count": 5,
    "description": "",
    "collection": 37
  }
}
```

### Aberrações (coleção 38)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Tipo: Aberração"` |
| `pacote` | `"(sem pacote)"` | `"pack_aberracoes"` |
| `nome_do_pacote` | — | `"Aberrações"` |
| `preco` | — | `2000` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `15` |

```json
{
  "id": 38,
  "label": "Aberrações",
  "icon": "Tipo: Aberração",
  "description": "",
  "pack": {
    "id": "pack_aberracoes",
    "display_name": "Aberrações",
    "required_account_level": 15,
    "price": 2000,
    "card_count": 5,
    "description": "",
    "collection": 38
  }
}
```

### Mortos-Vivos (coleção 39)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Tipo: Morto-Vivo"` |
| `pacote` | `"(sem pacote)"` | `"pack_mortos_vivos"` |
| `nome_do_pacote` | — | `"Mortos-Vivos"` |
| `preco` | — | `2000` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `15` |

```json
{
  "id": 39,
  "label": "Mortos-Vivos",
  "icon": "Tipo: Morto-Vivo",
  "description": "",
  "pack": {
    "id": "pack_mortos_vivos",
    "display_name": "Mortos-Vivos",
    "required_account_level": 15,
    "price": 2000,
    "card_count": 5,
    "description": "",
    "collection": 39
  }
}
```

### Bestas (coleção 40)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"Tipo: Besta"` |
| `pacote` | `"(sem pacote)"` | `"pack_bestas"` |
| `nome_do_pacote` | — | `"Bestas"` |
| `preco` | — | `2000` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `15` |

```json
{
  "id": 40,
  "label": "Bestas",
  "icon": "Tipo: Besta",
  "description": "",
  "pack": {
    "id": "pack_bestas",
    "display_name": "Bestas",
    "required_account_level": 15,
    "price": 2000,
    "card_count": 5,
    "description": "",
    "collection": 40
  }
}
```

### Animais (coleção 41)

| Campo | Antes | Depois |
|---|---|---|
| `icone` | `"(pelo nome)"` | `"mdi:mdiHorseVariant"` |
| `pacote` | `"(sem pacote)"` | `"pack_animais"` |
| `nome_do_pacote` | — | `"Animais"` |
| `preco` | — | `1500` |
| `cartas` | — | `5` |
| `nivel_de_conta` | — | `10` |

```json
{
  "id": 41,
  "label": "Animais",
  "icon": "mdi:mdiHorseVariant",
  "description": "",
  "pack": {
    "id": "pack_animais",
    "display_name": "Animais",
    "required_account_level": 10,
    "price": 1500,
    "card_count": 5,
    "description": "",
    "collection": 41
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
  "collections": {
    "0": {
      "id": 0,
      "label": "Criaturas",
      "icon": "Criatura",
      "description": "",
      "pack": {
        "id": "pack_criaturas",
        "display_name": "Criaturas",
        "required_account_level": 1,
        "price": 100,
        "card_count": 5
      }
    },
    "1": {
      "id": 1,
      "label": "Equipamentos",
      "icon": "Equipamento",
      "description": "Equipamentos de todo tipo.",
      "pack": {
        "id": "pack_equipment",
        "display_name": "Arsenal",
        "required_account_level": 3,
        "price": 250,
        "card_count": 5
      }
    },
    "2": {
      "id": 2,
      "label": "Magias",
      "icon": "Magia",
      "description": "",
      "pack": {
        "id": "pack_magias",
        "display_name": "Magias",
        "required_account_level": 3,
        "price": 250,
        "card_count": 5
      }
    },
    "3": {
      "id": 3,
      "label": "Cenários",
      "icon": "Cenário",
      "description": "",
      "pack": {
        "id": "pack_cenarios",
        "display_name": "Cenários",
        "required_account_level": 3,
        "price": 500,
        "card_count": 5
      }
    },
    "4": {
      "id": 4,
      "label": "Habilidades",
      "icon": "Habilidade",
      "description": "",
      "pack": {
        "id": "pack_habilidades",
        "display_name": "Habilidades",
        "required_account_level": 3,
        "price": 250,
        "card_count": 5
      }
    },
    "5": {
      "id": 5,
      "label": "Missões",
      "icon": "Missão",
      "description": "Missões para todo baralho.",
      "pack": {
        "id": "pack_quests",
        "display_name": "Missões",
        "required_account_level": 3,
        "price": 500,
        "card_count": 5
      }
    },
    "6": {
      "id": 6,
      "label": "Marcial",
      "icon": "",
      "description": "Criaturas, habilidades e armas de quem luta de perto.",
      "pack": {
        "id": "pack_martial",
        "display_name": "Marcial",
        "required_account_level": 5,
        "price": 250,
        "card_count": 5
      }
    },
    "7": {
      "id": 7,
      "label": "Especialista",
      "icon": "",
      "description": "Criaturas, habilidades e itens de especialistas.",
      "pack": {
        "id": "pack_specialist",
        "display_name": "Especialista",
        "required_account_level": 5,
        "price": 250,
        "card_count": 5
      }
    },
    "8": {
      "id": 8,
      "label": "Conjurador",
      "icon": "",
      "description": "Criaturas, habilidades e itens de conjuradores.",
      "pack": {
        "id": "pack_conjurer",
        "display_name": "Conjurador",
        "required_account_level": 5,
        "price": 250,
        "card_count": 5
      }
    },
    "9": {
      "id": 9,
      "label": "Guardião",
      "icon": "",
      "description": "Criaturas, habilidades e itens de guardiões.",
      "pack": {
        "id": "pack_guardian",
        "display_name": "Guardião",
        "required_account_level": 5,
        "price": 250,
        "card_count": 5
      }
    },
    "10": {
      "id": 10,
      "label": "Neutro",
      "icon": "",
      "description": "Criaturas, magias e cenários sem elemento.",
      "pack": {
        "id": "pack_neutral",
        "display_name": "Neutro",
        "required_account_level": 7,
        "price": 250,
        "card_count": 5
      }
    },
    "11": {
      "id": 11,
      "label": "Fogo",
      "icon": "",
      "description": "Tudo o que é de Fogo.",
      "pack": {
        "id": "pack_fire",
        "display_name": "Fogo",
        "required_account_level": 7,
        "price": 500,
        "card_count": 5
      }
    },
    "12": {
      "id": 12,
      "label": "Água",
      "icon": "",
      "description": "Tudo o que é de Água.",
      "pack": {
        "id": "pack_water",
        "display_name": "Água",
        "required_account_level": 7,
        "price": 500,
        "card_count": 5
      }
    },
    "13": {
      "id": 13,
      "label": "Terra",
      "icon": "",
      "description": "Tudo o que é de Terra.",
      "pack": {
        "id": "pack_earth",
        "display_name": "Terra",
        "required_account_level": 7,
        "price": 500,
        "card_count": 5
      }
    },
    "14": {
      "id": 14,
      "label": "Ar",
      "icon": "",
      "description": "Tudo o que é de Ar.",
      "pack": {
        "id": "pack_air",
        "display_name": "Ar",
        "required_account_level": 7,
        "price": 500,
        "card_count": 5
      }
    },
    "15": {
      "id": 15,
      "label": "Gelo",
      "icon": "",
      "description": "Tudo o que é de Gelo.",
      "pack": {
        "id": "pack_ice",
        "display_name": "Gelo",
        "required_account_level": 7,
        "price": 500,
        "card_count": 5
      }
    },
    "16": {
      "id": 16,
      "label": "Eletricidade",
      "icon": "",
      "description": "Tudo o que é de Eletricidade.",
      "pack": {
        "id": "pack_lightning",
        "display_name": "Eletricidade",
        "required_account_level": 7,
        "price": 500,
        "card_count": 5
      }
    },
    "17": {
      "id": 17,
      "label": "Luz",
      "icon": "",
      "description": "Tudo o que é de Luz.",
      "pack": {
        "id": "pack_light",
        "display_name": "Luz",
        "required_account_level": 7,
        "price": 750,
        "card_count": 5
      }
    },
    "18": {
      "id": 18,
      "label": "Trevas",
      "icon": "",
      "description": "Tudo o que é das Trevas.",
      "pack": {
        "id": "pack_dark",
        "display_name": "Trevas",
        "required_account_level": 7,
        "price": 750,
        "card_count": 5
      }
    },
    "19": {
      "id": 19,
      "label": "Arcano",
      "icon": "",
      "description": "Tudo o que é Arcano.",
      "pack": {
        "id": "pack_arcane",
        "display_name": "Arcano",
        "required_account_level": 7,
        "price": 750,
        "card_count": 5
      }
    },
    "20": {
      "id": 20,
      "label": "Psíquico",
      "icon": "",
      "description": "Tudo o que é Psíquico.",
      "pack": {
        "id": "pack_psychic",
        "display_name": "Psíquico",
        "required_account_level": 7,
        "price": 750,
        "card_count": 5
      }
    },
    "21": {
      "id": 21,
      "label": "Ácido",
      "icon": "",
      "description": "Tudo o que é de Ácido.",
      "pack": {
        "id": "pack_acid",
        "display_name": "Ácido",
        "required_account_level": 7,
        "price": 750,
        "card_count": 5
      }
    },
    "22": {
      "id": 22,
      "label": "Veneno",
      "icon": "",
      "description": "Tudo o que é de Veneno.",
      "pack": {
        "id": "pack_poison",
        "display_name": "Veneno",
        "required_account_level": 7,
        "price": 750,
        "card_count": 5
      }
    },
    "23": {
      "id": 23,
      "label": "Humanoides",
      "icon": "Tipo: Humanoide",
      "description": "",
      "pack": {
        "id": "pack_humanoides",
        "display_name": "Humanoides",
        "required_account_level": 10,
        "price": 1000,
        "card_count": 5
      }
    },
    "24": {
      "id": 24,
      "label": "Halflings",
      "icon": "mdi:mdiSmokingPipe",
      "description": "O povo pequeno e suas missões.",
      "pack": {
        "id": "pack_halflings",
        "display_name": "Halflings",
        "required_account_level": 10,
        "price": 1500,
        "card_count": 5
      },
      "iconPath": "M16 13C14.89 13 14 13.89 14 15V18H13C12 18 11 17.92 10.3 17.23L6.53 13.47C5.6 12.53 4.33 12 3 12H2V14H3C3.8 14 4.56 14.32 5.12 14.88L8.89 18.65C11.72 21.5 13 22 16 22H18C20.21 22 22 20.21 22 18V15C22 13.89 21.11 13 20 13H16M14 7.2H12.5C11.45 7.12 10.65 6.25 10.65 5.2C10.67 4.22 11.5 3.43 12.46 3.45L12.5 3.45V2C10.65 2 9.15 3.5 9.15 5.35S10.65 8.7 12.5 8.7H14C15.07 8.66 15.96 9.5 16 10.56C16 10.61 16 10.65 16 10.7V12H17.5V10.36C17.42 8.53 15.88 7.12 14.05 7.2L14 7.2M20 9.76V12H18.5V9.77L18.5 9.7C18.5 7.5 16.71 5.7 14.5 5.7V4.2H14.5C15.5 4.2 16.35 3.37 16.35 2.35C16.35 2.23 16.34 2.11 16.32 2H17.79C17.89 3 17.58 4 16.82 4.73H16.85C18.78 5.66 20 7.62 20 9.76Z"
    },
    "25": {
      "id": 25,
      "label": "Lagartos",
      "icon": "mdi:mdiSpear",
      "description": "Lagartos e suas missões.",
      "pack": {
        "id": "pack_lizardfolk",
        "display_name": "Povo-Lagarto",
        "required_account_level": 10,
        "price": 1500,
        "card_count": 5
      },
      "iconPath": "M16 9H16.41L3.41 22L2 20.59L15 7.59V9H16M16 4V8H20L22 2L16 4Z"
    },
    "26": {
      "id": 26,
      "label": "Goblins",
      "icon": "mdi:mdiBowArrow",
      "description": "Goblins e suas missões.",
      "pack": {
        "id": "pack_goblins",
        "display_name": "Goblins",
        "required_account_level": 10,
        "price": 1500,
        "card_count": 5
      },
      "iconPath": "M19.03 6.03L20 7L22 2L17 4L17.97 4.97L16.15 6.79C10.87 2.16 3.3 3.94 2.97 4L2 4.26L2.5 6.2L3.29 6L10.12 12.82L6.94 16H5L2 19L4 20L5 22L8 19V17.06L11.18 13.88L18 20.71L17.81 21.5L19.74 22L20 21.03C20.06 20.7 21.84 13.13 17.21 7.85L19.03 6.03M4.5 5.78C6.55 5.5 11.28 5.28 14.73 8.21L10.82 12.12L4.5 5.78M18.22 19.5L11.88 13.18L15.79 9.27C18.72 12.72 18.5 17.45 18.22 19.5Z"
    },
    "27": {
      "id": 27,
      "label": "Sagrado",
      "icon": "mdi:mdiFlare",
      "description": "",
      "pack": {
        "id": "pack_sagrado",
        "display_name": "Sagrado",
        "required_account_level": 10,
        "price": 1000,
        "card_count": 5
      },
      "iconPath": "M7,11H1V13H7V11M9.17,7.76L7.05,5.64L5.64,7.05L7.76,9.17L9.17,7.76M13,1H11V7H13V1M18.36,7.05L16.95,5.64L14.83,7.76L16.24,9.17L18.36,7.05M17,11V13H23V11H17M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M14.83,16.24L16.95,18.36L18.36,16.95L16.24,14.83L14.83,16.24M5.64,16.95L7.05,18.36L9.17,16.24L7.76,14.83L5.64,16.95M11,23H13V17H11V23Z"
    },
    "28": {
      "id": 28,
      "label": "Cavaleiros",
      "icon": "Defensor",
      "description": "",
      "pack": {
        "id": "pack_cavaleiros",
        "display_name": "Cavaleiros",
        "required_account_level": 10,
        "price": 1500,
        "card_count": 5
      }
    },
    "29": {
      "id": 29,
      "label": "Acólitos",
      "icon": "mdi:mdiBookCross",
      "description": "",
      "pack": {
        "id": "pack_acolitos",
        "display_name": "Acólitos",
        "required_account_level": 10,
        "price": 1500,
        "card_count": 5
      },
      "iconPath": "M5.81,2H7V9L9.5,7.5L12,9V2H18A2,2 0 0,1 20,4V20C20,21.05 19.05,22 18,22H6C4.95,22 4,21.05 4,20V4C4,3 4.83,2.09 5.81,2M13,10V13H10V15H13V20H15V15H18V13H15V10H13Z"
    },
    "30": {
      "id": 30,
      "label": "Elfos",
      "icon": "mdi:mdiPineTree",
      "description": "",
      "pack": {
        "id": "pack_elfos",
        "display_name": "Elfos",
        "required_account_level": 10,
        "price": 1500,
        "card_count": 5
      },
      "iconPath": "M10,21V18H3L8,13H5L10,8H7L12,3L17,8H14L19,13H16L21,18H14V21H10Z"
    },
    "31": {
      "id": 31,
      "label": "Merfolk",
      "icon": "mdi:mdiWaves",
      "description": "",
      "pack": {
        "id": "pack_merfolk",
        "display_name": "Merfolk",
        "required_account_level": 10,
        "price": 1500,
        "card_count": 5
      },
      "iconPath": "M20,12H22V14H20C18.62,14 17.26,13.65 16,13C13.5,14.3 10.5,14.3 8,13C6.74,13.65 5.37,14 4,14H2V12H4C5.39,12 6.78,11.53 8,10.67C10.44,12.38 13.56,12.38 16,10.67C17.22,11.53 18.61,12 20,12M20,6H22V8H20C18.62,8 17.26,7.65 16,7C13.5,8.3 10.5,8.3 8,7C6.74,7.65 5.37,8 4,8H2V6H4C5.39,6 6.78,5.53 8,4.67C10.44,6.38 13.56,6.38 16,4.67C17.22,5.53 18.61,6 20,6M20,18H22V20H20C18.62,20 17.26,19.65 16,19C13.5,20.3 10.5,20.3 8,19C6.74,19.65 5.37,20 4,20H2V18H4C5.39,18 6.78,17.53 8,16.67C10.44,18.38 13.56,18.38 16,16.67C17.22,17.53 18.61,18 20,18Z"
    },
    "32": {
      "id": 32,
      "label": "Celestiais",
      "icon": "Tendência: Leal",
      "description": "",
      "pack": {
        "id": "pack_celestiais",
        "display_name": "Celestiais",
        "required_account_level": 15,
        "price": 2000,
        "card_count": 5
      }
    },
    "33": {
      "id": 33,
      "label": "Demônios",
      "icon": "Tipo: Corruptor",
      "description": "",
      "pack": {
        "id": "pack_demonios",
        "display_name": "Demônios",
        "required_account_level": 15,
        "price": 2000,
        "card_count": 5
      }
    },
    "34": {
      "id": 34,
      "label": "Dragões",
      "icon": "Tipo: Dragão",
      "description": "",
      "pack": {
        "id": "pack_dragoes",
        "display_name": "Dragões",
        "required_account_level": 15,
        "price": 2000,
        "card_count": 5
      }
    },
    "35": {
      "id": 35,
      "label": "Elementais",
      "icon": "Tipo: Elemental",
      "description": "",
      "pack": {
        "id": "pack_elementais",
        "display_name": "Elementais",
        "required_account_level": 15,
        "price": 2000,
        "card_count": 5
      }
    },
    "36": {
      "id": 36,
      "label": "Feéricos",
      "icon": "Tipo: Fada",
      "description": "",
      "pack": {
        "id": "pack_feericos",
        "display_name": "Feéricos",
        "required_account_level": 15,
        "price": 2000,
        "card_count": 5
      }
    },
    "37": {
      "id": 37,
      "label": "Gigantes",
      "icon": "Tipo: Gigante",
      "description": "",
      "pack": {
        "id": "pack_gigantes",
        "display_name": "Gigantes",
        "required_account_level": 15,
        "price": 2000,
        "card_count": 5
      }
    },
    "38": {
      "id": 38,
      "label": "Aberrações",
      "icon": "Tipo: Aberração",
      "description": "",
      "pack": {
        "id": "pack_aberracoes",
        "display_name": "Aberrações",
        "required_account_level": 15,
        "price": 2000,
        "card_count": 5
      }
    },
    "39": {
      "id": 39,
      "label": "Mortos-Vivos",
      "icon": "Tipo: Morto-Vivo",
      "description": "",
      "pack": {
        "id": "pack_mortos_vivos",
        "display_name": "Mortos-Vivos",
        "required_account_level": 15,
        "price": 2000,
        "card_count": 5
      }
    },
    "40": {
      "id": 40,
      "label": "Bestas",
      "icon": "Tipo: Besta",
      "description": "",
      "pack": {
        "id": "pack_bestas",
        "display_name": "Bestas",
        "required_account_level": 15,
        "price": 2000,
        "card_count": 5
      }
    },
    "41": {
      "id": 41,
      "label": "Animais",
      "icon": "mdi:mdiHorseVariant",
      "description": "",
      "pack": {
        "id": "pack_animais",
        "display_name": "Animais",
        "required_account_level": 10,
        "price": 1500,
        "card_count": 5
      },
      "iconPath": "M20 8V16L17 17L13.91 11.5C13.65 11.04 12.92 11.27 13 11.81L14 21L4 17L5.15 8.94C5.64 5.53 8.56 3 12 3H20L18.42 5.37C19.36 5.88 20 6.86 20 8Z"
    }
  },
  "config": {},
  "animations": {},
  "effectAnimations": {
    "classEffects": {},
    "statuses": {}
  },
  "texts": {},
  "icons": {}
}
```

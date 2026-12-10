export default {
  id: 'equipamento',
  num: 6,
  title: 'Equipamento',
  subtitle: 'Créditos, armas, armaduras, ferramentas, veículos e itens especiais.',
  md: String.raw`
## Créditos

A moeda do jogo é o **crédito (cr)**. Ele representa dinheiro, favores e recursos que o herói consegue mobilizar. Os preços deste capítulo são valores de referência; o Mestre ajusta conforme o cenário.

### Créditos iniciais

Não existe kit inicial fixo. Todo herói, de qualquer Arquétipo, começa com **300 cr** e compra o que quiser deste capítulo. O que sobrar fica guardado. Um herói só usa com eficiência armas e armaduras cujo Treinamento tenha.

**Começando em nível alto.** Para heróis criados acima do 1º nível, some 100 cr por nível acima do 1º (até o 2º), 500 cr por nível (3º a 5º) e 2.500 cr por nível (6º em diante). O Mestre pode trocar parte desse valor por itens especiais.

:::widget creditos
:::

**Vender.** Equipamento usado em bom estado é vendido pela metade do preço. Itens especiais dependem de encontrar comprador.

:::widget carrinho
:::

## Armaduras

Cada categoria de proteção tem o seu Treinamento: armaduras leves pedem Proteção Leve, médias pedem Proteção Tática, pesadas pedem Proteção Pesada e escudos pedem Escudo. A coluna Tipo mostra a categoria e, entre parênteses, o Treinamento.

Vestir uma armadura sem o Treinamento dá Desvantagem em Testes de Parâmetro, Testes de Integridade e ataques que usem Potência ou Reflexos, e impede ativar poderes. A CA com armadura substitui a CA sem armadura; um escudo soma ao valor.

{tabela loja}
| Armadura | Tipo | CA | Potência | Furtividade | Peso | Preço |
|---|---|---|---|---|---|---|
| Uniforme acolchoado | Leve (Proteção Leve) | 11 + Ref | — | Desvantagem | 4 kg | 5 cr |
| Jaqueta de couro | Leve (Proteção Leve) | 11 + Ref | — | — | 5 kg | 10 cr |
| Jaqueta reforçada | Leve (Proteção Leve) | 12 + Ref | — | — | 6,5 kg | 45 cr |
| Gibão de couro grosso | Média (Proteção Tática) | 12 + Ref (máx. 2) | — | — | 6 kg | 10 cr |
| Colete tático | Média (Proteção Tática) | 13 + Ref (máx. 2) | — | — | 10 kg | 50 cr |
| Colete de escamas | Média (Proteção Tática) | 14 + Ref (máx. 2) | — | Desvantagem | 22 kg | 50 cr |
| Colete balístico | Média (Proteção Tática) | 14 + Ref (máx. 2) | — | — | 10 kg | 400 cr |
| Placas cerâmicas | Média (Proteção Tática) | 15 + Ref (máx. 2) | — | Desvantagem | 20 kg | 750 cr |
| Equipamento antimotim | Pesada (Proteção Pesada) | 14 | — | Desvantagem | 20 kg | 30 cr |
| Armadura de combate | Pesada (Proteção Pesada) | 16 | 13 | Desvantagem | 27 kg | 75 cr |
| Exoarmadura segmentada | Pesada (Proteção Pesada) | 17 | 15 | Desvantagem | 30 kg | 200 cr |
| Armadura de assalto | Pesada (Proteção Pesada) | 18 | 15 | Desvantagem | 32 kg | 1.500 cr |
| Escudo | Escudo (Escudo) | +2 | — | — | 3 kg | 10 cr |
| Escudo balístico | Escudo (Escudo) | +2 | — | — | 6 kg | 75 cr |

- **Potência.** Sem o valor indicado, o Deslocamento cai 3 m.
- **Escudo balístico.** Além do +2, dá meia cobertura contra Jogadas de Ataque à Distância vindas da frente.
- **Vestir e tirar.** Leve: 1 minuto. Média: 5 minutos. Pesada: 10 minutos para vestir e 5 para tirar. Escudo: 1 Ação.

## Armas

### Propriedades

:::grid
- **Acuidade.** Usa Potência ou Reflexos (à escolha) para ataque e dano.
- **Alcance.** Ataca a até 3 m em vez de 1,5 m.
- **Arremesso.** Pode ser arremessada, usando o mesmo Parâmetro da Jogada de Ataque Corpo a Corpo.
- **Carregador (N).** Dispara N vezes antes de precisar recarregar. Recarregar custa uma Ação (ou a interação livre do turno, se o herói tiver o Treinamento da arma).
- **Dispersão.** Contra um alvo a até 3 m, o dano ganha um dado extra.
- **Duas mãos.** Exige as duas mãos para atacar.
- **Leve.** Pode ser usada no combate com duas armas.
- **Munição.** Precisa de munição; disparar gasta uma. Recuperar metade das flechas e virotes após o combate leva 1 minuto. Balas não são recuperadas.
- **Pesada.** Exige o Treinamento Armamento Pesado. Criaturas Pequenas ou menores têm Desvantagem com ela.
- **Rajada.** Com uma Ação, gasta 10 disparos para cobrir um cubo de 3 m: cada criatura nele faz um Teste de Integridade (Reflexos) (CD 15) ou sofre o dano normal da arma.
- **Recarga.** Só dispara uma vez por Ação, Ação Rápida ou Reação, independentemente de ataques extras.
- **Versátil.** Pode ser usada com uma ou duas mãos; o dado entre parênteses é o dano com duas mãos.
- **Distância (x/y).** Alcance normal e longo em metros. Além do normal, Desvantagem; além do longo, impossível.
:::

### Treinamentos e perícias de armas

Cada tabela abaixo corresponde a um Treinamento ([Capítulo 3](#/arquetipos/visao-geral/treinamentos)). Sem o Treinamento da arma, a Jogada de Ataque tem Desvantagem.

| Treinamento | Cobre |
|---|---|
| **Armamento Leve** | armas simples sem a propriedade Pesada, corpo a corpo ou à distância |
| **Armamento Tático** | armas de combate sem a propriedade Pesada, corpo a corpo ou à distância |
| **Armamento Pesado** | qualquer arma com a propriedade Pesada, corpo a corpo ou à distância |

A perícia da Jogada de Ataque depende de como a arma é usada ([Capítulo 3](#/arquetipos/visao-geral/pericias-de-combate)): **Armas Brancas** para golpes corpo a corpo, **Atletismo** para arremessos, **Arquearia** para arcos, bestas, lançadores, fundas e zarabatanas, e **Armas de Fogo** para pistolas, revólveres, submetralhadoras, escopetas, fuzis, rifles e armas de choque. Golpes desarmados usam **Luta**.

### Armamento Leve

{tabela loja}
| Arma | Dano | Propriedades | Peso | Preço |
|---|---|---|---|---|
| Adaga | 1d4 de Dano Perfurante | Acuidade, leve, arremesso (6/18) | 0,5 kg | 2 cr |
| Azagaia | 1d6 de Dano Perfurante | Arremesso (9/36) | 1 kg | 1 cr |
| Bordão (bastão) | 1d6 de Dano de Concussão | Versátil (1d8) | 2 kg | 1 cr |
| Clava | 1d4 de Dano de Concussão | Leve | 1 kg | 1 cr |
| Foice curta | 1d4 de Dano Cortante | Leve | 1 kg | 1 cr |
| Lança | 1d6 de Dano Perfurante | Arremesso (6/18), versátil (1d8) | 1,5 kg | 1 cr |
| Maça | 1d6 de Dano de Concussão | — | 2 kg | 5 cr |
| Machadinha | 1d6 de Dano Cortante | Leve, arremesso (6/18) | 1 kg | 5 cr |
| Martelo leve | 1d4 de Dano de Concussão | Leve, arremesso (6/18) | 1 kg | 2 cr |
| Porrete pesado | 1d8 de Dano de Concussão | Duas mãos | 5 kg | 1 cr |
| Dardo | 1d4 de Dano Perfurante | Acuidade, arremesso (6/18) | 0,1 kg | 1 cr |
| Funda | 1d4 de Dano de Concussão | Munição (9/36) | — | 1 cr |
| Arco curto | 1d6 de Dano Perfurante | Munição (24/96), duas mãos | 1 kg | 25 cr |
| Lançador leve (besta leve) | 1d8 de Dano Perfurante | Munição (24/96), recarga, duas mãos | 2,5 kg | 25 cr |
| Zarabatana | 1 perfurante | Munição (7,5/30), recarga | 0,5 kg | 10 cr |
| Pistola | 1d8 de Dano Perfurante | Munição (15/45), carregador (12) | 1 kg | 150 cr |
| Arma de choque | 1d4 de Dano Elétrico | Munição (4,5/9), carregador (2). Um alvo atingido faz um Teste de Integridade (Resistência) (CD 12) ou não pode fazer Reações até o próximo turno dele | 0,5 kg | 50 cr |

### Armamento Tático

{tabela loja}
| Arma | Dano | Propriedades | Peso | Preço |
|---|---|---|---|---|
| Chicote | 1d4 de Dano Cortante | Acuidade, alcance | 1,5 kg | 2 cr |
| Cimitarra | 1d6 de Dano Cortante | Acuidade, leve | 1,5 kg | 25 cr |
| Espada curta | 1d6 de Dano Perfurante | Acuidade, leve | 1 kg | 10 cr |
| Espada longa | 1d8 de Dano Cortante | Versátil (1d10) | 1,5 kg | 15 cr |
| Lança de montaria | 1d12 de Dano Perfurante | Alcance; Desvantagem contra alvos a até 1,5 m; exige duas mãos fora de montaria | 3 kg | 10 cr |
| Maça-estrela | 1d8 de Dano Perfurante | — | 2 kg | 15 cr |
| Machado de batalha | 1d8 de Dano Cortante | Versátil (1d10) | 2 kg | 10 cr |
| Mangual | 1d8 de Dano de Concussão | — | 1 kg | 10 cr |
| Martelo de guerra | 1d8 de Dano de Concussão | Versátil (1d10) | 1 kg | 15 cr |
| Picareta de guerra | 1d8 de Dano Perfurante | — | 1 kg | 5 cr |
| Rapieira | 1d8 de Dano Perfurante | Acuidade | 1 kg | 25 cr |
| Tridente | 1d6 de Dano Perfurante | Arremesso (6/18), versátil (1d8) | 2 kg | 5 cr |
| Rede | — | Arremesso (1,5/4,5). Uma criatura Grande ou menor atingida fica impedida até se soltar (Teste de Parâmetro (Potência), CD 10, ou 5 de Dano Cortante na rede, CA 10) | 1,5 kg | 1 cr |
| Pistola leve (besta de mão) | 1d6 de Dano Perfurante | Munição (9/36), leve, recarga | 1,5 kg | 75 cr |
| Revólver pesado | 2d4 de Dano Perfurante | Munição (15/45), carregador (6) | 1,5 kg | 250 cr |
| Submetralhadora | 1d8 de Dano Perfurante | Munição (24/72), carregador (30), rajada | 2 kg | 400 cr |
| Escopeta | 2d6 de Dano Perfurante | Munição (9/27), carregador (6), dispersão, duas mãos | 3,5 kg | 300 cr |
| Fuzil de assalto | 1d10 de Dano Perfurante | Munição (30/90), carregador (30), rajada, duas mãos | 4 kg | 500 cr |

### Armamento Pesado

{tabela loja}
| Arma | Dano | Propriedades | Peso | Preço |
|---|---|---|---|---|
| Alabarda | 1d10 de Dano Cortante | Pesada, alcance, duas mãos | 3 kg | 20 cr |
| Espada grande | 2d6 de Dano Cortante | Pesada, duas mãos | 3 kg | 50 cr |
| Glaive | 1d10 de Dano Cortante | Pesada, alcance, duas mãos | 3 kg | 20 cr |
| Machado grande | 1d12 de Dano Cortante | Pesada, duas mãos | 3,5 kg | 30 cr |
| Malho | 2d6 de Dano de Concussão | Pesada, duas mãos | 5 kg | 10 cr |
| Arco longo | 1d8 de Dano Perfurante | Munição (45/180), pesada, duas mãos | 1 kg | 50 cr |
| Besta pesada | 1d10 de Dano Perfurante | Munição (30/120), pesada, recarga, duas mãos | 9 kg | 50 cr |
| Rifle de precisão | 2d8 de Dano Perfurante | Munição (60/240), carregador (5), pesada, recarga, duas mãos | 6 kg | 800 cr |

**Munição.** 20 flechas ou 20 virotes: 1 cr. 20 balas de funda: 1 cr. 10 dardos de zarabatana: 1 cr. 30 balas de pistola, revólver ou submetralhadora: 5 cr. 30 balas de fuzil ou 10 de rifle de precisão: 10 cr. 12 cartuchos de escopeta: 5 cr. Carga de arma de choque: 5 cr.

**Armas improvisadas.** Uma cadeira, uma garrafa, um cano: 1d4 do tipo que fizer sentido. Se lembrar uma arma da tabela, use as estatísticas dela.

## Ferramentas

Proficiência numa ferramenta soma o Bônus de Proficiência aos testes feitos com ela.

{tabela loja}
| Ferramenta | Uso | Peso | Preço |
|---|---|---|---|
| Instrumento musical | Tocar, compor, entreter | 1–5 kg | 30 cr |
| Kit de disfarce | Maquiagem, perucas, próteses e roupas para mudar a aparência | 1,5 kg | 25 cr |
| Kit de eletrônica | Consertar, montar e invadir aparelhos, câmeras e redes | 2 kg | 50 cr |
| Kit de fabricação | Construir e modificar armas, armaduras e dispositivos | 7 kg | 50 cr |
| Kit de falsificação | Documentos, crachás e assinaturas falsos | 2,5 kg | 15 cr |
| Kit de herbalismo | Identificar plantas, preparar remédios naturais e antídotos | 1,5 kg | 5 cr |
| Kit de investigação forense | Coletar e analisar digitais, fibras, sangue e balística | 2 kg | 40 cr |
| Kit de invasão | Abrir fechaduras, desativar alarmes e armadilhas | 0,5 kg | 25 cr |
| Kit de laboratório | Química, soros, explosivos simples e análises | 4 kg | 50 cr |
| Kit de montagem | Montar e desmontar estruturas, drones e veículos leves | 5 kg | 30 cr |
| Kit de ofício | Uma profissão manual: mecânica, ferraria, carpintaria, alvenaria e outras | 3–8 kg | 20 cr |
| Kit de primeiros socorros | 10 usos. Com uma Ação e um uso, estabiliza uma criatura com 0 PV sem teste | 1,5 kg | 5 cr |
| Kit de venenos | Preparar, identificar e aplicar venenos com segurança | 1 kg | 50 cr |

**Veículos.** Pilotar veículos terrestres, aquáticos e aéreos e fazer manobras arriscadas com eles não é uma ferramenta: exige o Treinamento Veículos ([Capítulo 3](#/arquetipos/visao-geral/treinamentos)).

## Equipamento geral

{tabela loja}
| Item | Preço |
|---|---|
| Algemas (CD 20 para escapar) | 2 cr |
| Binóculos | 20 cr |
| Celular | 50 cr |
| Corda de náilon (15 m) | 1 cr |
| Fones comunicadores (rádio, 3 km) | 40 cr |
| Ganchos e lançador de corda (30 m) | 50 cr |
| Kit de acampamento | 10 cr |
| Kit de exploração (mochila, corda, lanterna, rações para 5 dias, cantil) | 20 cr |
| Kit de escalada (Vantagem em Atletismo para escalar) | 25 cr |
| Foco de Poder (luvas, amuleto, bastão, dispositivo) | 10 cr |
| Granada de luz (Teste de Integridade (Resistência), CD 13, ou cego até o próximo turno, a até 3 m) | 30 cr |
| Lanterna tática (luz plena 9 m) | 5 cr |
| Máscara de gás (Vantagem contra gases) | 25 cr |
| Mochila | 2 cr |
| Notebook | 300 cr |
| Óculos de visão noturna (Visão Noturna 18 m) | 500 cr |
| Pé de cabra (Vantagem para forçar) | 2 cr |
| Ração para um dia | 1 cr |
| Roupas comuns | 2 cr |
| Uniforme heroico personalizado | 50 cr |
| Granada de fumaça (névoa de 6 m por 1 minuto) | 20 cr |
| Granada de fragmentação (esfera de 6 m, Teste de Integridade (Reflexos), CD 13, 3d6 de Dano Perfurante, metade no sucesso) | 100 cr |

## Veículos

| Veículo | CA | PV | Deslocamento | Passageiros | Preço |
|---|---|---|---|---|---|
| Moto | 14 | 30 | 30 m (até 160 km/h) | 1 + 1 | 2.000 cr |
| Carro | 13 | 50 | 30 m (até 180 km/h) | 1 + 4 | 8.000 cr |
| Van blindada | 15 | 90 | 24 m (até 140 km/h) | 2 + 8 | 40.000 cr |
| Lancha | 12 | 60 | 24 m (até 80 km/h) | 1 + 6 | 25.000 cr |
| Helicóptero | 13 | 80 | Voo 60 m (até 250 km/h) | 2 + 6 | 600.000 cr |

Em combate, um veículo age na iniciativa do piloto. Manobras arriscadas pedem Teste de Parâmetro (Reflexos); quem tem o Treinamento Veículos soma o Bônus de Proficiência. Um veículo a 0 PV para de funcionar; batidas causam 1d6 de Dano de Concussão a cada 15 km/h a quem estiver dentro (Teste de Integridade (Reflexos), CD 15, para metade).

## Estilo de vida e serviços

| Estilo de vida (por mês) | Preço |
|---|---|
| Precário | 6 cr |
| Modesto | 30 cr |
| Confortável | 60 cr |
| Rico | 120 cr |
| Luxuoso | 300 cr ou mais |

| Serviço | Preço |
|---|---|
| Táxi ou aplicativo (por trajeto) | 1 cr |
| Passagem aérea nacional | 50 cr |
| Passagem aérea internacional | 200 cr |
| Advogado (por dia) | 50 cr |
| Informante (por informação) | 10 a 100 cr |

## Itens especiais

Itens especiais têm propriedades extraordinárias: tecnologia de ponta, artefatos místicos, protótipos alienígenas. O herói os encontra em missões, recebe como recompensa ou os fabrica (como o Engenheiro Tecnológico).

- **Raridade e preço.** Comum: 50 a 100 cr. Incomum: 101 a 500 cr. Raro: 501 a 5.000 cr. Muito raro: 5.001 a 50.000 cr. Lendário: acima de 50.000 cr.
- **Vínculo.** Alguns itens exigem Vínculo para funcionar. Criar um Vínculo leva uma Pausa em contato com o item. Um herói mantém no máximo três Vínculos; romper um é uma decisão livre, ou acontece se o item ficar 24 horas a mais de 30 m dele.
- **Usos.** Itens com usos recuperam os usos indicados a cada amanhecer, salvo indicação. Itens consumíveis, como soros e granadas, acabam ao ser usados.

### Soros de cura

{tabela loja}
| Soro | Raridade | Cura | Preço |
|---|---|---|---|
| Soro de Cura | Comum | 2d4 + 2 PV | 50 cr |
| Soro de Cura maior | Incomum | 4d4 + 4 PV | 150 cr |
| Soro de Cura superior | Raro | 8d4 + 8 PV | 500 cr |
| Soro de Cura supremo | Muito raro | 10d4 + 20 PV | 1.350 cr |

Beber ou aplicar um soro custa uma Ação (ou uma Ação Rápida, para quem bebe o próprio).

### Itens Replicáveis

O Engenheiro Tecnológico pode fabricar estes itens com o Aprimoramento Replicar Item Especial, a partir do nível indicado. Outros heróis os encontram ou compram.

{tabela filtro}
| Item | Nível do Engenheiro | Vínculo | Efeito |
|---|---|---|---|
| Bolsa Dimensional | 1º | Não | Guarda até 250 kg (2 m³) num espaço extradimensional; pesa sempre 7 kg |
| Comunicador Tradutor | 1º | Não | Traduz em tempo real qualquer idioma falado ouvido pelo portador |
| Corda Inteligente | 1º | Não | 18 m; com uma Ação, amarra, desamarra ou se prende a um ponto a até 18 m |
| Garrafa Infinita | 1º | Não | Produz até 8 litros por dia de água, café, óleo ou outro líquido comum |
| Lanterna Reveladora | 1º | Não | Ilumina 9 m e torna visíveis criaturas e objetos invisíveis dentro do feixe |
| Óculos Noturnos | 1º | Não | Visão Noturna de 18 m |
| Escudo Refletor | 1º | Sim | +1 na CA além do bônus do escudo |
| Bracelete Defensor | 3º | Sim | +2 na CA para quem não usa armadura nem escudo |
| Botas Saltadoras | 3º | Sim | Salto triplicado e +3 m de Deslocamento |
| Capa Camaleônica | 3º | Sim | Vantagem em Furtividade; quem procura o portador tem Desvantagem em Percepção pela visão |
| Luvas Aderentes | 3º | Sim | Deslocamento de escalada igual ao Deslocamento |
| Máscara Respiratória | 3º | Não | Respira debaixo d'água e no vácuo; imune a gases inalados |
| Botas Aceleradoras | 5º | Sim | Com uma Ação Rápida, dobra o Deslocamento e Contra-ataques contra o portador têm Desvantagem, até 10 minutos por dia |
| Capacete Telepático | 5º | Sim | Ativa Ler Pensamentos (CD 13) à vontade, sem Teste de Sobrecarga |
| Cinto de Potência | 5º | Sim | Potência passa a 19 enquanto usado, se já não for maior |
| Anel de Amortecer Queda | 5º | Sim | O portador cai devagar (18 m por rodada) e não sofre dano de queda |
| Asas Mecânicas | 7º | Sim | Deslocamento de voo de 18 m, 1 hora por dia |
| Manto de Deslocamento | 7º | Sim | Ataques contra o portador têm Desvantagem, até ele sofrer dano; volta no início do próximo turno |
| Anel de Resistência | 7º | Sim | Resistência a um tipo de dano escolhido ao fabricar |
| Cinto de Potência Superior | 7º | Sim | Potência passa a 21 enquanto usado, se já não for maior |

### Outros itens especiais

| Item | Raridade | Vínculo | Efeito |
|---|---|---|---|
| Arma Aprimorada +1, +2 ou +3 | Incomum, raro, muito raro | Não | Bônus no ataque e no dano |
| Armadura Aprimorada +1, +2 ou +3 | Raro, muito raro, lendário | Não | Bônus na CA |
| Anel de Sobrecarga | Raro | Sim | Veja [Aprimoramentos do Engenheiro](#/arquetipos/engenheiro-tecnologico/aprimoramentos) (Capítulo 3) |
| Amuleto de Proteção | Raro | Sim | +1 na CA e em todos os Testes de Integridade |
| Bastão Amplificador +1, +2 ou +3 | Incomum, raro, muito raro | Sim | Bônus em Jogadas de Ataque de Poder e na CD de Poder |
| Traje de Voo | Muito raro | Sim | Deslocamento de voo de 18 m |
| Manto Escudo | Lendário | Sim | Resistência a Dano de ataques com armas e +2 em Testes de Integridade |
`
};

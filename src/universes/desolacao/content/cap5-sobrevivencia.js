export default {
  id: 'sobrevivencia',
  num: 5,
  title: 'Sobrevivência',
  subtitle: 'Fome, sede, sangue, sanidade e a Infecção que nunca para.',
  md: String.raw`
No mundo desolado, o que mata primeiro não são os Infectados: é a fome, a sede, o sangue perdido, a mente que quebra e a mordida que não dá sinais. Este capítulo reúne essas regras.

## Comida e Água

### Comida

Cada sobrevivente precisa comer todo dia. A quantidade depende do Porte Físico: 1 porção (Magro), 2 (Médio) ou 3 (Atlético e Robusto). Uma porção equivale a cerca de **500 g** de alimento. Após 24 horas sem a comida necessária, o sobrevivente sofre os efeitos de Fome e Sede.

### Água

Todo sobrevivente, de qualquer Porte, precisa beber 2 porções de água por dia (**1 L**). Uma garrafa de **500 ml** é metade da quantidade diária. No verão, o consumo dobra.

Água contaminada pede Teste de Resistência de Constituição CD 15; quem falha sofre Intoxicação Alimentar. Após 24 horas sem água, o sobrevivente sofre os efeitos de Fome e Sede.

### Fome e Sede

Após 24 horas sem comida ou sem água, o sobrevivente faz Teste de Resistência de Constituição CD 18; se falhar, ganha 1 nível de **Exaustão**. O teste se repete a cada novo dia de privação.

- Analgésicos, antibióticos, entorpecentes e estimulantes não curam a Fome e Sede, mas podem aliviar a **Exaustão**.
- Um **Descanso Longo** não remove a **Exaustão** causada por Fome e Sede enquanto o sobrevivente continuar sem comida ou água.
- Quem passa muito tempo comendo menos do que precisa pode mudar de Porte Físico, a critério do Mestre (um Atlético pode virar Magro, por exemplo).

### Intoxicação Alimentar

Comida ou água estragada, como carne crua, pede Teste de Resistência de Constituição CD 15. Quem falha fica **Intoxicado**: conta como Envenenado e tem Desvantagem em Jogadas de Ataque e testes de atributo.

- O efeito dura **4d6** horas, ou termina na hora com antibióticos.
- A cada hora, o Intoxicado faz Teste de Resistência de Constituição CD 10; se falhar, vomita, e a comida e a água consumidas no dia deixam de contar.

## Sangue

Todo sobrevivente tem **Pontos de Sangue**, conforme o Porte Físico: 10 (Magro), 12 (Médio), 14 (Atlético) ou 16 (Robusto).

### Sangramento

Um sobrevivente começa a **Sangrar** quando sofre um Acerto Crítico ou um dano que o deixe com menos da metade dos PV máximos. Enquanto Sangra, perde 1 Ponto de Sangue por rodada.

- O **Sangramento** para com Kit Médico, Kit de Primeiros Socorros, Atadura ou Torniquete.
- Os Pontos de Sangue voltam à razão de 1 por **Descanso Longo**, ou todos de uma vez com uma transfusão compatível.

### Choque Hipovolêmico

Com 4 Pontos de Sangue ou menos, o sobrevivente entra em Choque Hipovolêmico.

- A cada 10 minutos, faz Teste de Resistência de Constituição CD 15; se falhar, fica Paralisado.
- Com 0 Pontos de Sangue, fica Paralisado na hora. Quem está a 0 PV continua Sangrando, e morre se os Pontos de Sangue chegarem a 0.
- Após 10 minutos Paralisado sem atendimento médico, cai a 0 PV e começa os Testes contra a Morte.
- Um Kit Médico ou Kit de Primeiros Socorros estabiliza o sobrevivente, mas não devolve sangue.

### Transfusão

Uma transfusão compatível (veja a tabela de [Tipo Sanguíneo](#/criacao/tipo-sanguineo) no Cap. 2) devolve todos os Pontos de Sangue, encerra o Choque e **Recupera** 1 PV. Uma transfusão incompatível deixa o receptor com 0 PV e 2 falhas nos Testes contra a Morte.

## Sanidade

Cada sobrevivente tem **Pontos de Sanidade** iguais a 7 + modificador de Sabedoria (mínimo +1), até o máximo de 12.

### Perder Sanidade

Diante de uma cena intensa, violenta ou traumática, o Mestre pede um Teste de Resistência de Sabedoria: CD 13 para cenas perturbadoras, 15 para traumáticas e 18 para horror extremo (um Nêmesis, a morte de um aliado). Quem falha perde 1 ponto de **Sanidade** e sofre uma loucura:

| Sanidade restante | Efeito |
|---|---|
| Metade ou mais | Loucura de Curta Duração por **1d10** minutos |
| Abaixo da metade | Loucura de Longa Duração por **1d10** × 10 horas |
| 0 | **Insano**: ganha um defeito permanente da tabela de Loucura Indefinida |

### Recuperar Sanidade

Um Descanso Longo tranquilo com uma refeição devolve 1 ponto e conta como a fonte daquele descanso. Fora isso, uma noite tranquila num **Descanso Longo**, uma boa refeição, uma conversa, uma canção ou certos itens (chá, doces, cigarro, antidepressivos) podem devolver 1 ponto. Cada criatura recupera Sanidade de no máximo 1 fonte por **Descanso Longo**.

### Loucura de Curta Duração

{tabela rolavel}
| d100 | Efeito |
|---|---|
| 01–20 | Recolhe-se na própria mente e fica Paralisado. O efeito termina se sofrer qualquer dano. |
| 21–30 | Fica Incapacitado e passa o tempo gritando, rindo ou chorando. |
| 31–40 | Fica Amedrontado e usa a Ação e o Deslocamento a cada rodada para fugir da fonte do medo. |
| 41–50 | Começa a balbuciar e não consegue falar normalmente nem agir. |
| 51–60 | Usa a Ação a cada rodada para atacar a criatura mais próxima. |
| 61–70 | Tem alucinações vívidas e Desvantagem em testes de atributo. |
| 71–75 | Faz tudo o que mandam, desde que não seja obviamente autodestrutivo. |
| 76–80 | Sente vontade incontrolável de comer algo estranho, como terra, lodo ou vísceras. |
| 81–90 | Fica Atordoado. |
| 91–100 | Desmaia e fica Incapacitado. |

### Loucura de Longa Duração

{tabela rolavel}
| d100 | Efeito |
|---|---|
| 01–10 | Sente-se compelido a repetir uma atividade, como lavar as mãos, tocar objetos, rezar ou contar moedas. |
| 11–20 | Tem alucinações vívidas e Desvantagem em testes de atributo. |
| 21–30 | Sofre de paranoia extrema: Desvantagem em testes de Sabedoria e Carisma. |
| 31–40 | Fica Amedrontado enquanto vê a fonte ou está a menos de **18 m** dela, e usa o Deslocamento para se afastar até não vê-la. |
| 41–45 | Vive uma alucinação forte e acredita estar sob um efeito qualquer. |
| 46–55 | Cria vínculo com um "amuleto da sorte" (pessoa ou objeto) e tem Desvantagem em ataques, testes e Testes de Resistência a mais de **9 m** dele. |
| 56–65 | Fica Cego ou Surdo. |
| 66–75 | Sofre tremores e tiques: Desvantagem em ataques, testes e Testes de Resistência de Força ou Destreza. |
| 76–85 | Sofre amnésia parcial: sabe quem é, mas não reconhece ninguém nem lembra do que houve antes da loucura. |
| 86–90 | Sempre que sofre dano, faz Teste de Resistência de Sabedoria CD 15 ou fica confuso por 1 minuto. |
| 91–95 | Perde a capacidade de falar. |
| 96–100 | Desmaia e fica Incapacitado; nenhum solavanco ou dano o acorda. |

### Loucura Indefinida

Ao chegar a 0 de **Sanidade**, o sobrevivente fica **Insano**: tem Desvantagem em todas as rolagens, usa a Ação a cada rodada para atacar a criatura mais próxima e sofre **1d4** de dano psíquico extra sempre que sofre dano. Além disso, ganha um defeito permanente.

{tabela rolavel}
| d100 | Defeito |
|---|---|
| 01–15 | "Ficar bêbado me mantém são." |
| 16–25 | "Guardo tudo o que encontro." |
| 26–30 | "Tento me parecer com alguém que conheço: as roupas, os trejeitos e até o nome." |
| 31–35 | "Preciso distorcer a verdade ou mentir para ser interessante." |
| 36–45 | "Meu objetivo é a única coisa que importa; ignoro todo o resto." |
| 46–50 | "Não consigo me importar com o que acontece ao meu redor." |
| 51–55 | "Não suporto o jeito como as pessoas me julgam o tempo todo." |
| 56–70 | "Sou a pessoa mais inteligente, forte, rápida e bonita que conheço." |
| 71–80 | "Inimigos poderosos me caçam, e seus agentes estão por toda parte." |
| 81–85 | "Só confio em uma pessoa, e só eu consigo vê-la." |
| 86–95 | "Não consigo levar nada a sério; quanto pior a situação, mais engraçada." |
| 96–100 | "Descobri que gosto muito de matar pessoas." |

## Dependência e Estações

### Dependência

Quem usa Entorpecentes ou Cigarro 3 vezes em 7 dias faz Teste de Resistência de Constituição com CD 10 + número de usos na semana. Se falhar, fica dependente.

Um sobrevivente dependente que passa 7 dias sem consumir ganha 1 nível de **Exaustão** pela abstinência, até o máximo de 4 níveis por abstinência. A dependência só termina depois de 30 dias seguidos sem consumir.

### Estações

| Estação | Efeito |
|---|---|
| Verão | O consumo de água dobra. |
| Inverno | Cada noite sem abrigo pede Teste de Resistência de Constituição CD 10, +2 por noite seguida sem abrigo; se falhar, ganha 1 nível de **Exaustão**. |
| Seca | Os preços em Marcas dobram. |

Outono e primavera não têm efeito mecânico próprio; o Mestre pode usar os eventos do Cap. 9.

## Infecção

*"Não foi uma bomba. Não foi uma guerra. Foi algo muito pior."*

Não existe cura conhecida. Pesquisas no Hospital das Clínicas, no Instituto Butantã e na Base Anhanguera nunca conseguiram reverter a Infecção depois que ela avança. Na Cidadela, uns falam em vírus mutagênico, outros em doença neurodegenerativa, outros em arma biológica. O único consenso: uma vez dentro do corpo, ela nunca para.

### Contágio

A Infecção passa por contato com fluidos contaminados: sangue, saliva e mucosas. Pode sobreviver pouco tempo em superfícies úmidas, mas o risco real é o contato com Infectados: mordidas, arranhões, sangue infectado em feridas abertas e cadáveres manipulados sem proteção.

### Mordidas

A saliva dos Infectados tem alta carga viral. Outras formas de contato também transmitem: arranhão de Infectado com Acerto Crítico (CON CD 15), sangue infectado numa ferida aberta ou em quem está Sangrando (CD 13) e cadáver manipulado sem luvas (CD 10). Antisséptico aplicado em até 1 minuto após o contato evita o teste. Uma mordida só transmite a Infecção quando o Infectado obtém um Acerto Crítico. A vítima faz Teste de Resistência de Constituição CD 18; se falhar, fica **Infectado**.

### Incubação

Por **4d4** dias, o Infectado parece saudável e mantém a consciência. Os sinais possíveis são discretos: febre leve, calafrios, cansaço, dores musculares, falta de ar, perda de olfato ou paladar, dor de cabeça, sensibilidade à luz, confusão mental, insônia, alterações de humor, náuseas e pequenos sangramentos no nariz ou nos olhos.

- Durante a Incubação, o Infectado conta como Envenenado: Desvantagem em Jogadas de Ataque e testes de atributo.
- Antibióticos neutralizam esses efeitos, e cada dose adiciona **1d4** dias à Incubação, mas não impedem o avanço.
- Ao fim da Incubação, faz Teste de Resistência de Constituição CD 18; se falhar, avança para o Colapso Neurológico. Se passar, não está curado: a Incubação ganha mais 4d4 dias e o teste se repete ao fim deles.
- Quem morre durante a Incubação volta como Infectado, a menos que receba um Tiro na Cabeça.

### Colapso Neurológico

No Colapso, o sobrevivente perde o controle racional, fica agressivo e predatório, e deixa de reconhecer amigos e família. Ele passa a ser controlado pelo Mestre como um Infectado (ND ¼). O jogador cria um novo sobrevivente, e o Mestre pode trazê-lo de volta como Nêmesis. Os estágios seguintes estão no [Cap. 8](#/infectados).
`
}

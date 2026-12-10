export default {
  id: 'equipamento',
  num: 6,
  title: 'Equipamento e Economia',
  short: 'Equipamento',
  subtitle: 'Marcas e escambo, recursos, remédios, proteção, armas, munição e veículos.',
  md: String.raw`
Dinheiro perdeu o valor no colapso. Na Cidadela, tudo tem um preço em Marcas; fora dos Portões, vale o que mata a fome, a sede ou um Infectado. Este capítulo traz a economia e todos os itens do jogo; fabricar e montar itens está no [Cap. 10](#/oficina).

## Marcas

As **Marcas** (◘) nasceram como sistema militar improvisado da antiga Base Anhanguera, adaptado das trocas informais dos presídios. Os soldados precisavam controlar a distribuição de água, comida, remédios, munição, combustível e até vagas nos dormitórios. Os sobreviventes levaram o sistema para a Cidadela, onde tudo tem um valor médio em Marcas.

Na Cidadela, as Marcas são placas de alumínio reaproveitado, numeradas, com o símbolo ◘ e o selo do Comando: ◘1, ◘2, ◘5, ◘10, ◘20, ◘50 e ◘100.

### Dentro dos Portões

As Marcas nem sempre existem fisicamente. Comerciantes anotam dívidas em cadernos, facções dão crédito, acordos são feitos na palavra, e mercadorias valem direto o seu preço.

"Te arrumo munição por ◘30. Me paga quando voltar." "Ouvi dizer que a Guarda Cinzenta paga ◘20 por cabeça limpa fora do muro."

### Fora dos Portões

Longe da Cidadela, as Marcas quase não significam nada. Munição, água, comida, remédios e combustível valem muito mais, e o escambo domina.

"Não quero Marca nenhuma. Quero água, comida e gasolina."

### Inflação da Sobrevivência

Os preços da lista são referência; a sobrevivência decide o preço real.

| Evento | Efeito |
|---|---|
| Seca | Água e comida dobram de preço. |
| Infestação | Munição e remédios sobem muito. |
| Inverno | Roupas e combustível disparam. |

### O Valor da Vida

Com o tempo, as pessoas passaram a medir vidas em Marcas. "Aquele médico vale ◘3.000 fácil." "Gastaram ◘300 em munição para salvar uma criança. Não vale o custo." A humanidade começou a ser calculada, e talvez esse tenha sido o verdadeiro fim do mundo.

### Falsificação

Falsificar Marcas é um dos crimes mais graves dentro dos Portões: quando Marcas falsas circulam, a comida some, os comerciantes param de vender e facções entram em guerra. Uma única leva falsa pode matar mais gente que uma horda.

As Marcas oficiais são de alumínio prensado, com gravação manual, cortes laterais, peso exato, símbolo marcado a quente e código da região. Os Ferrugens do Portão Sul criaram testes químicos, magnéticos e térmicos para verificá-las.

| Falsificação | Descrição | Teste para detectar |
|---|---|---|
| Mortas | Metal barato pintado. Comuns entre refugiados. | Inteligência (Investigação) CD 10 |
| Sangradas | Marcas verdadeiras raspadas e remarcadas com valor maior. Comuns no mercado negro. | Inteligência (Investigação) CD 15 |
| Fantasmas | Cópias quase perfeitas de grupos especializados; circulam semanas antes de serem descobertas. | Inteligência (Investigação) CD 20 |

**Punição.** Na Cidadela, falsificadores têm as mãos marcadas com ferro quente. Reincidentes são presos, interrogados ou exilados para o Portão Exterior; casos extremos terminam em linchamento ou execução pública.

**A grande questão.** Nem todo falsificador é criminoso: há pais alimentando filhos, médicos sem recursos e refugiados abandonados. Bairros inteiros vivem disso, e muitos sabem e fingem não ver, porque uma Marca falsa ainda compra pão.

## Recursos Básicos

Uma porção de comida é cerca de **500 g**; uma porção de água, **500 ml**. Itens que recuperam **Sanidade** obedecem ao limite de 1 fonte por criatura a cada **Descanso Longo** (Cap. 5).

### Comida

| Item | ◘ | Porções | Efeito | Estraga em |
|---|---|---|---|---|
| Pães | 5 / 10 | 1 / 2 | — | **2d4** dias |
| Grãos e cereais | 10 / 100 / 200 / 500 | 1 / 10 / 20 / 50 | Precisam ser cozidos | — |
| Legumes | 10 / 40 / 80 / 200 | 1 / 4 / 8 / 20 | Precisam ser cozidos | **4d4** dias |
| Verduras | 10 / 40 / 80 / 200 | 1 / 4 / 8 / 20 | Precisam ser cozidas | **4d4** dias |
| Frutas | 10 / 40 / 80 / 200 | 1 / 5 / 10 / 25 | — | **4d4** dias |
| Fungos | 5 | 1 | — | — |
| Enlatado | 15 | 1 | **Recupera** 1 PV | — |
| Compota | 30 / 150 / 300 | 1 / 5 / 10 | Recupera 1 ponto de Sanidade | — |
| Carne seca | 20 | 1 | **Recupera** 1 PV | — |
| Ovo | 20 | 1 | **Recupera** 1 PV | **1d4** semanas |
| Queijo | 30 / 150 / 750 / 1.500 | 1 / 5 / 25 / 50 | **Recupera** **1d4** PV | **1d4** semanas (não maturado) |
| Carne | 50 / 500 / 2.500 / 12.500 | 1 / 10 / 50 / 250 | **Recupera** **2d4** PV; precisa ser preparada | **1d4** dias |
| Sal | 10 / 500 | — / 50 | Conserva alimentos por mais **2d4** semanas | — |
| Tempero | 10 / 150 | — / 15 | Num prato, recupera 1 ponto de Sanidade | — |
| Doce | 15 | 1 | Recupera 1 ponto de Sanidade | — |
| Salgadinho | 15 | 1 | Recupera 1 ponto de Sanidade | — |
| Ração animal | 10 / 50 / 100 / 200 | 5 / 10 / 20 (humanos) | Quem come perde 1 ponto de Sanidade | — |
| Provisões militares | 10 | 1 | **Recupera** 1 PV | — |
| Sopa | 20 | 1 | **Recupera** **1d4** PV e 1 ponto de Sanidade | — |
| Refeição completa | 50 | 1 | **Recupera** **2d4** PV e 1 ponto de Sanidade | — |
| Comida estragada | 2 | 1 | Teste de Resistência de Constituição CD 15 ou Intoxicação Alimentar | — |

### Água e bebidas

| Item | ◘ | Porções | Efeito |
|---|---|---|---|
| Garrafa de água (**500 ml** / **1 L**) | 10 / 20 | 1 / 2 | — |
| Galão de água (**5 / 10 / 20 L**) | 100 / 200 / 400 | 10 / 20 / 40 | — |
| Bebida (refrigerante, suco, vinho, cerveja) | 15 / 30 / 60 | 1 / 2 / 4 | Recupera 1 ponto de Sanidade |
| Leite | 50 / 250 / 500 | 1 / 5 / 10 | Conta como água e comida; **Recupera** **1d4** PV; estraga em **1d4** horas |
| Bebida estragada | 2 | 1 | Teste de Resistência de Constituição CD 15 ou Intoxicação Alimentar |

### Estimulantes

Aceleram o corpo e a mente, aliviando a **Exaustão** causada por sono ou Fome e Sede.

| Item | ◘ | Porções | Efeito (1 vez a cada **Descanso Curto**) |
|---|---|---|---|
| Energético | 15 / 30 / 60 | 1 / 2 / 4 | Conta como água; +5 na Iniciativa; remove 1 nível de **Exaustão** |
| Chá | 10 / 100 / 250 / 500 | 10 / 25 / 50 (pacote) | Com ½ porção de água: +5 em Percepção e 1 ponto de Sanidade |
| Café | 20 / 500 / 1.000 / 2.000 | 1 / 25 / 50 / 100 | Com ½ porção de água: +5 em Iniciativa e Percepção, remove 1 nível de **Exaustão** e recupera 1 ponto de Sanidade |

### Entorpecentes

Agem no sistema nervoso e podem causar Dependência (Cap. 5).

| Item | ◘ | Porções | Efeito |
|---|---|---|---|
| Cigarro (unidade / maço) | 10 / 200 | 1 / 20 | Recupera 2 pontos de Sanidade, 1 vez por **Descanso Longo** |
| Dose de entorpecente | 30 | 1 | **1d6** **Pontos de Vida Temporários** e Vantagem no próximo teste contra medo; causa Dependência |
| Álcool forte (garrafa) | 40 | 4 | Recupera 1 ponto de Sanidade; Desvantagem em Destreza por 1 hora; serve como antisséptico improvisado |

### Higiene

| Item | ◘ | Efeito |
|---|---|---|
| Sabão | 10 | Um banho com sabão dá Vantagem no próximo teste contra Intoxicação Alimentar e doenças |
| Kit de higiene | 30 | Escova, pasta e lâmina; 10 usos; Vantagem em Persuasão dentro dos Portões |
| Absorventes e fraldas | 15 | Itens de troca muito procurados nas comunidades |

## Recursos Médicos

Todo item médico usado em outra criatura pede um teste de Sabedoria (Medicina). Um uso é gasto mesmo se o teste falhar.

### Primeiros socorros

| Item | ◘ | Usos | Tempo | CD | Efeito |
|---|---|---|---|---|---|
| Kit Médico | 200 | 8 | 1 hora | 15 | Estável, **Recupera** **4d4+4** PV, para o **Sangramento**. Substitui torniquete, coagulante, curativo, atadura, analgésico, morfina, antisséptico e antibiótico. |
| Kit de Primeiros Socorros | 100 | 4 | 10 minutos | 15 | Estável, **Recupera** **2d4+2** PV, para o **Sangramento**. Substitui curativo, atadura, analgésico e antisséptico. |
| Atadura | 20 | 1 | **Ação** | 10 | **Recupera** **1d4+1** PV, para o **Sangramento**. |
| Curativo | 5 | 1 | **Ação** | 5 | **Recupera** 1 PV, para o **Sangramento** de cortes pequenos. |
| Torniquete | 30 | 1 | **Ação Bônus** | 10 | Para o **Sangramento** de um membro, sem recuperar PV. |
| Desfibrilador | 300 | 10 | **Ação** | 15 | Uso com a Vantagem Desfibrilar; sem ela, Vantagem para estabilizar. |

### Analgésicos e antidepressivos

| Item | ◘ | Doses | Efeito (1 vez a cada **Descanso Curto**) |
|---|---|---|---|
| Analgésicos | 15 / 150 / 300 | 1 / 10 / 20 | **1d4+4** **Pontos de Vida Temporários** e remove 1 nível de **Exaustão** |
| Morfina | 50 / 500 / 1.000 | 1 / 10 / 20 | **4d4+4** **Pontos de Vida Temporários** e remove 1 nível de **Exaustão** |
| Antidepressivos | 30 / 300 / 600 | 1 / 10 / 20 | Recupera 1 ponto de Sanidade, 1 vez por **Descanso Longo**; tomado por 7 dias seguidos, encerra uma Loucura de Longa Duração |

### Antibióticos

| Item | ◘ | Usos | Efeito |
|---|---|---|---|
| Antisséptico | 50 | 4 | Com uma **Ação**, aplicado logo após um arranhão ou contato com sangue infectado, neutraliza uma possível Infecção. |
| Antibióticos | 50 / 500 / 1.000 | 1 / 10 / 20 | Com uma **Ação**, neutraliza Envenenamento ou Intoxicação Alimentar. Num Infectado, neutraliza os efeitos da Incubação e adiciona **1d4** dias a ela, sem impedir o avanço. |

### Sangue

| Item | ◘ | Usos | Tempo | CD | Efeito |
|---|---|---|---|---|---|
| Bolsa de sangue | 400 | 1 | 1 hora | 18 | Transfusão: Estável, **Recupera** 1 PV e todos os Pontos de Sangue. Incompatível: 0 PV e 2 falhas nos Testes contra a Morte. |
| Kit de teste sanguíneo | 25 | 2 | **Ação** | 12 | Revela o tipo sanguíneo de uma criatura. |
| Coagulante | 50 | 4 | **Ação** | 15 | Para o **Sangramento**. |

## Proteção

Não há armaduras medievais: a proteção é a roupa que o sobrevivente veste e os acessórios que acumula. A roupa define a CA base e quanto da Destreza entra como Esquiva; cada acessório soma bônus. A CA final é roupa + Esquiva + acessórios.

### Roupas

| Roupa | CA | Esquiva (DES) | RD | Resistências |
|---|---|---|---|---|
| Roupas comuns, sociais, esportivas ou escuras | 10 | Total | — | — |
| Roupa reforçada, camuflada ou dólmã | 11 | Total | — | — |
| Roupas grossas | 12 | Total | — | Frio |
| Uniforme policial, de vigilante ou de paramédico | 12 | Máx. +2 | — | — |
| Macacão ou avental de couro | 12 | Máx. +2 | — | Cortante |
| Uniforme de trabalho | 13 | Máx. +2 | — | Frio, cortante |
| Uniforme tático | 14 | Máx. +2 | — | Frio |
| Uniforme militar | 14 | Máx. +2 | — | Frio |
| Uniforme de bombeiro | 16 | Máx. +2 | — | Frio, fogo |
| Traje antimotim | 17 | — | 5 | Frio |
| Traje antibombas | 17 | — | 10 | Frio, fogo |
| Armadura militar | 18 | — | 10 | Frio, concussão, cortante, perfurante |

### Acessórios

Cada acessório ocupa uma parte do corpo (cabeça, rosto, tronco, mãos, pés ou braço); só vale um por parte.

| Acessório | CA | RD | Bônus |
|---|---|---|---|
| Colete balístico | +2 | 5 | Resistência a dano de armas de fogo |
| Escudo (comum ou antimotim) | +2 | — | Ocupa uma mão |
| Capacete militar | +1 | 2 | +1 em Testes de Resistência de Constituição |
| Capacete antimotim | +1 | 5 | +1 em Testes de Resistência de Constituição |
| Capacete (obra, bombeiro ou moto) | +1 | 2 | +1 em Testes de Resistência de Constituição |
| Chapéu | +1 | — | +1 em Testes de Resistência de Constituição contra calor |
| Máscara de oxigênio | +1 | — | +1 em Testes de Resistência de Constituição; Resistência a veneno |
| Máscara de proteção, proteção facial ou óculos | +1 | — | +1 em Testes de Resistência de Constituição |
| Jaqueta ou colete | +1 | — | Resistência a frio (jaqueta) |
| Terno | +1 | — | +1 em Persuasão |
| Jaleco de medicina | +1 | — | +1 em Medicina |
| Jaleco de cientista | +1 | — | +1 em Ciências |
| Luvas de proteção ou militares | +1 | — | +1 em Atletismo (militares) |
| Luvas táticas | +1 | — | +1 em Armas Brancas |
| Luvas de luta | +1 | — | +1 em Briga |
| Luvas de atirador | +1 | — | +1 em Armas de Fogo |
| Luvas de trabalho, couro ou pesadas | +1 | — | +1 em Engenharia |
| Luvas de artesão | +1 | — | +1 em Artesanato |
| Luvas isolantes | +1 | — | Resistência a dano elétrico |
| Botas militares | +1 | — | +1 em Atletismo |
| Botas táticas | +1 | — | +1 em Furtividade |
| Botas de trabalho, pesadas ou isolantes | +1 | — | — |
| Botas com biqueira de aço | +2 | — | — |

## Armas de Fogo

As armas de fogo prontas estão no Arsenal, no fim desta seção. Cada uma é feita de um **Tipo** e de **componentes** (calibre, mecanismo, alimentação, cano, coronha e modificadores), e toda arma tem uma **categoria** (Civil, Policial, Militar ou Experimental), que mede o quanto ela é rara e controlada. Montar, modificar e calcular o preço de uma arma está no [Cap. 10](#/oficina).

### Lendo o Arsenal

| Coluna | O que significa |
|---|---|
| ◘ | Preço em Marcas, calculado pela fórmula de Valor das Armas (Cap. 10) |
| Categoria | Civil, Policial, Militar ou Experimental: onde a arma costuma ser achada e o quanto é controlada |
| Tipo | A estrutura base da arma; define a proficiência usada no ataque |
| Calibre | A munição que a arma dispara (veja Munição) |
| Dano | Dados do calibre + Perfuração. O bônus fixo é a Perfuração: além de somar no dano, ignora o mesmo tanto de RD do alvo. No Acerto Crítico, só os dados são multiplicados |
| Crítico | Ameaça / multiplicador. "19 / ×3" ameaça crítico com 19 ou 20 e rola os dados 3 vezes |
| Alcance | O primeiro número é o alcance normal; até o segundo, o ataque tem Desvantagem |
| Cap. | Capacidade: quantas munições a arma guarda carregada |
| Ruído / Peso / Tam. | Ruído de cada disparo (Cap. 1), peso relativo e Tamanho. Tamanho 2 ou menos usa uma mão; 3 ou mais exige as duas, ou os ataques têm Desvantagem. Tamanho 5 ou mais torna a arma Volumosa; Peso 6 ou mais, Pesada |
| Propriedades | As regras especiais da arma, descritas abaixo |

### Propriedades das armas

| Propriedade | Efeito |
|---|---|
| Ação Simples | Realiza um disparo único por Jogada de Ataque. |
| Ação Dupla | Permite realizar um Disparo Extra (1) com Desvantagem por Jogada de Ataque. |
| Semiautomática | Permite realizar um Disparo Extra (1) por Jogada de Ataque. |
| Automática | Permite realizar um Disparo Extra (2) por Jogada de Ataque e realizar as ações Rajada e Disparo de Cobertura. |
| Disparo Único | Requer uma Ação de Recarregar para realizar uma nova Jogada de Ataque. Cada cano guarda 1 munição. |
| Ferrolho | Requer uma **Ação Bônus** para acionar o ferrolho e realizar uma nova Jogada de Ataque. |
| Alavanca | Requer uma **Ação Bônus** para acionar a alavanca e realizar uma nova Jogada de Ataque. |
| Bombeamento | Requer uma **Ação Bônus** para liberar o cartucho e realizar uma nova Jogada de Ataque. |
| Confiável | Confiabilidade+: só emperra num 1 natural seguido de 1 num **1d6**. |
| Instável | Confiabilidade−: emperra num 1 ou 2 natural. |
| Cano Duplo | Pode disparar os dois canos num ataque: gasta 2 munições, ganha +1 dado de dano e Recuo+ nesse ataque. |
| Rajada | Com uma **Ação**, você faz um ataque com Desvantagem contra um alvo. A cada 2 munições extras gastas, o ataque ganha +1 dado de dano, até +3 dados (6 munições extras). |
| Disparo de Cobertura | Veja o Cap. 1. |
| Dispersão | Traço de toda Escopeta. Disparos à queima-roupa têm Vantagem e também atingem quem estiver a até **1,5 m** do alvo. |
| Antimaterial | Traço da munição Antimaterial. O disparo ignora meia cobertura, três quartos e cobertura total. |
| Apoio | A arma precisa estar montada num Bipé ou numa base, ou os ataques têm Desvantagem. |
| Recuo (N) | Os ataques do Disparo Extra e da Rajada têm −N na Jogada de Ataque. O primeiro disparo não sofre efeito. |
| Aquisição | +1 na Jogada de Ataque dentro do alcance normal (mira de ponto ou Laser). Não acumula. |
| Volumosa | Desvantagem em espaço fechado (corredor, veículo, porta) e contra alvos a até **1,5 m**. |
| Pesada | Desvantagem ao atirar depois de se deslocar no mesmo turno, a menos que a arma esteja apoiada (Bipé, base ou veículo). |
| Uma Mão / Duas Mãos | Consequência do Tamanho da arma (veja Lendo o Arsenal). |

**Disparo Extra.** Depois de usar a ação Atacar com a arma, você pode usar sua **Ação Bônus** para fazer 1 ataque adicional (Ação Dupla ou Semiautomática) ou 2 (Automática) com ela. Cada ataque gasta 1 munição.

**Recarga.** Revólveres e armas de carregador ou fita recarregam com uma **Ação** (a fita também gasta a **Ação Bônus**). Armas de alimentação tubular recarregam 2 cartuchos com uma **Ação Bônus** ou 4 com uma **Ação**, e aceitam recarga parcial.

### Porte

| Porte | Efeito |
|---|---|
| Coldre | Para armas de Tamanho 2 ou menor; sacar é interação livre. |
| Coldre Oculto | Para armas de Tamanho 1; a arma fica escondida sob a roupa. |
| Bandoleira | Para armas de Tamanho 3 ou maior; sacar e guardar são interação livre. |
| Sem porte | A arma fica na mochila; sacar custa uma **Ação**. |

### Emperrar

Uma arma de fogo emperra quando o d20 da Jogada de Ataque cai num 1 natural. Desemperrar custa uma **Ação**.

- **Confiabilidade−:** a arma emperra num 1 ou 2 natural.
- **Confiabilidade+:** a arma só emperra se, depois do 1 natural, você também tirar 1 num **1d6**.

Cada marco de dias sem manutenção, ou um combate na lama, na chuva ou na água, dá Confiabilidade− temporária à arma e −1 na Jogada de Ataque com ela. A Manutenção ([Cap. 10](#/oficina/montagem)) remove esse desgaste.

### Arsenal

Todas as armas têm as propriedades Munição e Recarregar, omitidas na tabela.

| Arma | ◘ | Categoria | Tipo | Calibre | Dano | Crítico | Alcance | Cap. | Ruído / Peso / Tam. | Propriedades |
|---|---|---|---|---|---|---|---|---|---|---|
| Revólver Pequeno | 200 | Civil | Revólver | .22 LR | **2d4** | 20 / ×3 | **9–18 m** | 6 | 1 / 2 / 2 | Ação Dupla, Recuo (1), Uma Mão, Confiável |
| Revólver Leve | 220 | Civil | Revólver | .32 S&W | **2d4** | 20 / ×3 | **12–24 m** | 6 | 2 / 2 / 2 | Ação Dupla, Uma Mão, Confiável |
| Pistola Compacta | 240 | Civil | Pistola | .380 ACP | **2d4** | 20 / ×2 | **12–33 m** | 7 | 3 / 2 / 2 | Semiautomática, Uma Mão |
| Pistola Pequena | 240 | Civil | Pistola | .22 LR | **2d4** | 20 / ×2 | **12–33 m** | 7 | 1 / 2 / 2 | Semiautomática, Recuo (1), Uma Mão |
| Carabina Leve | 250 | Civil | Fuzil de Atirador | .22 LR | **2d4+1** | 17 / ×2 | **33–105 m** | 8 | 2 / 3 / 3 | Ferrolho, Duas Mãos |
| Espingarda Leve | 330 | Civil | Escopeta | Calibre 20 | **2d8** | 18 / ×2 | **6–12 m** | 2 | 4 / 5 / 4 | Disparo Único, Cano Duplo, Duas Mãos, Dispersão |
| Revólver Tático | 330 | Policial | Revólver | .38 Special | **2d4** | 20 / ×3 | **12–24 m** | 6 | 3 / 2 / 2 | Ação Dupla, Uma Mão, Confiável |
| Espingarda Rural | 360 | Civil | Escopeta | Calibre 16 | **2d10** | 18 / ×2 | **6–12 m** | 4 | 4 / 4 / 4 | Bombeamento, Duas Mãos, Dispersão |
| Revólver Pesado | 450 | Policial | Revólver | .357 Magnum | **2d6+1** | 20 / ×3 | **12–24 m** | 6 | 4 / 2 / 2 | Ação Dupla, Recuo (2), Uma Mão, Confiável |
| Fuzil de Atirador Tático | 500 | Civil | Fuzil de Atirador | 9mm | **2d6+2** | 18 / ×2 | **45–140 m** | 8 | 4 / 3 / 3 | Semiautomática, Recuo (1), Duas Mãos |
| Pistola Tática | 500 | Policial | Pistola | 9mm | **2d6** | 20 / ×2 | **15–45 m** | 15 | 3 / 2 / 2 | Semiautomática, Recuo (1), Uma Mão |
| Pistola Pesada | 530 | Policial | Pistola | .40 S&W | **2d6+1** | 20 / ×2 | **15–45 m** | 10 | 3 / 2 / 2 | Semiautomática, Recuo (2), Uma Mão |
| Fuzil de Atirador Pesado | 560 | Policial | Fuzil de Atirador | .357 Magnum | **2d6+3** | 18 / ×2 | **45–140 m** | 8 | 5 / 3 / 3 | Alavanca, Duas Mãos |
| Escopeta de Cano Duplo | 600 | Policial | Escopeta | Calibre 12 | **2d12** | 18 / ×2 | **6–12 m** | 2 | 5 / 5 / 4 | Disparo Único, Cano Duplo, Duas Mãos, Dispersão |
| Escopeta Tática | 610 | Policial | Escopeta | Calibre 12 | **2d12** | 18 / ×2 | **6–12 m** | 7 | 5 / 4 / 4 | Bombeamento, Duas Mãos, Dispersão |
| Pistola Militar | 790 | Militar | Pistola | .45 ACP | **2d6** | 20 / ×2 | **15–45 m** | 10 | 2 / 2 / 2 | Semiautomática, Recuo (2), Uma Mão |
| Revólver Militar | 800 | Militar | Revólver | .44 Magnum | **2d6+2** | 20 / ×3 | **12–24 m** | 6 | 4 / 2 / 2 | Ação Dupla, Recuo (3), Uma Mão, Confiável |
| Rifle de Caça | 840 | Civil | Rifle de Precisão | .308 Win | **3d8+2** | 16 / ×3 | **75–600 m** | 10 | 5 / 5 / 5 | Ferrolho, Duas Mãos, Volumosa |
| Escopeta Militar | 1.040 | Militar | Escopeta | Calibre 12 | **2d12** | 18 / ×2 | **6–12 m** | 10 | 5 / 4 / 4 | Bombeamento, Duas Mãos, Dispersão |
| Rifle de Assalto Leve | 1.410 | Policial | Rifle de Assalto | 5,56×45mm | **2d8+2** | 19 / ×3 | **36–150 m** | 25 | 4 / 5 / 4 | Semiautomática, Recuo (1), Duas Mãos |
| Submetralhadora Leve | 1.440 | Policial | Submetralhadora | .45 ACP | **2d6+1** | 19 / ×3 | **18–54 m** | 20 | 2 / 3 / 3 | Automática, Rajada, Disparo de Cobertura, Recuo (2), Duas Mãos |
| Submetralhadora Tática | 1.500 | Policial | Submetralhadora | 9mm | **2d6+1** | 19 / ×3 | **18–54 m** | 30 | 3 / 4 / 3 | Automática, Rajada, Disparo de Cobertura, Recuo (1), Duas Mãos |
| Fuzil de Atirador Militar | 1.790 | Militar | Fuzil de Atirador | 7,62×51mm | **2d8+4** | 18 / ×2 | **57–174 m** | 8 | 5 / 3 / 3 | Semiautomática, Recuo (2), Duas Mãos |
| Rifle de Precisão Leve | 1.960 | Policial | Rifle de Precisão | 7,62×51mm | **3d8+4** | 17 / ×3 | **75–600 m** | 10 | 5 / 5 / 5 | Semiautomática, Recuo (2), Duas Mãos, Volumosa |
| Pistola Exótica | 2.090 | Experimental | Pistola | .50 AE | **2d10+2** | 20 / ×2 | **15–45 m** | 7 | 5 / 3 / 2 | Semiautomática, Recuo (3), Uma Mão, Antimaterial |
| Rifle de Precisão Militar | 2.470 | Militar | Rifle de Precisão | .338 Lapua | **3d10+3** | 17 / ×3 | **90–720 m** | 10 | 5 / 5 / 6 | Ferrolho, Duas Mãos, Volumosa |
| Escopeta Automática | 2.490 | Experimental | Escopeta | Calibre 12 | **2d12** | 18 / ×2 | **6–12 m** | 10 | 5 / 4 / 4 | Automática, Rajada, Disparo de Cobertura, Recuo (2), Duas Mãos, Dispersão |
| Submetralhadora Militar | 2.630 | Militar | Submetralhadora | .40 S&W | **2d6+2** | 19 / ×3 | **18–54 m** | 30 | 3 / 4 / 3 | Automática, Rajada, Disparo de Cobertura, Recuo (2), Duas Mãos |
| Submetralhadora Pesada | 2.830 | Militar | Submetralhadora | 5,7×28mm | **2d8+2** | 19 / ×3 | **18–54 m** | 50 | 3 / 4 / 3 | Automática, Rajada, Disparo de Cobertura, Duas Mãos |
| Rifle de Assalto Tático | 3.180 | Militar | Rifle de Assalto | 5,56×45mm | **2d8+2** | 19 / ×3 | **36–150 m** | 30 | 4 / 5 / 4 | Automática, Rajada, Disparo de Cobertura, Recuo (1), Duas Mãos |
| Rifle de Precisão Tático | 3.270 | Militar | Rifle de Precisão | 7,62×51mm | **3d8+4** | 17 / ×3 | **75–600 m** | 10 | 5 / 5 / 5 | Semiautomática, Recuo (2), Duas Mãos, Volumosa |
| Rifle de Assalto Militar | 3.350 | Militar | Rifle de Assalto | 7,62×51mm | **2d8+3** | 19 / ×3 | **36–150 m** | 30 | 5 / 5 / 4 | Automática, Rajada, Disparo de Cobertura, Recuo (2), Duas Mãos |
| Metralhadora Tática | 4.090 | Militar | Metralhadora | 5,56×45mm | **3d8+2** | 20 / ×2 | **36–114 m** | 100 | 5 / 6 / 5 | Automática, Rajada, Disparo de Cobertura, Recuo (1), Duas Mãos, Volumosa, Pesada, Instável |
| Metralhadora Militar | 4.260 | Militar | Metralhadora | 7,62×51mm | **3d8+3** | 20 / ×2 | **36–114 m** | 100 | 5 / 6 / 5 | Automática, Rajada, Disparo de Cobertura, Recuo (2), Duas Mãos, Volumosa, Pesada, Instável |
| Rifle de Precisão Pesado | 5.300 | Experimental | Rifle de Precisão | .50 BMG | **3d10+5** | 18 / ×3 | **90–720 m** | 10 | 5 / 7 / 6 | Semiautomática, Recuo (3), Duas Mãos, Volumosa, Pesada, Antimaterial, Apoio |
| Metralhadora Pesada | 6.830 | Experimental | Metralhadora | .50 BMG | **3d10+4** | 20 / ×2 | **45–135 m** | 100 | 5 / 8 / 6 | Automática, Rajada, Disparo de Cobertura, Recuo (3), Duas Mãos, Volumosa, Pesada, Antimaterial, Apoio, Instável |

## Armas Brancas, Munição, Explosivos e Equipamento

### Armas brancas

As armas brancas se dividem nas categorias de proficiência. Todas fazem Ruído 1. Montar ou modificar uma arma branca está no [Cap. 10](#/oficina/armas-brancas).

| Arma | ◘ | Categoria | Dano | Ameaça | Propriedades |
|---|---|---|---|---|---|
| Arma improvisada (cano, garrafa, cadeira) | — | Armas Improvisadas | **1d4** concussão ou cortante | 20 / ×2 | Uma Mão, Frágil |
| Soco inglês | 20 | Armas Improvisadas | **1d4** concussão ou cortante | 20 / ×2 | Leve, Uma Mão, Frágil |
| Canivete, estilete ou bisturi | 35 | Lâminas Leves | **1d4** cortante ou perfurante | 19 / ×2 | Leve, Uma Mão, Arremesso **6/18 m** |
| Faca de caça ou faca militar | 40 | Lâminas Leves | **1d6** cortante | 19 / ×2 | Leve, Uma Mão, Arremesso **6/18 m** |
| Facão | 40 | Lâminas Pesadas | **1d8** cortante | 19 / ×2 | Uma Mão |
| Cutelo | 40 | Lâminas Pesadas | **1d8** cortante | 19 / ×2 | Uma Mão |
| Katana | 255 | Lâminas Pesadas | **1d10** cortante | 19 / ×2 | Duas Mãos |
| Cassetete ou taco | 20 | Bastões Leves | **1d6** concussão | 20 / ×2 | Leve, Uma Mão, Resistente |
| Taco de beisebol | 30 | Bastões Pesados | **1d8** concussão | 20 / ×2 | Duas Mãos, Resistente |
| Machadinha, martelo ou chave inglesa | 30 | Ferramentas Leves | **1d6** cortante ou concussão | 20 / ×2 | Leve, Uma Mão, Resistente |
| Pé de cabra, chave de roda ou forcado | 40 | Ferramentas Pesadas | **1d8** concussão ou perfurante | 20 / ×2 | Uma Mão, Resistente, Abre portas e caixas |
| Marreta | 45 | Ferramentas Pesadas | **1d10** concussão | 20 / ×2 | Duas Mãos, Pesada, Resistente |
| Machado de bombeiro | 70 | Ferramentas Pesadas | **1d12** cortante | 20 / ×3 | Duas Mãos, Pesada, Resistente |
| Lança improvisada | — | Armas Modificadas | **1d6** perfurante | 20 / ×2 | Duas Mãos, Haste, Arremesso **6/18 m**, Frágil |
| Arco composto | 400 | Arcos | **1d8** perfurante | 20 / ×3 | Duas Mãos, alcance **45–180 m**, flecha recuperável em 1–3 no d6 |
| Besta | 500 | Bestas | **1d10** perfurante | 19 / ×2 | Duas Mãos, **Ação** para recarregar, alcance **30–120 m** |

| Propriedade | Efeito |
|---|---|
| Leve | Pode usar Destreza na Jogada de Ataque e lutar com uma arma em cada mão. |
| Uma Mão / Duas Mãos | Consequência do Tamanho: 2 ou menos usa uma mão; 3 ou mais exige as duas. |
| Haste | Alcança alvos a até **3 m**. |
| Pesada (corpo a corpo) | Exige Força 13; sem isso, os ataques têm Desvantagem. |
| Arremesso | Pode ser arremessada nas distâncias indicadas (normal/máxima). |
| Resistente | Confiabilidade+: só se danifica num 1 natural seguido de 1 num **1d6**. |
| Frágil | Confiabilidade−: se danifica num 1 ou 2 natural. |

**Durabilidade.** Num 1 natural na Jogada de Ataque, a arma branca fica **Danificada** (−1 no dano até a Manutenção). Uma arma improvisada **quebra**. Resistente e Frágil mudam essa faixa.

### Munição

A munição é controlada por calibre: cada arma só dispara o calibre dela (ou um intercambiável). O tipo de munição define a **Escassez**: onde ela aparece e quanto se acha num saque. Recarregar estojos está no [Cap. 10](#/oficina/recarga-de-municao).

| Munição | Escassez | Onde se encontra | Quantidade por saque |
|---|---|---|---|
| Leve | Comum | Casas, lojas de caça, delegacias de interior | **2d6** |
| Cartucho | Comum | Sítios, fazendas, lojas de caça | **2d4** |
| Média | Incomum | Delegacias, viaturas, empresas de segurança | **1d6** |
| Pesada | Rara | Quartéis, postos militares, clubes de tiro | **1d4** |
| Antimaterial | Muito Rara | Bases militares, veículos blindados | 1 |

- **Saque:** num local que não combina com o tipo de munição, o Mestre reduz o dado um passo (**2d6** → **1d6** → **1d4** → 1). O Mestre decide qual calibre do tipo foi encontrado, ou rola entre eles.

**Preço por calibre.** O preço de uma unidade de munição depende do calibre (a fórmula está no Cap. 10). Munições especiais (Sobrecarga, Perfurante, Competição, Subsônica e Balote) estão no Cap. 10.

| Calibre | Munição | ◘ por unidade |
|---|---|---|
| .22 LR | Leve | 1 |
| .32 S&W | Leve | 1 |
| .38 Special | Leve | 1 |
| .380 ACP | Leve | 1 |
| 9mm | Média | 3 |
| .45 ACP | Média | 3 |
| .40 S&W | Média | 5 |
| .357 Magnum | Média | 6 |
| .44 Magnum | Média | 7 |
| 5,7×28mm | Pesada | 4 |
| 5,56×45mm | Pesada | 6 |
| .308 Win | Pesada | 6 |
| 7,62×51mm | Pesada | 9 |
| .300 Win Mag | Pesada | 11 |
| .338 Lapua | Pesada | 12 |
| Calibre 20 | Cartucho | 3 |
| Calibre 16 | Cartucho | 5 |
| Calibre 12 | Cartucho | 8 |
| .50 AE | Antimaterial | 11 |
| .50 BMG (12,7×99mm) | Antimaterial | 16 |
| 14,5×114mm | Antimaterial | 17 |
| Flecha ou virote | — | 5 |

### Explosivos

Arremessar ou armar um explosivo usa Destreza (Explosivos). Todos fazem Ruído 5.

| Explosivo | ◘ | Efeito |
|---|---|---|
| Granada de fragmentação | 300 | Arremesso **18 m**; raio **6 m**; Teste de Resistência de Destreza CD 15 ou **4d6** perfurante (metade se passar). |
| Granada de gás lacrimogêneo | 150 | Nuvem de **6 m** por 1 minuto; Teste de Resistência de Constituição CD 13 ou Cego e com Desvantagem nos ataques enquanto estiver nela. Não afeta Infectados. |
| Coquetel molotov | 40 | Raio **1,5 m**; Teste de Resistência de Destreza ou **2d6** de fogo; a área queima até o fim do próximo turno. |
| Dinamite | 200 | Raio **3 m**; Teste de Resistência de Destreza CD 15 ou **3d6** concussão; destrói portas e paredes leves. |
| Sinalizador | 30 | Luz vermelha forte num raio de **18 m** por 1 minuto. |

### Ferramentas e equipamento

| Item | ◘ | Uso |
|---|---|---|
| Comunicador (rádio portátil) | 150 | Fala com outro comunicador a até **3 km**; a bateria dura 8 horas. |
| Lanterna | 30 | Luz forte em cone de **18 m**; pilhas para 8 horas. |
| Binóculos | 80 | Vantagem em Percepção para ver longe. |
| Bússola e mapa | 40 | Vantagem para se orientar. |
| Corda (**15 m**) | 30 | Escalar, amarrar, montar armadilhas. |
| Gazuas | 50 | 10 usos; abrir fechaduras com Prestidigitação. |
| Algemas | 40 | Prendem uma criatura Agarrada ou Incapacitada. |
| Kit de ferramentas | 100 | Necessário para reparos com Engenharia. |
| Ferramentas de Armeiro | 150 | Necessárias para montar, modificar e fazer manutenção em armas de fogo, e para recarregar munição. |
| Pederneira ou isqueiro | 15 / 20 | Acender fogo (isqueiro: 50 usos). |
| Filtro de água portátil | 120 | Torna potáveis **10 L** por dia. |
| Mochila | 40 | +**10 kg** na Capacidade de Carga. |

## Veículos e Combustível

### Veículos

Dirigir usa Destreza (Prestidigitação). Um veículo ligado faz Ruído 3; acelerando, Ruído 5.

| Veículo | ◘ | CA | PV | Deslocamento em combate | Tanque | Consumo | Atropelar |
|---|---|---|---|---|---|---|---|
| Moto | 4.000 | 12 | 20 | **30 m** | **12 L** | **1 L** a cada 30 km | **2d6** |
| Carro | 8.000 | 13 | 50 | **30 m** | **45 L** | **1 L** a cada 10 km | **4d6** |
| Caminhonete | 12.000 | 14 | 70 | **30 m** | **70 L** | **1 L** a cada 6 km | **6d6** |
| Cavalo | 2.500 | 10 | 19 | **18 m** | — | 1 porção de comida e **10 L** de água por dia | — |

Um veículo a 0 PV para de funcionar e só volta com reparo (Engenharia CD 15 e kit de ferramentas).

### Combustível

| Item | ◘ | Uso |
|---|---|---|
| Gasolina | 60 por litro | Veículos e geradores; estraga em 6 meses sem estabilizante. |
| Diesel | 50 por litro | Caminhonetes e geradores. |
| Álcool | 40 por litro | Veículos flex, fogo e antisséptico improvisado. |
| Bateria de carro | 150 | Dá partida e alimenta cercas e rádios. |
`
}

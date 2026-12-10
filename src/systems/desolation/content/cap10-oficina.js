export default {
  id: 'oficina',
  num: 10,
  title: 'Oficina',
  short: 'Oficina',
  subtitle: 'Fabricar itens com sucata, montar e modificar armas de fogo, recarregar munição e calcular o valor de uma arma.',
  md: String.raw`
O que não se encontra, se fabrica. Este capítulo reúne as regras para transformar materiais em itens, montar e modificar armas de fogo peça por peça, recarregar munição e calcular quanto vale uma arma. Os itens prontos, com preços e efeitos, estão no [Cap. 6](#/equipamento); as receitas das Vantagens de Arquétipo (Cap. 3) seguem as próprias regras e não usam este capítulo.

## Fabricação

Qualquer sobrevivente pode tentar fabricar um item simples a partir de materiais. Quem tem a perícia certa e as ferramentas adequadas faz mais rápido e erra menos.

### Como fabricar

1. **Escolha o item e a perícia.** A perícia depende do que está sendo feito (veja a tabela abaixo).
2. **Separe os materiais.** O valor dos materiais, em Marcas, é igual a metade do preço do item no Cap. 6. Os materiais podem ser comprados, trocados ou desmontados de outros objetos.
3. **Faça o teste.** A complexidade do item define a CD e o tempo de trabalho. Sem as ferramentas adequadas, o teste tem **Desvantagem**.
4. **Veja o resultado.** Com sucesso, o item fica pronto. Com falha, o tempo é perdido e metade dos materiais se perde; a outra metade pode ser usada numa nova tentativa.

### Perícias de fabricação

| Perícia | Atributo | O que fabrica | Exemplos |
|---|---|---|---|
| Artesanato | SAB | Objetos manuais feitos de matéria-prima: armas brancas simples, roupas, recipientes, armadilhas | Lança improvisada, mochila de lona, protetor de couro |
| Engenharia | INT | Estruturas e mecanismos: barricadas, consertos, peças móveis, veículos | Porta reforçada, gerador consertado, bomba d'água |
| Ciências | INT | Produtos químicos: combustíveis, explosivos simples, ácidos, conservantes | Coquetel molotov, sabão, álcool para lamparina |
| Medicina | SAB | Remédios e material médico | Atadura estéril, soro caseiro, pomada |
| Armas de Fogo | DES | Montagem, modificação e manutenção de armas de fogo; recarga de munição | Veja Montagem e Recarga de Munição |

### Complexidade

| Complexidade | CD | Tempo | Descrição | Exemplos |
|---|---|---|---|---|
| Simples | 10 | 1 hora | Uma peça só, sem partes móveis; o erro aparece na hora | Faca de sucata, tocha, atadura, lança |
| Médio | 15 | 4 horas | Várias peças encaixadas, ou um item que precisa de medida exata | Arco, mochila, armadilha de laço, barricada |
| Complexo | 20 | 1 dia | Mecanismos, misturas perigosas ou itens que precisam funcionar sob pressão | Besta, gerador consertado, explosivo |

- **Artesanato Improvisado** (Cap. 4): Vantagem nos testes para fabricar armas e ferramentas básicas e o dobro de itens produzidos.

### Materiais

Materiais são medidos em unidades. Como referência, uma unidade é o quanto cabe numa mão cheia ou num braço: um punhado de pregos, um lençol, uma tábua, um cano. Combustível é medido em litros, e Medicamentos em doses.

#### Sucata

| Material | Marcas | O Que É | Onde Se Encontra | Usado Em |
|---|---|---|---|---|
| {i:trash-can-outline} **Sucata** | ◘5 | Restos de metal fino e miúdo: pregos, parafusos, latas, arames e ferro-velho | Casas, oficinas, lixões, ferros-velhos, carros abandonados | Armadilhas, consertos, Peças Improvisadas, pregos e arame farpado em armas brancas |

#### Recicláveis

| Material | Marcas | O Que É | Onde Se Encontra | Usado Em |
|---|---|---|---|---|
| {i:newspaper-variant-outline} **Papel** | ◘2 | Jornais, revistas, papelão, cadernos e livros | Casas, escolas, bibliotecas, escritórios | Isolamento, acendedores, bucha de cartucho, mapas e anotações |
| {i:basket} **Plástico** | ◘3 | Recipientes, embalagens, potes, sacolas e canos de PVC | Mercados, casas, lixões, obras | Recipientes de água, filtros, cabos leves, silenciador de garrafa PET |
| {i:glass-fragile} **Vidro** | ◘3 | Janelas, telas, garrafas, frascos e copos | Casas, carros, bares, farmácias | Coquetel molotov, frascos de remédios e químicos, cacos para armadilhas |
| {i:screw-flat-top} **Metal** | ◘15 | Alumínio, aço, ferro, latão, zinco e chumbo em peças grossas | Obras, fábricas, veículos, encanamento | Lâminas e cabeças de armas brancas, reforços, chumbo para projéteis |

#### Natural

| Material | Marcas | O Que É | Onde Se Encontra | Usado Em |
|---|---|---|---|---|
| {i:pine-tree} **Madeira** | ◘5 | Tábuas, compensados, sarrafos e móveis | Móveis, cercas, obras, matas | Cabos e hastes, arcos, coronhas, barricadas, lenha |
| {i:wheel-barrow} **Pedra** | ◘3 | Areia, brita, granito, cimento e tijolos | Obras, ruínas, pedreiras, rios | Barricadas, muros, fornos, pedra de afiar, Maça de concreto |
| {i:fireplace} **Carvão** | ◘3 | Carvão vegetal e mineral | Churrasqueiras, carvoarias, fornos, restos de fogueira | Forja (Acabamento Temperado), filtros de água, pólvora negra, combustível de fogão |
| {i:bone} **Ossos** | ◘2 | Ossos, chifres, cascos e dentes de animais | Caça, abatedouros, fazendas, açougues | Pontas, anzóis, agulhas, ferramentas primitivas |

#### Processada

| Material | Marcas | O Que É | Onde Se Encontra | Usado Em |
|---|---|---|---|---|
| {i:invoice} **Tecido** | ◘5 | Roupas, toalhas, lençóis, lonas e veludo | Casas, hotéis, lojas, barracas | Roupas, ataduras, mochilas, pavios, Empunhadura de Fita |
| {i:script-outline} **Couro** | ◘10 | Pele animal, corino e couro sintético | Sofás, sapatos, jaquetas, curtumes, caça | Empunhadura de Couro, coldres, bandoleiras, proteções |
| {i:jump-rope} **Cordas** | ◘5 | Cordas, barbantes, linhas de nylon e sisal | Lojas de ferragens, barcos, fazendas, academias | Arcos, armadilhas, amarrações, redes |
| {i:shaker-outline} **Conservantes** | ◘10 | Sal, açúcar, vinagre e salitre | Mercados, cozinhas, fazendas, depósitos | Conserva e Charque, salmoura, pólvora negra |
| {i:candle} **Gordura** | ◘4 | Sebo, gordura animal, banha e óleo de cozinha usado | Açougues, cozinhas, restaurantes, caça | Sabão, velas, impermeabilização de couro e lona |

#### Especial

| Material | Marcas | O Que É | Onde Se Encontra | Usado Em |
|---|---|---|---|---|
| {i:square-opacity} **Borracha** | ◘8 | Látex, borracha sintética, silicone e mangueiras | Garagens, hospitais, lojas de ferragens | Vedações, estilingues, empunhaduras, mangueiras de destilação |
| {i:radio} **Eletrônicos** | ◘20 | Rádios, circuitos, fios, peças e eletrodomésticos | Casas, lojas, carros, escritórios | Rádios, alarmes, lanternas, cercas elétricas, Laser, Mira Térmica |
| {i:radioactive-circle-outline} **Químicos** | ◘20 | Insumos industriais, produtos de limpeza, ácidos e fertilizantes | Mercados, fazendas, fábricas, laboratórios | Explosivos, conservantes, Acabamento Cromado, receitas químicas |
| {i:medication} **Medicamentos** | ◘15 a 50 por dose | Analgésicos, anti-inflamatórios, antibióticos, antifúngicos e antidepressivos | Farmácias, hospitais, ambulâncias, clínicas | Remédios do Cap. 6 e receitas médicas |
| {i:needle} **Material Hospitalar** | ◘15 | Seringas, gazes, soro, bisturis, luvas e esparadrapo | Hospitais, clínicas, ambulâncias, farmácias | Kits médicos, ataduras estéreis, cirurgias de campo |
| {i:battery-charging-high} **Energia** | ◘30 | Painéis solares, geradores pequenos, pilhas e células | Casas, lojas, telhados, depósitos | Lanternas, rádios, cercas elétricas, Mira Térmica |
| {i:binoculars} **Óptica** | ◘15 | Lentes, binóculos, câmeras e óculos | Lojas, casas, delegacias, ruínas de shoppings | Miras, lunetas, lupas, sinalização com espelho |
| {i:sticker-outline} **Adesivos** | ◘10 | Fita isolante, fita adesiva, cola e resina | Lojas de ferragens, escritórios, oficinas, obras | Empunhadura de Fita, consertos rápidos, Peças Improvisadas |

#### Automóveis

| Material | Marcas | O Que É | Onde Se Encontra | Usado Em |
|---|---|---|---|---|
| {i:gas-station} **Combustível** | ◘40 a 60 por litro | Gás, gasolina, querosene, diesel, álcool e etanol | Postos, veículos, garagens, fazendas | Veículos, geradores, Motor de armas brancas, coquetel molotov, lamparinas |
| {i:oil} **Graxa** | ◘8 | Óleo de motor, graxa e fluido de freio | Oficinas, postos, garagens, veículos | Manutenção de armas e veículos, lubrificação de mecanismos |
| {i:engine-outline} **Peças Mecânicas** | ◘20 | Velas, correias, filtros, bombas, alternadores e motores de arranque | Oficinas, ferros-velhos, carros abandonados | Reparo de veículos e geradores, Motor de armas brancas |
| {i:tire} **Pneus** | ◘15 | Pneus, câmaras de ar e borracha de pneu | Borracharias, postos, carros abandonados | Reparo de veículos, solas, barricadas, estilingues |
| {i:car-battery} **Baterias** | ◘50 | Baterias automotivas usadas ou com pouca carga | Carros, caminhões, motos, oficinas | Partida de veículos, cercas elétricas, rádios, Cerca Elétrica |
| {i:car-door} **Lataria** | ◘10 | Portas, capôs, para-choques e chapas de carroceria | Ferros-velhos, carros abandonados, oficinas | Blindagem de veículos, barricadas, escudos improvisados |

#### Armamento

| Material | Marcas | O Que É | Onde Se Encontra | Usado Em |
|---|---|---|---|---|
| {i:bullet} **Estojos** | ◘1 | Estojos vazios de munição e cartuchos de escopeta | Locais de tiroteio, delegacias, clubes de tiro, quartéis | Recarga de Munição |
| {i:circle-small} **Espoletas** | ◘2 | Espoletas para recarga de munição | Lojas de caça, clubes de tiro, delegacias | Recarga de Munição |
| {i:ammunition} **Projéteis** | ◘1 | Projéteis de chumbo, chumbo de caça e balotes | Lojas de caça, clubes de tiro, chumbo derretido | Recarga de Munição, munição Balote |
| {i:dots-hexagon} **Pólvora** | ◘10 | Pólvora negra e pólvora sem fumaça; também se extrai de fogos de artifício | Lojas de caça, lojas de fogos, pedreiras, quartéis | Recarga de Munição, explosivos, sinalizadores |
| {i:pistol} **Peças de Arma** | ◘25 | Gatilhos, ferrolhos, canos, alimentações, coronhas e molas | Delegacias, lojas de caça, armas quebradas, quartéis | Montagem e Manutenção de armas de fogo |
| {i:crosshairs} **Acessórios** | ◘30 | Miras, empunhaduras, bipés, lanternas táticas e quebra-chamas | Delegacias, quartéis, lojas de caça, viaturas | Modificadores de armas de fogo (Mira, Boca e Acoplamentos) |
| {i:knife} **Lâminas** | ◘15 | Lâminas de faca, facões, pontas de lança e fios de aço | Cozinhas, açougues, lojas de caça, quartéis | Cabeças de armas brancas, Lâmina-Tática, Lâmina na ponta |
| {i:bomb} **Explosivos** | ◘40 | Dinamite velha, detonadores, granadas desmontadas e cargas de demolição | Pedreiras, obras, quartéis, paióis | Explosivos do Cap. 6, armadilhas, Lança-granadas |


## Armas de Fogo

Toda arma de fogo é montada a partir de um **Tipo**, que define a estrutura base, e de **componentes** que alteram essa base. Os componentes base são Calibre, Mecanismo, Alimentação, Cano e Coronha. Os modificadores são Mira, Boca e Acoplamentos. Toda arma também tem uma **categoria** (Civil, Policial, Militar ou Experimental), que mede o quanto ela é rara e controlada. As armas prontas estão no Arsenal (Cap. 6).

### Montando uma arma passo a passo

| Passo | Componente | O que define | Escolha |
|---|---|---|---|
| 1 | Tipo | Alcance, número de dados de dano, Ameaça, Crítico, Precisão, Perfuração, Ruído, Peso, Tamanho e Confiabilidade base, e a configuração padrão | 1 entre 8 Tipos |
| 2 | Calibre | Dado de dano, tipo de munição e propriedades | 1, permitido para o Tipo |
| 3 | Mecanismo | Como a arma dispara e quantos disparos faz por Jogada de Ataque | 1, permitido para o Tipo |
| 4 | Alimentação | Capacidade e tempo de recarga | 1, compatível com o Mecanismo |
| 5 | Cano | Alcance, Perfuração, Peso e Tamanho | 1 |
| 6 | Coronha | Recuo, Precisão, Peso e Tamanho | 1 |
| 7 | Modificadores | Ajustes finos: mira, boca e acoplamentos | Até 1 Mira, 1 Boca e 2 Acoplamentos |
| 8 | Valor e categoria | Preço em Marcas | Fórmula do Valor das Armas |

Some todas as propriedades dos componentes, aplique os limites (veja Propriedades) e anote os valores finais da arma.

### Tipos

:::tiposdearma
:::

- **Alcance:** o primeiro número é o alcance normal; até o segundo, o ataque tem Desvantagem.
- **Dano:** **Dados × dado do calibre + Perfuração total**. A Perfuração total soma a do Tipo, a do calibre e a dos componentes, com máximo de +5; por exemplo, uma pistola 9mm causa **2d6**. No Acerto Crítico, só os dados são multiplicados; a Perfuração é somada uma vez.
- **Ameaça e Crítico:** toda arma parte de Ameaça 20, e a Ameaça final é **20 − Precisão**: com Precisão +2, a arma ameaça crítico com 18, 19 ou 20 no d20; o Crítico é quantas vezes os dados são rolados no Acerto Crítico (Cap. 1). Contra Infectados, o Acerto Crítico é um Tiro na Cabeça.
- **Precisão:** mede onde o tiro cai. Cada ponto de Precisão reduz a Ameaça em 1, ampliando a margem de crítico. A Precisão base de cada Tipo define a margem dele; os Tipos curtos ficam em 0 e ganham Precisão com mira de aumento, Ação Simples, Ferrolho, Bipé e outros componentes. A arma não dá bônus na Jogada de Ataque: acertar depende do sobrevivente.
- **Perfuração:** vem da energia do projétil, dada pelo calibre e pelo comprimento do cano. Cada ponto soma 1 ao dano e ignora 1 ponto de RD do alvo. Na Escopeta fica em 0, porque o chumbo perde energia rápido.
- **Ruído:** quanto barulho cada disparo faz, na escala do Cap. 1.
- **Peso:** o peso relativo da arma: uma pistola pesa 2, um rifle de precisão 5, uma metralhadora pesada 8. Com Peso 6 ou mais, a arma é Pesada (Cap. 6).
- **Tamanho:** uma arma de Tamanho 2 ou menor pode ser usada com uma mão. De Tamanho 3 ou maior, exige as duas mãos, ou os ataques têm Desvantagem. Com Tamanho 5 ou mais, a arma é Volumosa (Cap. 6).
- **Confiabilidade:** +1 significa que a arma só emperra num 1 natural seguido de 1 num **1d6** (propriedade Confiável). −1 significa que ela emperra num 1 ou 2 natural (propriedade Instável).

### Configuração padrão

Quando uma arma não indica um componente, ela usa o padrão do seu Tipo.

| Tipo | Mecanismo | Alimentação | Capacidade | Cano | Coronha |
|---|---|---|---|---|---|
| Escopeta | Bombeamento | Tubular | 6 | Simples | Padrão |
| Revólver | Ação Dupla | Tambor | 6 | Simples | Sem coronha |
| Pistola | Semiautomática | Carregador Pequeno | 8 | Simples | Sem coronha |
| Submetralhadora | Automática | Carregador Grande | 30 | Simples | Padrão |
| Metralhadora | Automática | Fita | 100 | Simples | Padrão |
| Rifle de Assalto | Automática | Carregador Grande | 30 | Simples | Padrão |
| Fuzil de Atirador | Semiautomática | Carregador Pequeno | 8 | Simples | Padrão |
| Rifle de Precisão | Ferrolho | Carregador Pequeno | 8 | Simples | Padrão |

### Propriedades

Os componentes alteram a base por meio de propriedades. O sinal indica a direção do valor, não se ele é bom ou ruim: Recuo+ é pior, Perfuração+ é melhor. Cada sinal vale 1 passo; um sinal dobrado (++ ou −−) vale 2.

| Propriedade | Altera | Exemplo |
|---|---|---|
| Recuo | Ataques extras | Uma submetralhadora com Recuo+ tem −1 nos ataques do Disparo Extra e da Rajada |
| Perfuração | {i:sword} Dano e RD | Um revólver **2d6** com Perfuração++ causa **2d6+2** e ignora 2 de RD |
| {i:bow-arrow} **Alcance** | {i:bow-arrow} Alcance | Uma pistola de **15–45 m** com Alcance+ passa a **18–57 m** |
| {i:crosshairs-gps} **Precisão** | Ameaça | Ferrolho e Coronha Tática somam +2 de Precisão: um fuzil de Ameaça 19 passa a critar com 17 a 20 |
| Estrondo | Ruído | Um rifle de Ruído 4 com Estrondo+ passa a Ruído 5 |
| {i:weight-kilogram} **Peso** | {i:weight-kilogram} Peso | Um carregador grande soma +1 de Peso |
| {i:arrow-top-right-bottom-left} **Tamanho** | {i:arrow-top-right-bottom-left} Tamanho | Um cano curto pode deixar uma arma de Tamanho 3 usável com uma mão |
| {i:counter} **Capacidade** | {i:counter} Capacidade | Um tambor de 6 com Capacidade− fica com 4 |
| Confiabilidade | {i:alert-octagon-outline} Chance de emperrar | Peças Improvisadas dão Confiabilidade− (veja Emperrar, Cap. 6) |

- **Estrondo, Peso e Tamanho:** cada passo vale ±1 no valor que alteram.
- **Perfuração:** cada ponto soma 1 ao dano e ignora 1 ponto de RD do alvo.
- **Precisão:** cada ponto reduz a Ameaça em 1.
- **Recuo:** cada passo positivo dá −1 na Jogada de Ataque do Disparo Extra e da Rajada, onde o cano já subiu; o primeiro disparo não sofre efeito. Recuo negativo não dá bônus.
- **Alcance:** cada passo vale ±25% nos dois valores, arredondado em múltiplos de **3 m**.
- **Capacidade:** cada passo vale ±25%, arredondando para baixo (mínimo 1).

**Limites.**

- Cada componente dá no máximo ±2 numa propriedade, e a soma final de cada propriedade na arma fica entre −5 e +5. Capacidade e Confiabilidade vão no máximo a +2.
- Uma peça que faria alguma propriedade passar do limite não pode ser instalada.
- Toda arma pode chegar ao limite com modificações; as do Arsenal só chegam a ele com modificações e acoplamentos, exceto as de .50 BMG.
- A Perfuração do Tipo soma com a do calibre e a dos componentes, mas o total vai no máximo a +5.
- A Precisão do Tipo soma com a dos componentes; o total vai no máximo a +5. Precisão 0 é a precisão padrão.
- Como a Precisão vai no máximo a +5, a Ameaça fica sempre entre 15 e 20.
- O Ruído de uma arma de fogo fica entre 1 e 5. O Peso e o Tamanho são no mínimo 1.

### Calibres

O calibre define o dado de dano, as propriedades e o tipo de munição. A munição é controlada por calibre: a arma só dispara o calibre dela ou um intercambiável. O tipo de munição define a Escassez (Cap. 6).

| Calibre | Munição | Escassez | Dado | Propriedades | Tipos de arma | ◘ por unidade |
|---|---|---|---|---|---|---|
| .22 LR | Leve | Comum | **1d4** | Estrondo−−, Alcance−, Perfuração− | Pistola, Revólver, Fuzil de Atirador | 1 |
| .32 S&W | Leve | Comum | **1d4** | Estrondo−, Recuo− | Revólver | 1 |
| .38 Special | Leve | Comum | **1d4** | Recuo− | Revólver | 1 |
| .380 ACP | Leve | Comum | **1d4** | Recuo−, Alcance− | Pistola, Submetralhadora | 1 |
| 9mm | Média | Incomum | **1d6** | — | Pistola, Submetralhadora, Fuzil de Atirador | 3 |
| .40 S&W | Média | Incomum | **1d6** | Recuo+, Perfuração+ | Pistola, Submetralhadora | 5 |
| .45 ACP | Média | Incomum | **1d6** | Recuo+, Estrondo− | Pistola, Submetralhadora | 3 |
| .357 Magnum | Média | Incomum | **1d6** | Recuo+, Perfuração+, Estrondo+ | Revólver, Fuzil de Atirador | 6 |
| .44 Magnum | Média | Incomum | **1d6** | Recuo++, Perfuração++, Estrondo+, Precisão− | Revólver, Fuzil de Atirador | 7 |
| 5,7×28mm | Pesada | Rara | **1d8** | Recuo−, Perfuração+ | Pistola, Submetralhadora | 4 |
| 5,56×45mm | Pesada | Rara | **1d8** | Perfuração+, Alcance+ | Rifle de Assalto, Metralhadora, Fuzil de Atirador | 6 |
| 7,62×51mm | Pesada | Rara | **1d8** | Recuo+, Perfuração++, Alcance+, Estrondo+ | Rifle de Assalto, Metralhadora, Fuzil de Atirador, Rifle de Precisão | 9 |
| .308 Win | Pesada | Rara | **1d8** | Recuo+, Alcance+ | Fuzil de Atirador, Rifle de Precisão | 6 |
| .300 Win Mag | Pesada | Rara | **1d10** | Recuo++, Perfuração+, Alcance++, Estrondo+, Precisão−, Tamanho+ | Fuzil de Atirador, Rifle de Precisão | 11 |
| .338 Lapua | Pesada | Rara | **1d10** | Recuo++, Perfuração+, Alcance++, Estrondo++, Precisão−, Tamanho+ | Rifle de Precisão | 12 |
| Calibre 20 | Cartucho | Comum | **1d8** | Recuo− | Escopeta | 3 |
| Calibre 16 | Cartucho | Comum | **1d10** | — | Escopeta | 5 |
| Calibre 12 | Cartucho | Comum | **1d12** | Recuo+, Estrondo+ | Escopeta | 8 |
| .50 AE | Antimaterial | Muito Rara | **1d10** | Recuo++, Perfuração++, Estrondo++, Peso+, Capacidade−, Precisão− | Pistola | 11 |
| .50 BMG (12,7×99mm) | Antimaterial | Muito Rara | **1d10** | Recuo++, Perfuração+++, Alcance++, Estrondo++, Peso++, Precisão−, Tamanho+ | Rifle de Precisão, Metralhadora | 16 |
| 14,5×114mm | Antimaterial | Muito Rara | **1d12** | Recuo++, Perfuração+++, Alcance++, Estrondo++, Peso++, Precisão−, Tamanho+ | Só montada ou em veículo | 17 |

**Calibres intercambiáveis.**

- Um revólver .357 Magnum também dispara .38 Special.
- Armas de .308 Win e de 7,62×51mm aceitam as duas munições.

### Mecanismo

O mecanismo define como a arma dispara e quantos disparos ela faz por Jogada de Ataque.

| Mecanismo | Propriedades | Tipos | Efeito |
|---|---|---|---|
| Disparo Único | — | Escopeta, Fuzil de Atirador, Rifle de Precisão | Requer uma Ação de Recarregar para realizar uma nova Jogada de Ataque |
| Ferrolho | Precisão+ | Fuzil de Atirador, Rifle de Precisão | Requer uma **Ação Bônus** para acionar o ferrolho e realizar uma nova Jogada de Ataque |
| Alavanca | — | Escopeta, Fuzil de Atirador | Requer uma **Ação Bônus** para acionar a alavanca e realizar uma nova Jogada de Ataque |
| Bombeamento | — | Escopeta | Requer uma **Ação Bônus** para liberar o cartucho e realizar uma nova Jogada de Ataque |
| Ação Simples | Precisão+ | Revólver, Pistola | Realiza um disparo único por Jogada de Ataque |
| Ação Dupla | — | Revólver, Pistola | Permite realizar um Disparo Extra (1) com Desvantagem por Jogada de Ataque |
| Semiautomática | — | Pistola, Submetralhadora, Rifle de Assalto, Fuzil de Atirador, Rifle de Precisão, Escopeta | Permite realizar um Disparo Extra (1) por Jogada de Ataque |
| Automática | — | Pistola (só Experimental), Submetralhadora, Rifle de Assalto, Metralhadora, Escopeta (só Experimental) | Permite realizar um Disparo Extra (2) por Jogada de Ataque e realizar as ações Rajada e Disparo de Cobertura |

Disparo Extra, Rajada e Disparo de Cobertura estão descritos no Cap. 6 e no Cap. 1.

### Alimentação

| Alimentação | Capacidade | Recarga | Mecanismos compatíveis | Tipos | Propriedades |
|---|---|---|---|---|---|
| Câmara | 1 por cano | **Ação Bônus** recarrega até 2 | Disparo Único, Ferrolho | Escopeta, Fuzil de Atirador, Rifle de Precisão | — |
| Tambor | 6 | **Ação** | Ação Simples, Ação Dupla (revólveres) | Revólver | — |
| Tubular | 6 | **Ação Bônus**: 2 cartuchos; **Ação**: 4 cartuchos. Aceita recarga parcial | Bombeamento, Alavanca | Escopeta, Fuzil de Atirador | — |
| Carregador Pequeno | 8 | **Ação** | Disparo Único, Ferrolho, Ação Simples, Ação Dupla, Semiautomática | Pistola, Fuzil de Atirador, Rifle de Precisão | — |
| Carregador Médio | 15 | **Ação** | Semiautomática, Automática | Pistola, Submetralhadora | — |
| Carregador Grande | 30 | **Ação** | Semiautomática, Automática | Submetralhadora, Rifle de Assalto | Peso+ |
| Fita | 100 | **Ação** e **Ação Bônus** | Automática | Metralhadora | Peso+ |

- **Capacidade:** a capacidade de cada arma pronta pode variar pela propriedade Capacidade.
- **Recarga parcial:** só a Alimentação Tubular aceita munições soltas no meio do pente; as demais trocam o carregador ou o tambor inteiro.

### Cano

| Cano | Propriedades | Requisito | Descrição |
|---|---|---|---|
| Simples | — | — | O cano original de fábrica |
| Duplo | Peso+; Câmara com 2 | Exige Disparo Único | Dois canos lado a lado. Pode disparar os dois num ataque: gasta 2 munições, ganha +1 dado de dano e Recuo+ nesse ataque |
| Curto | Alcance−−, Tamanho−, Peso− | — | Cano serrado ou de fábrica curto; fácil de esconder e de manejar em corredores |
| Pesado | Precisão+, Peso+ | — | Cano grosso que não esquenta nem vibra; mais preciso em sequência |
| Estendido | Alcance+, Perfuração+, Tamanho+ | — | Cano longo que dá mais velocidade ao projétil |

### Coronha

Para Pistola e Revólver, a ausência de coronha é o padrão e não dá modificador.

| Coronha | Propriedades | Descrição |
|---|---|---|
| Sem coronha | Peso−, Tamanho−, Recuo++, Precisão− | Só o punho; leve, mas difícil de controlar numa arma longa |
| Padrão (fixa) | — | A coronha original de fábrica |
| Leve | Peso−, Recuo+ | Esqueleto de metal ou coronha dobrável |
| Tática (ajustável) | Precisão+, Peso+ | Ajustável ao corpo do atirador, com apoio de rosto |
| Pesada | Recuo−−, Peso+, Precisão+ | Madeira maciça ou reforço de metal; permite coronhada (**1d6** concussão) |
| Bullpup | Tamanho−, Precisão− | O mecanismo fica atrás do gatilho, encurtando a arma sem encurtar o cano |

### Modificadores

A arma aceita 1 Mira, 1 Boca, até 2 Acoplamentos (1 inferior: empunhaduras, bipé, lâmina, motosserra, lança-granadas; 1 lateral: laser, lanterna), 1 Munição, 1 Carregador e 1 Acabamento.

| Mira | Efeito | Melhor uso |
|---|---|---|
| Mira de Ferro | — | A alça e a massa de fábrica |
| Mira Reflexiva | Aquisição | Combate a curta distância |
| Mira Holográfica | Precisão+; Aquisição | Combate a curta e média distância |
| Mira Prismática | Precisão+, Alcance+ | Rifles de assalto e fuzis em campo aberto |
| Mira Telescópica | Precisão++, Alcance++, Peso+, Recuo−, Tamanho+; Desvantagem contra alvos a até **9 m** | Atiradores de elite e caça a longa distância |
| Mira Térmica | Precisão+, Alcance+, Peso+; ignora escuridão, fumaça e neblina; gasta pilhas. Só revela criaturas quentes: os Infectados aparecem frios | Vigiar humanos à noite |

- **Miras de ponto** (Reflexiva e Holográfica) e o Laser dão **Aquisição**: +1 na Jogada de Ataque dentro do alcance normal. A Aquisição não acumula.
- **Miras de aumento** (Prismática, Telescópica e Térmica) ignoram a Desvantagem do disparo de longo alcance (entre o alcance normal e o máximo).

| Boca | Efeito | Melhor uso |
|---|---|---|
| Padrão | Recuo+ | A boca de fábrica, sem nada que segure o cano |
| Quebra-Chamas | Precisão+; disparar no escuro não revela sua posição para quem depende da visão | Combate noturno |
| Freio de Boca | Recuo−−, Estrondo+, Precisão+ | Calibres pesados |
| Compensador | Recuo− | Armas de rajada |
| Silenciador | Tamanho+, Perfuração−; reduz o Ruído da arma pela metade (arredondado para cima). Como Peça Improvisada (filtro de óleo, garrafa PET), a cada disparo, role **1d6**; num 1, ele deixa de funcionar | Furtividade; não atrair a horda |

| Acoplamento | Encaixe | Efeito |
|---|---|---|
| Empunhadura | Inferior | Recuo− |
| Empunhadura Vertical | Inferior | Recuo−, Precisão+, Peso+ |
| Bipé | Inferior | Precisão+, Peso+; montar custa uma **Ação Bônus** |
| Lâmina-Tática | Inferior | Ataque corpo a corpo de **1d6** perfurante; exige Tamanho 3 ou mais |
| Motosserra | Inferior | Ataque corpo a corpo de **2d6** cortante, com Ruído 5; Peso++, Recuo−; gasta combustível |
| Lança-granadas | Inferior | Arma secundária de 1 disparo; recarga com uma **Ação**; Peso++, Tamanho+, Recuo− |
| Laser | Lateral | Aquisição; o ponto é visível |
| Lanterna | Lateral | Luz em cone de **9 m**; quem empunha a arma fica visível |

| Munição | Propriedades | Efeito |
|---|---|---|
| Comum | — | A carga de fábrica |
| Sobrecarga (+P) | Perfuração+, Recuo+, Estrondo+ | Carga reforçada. Não existe em cartucho de Escopeta |
| Perfurante (AP) | Perfuração++, Recuo+ | Núcleo de aço. Não existe em cartucho de Escopeta |
| Competição (Match) | Precisão+, Alcance+ | Fabricação precisa. Não existe em cartucho de Escopeta |
| Subsônica | Estrondo−−, Perfuração− | Silenciosa |
| Balote | Alcance++, Precisão+, Tamanho+ | Só Escopeta. Projétil único: a arma perde Dispersão |

A munição especial custa o preço do calibre mais os sinais das propriedades dela (mínimo ◘1). Munição recarregada à mão conta como Peça Improvisada.

| Carregador | Propriedades | Alimentação |
|---|---|---|
| Padrão | — | Qualquer uma |
| Estendido | Capacidade++, Peso+ | Carregador Pequeno, Médio ou Grande |
| Carregador Tambor | Capacidade++, Peso+, Confiabilidade− | Carregador Médio ou Grande |
| Tubo Estendido | Capacidade++, Tamanho+ | Tubular |

| Acabamento | Propriedades | Efeito |
|---|---|---|
| Padrão | — | O acabamento de fábrica |
| Molas Reforçadas | Confiabilidade+ | Ciclo mais firme |
| Cromado | Confiabilidade++, Peso+ | Resiste a sujeira e água |
| Polido | Confiabilidade+, Precisão+ | Mecanismo ajustado na oficina |

## Montagem

Montar ou modificar uma arma exige **Ferramentas de Armeiro** (Cap. 6) e a peça do componente, seja encontrada, desmontada de outra arma ou improvisada. O teste é de Destreza (Armas de Fogo).

- **Sem proficiência** em Armas de Fogo, só dá para fazer operações de CD 10.
- **Sem um lugar seguro e iluminado**, o teste tem Desvantagem.
- **Sem as ferramentas**, só dá para trocar acoplamentos de encaixe, como laser e lanterna.

### Operações

| Operação | Tempo | CD | Sem proficiência | O que exige |
|---|---|---|---|---|
| Trocar Mira, Boca, Carregador ou acoplamento de encaixe | 1 minuto | Sem teste | CD 10 | A peça nova |
| Trocar Acoplamento inferior | 10 minutos | 10 | CD 10 | A peça nova e Ferramentas de Armeiro |
| Trocar Coronha, Cano ou Alimentação | 1 hora | 13 | Impossível | A peça nova e Ferramentas de Armeiro |
| Trocar Mecanismo | 8 horas | 16 | Impossível | O mecanismo novo e Ferramentas de Armeiro |
| Converter Calibre | 8 horas | 16 | Impossível | Cano e Alimentação compatíveis com o calibre novo |
| Montar uma arma do zero | 1 dia | 18 | Impossível | Peças no valor de metade do preço da arma |
| Desmontar e recuperar um componente | Metade do tempo de instalação | CD da instalação − 5 | Só operações de CD 10 | Ferramentas de Armeiro |
| Aplicar Acabamento | 8 horas | 13 | Impossível | Ferramentas de Armeiro e o material do acabamento |
| Manutenção | 1 hora | 10 | CD 10 | Ferramentas de Armeiro |

### Resultados

| Resultado | Consequência |
|---|---|
| Sucesso | O componente é instalado e as propriedades da arma são recalculadas |
| Falha | O tempo é perdido, e a peça continua inteira |
| Falha por 5 ou mais | A peça é danificada e passa a funcionar só como Peça Improvisada |
| 20 natural ao montar do zero | A arma ganha Confiabilidade+ |

### Peças Improvisadas

São componentes ou modificadores feitos de sucata: cano de tubo de encanamento, coronha de madeira, mira de arame, silenciador de filtro de óleo. Qualquer componente base, Mira, Boca ou Acoplamento pode ser improvisado.

- Reduzem a CD da operação em 3.
- Dão Confiabilidade− à arma, acumulando até −2.
- A Manutenção não remove essa penalidade; só trocar a peça por uma de verdade.

**Combinações fora das tabelas.** Calibres ou mecanismos que as tabelas não permitem para um Tipo exigem CD +5 e contam como Peças Improvisadas.

## Recarga de Munição

Estojos vazios podem ser recarregados com pólvora e espoletas novas. A recarga exige **Ferramentas de Armeiro**, estojos vazios do calibre, pólvora e espoletas, e um teste de Destreza (Armas de Fogo).

| Munição | CD | Tempo | Produção | Materiais |
|---|---|---|---|---|
| Leve | 10 | 1 hora | **1d6** munições | Valor igual ao preço das munições produzidas |
| Cartucho | 10 | 1 hora | **1d6** munições | Valor igual ao preço das munições produzidas |
| Média | 13 | 1 hora | **1d6** munições | Valor igual ao preço das munições produzidas |
| Pesada | 16 | 1 hora | **1d6** munições | Valor igual ao preço das munições produzidas |
| Antimaterial | — | — | Impossível | — |

- **Munição recarregada:** dá Confiabilidade− à arma enquanto for usada.
- **Falha por 5 ou mais:** os materiais são perdidos.
- **Munição Recarregada** (receita dos Militares, Cap. 3) segue as próprias regras.

### Preço por calibre

O preço de uma unidade de munição é metade do valor máximo do dado do calibre mais a soma dos sinais das propriedades (cada "+" soma 1 e cada "−" subtrai 1, sem contar a Capacidade±), com mínimo de ◘1. Os preços de cada calibre estão na tabela de Calibres e no Cap. 6.

| Calibre | Metade do dado | Sinais das propriedades | ◘ por unidade |
|---|---|---|---|
| 9mm | **1d6** → 3 | nenhum | 3 |
| .44 Magnum | **1d6** → 3 | Recuo++, Perfuração++, Estrondo+, Precisão− → +4 | 7 |
| .22 LR | **1d4** → 2 | Estrondo−−, Alcance−, Perfuração− → −4 | 1 (mínimo) |

## Valor das Armas

Use a fórmula abaixo para calcular o preço de uma arma montada ou nova. O resultado é arredondado para 10.

**◘ = (Base do Tipo + Desempenho) × Mecanismo × Categoria**

### Base do Tipo

| Tipo | Base |
|---|---|
| Fuzil de Atirador | 0 |
| Revólver | 50 |
| Pistola | 50 |
| Escopeta | 200 |
| Submetralhadora | 250 |
| Rifle de Assalto | 250 |
| Rifle de Precisão | 250 |
| Metralhadora | 300 |

### Desempenho

Some os pontos de cada característica da arma pronta.

| Característica | Pontos | Exemplo |
|---|---|---|
| Dano médio | × 5 | **2d6** (média 7) → 35 |
| Ameaça | (20 − Ameaça) × 10 | Ameaça 19 → 10 |
| Crítico ×3 | +20 | Revólver → 20 |
| Alcance normal (m) | × 5 | **15 m** → 75 |
| Capacidade | × 2 | 15 munições → 30 |
| Custo da munição do calibre | × 10 | 9mm (◘3) → 30 |
| Aquisição | +25 | Mira Reflexiva → 25 |
| Antimaterial | +150 | .50 BMG → 150 |

### Multiplicadores

| Mecanismo | Multiplicador |
|---|---|
| Disparo Único, Ferrolho, Alavanca, Bombeamento e Ação Simples | ×1 |
| Ação Dupla | ×1,25 |
| Semiautomática | ×1,5 |
| Automática | ×2 |

| Categoria | Multiplicador | O que significa |
|---|---|---|
| Civil | ×1 | Vendida em lojas antes do colapso; comum em casas e sítios |
| Policial | ×1,5 | Uso restrito às forças de segurança; achada em delegacias e viaturas |
| Militar | ×2,5 | Uso exclusivo das Forças Armadas; achada em quartéis e postos militares |
| Experimental | ×3 | Rara mesmo antes do fim; protótipos, coleções e importações |

### Exemplo: Pistola Tática

| Fator | Conta | Pontos |
|---|---|---|
| Base do Tipo | Pistola | 50 |
| Dano | **2d6** (média 7) × 5 | 35 |
| Alcance | **15 m** × 5 | 75 |
| Capacidade | 15 × 2 | 30 |
| Calibre | 9mm (custo 3) × 10 | 30 |
| **Total** | | **220** |

220 × 1,5 (Semiautomática) × 1,5 (Policial) = ◘495, arredondado para **◘500**.

## Armas Brancas

Uma arma branca é um **Tipo**, a categoria de proficiência, montado com **componentes** de sucata: cabeça, cabo, empunhadura, acabamento e um acoplamento. As armas prontas estão no [Cap. 6](#/equipamento). Arcos e bestas têm regras próprias, ainda em produção.

### Propriedades no corpo a corpo

As propriedades são as mesmas das armas de fogo, com os mesmos sinais e limites. Recuo, Estrondo e Capacidade não se aplicam.

| Propriedade | Efeito no corpo a corpo |
|---|---|
| Precisão | A Ameaça é **20 − Precisão**: o equilíbrio e o fio da arma ajudam a acertar a cabeça |
| Perfuração | +1 no dano e ignora 1 ponto de RD do alvo por ponto |
| Alcance | ±25% por passo na distância de arremesso (só armas de arremesso) |
| Peso | Peso 1: **Leve** (usa Destreza e permite uma arma em cada mão). Peso 4 ou mais: **Pesada** (exige Força 13) |
| Tamanho | 2 ou menos: uma mão; 3 ou mais: duas mãos; 4 ou mais: **Haste** (alcance de **3 m**); 5: **Volumosa** |
| Confiabilidade | Durabilidade: num 1 natural a arma fica **Danificada** (−1 no dano até a Manutenção); arma improvisada **quebra**. Confiabilidade+ e − mudam a faixa, como no emperrar |

- Toda arma branca faz Ruído 1, exceto as motorizadas.
- Cada propriedade fica entre −5 e +5; Confiabilidade vai no máximo a +2.

### Tipos de arma branca

:::tiposbrancos
:::

### Cabeça

A cabeça define o dado de dano (cada passo muda o dado: **1d4**, **1d6**, **1d8**, **1d10**, **1d12**) e o tipo de dano.

| Cabeça | Propriedades | Dado | Dano | Tipos |
|---|---|---|---|---|
| Padrão | — | Do Tipo | Do Tipo | Todos |
| Lâmina curta | Precisão+ | Um passo a menos | cortante ou perfurante | Armas Improvisadas, Lâminas, Armas Modificadas |
| Lâmina longa | Tamanho+ | Um passo a mais | cortante | Lâminas, Armas Modificadas |
| Ponta | Perfuração+ | Do Tipo | perfurante | Todos |
| Maça | Peso+, Tamanho+ | Um passo a mais | concussão | Armas Improvisadas, Bastões, Ferramentas |
| Machado | Peso+, Tamanho+ | Dois passos a mais; crítico ×3 | cortante | Armas Improvisadas, Ferramentas, Armas Modificadas |

### Cabo e empunhadura

| Cabo | Propriedades | Descrição |
|---|---|---|
| Padrão | — | O cabo de fábrica |
| Curto | Tamanho−, Peso− | Serrado ou encurtado |
| Longo | Tamanho+ | Cabo mais longo |
| Haste | Tamanho++, Peso+ | Cabo de vassoura, cano ou haste de metal |
| Reforçado | Confiabilidade+, Peso+ | Cabo envolto em metal ou fita grossa |

| Empunhadura | Propriedades | Descrição |
|---|---|---|
| Nenhuma | — | — |
| Fita | Precisão+ | Fita isolante ou de tecido no cabo |
| Couro | Precisão+, Confiabilidade+ | Couro costurado no cabo |

### Acabamento e acoplamento

| Acabamento | Propriedades | Efeito |
|---|---|---|
| Padrão | — | — |
| Afiado | Perfuração+ | Só em armas de corte ou ponta |
| Serrilhado | Perfuração+ | Só em armas de corte ou ponta. No Acerto Crítico, o alvo começa a **Sangrar** |
| Temperado | Confiabilidade++, Peso+ | Metal aquecido e resfriado; resiste a quebrar |

| Acoplamento | Propriedades | Efeito |
|---|---|---|
| Nenhum | — | — |
| Pregos ou parafusos | Perfuração+, Confiabilidade− | O golpe também causa dano perfurante |
| Arame farpado | Confiabilidade− | Quem é atingido começa a **Sangrar** |
| Lâmina na ponta | Tamanho+ | Ganha um ataque perfurante com o mesmo dado |
| Corrente | Alcance++, Tamanho+ | Pode ser arremessada a **3/9 m** e recolhida |
| Motor | Perfuração++, Peso++ | Ruído 5 e gasta combustível; liga com uma **Ação Bônus** |

### Montagem de armas brancas

Montar ou modificar uma arma branca usa Artesanato e um kit de ferramentas (Cap. 6). Peças Improvisadas reduzem a CD em 3 e dão Confiabilidade−, como nas armas de fogo.

| Operação | Tempo | CD |
|---|---|---|
| Trocar Empunhadura | 10 minutos | Sem teste |
| Trocar Cabo ou Acoplamento | 10 minutos | 10 |
| Refazer o Acabamento | 1 hora | 10 |
| Trocar a Cabeça | 1 hora | 13 |
| Montar a arma do zero | 4 horas | 15 |

### Valor das armas brancas

**◘ = (Base do Tipo + Desempenho) × Material**, arredondado para 5.

| Característica | Pontos |
|---|---|
| Base do Tipo | Lâminas Leves, Bastões Leves e Armas Modificadas 0 · Armas Improvisadas, Lâminas Pesadas e Bastões Pesados 5 · Ferramentas Leves 10 · Ferramentas Pesadas 15 |
| Dano médio | × 5 |
| Ameaça | (20 − Ameaça) × 10 |
| Crítico ×3 | +20 |
| Perfuração | × 10 |
| Arremesso | +10 |
| Motor | +100 |

| Material | Multiplicador | O que significa |
|---|---|---|
| Improvisada | ×1 | Montada com sucata; vale como Comum |
| Comum | ×1 | Ferramenta ou arma vendida em lojas |
| Militar | ×2 | Feita para combate: aço de qualidade |
| Exótica | ×6 | Peça rara ou artesanal, como uma katana |
`
}

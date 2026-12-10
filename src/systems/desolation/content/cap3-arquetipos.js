export default {
  id: 'arquetipos',
  num: 3,
  title: 'Arquétipos e Especialidades',
  short: 'Arquétipos',
  subtitle: '18 profissões de antes do fim, 54 Especialidades, Vantagens e receitas de fabricação.',
  md: String.raw`
# Visão geral {#visao-geral}

O Arquétipo é o grupo profissional do sobrevivente antes do colapso; a Especialidade, a profissão exata. São 18 Arquétipos, cada um com 3 Especialidades, 2 Vantagens próprias e uma mecânica de fabricação que substitui as magias por itens improvisados.

:::arquetipos
:::

## Como funcionam

A Especialidade é escolhida no 1º Nível e dá 3 Vantagens: no 1º, 3º e 5º Nível.

- **Ficha:** cada Especialidade traz Testes de Resistência, bônus de atributo (+4/+2/+2/+2), 4 perícias, proficiências, equipamento, proteção com a CA total e recursos.

- **Recursos iniciais:** todo sobrevivente começa com 3 porções de comida e **2 L** de água, além do equipamento da Especialidade.
- **Sanidade:** cada criatura recupera Sanidade de no máximo 1 fonte por **Descanso Longo**; Vantagens, Aptidões e itens (doce, café, cigarro) contam como fonte.
- **Golpes desarmados:** quando várias Vantagens ou Aptidões dão dano desarmado, vale o maior dado; nada soma, e o modificador de atributo entra uma vez só.
- **Comida:** multiplicadores de comida (Abate, Desossa, Cozinha de Fartura) não acumulam entre si; vale só o maior.

### Vantagens de Arquétipo

Todo Arquétipo dá 2 Vantagens no 1º Nível, comuns às 3 Especialidades: uma habilidade-assinatura e uma mecânica de fabricação, com receitas que transformam sucata em recursos.

- **Receitas:** cada item da lista pode ser criado 1 vez a cada **Descanso Longo**, com o tempo indicado, sem teste.
- **Validade:** itens consumíveis improvisados (remédios, químicos, bebidas, iscas, sinalizadores) duram só até o próximo **Descanso Longo**; objetos e estruturas ficam, e Conserva e Charque fazem a comida durar 30 dias.
- **Pré-requisito:** quando uma Vantagem pede um item, ele é gasto no uso.
- **CD da Receita:** 8 + **Bônus de Proficiência** + modificador do atributo principal da Especialidade.
- **Infectados:** não sentem dor nem dormem. São imunes a Spray de Pimenta e Clorofórmio, e o Taser causa dano mas não atordoa. Luz, som e cegueira por clarão funcionam normalmente.
- **Moral e Inspiração:** o dado de Moral dos Provedores e a Inspiração dos Artistas não acumulam no mesmo teste.

## Resumo dos Arquétipos

{tabela filtro}
| Arquétipo | Perícia | Vantagens do Arquétipo | Especialidades |
|---|---|---|---|
| [Militares](#/arquetipos/militares) | Armas de Fogo | Estilo de Combate e Logística de Campo | Soldado, Capitão, Atirador de Elite |
| [Polícia](#/arquetipos/policia) | Intimidação | Faro Policial e Equipamento de Contenção | Policial Militar, Tropa de Choque, Polícia Ambiental |
| [Socorristas](#/arquetipos/socorristas) | Percepção | Busca e Resgate e Equipamento de Resgate | Bombeiro, Vigilante, Paramédico |
| [Médicos](#/arquetipos/medicos) | Medicina | Tratar Ferimentos e Medicina Improvisada | Cirurgião, Psicólogo, Veterinário |
| [Cientistas](#/arquetipos/cientistas) | Ciências | Método Científico e Química Improvisada | Pesquisador, Físico-Químico, Biólogo |
| [Investigadores](#/arquetipos/investigadores) | Investigação | Especialista e Kit de Investigação. A partir daqui, a apresentação só traz nomes, Testes de Resistência e CA; o resto das fichas é proposta | Policial Federal, Legista, Jornalista |
| [Produtores](#/arquetipos/produtores) | Natureza | Colheita e Despensa do Campo | Fazendeiro, Agricultor, Botânico |
| [Construtores](#/arquetipos/construtores) | Engenharia | Reparo e Obras de Campo | Engenheiro, Operário, Artesão |
| [Exploradores](#/arquetipos/exploradores) | Sobrevivência | Fúria de Sobrevivente e Vida no Limite | Caçador, Sobrevivencialista, Guia Ambiental |
| [Técnicos](#/arquetipos/tecnicos) | Tecnologia | Gambiarra e Eletrônica de Sucata | Mecânico, Eletricista, Técnico de T.I. |
| [Provedores](#/arquetipos/provedores) | Culinária | Cozinha de Sobrevivência e Cozinha de Guerra | Chef, Padeiro, Açougueiro |
| [Criminosos](#/arquetipos/criminosos) | Furtividade | Ataque Furtivo e Mercado Negro | Traficante, Ex-Presidiário, Ladrão |
| [Condutores](#/arquetipos/condutores) | Prestidigitação | Mãos no Volante e Oficina Móvel | Motoboy, Caminhoneiro, Motorista |
| [Acadêmicos](#/arquetipos/academicos) | História | Arquivo de Conhecimento e Manuais de Sobrevivência | Estudante, Professor, Bibliotecário |
| [Líderes](#/arquetipos/lideres) | Persuasão | Voz de Comando e Rede de Contatos | Político, Advogado, Pastor |
| [Atletas](#/arquetipos/atletas) | Atletismo | Corpo Treinado e Preparação Física | Lutador, Esportista, Ginasta |
| [Artistas](#/arquetipos/artistas) | Atuação | Inspiração e Arte de Sobreviver | Ator, Músico, Artista Visual |
| [Mercadores](#/arquetipos/mercadores) | Intuição | Olho de Avaliador e Reforma de Mercadoria | Comerciante, Contrabandista, Agiota |

# Militares {#militares img=archetypes/soldado.jpg arquetipo}

*"A primeira e última linha de defesa da humanidade."*

:::ficha
- **Perícia do Arquétipo:** Armas de Fogo
- **Vantagens do Arquétipo:** Estilo de Combate e Logística de Campo
- **Especialidades:** Soldado, Capitão, Atirador de Elite
:::

Enquanto o mundo desmoronava, eles permaneceram na linha de frente. Treinados para ameaças extremas, os Militares são especialistas em combate, estratégia e disciplina: lideram ataques, protegem assentamentos e enfrentam os maiores perigos sem hesitar. Sua presença inspira confiança, mas cobra um preço: poucos conhecem a paz depois de tanta guerra.

## Vantagens do Arquétipo

### Estilo de Combate (1º Nível)

Escolha um estilo:

- **Atirador:** +2 em ataques à distância com armas de fogo.
- **Defesa:** +1 na CA enquanto usa proteção.
- **Duelo:** +2 no dano com uma arma corpo a corpo em uma mão e nenhuma outra arma.
- **Armas Pesadas:** rola de novo 1 e 2 nos dados de dano de armas de duas mãos.

### Logística de Campo (1º Nível)

Sem fábrica nem suprimento, você recarrega, conserta e improvisa armamento.

:::receitas
:::receita Munição Recarregada
- **Tempo:** 10 minutos
- **Componentes:** estojos vazios e pólvora

cria **1d6** munições de um calibre que você possua.
:::
:::receita Manutenção de Arma
- **Tempo:** 10 minutos
- **Duração:** Até o próximo Descanso Longo

uma arma de fogo ganha +1 no dano até o próximo **Descanso Longo**.
:::
:::receita Coquetel Molotov
- **Tempo:** Ação
- **Alcance:** 6 m
- **Duração:** Até o fim do seu próximo turno
- **Área:** raio de 1,5 m
- **Dano:** 2d6 fogo
- **Teste:** Destreza · CD da Receita
- **Componentes:** garrafa, combustível e pano

arremesso a até **6 m**; criaturas num raio de **1,5 m** fazem Teste de Resistência de Destreza contra a CD da Receita ou sofrem **2d6** de dano de fogo (metade se passarem). A área queima até o fim do seu próximo turno.
:::

:::
## Especialidades

:::tabs
### Soldado

:::perfil archetypes/soldado.jpg
O combatente de linha de frente que não cai.

- **Testes de Resistência:** Força e Destreza.
- **Atributos:** DES +4, FOR +2, CON +2, SAB +2.
- **Perícias:** Armas de Fogo, Atletismo, Briga e Sobrevivência.
- **Proficiências:** Armas Brancas, Armamento Leve, Armamento Tático e Explosivos.
- **Equipamento:** faca militar (**1d6**), pistola militar (**2d6+2**), rifle de assalto tático (**2d8+2**), 2 granadas, 3 pentes de pistola (10), 3 pentes de munição pesada (30) e comunicador.
- **Proteção (CA 18):** uniforme militar (14), colete balístico (+2, RD 5), luvas militares (+1) e botas militares (+1).
- **Recursos:** 3 provisões militares e 2 garrafas de água de **1 L**.
:::

#### Arma Favorita (1º Nível)

O Soldado tem +1 na margem de ameaça em todas as Jogadas de Ataque à distância com armas de fogo.

#### Surto de Adrenalina (3º Nível)

Uma vez a cada **Descanso Longo**, o Soldado pode gastar uma **Ação** para **Recuperar** **1d10** + **Bônus de Proficiência** **Pontos de Vida**.

#### Última Chance (5º Nível)

Ao cair a 0 **Pontos de Vida**, o Soldado não fica Inconsciente e pode continuar agindo. Seus testes e Jogadas de Ataque têm Desvantagem, e os Testes contra a Morte são feitos normalmente.

### Capitão

:::perfil archetypes/capitao.jpg
Quem comanda o esquadrão e mantém todos de pé.

- **Testes de Resistência:** Destreza e Carisma.
- **Atributos:** CAR +4, FOR +2, DES +2, CON +2.
- **Perícias:** Armas de Fogo, Investigação, Intimidação e Persuasão.
- **Proficiências:** Armas Brancas, Armamento Leve, Armamento Tático e Explosivos.
- **Equipamento:** faca militar (**1d6**), revólver militar (**2d6+4**), metralhadora tática (**2d8+2**), 2 granadas, 3 cargas de revólver (6), 1 cinta de munição pesada (100) e comunicador.
- **Proteção (CA 18):** uniforme militar (14), colete balístico (+2, RD 5), luvas militares (+1) e botas militares (+1).
- **Recursos:** 3 provisões militares e 2 garrafas de água de **1 L**.
:::

#### Ataque de Comando (1º Nível)

Ao fazer a ação Atacar no seu turno, o Capitão pode abrir mão de um dos ataques e usar uma **Ação Bônus** para ordenar que um aliado que possa vê-lo ou ouvi-lo ataque. O aliado usa imediatamente a **Reação** para fazer a ação Atacar com Vantagem, somando o **Bônus de Proficiência** do Capitão ao dano.

#### Disparo de Superioridade (3º Nível)

Sempre que fizer a ação Atacar como Disparo de Cobertura, o Capitão soma seu **Bônus de Proficiência** à CD do Teste de Resistência.

#### Grito de Reagrupar (5º Nível)

Uma vez a cada **Descanso Curto**, com uma **Ação Bônus**, até 3 aliados que possam ouvi-lo **Recuperam** **Pontos de Vida** iguais ao Nível do Capitão + seu modificador de Carisma.

### Atirador de Elite

:::perfil archetypes/atirador-de-elite.jpg
Um tiro, uma baixa, e ninguém sabe de onde veio.

- **Testes de Resistência:** Destreza e Sabedoria.
- **Atributos:** DES +4, CON +2, INT +2, SAB +2.
- **Perícias:** Armas de Fogo, Furtividade, Percepção e Sobrevivência.
- **Proficiências:** Armas Brancas, Armamento Leve, Armamento Tático, Rifle de Precisão e Explosivos.
- **Equipamento:** faca militar (**1d6**), pistola militar (**2d6+2**), rifle de precisão militar (**3d10+3**), 2 granadas, 3 pentes de pistola (10), 1 pente de munição pesada (5) e comunicador.
- **Proteção (CA 18):** uniforme militar (14), colete balístico (+2, RD 5), luvas militares (+1) e botas militares (+1).
- **Recursos:** 3 provisões militares e 2 garrafas de água de **1 L**.
:::

#### Tiro Preciso (1º Nível)

Ataques à distância com armas de fogo ignoram meia cobertura e cobertura de três quartos, e atacar no alcance longo não dá Desvantagem.

#### Mira Firme (3º Nível)

Com uma **Ação Bônus**, se ainda não se moveu no turno, o Atirador tem Vantagem no próximo ataque à distância neste turno. Seu **Deslocamento** vira 0 até o fim do turno.

#### Disparo Fantasma (5º Nível)

Quando ataca escondido a mais de **9 m** do alvo e erra, continua escondido. Quando acerta, pode usar uma **Ação Bônus** para fazer um teste de Destreza (Furtividade) com Vantagem e se esconder de novo.

:::

# Polícia {#policia img=archetypes/policial-militar.jpg arquetipo}

*"A lei pode ter caído, mas o dever permanece."*

:::ficha
- **Perícia do Arquétipo:** Intimidação
- **Vantagens do Arquétipo:** Faro Policial e Equipamento de Contenção
- **Especialidades:** Policial Militar, Tropa de Choque, Polícia Ambiental
:::

Mesmo sem governo, alguns ainda acreditam que proteger os inocentes é uma missão maior que qualquer ordem. Os Policiais conhecem as ruas, controlam multidões, agem sob pressão e decidem rápido. Patrulham comunidades, mantêm a ordem e enfrentam tanto Infectados quanto saqueadores.

## Vantagens do Arquétipo

### Faro Policial (1º Nível)

Com uma **Ação Bônus**, até o fim do seu próximo turno você sabe onde estão humanos armados e Infectados a até **18 m** que não estejam atrás de cobertura total. Usos: 1 + modificador de Carisma por **Descanso Longo**.

### Equipamento de Contenção (1º Nível)

Viaturas foram saqueadas, mas uma abraçadeira ainda prende um pulso.

:::receitas
:::receita Algemas Improvisadas
- **Tempo:** Ação
- **Teste:** Força ou Destreza · CD da Receita
- **Componentes:** abraçadeiras ou fio

uma criatura Agarrada ou Incapacitada fica Impedida até se soltar (teste de Força ou Destreza contra a CD da Receita, com uma **Ação**).
:::
:::receita Spray de Pimenta Caseiro
- **Tempo:** 10 minutos · uso: Ação
- **Duração:** Até o fim do próximo turno dela
- **Área:** cone de 3 m
- **Teste:** Constituição · CD da Receita
- **Componentes:** pimenta, álcool e borrifador
- **Usos:** 3 usos

com uma **Ação**, cone de **3 m**; Teste de Resistência de Constituição ou a criatura fica Cega até o fim do próximo turno dela.
:::
:::receita Escudo Improvisado
- **Tempo:** 10 minutos
- **Duração:** Até ser destruído
- **Componentes:** tampa de lixeira, porta de carro ou placa

+2 na CA até ser destruído.
:::

:::
## Especialidades

:::tabs
### Policial Militar

:::perfil archetypes/policial-militar.jpg
O patrulheiro das ruas que ainda acredita em proteger.

- **Testes de Resistência:** Força e Destreza.
- **Atributos:** DES +4, FOR +2, CON +2, SAB +2.
- **Perícias:** Intimidação, Atletismo, Armas de Fogo e Percepção.
- **Proficiências:** Armas Brancas, Armamento Leve e Armamento Tático.
- **Equipamento:** cassetete (**1d6**), pistola pesada (**2d4+4**), escopeta tática (**2d12**), 2 pentes de pistola (10), 2 cargas de cartuchos (7), algemas e comunicador.
- **Proteção (CA 16):** uniforme policial (12), colete balístico (+2, RD 5), luvas táticas (+1) e botas militares (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Abordagem (1º Nível)

Com uma **Ação Bônus**, o Policial faz um teste de Carisma (Intimidação) contra Sabedoria (Intuição) de um humano a até **9 m**. Se vencer, o alvo fica Amedrontado até o fim do próximo turno dele.

#### Disparo Consagrado (3º Nível)

Uma vez a cada **Descanso Curto**, com uma **Ação Bônus**, por 1 minuto o Policial soma seu modificador de Sabedoria (mínimo +1) às Jogadas de Ataque com armas de fogo.

#### Aura de Proteção (5º Nível)

Aliados a até **3 m** do Policial somam o modificador de Sabedoria dele (mínimo +1) aos Testes de Resistência, enquanto ele estiver consciente.

### Tropa de Choque

:::perfil archetypes/tropa-de-choque.jpg
A muralha de escudos entre a multidão e o grupo.

- **Testes de Resistência:** Força e Constituição.
- **Atributos:** FOR +4, DES +2, CON +2, SAB +2.
- **Perícias:** Intimidação, Briga, Armas Brancas e Armas de Fogo.
- **Proficiências:** Armas Brancas, Armamento Leve e Armamento Tático.
- **Equipamento:** cassetete (**1d6**), escopeta tática (**2d12**), 2 cargas de cartuchos (7), 2 granadas de gás lacrimogêneo e comunicador.
- **Proteção (CA 22):** traje antimotim (17, RD 5), escudo antimotim (+2), capacete antimotim (+1), luvas táticas (+1) e botas militares (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Parede de Escudos (1º Nível)

Com o escudo empunhado, quando uma criatura que você vê ataca um aliado a até **1,5 m** de você, use sua **Reação** para impor Desvantagem ao ataque.

#### Investida com Escudo (3º Nível)

Se você se mover pelo menos **3 m** em linha reta e acertar um ataque corpo a corpo, o alvo Grande ou menor faz Teste de Resistência de Força ou fica Caído.

#### Muralha Humana (5º Nível)

Enquanto você empunha o escudo, aliados adjacentes têm meia cobertura (+2 na CA). Você tem Vantagem em Testes de Resistência contra gases, inclusive o seu gás lacrimogêneo.

### Polícia Ambiental

:::perfil archetypes/policia-ambiental.jpg
O fiscal das matas, rios e parques que agora protege o pouco verde que restou.

- **Testes de Resistência:** Destreza e Sabedoria.
- **Atributos:** INT +4, DES +2, CON +2, SAB +2.
- **Perícias:** Intimidação, Armas de Fogo, Investigação e Natureza.
- **Proficiências:** Armas Brancas, Armamento Leve e Armamento Tático.
- **Equipamento:** faca militar (**1d6**), pistola pesada (**2d4+4**), 2 pentes de pistola (10), binóculos, algemas e comunicador.
- **Proteção (CA 16):** uniforme policial (12), colete balístico (+2, RD 5), luvas táticas (+1) e botas táticas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Rastreamento (1º Nível)

Vantagem em testes de Sabedoria (Sobrevivência) para seguir rastros. Ao encontrar um rastro, você sabe quantas criaturas passaram, o tamanho delas e se eram humanos, animais ou Infectados.

#### Conhecer o Terreno (3º Nível)

Em ambiente natural, terreno difícil não reduz o **Deslocamento** do grupo, e o grupo não se perde enquanto você o guiar.

#### Emboscada na Mata (5º Nível)

Na primeira rodada de um combate em ambiente natural, você ganha +**3 m** de **Deslocamento** e, ao fazer a ação Atacar, um ataque extra que causa +**1d8** de dano se acertar.

:::

# Socorristas {#socorristas img=archetypes/bombeiro.jpg arquetipo}

*"Salvar uma vida ainda vale qualquer risco."*

:::ficha
- **Perícia do Arquétipo:** Percepção
- **Vantagens do Arquétipo:** Busca e Resgate e Equipamento de Resgate
- **Especialidades:** Bombeiro, Vigilante, Paramédico
:::

Em meio ao caos, eles correm na direção do perigo enquanto todos fogem. Os Socorristas dominam resgates, evacuações e emergências, e sabem tirar gente viva dos lugares mais improváveis. Sua coragem faz deles heróis num mundo sem heróis.

## Vantagens do Arquétipo

### Busca e Resgate (1º Nível)

Vantagem em testes de Sabedoria (Percepção e Sobrevivência) para encontrar pessoas, saídas e rotas seguras. Carregar uma criatura do seu tamanho não reduz seu **Deslocamento**.

### Equipamento de Resgate (1º Nível)

Tudo o que um quartel guardava, refeito com o que sobrou.

:::receitas
:::receita Maca Improvisada
- **Tempo:** 10 minutos
- **Componentes:** duas varas e lona

duas criaturas carregam uma Incapacitada sem penalidade de **Deslocamento**.
:::
:::receita Arnês de Resgate
- **Tempo:** 10 minutos
- **Componentes:** corda

Vantagem em Força (Atletismo) para escalar ou descer; quem está preso ao arnês não cai.
:::
:::receita Máscara de Fumaça
- **Tempo:** Ação
- **Duração:** 1 hora
- **Componentes:** pano, água e carvão

por 1 hora, Vantagem em Testes de Resistência contra fumaça, gases e esporos.
:::
:::receita Sinalizador
- **Tempo:** 10 minutos
- **Duração:** 1 minuto
- **Área:** raio de 18 m
- **Componentes:** pólvora e fósforo

luz vermelha forte num raio de **18 m** por 1 minuto, para avisar o grupo ou desviar Infectados.
:::

:::
## Especialidades

:::tabs
### Bombeiro

:::perfil archetypes/bombeiro.jpg
Corre para dentro do fogo quando todos fogem.

- **Testes de Resistência:** Força e Constituição.
- **Atributos:** CON +4, FOR +2, DES +2, SAB +2.
- **Perícias:** Percepção, Atletismo, Armas Brancas e Medicina.
- **Proficiências:** Armas Brancas e Armas Improvisadas.
- **Equipamento:** machado de bombeiro (**1d12**), pé de cabra (**1d8**), Kit de Primeiros Socorros (4 usos), máscara de ventilação manual, tanque de oxigênio (2 usos), corda e comunicador.
- **Proteção (CA 20):** uniforme de bombeiro (16), capacete de bombeiro (+1), máscara de oxigênio (+1), luvas pesadas (+1) e botas pesadas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Calor do Inferno (1º Nível)

Resistência a dano de fogo e Vantagem em Testes de Resistência contra fumaça e calor.

#### Arrombamento (3º Nível)

Com uma **Ação**, você derruba uma porta comum ou uma parede leve sem teste. Contra portas reforçadas, tem Vantagem em Força (Atletismo).

#### Interposição (5º Nível)

Quando um aliado a até **1,5 m** é atingido por um ataque, use sua **Reação** para trocar de lugar com ele e sofrer o ataque no lugar dele.

### Vigilante

:::perfil archetypes/vigilante.jpg
O segurança que conhece cada rosto e cada saída.

- **Testes de Resistência:** Constituição e Carisma.
- **Atributos:** CAR +4, FOR +2, DES +2, CON +2.
- **Perícias:** Percepção, Briga, Armas Brancas e Armas de Fogo.
- **Proficiências:** Armas Brancas, Armamento Leve e Escopeta.
- **Equipamento:** cassetete (**1d6**), pistola compacta (**2d4+2**), 2 pentes de munição leve (7), Kit de Primeiros Socorros (4 usos), spray de pimenta, lanterna, algemas e comunicador.
- **Proteção (CA 14):** uniforme de vigilante (12) e colete balístico (+2, RD 5).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Olho Treinado (1º Nível)

Você não pode ser surpreendido enquanto estiver consciente, e tem Vantagem em Sabedoria (Percepção) para notar criaturas escondidas.

#### Escolta (3º Nível)

Quando uma criatura a até **1,5 m** de você ataca outro alvo, use sua **Reação** para fazer um ataque corpo a corpo contra ela.

#### Imobilização (5º Nível)

Quando acerta um ataque corpo a corpo, você pode tentar agarrar o alvo como parte do mesmo ataque. Criaturas que você agarra têm Desvantagem para escapar.

### Paramédico

:::perfil archetypes/paramedico.jpg
O primeiro a chegar, o último a desistir.

- **Testes de Resistência:** Constituição e Sabedoria.
- **Atributos:** SAB +4, DES +2, CON +2, INT +2.
- **Perícias:** Percepção, Investigação, Intuição e Medicina.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** Kit de Primeiros Socorros (4 usos), máscara de ventilação manual, desfibrilador (10 usos), 2 caixas de analgésicos (10), 5 bandagens, estetoscópio, termômetro e comunicador.
- **Proteção (CA 14):** uniforme de paramédico (12), máscara de proteção (+1) e luvas de proteção (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Atendimento de Emergência (1º Nível)

Você usa Kits de Primeiros Socorros e bandagens com uma **Ação Bônus** e estabiliza uma criatura sem teste.

#### Desfibrilar (3º Nível)

Com uma **Ação** e 1 uso do desfibrilador, uma criatura que morreu há até 1 minuto, sem estar infectada, volta com 1 **Ponto de Vida**.

#### Triagem (5º Nível)

Durante um **Descanso Curto** que você supervisiona, cada aliado **Recupera** + **Bônus de Proficiência** **Pontos de Vida** por Dado de Vida gasto.

:::

# Médicos {#medicos img=archetypes/cirurgiao.jpg arquetipo}

*"Enquanto houver alguém respirando, ainda existe esperança."*

:::ficha
- **Perícia do Arquétipo:** Medicina
- **Vantagens do Arquétipo:** Tratar Ferimentos e Medicina Improvisada
- **Especialidades:** Cirurgião, Psicólogo, Veterinário
:::

Os Médicos dedicam a vida a preservar a vida dos outros: tratam ferimentos, combatem doenças e cuidam da saúde mental dos sobreviventes. Num mundo onde remédios são escassos, o conhecimento deles vale mais do que ouro.

## Vantagens do Arquétipo

### Tratar Ferimentos (1º Nível)

**Pré-requisito:** Ataduras (x1). Com uma **Ação**, você trata os ferimentos de uma criatura viva ao seu alcance. Ela **Recupera** **2d8** **Pontos de Vida** + seu modificador de Sabedoria e o **Sangramento** para imediatamente.

### Medicina Improvisada (1º Nível)

Hospitais apodreceram, farmácias foram saqueadas e a maioria dos médicos está morta. Com sucata médica, ervas, álcool, roupas velhas e objetos descartados, você improvisa tratamentos precários, mas muitas vezes suficientes para manter alguém vivo por mais algumas horas.

:::receitas
:::receita Kit de Primeiros Socorros
- **Tempo:** Ação
- **Alcance:** Toque
- **Cura:** 2d4 + Bônus de Proficiência PV
- **Usos:** 1 uso

improvisado com panos limpos, fios, fita, álcool, água fervida e ferramentas. Uma criatura viva ao seu alcance fica Estável, **Recupera** **2d4** + **Bônus de Proficiência** **Pontos de Vida** e o **Sangramento** para.
:::
:::receita Ataduras
- **Tempo:** Ação Bônus
- **Cura:** 1d4 + Bônus de Proficiência PV

você rasga uma peça de roupa que está vestindo e a amarra sobre o ferimento de outra criatura viva. O **Sangramento** para e ela **Recupera** **1d4** + **Bônus de Proficiência** **Pontos de Vida**. A peça de roupa é destruída.
:::
:::receita Analgésicos
- **Tempo:** Ação Bônus
- **Cura:** 1d4 + Bônus de Proficiência PV temporários

mistura de álcool forte, remédios vencidos e sedativos leves. A criatura recebe **1d4** + **Bônus de Proficiência** **Pontos de Vida Temporários**.
:::
:::receita Antibióticos
- **Tempo:** Ação e 10 minutos de Concentração

medicamentos reaproveitados, fungos, ervas, álcool medicinal e compostos químicos. Neutraliza o veneno de uma criatura Envenenada e retarda a Infecção: cada dose adiciona **1d4** dias à Incubação.
:::

:::
## Especialidades

:::tabs
### Cirurgião

:::perfil archetypes/cirurgiao.jpg
Mãos firmes onde não há mais centro cirúrgico.

- **Testes de Resistência:** Inteligência e Sabedoria.
- **Atributos:** INT +4, DES +2, CON +2, SAB +2.
- **Perícias:** Medicina, Prestidigitação, Ciências e Investigação.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** bolsa de sangue (1), Kit Médico (8 usos), caixa de antibióticos (10), estetoscópio, termômetro e comunicador.
- **Proteção (CA 13):** roupas comuns (10), máscara de proteção (+1), jaleco (+1) e luvas de proteção (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Mãos Firmes (1º Nível)

Toda cura que você fornece **Recupera** +2 **Pontos de Vida** extras.

#### Cirurgia de Campo (3º Nível)

Com 1 hora e 1 uso do Kit Médico, a criatura **Recupera** metade dos **Pontos de Vida** máximos e perde as condições Envenenado e **Sangramento**. Uma vez por criatura a cada **Descanso Longo**.

#### Transfusão Segura (5º Nível)

Com 10 minutos, você descobre o tipo sanguíneo de uma criatura e faz transfusões sem teste. Uma transfusão incompatível feita por você causa só 1 falha em vez de 2.

### Psicólogo

:::perfil archetypes/psicologo.jpg
Cura o que não sangra.

- **Testes de Resistência:** Sabedoria e Carisma.
- **Atributos:** SAB +4, CON +2, INT +2, CAR +2.
- **Perícias:** Medicina, História, Intuição e Persuasão.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** Kit Médico (8 usos), 2 caixas de antidepressivos (10), estetoscópio, caderno e comunicador.
- **Proteção (CA 13):** roupas comuns (10), máscara de proteção (+1), jaleco (+1) e luvas de proteção (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Escuta Ativa (1º Nível)

Com 10 minutos de conversa, uma criatura recupera 1 ponto de **Sanidade**. Uma vez por criatura a cada **Descanso Longo**.

#### Leitura Comportamental (3º Nível)

Vantagem em Sabedoria (Intuição). Com 1 minuto de conversa, você sabe se a criatura está mentindo e qual emoção a domina.

#### Âncora Emocional (5º Nível)

Aliados a até **9 m** que possam vê-lo têm Vantagem em Testes de Resistência contra medo e cenas de horror.

### Veterinário

:::perfil archetypes/veterinario.jpg
Cuida dos animais que o grupo ainda tem, e de um que o segue.

- **Testes de Resistência:** Destreza e Sabedoria.
- **Atributos:** SAB +4, DES +2, CON +2, INT +2.
- **Perícias:** Medicina, Prestidigitação, Ciências e Adestramento.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** Kit Médico (8 usos), caixa de antibióticos (10), estetoscópio, termômetro e comunicador.
- **Proteção (CA 13):** roupas comuns (10), máscara de proteção (+1), jaleco (+1) e luvas de proteção (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Trato Animal (1º Nível)

Vantagem em Sabedoria (Adestramento). Suas curas em animais **Recuperam** o dobro de **Pontos de Vida**.

#### Companheiro Animal (3º Nível)

Um cão treinado o acompanha e age no seu turno. Ele soma seu **Bônus de Proficiência** à CA, ataques e dano, e alerta o grupo sobre Infectados a até **18 m**.

#### Anatomia Comparada (5º Nível)

Você conhece os pontos fracos de corpos vivos e infectados: seus ataques causam +**1d6** de dano contra animais e Infectados.

:::

# Cientistas {#cientistas img=archetypes/pesquisador.jpg arquetipo}

*"Compreender o desastre é o primeiro passo para sobreviver a ele."*

:::ficha
- **Perícia do Arquétipo:** Ciências
- **Vantagens do Arquétipo:** Método Científico e Química Improvisada
- **Especialidades:** Pesquisador, Físico-Químico, Biólogo
:::

Os Cientistas vivem em busca de respostas. Estudam o vírus, desenvolvem medicamentos improvisados, analisam substâncias perigosas e tentam recuperar parte do conhecimento perdido. Mesmo quando tudo parece condenado, continuam acreditando que a ciência pode mudar o destino da humanidade.

## Vantagens do Arquétipo

### Método Científico (1º Nível)

Com uma **Ação**, você analisa uma substância, item ou criatura que possa tocar ou ver a até **3 m**: descobre se é tóxica, contaminada ou infectada, e tem Vantagem no próximo teste de Inteligência (Ciências) sobre ela. Uma vez por dia, ao fim de um **Descanso Curto**, pode recuperar 1 uso de uma receita de Química Improvisada.

### Química Improvisada (1º Nível)

Produtos de limpeza, baterias e fertilizante viram ferramentas nas suas mãos.

:::receitas
:::receita Bomba de Fumaça
- **Tempo:** 10 minutos · uso: Ação
- **Alcance:** 9 m
- **Duração:** 1 minuto
- **Área:** esfera de 6 m
- **Componentes:** salitre e açúcar

com uma **Ação**, arremessa a até **9 m**; esfera de fumaça densa de **6 m** por 1 minuto. Infectados perdem seu rastro.
:::
:::receita Frasco de Ácido
- **Tempo:** 10 minutos · uso: Ação
- **Alcance:** 6 m
- **Ataque:** À distância
- **Dano:** 2d6 ácido
- **Componentes:** ácido de bateria ou muriático

com uma **Ação**, ataque à distância a até **6 m**, **2d6** de dano de ácido; também destrói uma fechadura ou corrente.
:::
:::receita Purificador de Água
- **Tempo:** 10 minutos
- **Componentes:** cloro ou iodo

torna potáveis até **4 L** de água.
:::
:::receita Clorofórmio
- **Tempo:** 10 minutos · uso: Ação
- **Alcance:** Toque
- **Duração:** 1 minuto
- **Teste:** Constituição · CD da Receita
- **Usos:** 1 uso

com uma **Ação**, você toca um humano Agarrado ou Incapacitado; Teste de Resistência de Constituição ou ele fica Inconsciente por 1 minuto.
:::

:::
## Especialidades

:::tabs
### Pesquisador

:::perfil archetypes/pesquisador.jpg
Estuda o vírus de perto para prever o próximo passo.

- **Testes de Resistência:** Inteligência e Constituição.
- **Atributos:** INT +4, DES +2, CON +2, CAR +2.
- **Perícias:** Ciências, Investigação, Tecnologia e Medicina.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** Kit de Primeiros Socorros (4 usos), caixa de antibióticos (10), microscópio, caderno e comunicador.
- **Proteção (CA 13):** roupas comuns (10), óculos de proteção (+1), jaleco (+1) e luvas de proteção (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Hipótese (1º Nível)

Com uma **Ação** observando uma criatura, você descobre uma Resistência, Imunidade ou fraqueza dela, ou o estágio de um Infectado.

#### Prognóstico (3º Nível)

Ao fim de um **Descanso Longo**, role **2d20** e anote. Antes de qualquer teste seu ou de uma criatura que você veja, pode trocar o d20 por um dos valores anotados. Os valores somem no próximo **Descanso Longo**.

#### Vacina Experimental (5º Nível)

Com uma amostra de Infectado e 8 horas de trabalho, você prepara 1 dose. Por 24 horas, quem a toma tem Vantagem no Teste de Resistência contra Infecção. Uma dose por semana.

### Físico-Químico

:::perfil archetypes/fisico-quimico.jpg
Reações controladas, explosões precisas.

- **Testes de Resistência:** Inteligência e Sabedoria.
- **Atributos:** INT +4, DES +2, CON +2, SAB +2.
- **Perícias:** Ciências, Prestidigitação, Investigação e Engenharia.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** caixa de antibióticos (10), reagentes químicos (4 usos), microscópio, caderno e comunicador.
- **Proteção (CA 13):** roupas comuns (10), óculos de proteção (+1), jaleco (+1) e luvas de proteção (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Reação Controlada (1º Nível)

Receitas de Química Improvisada que causam dano somam seu modificador de Inteligência ao dano. Você escolhe até 2 aliados na área, que passam automaticamente no Teste de Resistência.

#### Bomba Caseira (3º Nível)

Nova receita (10 minutos; reagentes e recipiente): com uma **Ação**, arremessa a até **9 m**; criaturas num raio de **3 m** fazem Teste de Resistência de Destreza ou sofrem **3d6** de dano de concussão (metade se passarem). Atrai Infectados.

#### Catalisador (5º Nível)

Você cria cada receita de Química Improvisada 2 vezes por **Descanso Longo**.

### Biólogo

:::perfil archetypes/biologo.jpg
Entende o ecossistema que nasceu depois do colapso, inclusive o dos Infectados.

- **Testes de Resistência:** Constituição e Sabedoria.
- **Atributos:** SAB +4, DES +2, CON +2, INT +2.
- **Perícias:** Ciências, Investigação, Natureza e Adestramento.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** caixa de antibióticos (10), reagentes químicos (4 usos), microscópio, caderno e comunicador.
- **Proteção (CA 13):** roupas comuns (10), óculos de proteção (+1), jaleco (+1) e luvas de proteção (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Ecologia (1º Nível)

Vantagem em Inteligência (Natureza) para identificar plantas, fungos e animais, e em testes para coletar alimento.

#### Comportamento dos Infectados (3º Nível)

Vantagem em Furtividade e Percepção contra Infectados. Com 10 minutos de observação, você prevê para onde uma horda vai se mover na próxima hora.

#### Antídoto (5º Nível)

Nova receita (10 minutos; ervas e reagentes): neutraliza qualquer veneno e dá Vantagem contra Intoxicação Alimentar por 24 horas.

:::

# Investigadores {#investigadores img=archetypes/policial-federal.jpg arquetipo}

*"Todo lugar conta uma história. Toda história deixa rastros."*

:::ficha
- **Perícia do Arquétipo:** Investigação
- **Vantagens do Arquétipo:** Especialista e Kit de Investigação. A partir daqui, a apresentação só traz nomes, Testes de Resistência e CA; o resto das fichas é proposta
- **Especialidades:** Policial Federal, Legista, Jornalista
:::

Poucos enxergam o que passa despercebido. Os Investigadores analisam cenas de crime, investigam desaparecimentos, coletam evidências e descobrem verdades escondidas. Onde outros veem só destruição, eles encontram respostas.

## Vantagens do Arquétipo

### Especialista (1º Nível)

Escolha 2 perícias em que tenha proficiência: você dobra o **Bônus de Proficiência** nelas. Além disso, com uma **Ação Bônus**, faz um teste de Sabedoria (Intuição) contra Carisma (Enganação) de uma criatura que veja: se vencer, descobre a próxima intenção dela (atacar, fugir, mentir).

### Kit de Investigação (1º Nível)

Um investigador transforma lixo em ferramenta e boato em mapa.

:::receitas
:::receita Mapa da Região
- **Tempo:** 1 hora de observação

o grupo tem Vantagem para se orientar na área e encontra 1 local de saque extra nela.
:::
:::receita Gazua Improvisada
- **Tempo:** 10 minutos
- **Componentes:** grampos ou arame
- **Usos:** 3 usos

permite abrir fechaduras com Destreza (Prestidigitação).
:::
:::receita Rádio de Escuta
- **Tempo:** 1 hora
- **Alcance:** 5 km
- **Duração:** 8 horas
- **Componentes:** rádio ou scanner quebrado

por 8 horas, capta transmissões de grupos humanos a até **5 km**.
:::
:::receita Dossiê
- **Tempo:** 10 minutos de pesquisa
- **Duração:** Até o próximo Descanso Longo

Vantagem em testes de Carisma contra uma pessoa ou facção específica até o próximo **Descanso Longo**.
:::

:::
## Especialidades

:::tabs
### Policial Federal

:::perfil archetypes/policial-federal.jpg
Interroga, lê mentiras e atira quando precisa.

- **Testes de Resistência:** Destreza e Sabedoria.
- **Atributos:** SAB +4, DES +2, CON +2, INT +2.
- **Perícias:** Investigação, Intuição, Armas de Fogo e Percepção.
- **Proficiências:** Lâminas Leves e Armamento Leve.
- **Equipamento:** pistola pesada (**2d4+4**), 2 pentes de pistola (10), algemas, lanterna e distintivo.
- **Proteção (CA 13):** roupas comuns (10), colete balístico (+2, RD 5) e luvas táticas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Interrogatório (1º Nível)

Vantagem em Intimidação e Intuição para extrair informação de um humano sob sua custódia.

#### Leitura de Combate (3º Nível)

Quando vence o teste de Intuição do Especialista contra uma criatura, seus ataques contra ela causam +**1d6** de dano até o fim do seu próximo turno.

#### Faro para Mentira (5º Nível)

Em testes de Intuição para detectar mentira, um resultado de 7 ou menos no d20 conta como 8.

### Legista

:::perfil archetypes/legista.jpg
Lê os mortos e sabe exatamente onde cortar.

- **Testes de Resistência:** Destreza e Inteligência.
- **Atributos:** INT +4, DES +2, CON +2, SAB +2.
- **Perícias:** Investigação, Medicina, Ciências e Percepção.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** bisturi (**1d4**), kit de autópsia, lanterna e caderno.
- **Proteção (CA 13):** roupas comuns (10), máscara de proteção (+1), jaleco (+1) e luvas de proteção (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Autópsia (1º Nível)

Com 10 minutos num cadáver, você descobre a causa e a hora da morte, e se ele estava infectado e há quanto tempo.

#### Ponto Vital (3º Nível)

Ataques com Lâminas Leves contra criaturas Surpresas, Caídas ou Incapacitadas causam +**2d6** de dano.

#### Estômago de Necrotério (5º Nível)

Vantagem em Testes de Resistência contra doenças, Intoxicação e cenas de horror envolvendo cadáveres.

### Jornalista

:::perfil archetypes/jornalista.jpg
Fontes, contatos e a verdade que ninguém quer ouvir.

- **Testes de Resistência:** Destreza e Carisma.
- **Atributos:** CAR +4, DES +2, INT +2, SAB +2.
- **Perícias:** Investigação, Persuasão, Enganação e Intuição.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** canivete (**1d4**), câmera com carregador, gravador, caderno e lanterna.
- **Proteção (CA 13):** roupas comuns (10), jaqueta (+1), luvas (+1) e tênis (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Fontes (1º Nível)

Em qualquer comunidade, com 1 hora você encontra um informante e descobre 1 rumor verdadeiro sobre o lugar.

#### Entrevista (3º Nível)

Vantagem em Persuasão e Enganação para obter informação; o alvo não percebe o que revelou.

#### Furo de Reportagem (5º Nível)

Ao divulgar uma denúncia por rádio, jornal ou mural, a atitude de uma comunidade muda um grau a favor ou contra a pessoa ou facção exposta.

:::

# Produtores {#produtores img=archetypes/fazendeiro.jpg arquetipo}

*"A sobrevivência começa na terra."*

:::ficha
- **Perícia do Arquétipo:** Natureza
- **Vantagens do Arquétipo:** Colheita e Despensa do Campo
- **Especialidades:** Fazendeiro, Agricultor, Botânico
:::

Quando os estoques acabaram, foram eles que mantiveram a humanidade alimentada. Os Produtores dominam o cultivo, a criação de animais e o manejo da natureza, e transformam ambientes hostis em lugares capazes de sustentar uma comunidade.

## Vantagens do Arquétipo

### Colheita (1º Nível)

Uma vez por dia, após 1 hora coletando, caçando ou pescando num ambiente natural, você obtém **1d4** + modificador de Sabedoria porções de comida, sem teste.

### Despensa do Campo (1º Nível)

Você sabe conservar, curar e acalmar com o que a terra dá.

:::receitas
:::receita Frutos Restauradores
- **Tempo:** 1 hora
- **Cura:** 1 PV
- **Componentes:** frutas e mel

5 porções secas; cada uma **Recupera** 1 **Ponto de Vida** e conta como meia porção de comida.
:::
:::receita Conserva
- **Tempo:** 1 hora
- **Duração:** 30 dias
- **Componentes:** sal, vinagre ou óleo

até 4 porções de vegetais ou carne passam a durar 30 dias.
:::
:::receita Chá Calmante
- **Tempo:** 10 minutos
- **Componentes:** ervas

uma criatura recupera 1 ponto de **Sanidade**.
:::
:::receita Cataplasma
- **Tempo:** Ação
- **Cura:** 1d6 + Bônus de Proficiência PV
- **Componentes:** ervas e pano

a criatura **Recupera** **1d6** + **Bônus de Proficiência** **Pontos de Vida** e tem Vantagem no próximo Teste de Resistência contra Intoxicação Alimentar ou veneno.
:::

:::
## Especialidades

:::tabs
### Fazendeiro

:::perfil archetypes/fazendeiro.jpg
Cria animais e aguenta o trabalho pesado do campo.

- **Testes de Resistência:** Força e Constituição.
- **Atributos:** FOR +4, DES +2, CON +2, SAB +2.
- **Perícias:** Natureza, Adestramento, Atletismo e Sobrevivência.
- **Proficiências:** Ferramentas Pesadas, Escopeta e Armas Improvisadas.
- **Equipamento:** forcado (**1d8**), espingarda rural (**2d10**), 1 carga de cartuchos (4), corda e balde.
- **Proteção (CA 13):** roupas de trabalho (10), chapéu (+1), luvas de couro (+1) e botas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Criação (1º Nível)

Cada animal de criação que você mantém produz 1 porção de comida por dia (leite ou ovos), se tiver água e pasto.

#### Força do Campo (3º Nível)

Sua Capacidade de Carga dobra, e você tem Vantagem em Força para empurrar, puxar e levantar.

#### Abate (5º Nível)

De um animal de grande porte você obtém **2d6** + modificador de Sabedoria porções de carne.

### Agricultor

:::perfil archetypes/agricultor.jpg
Transforma terreno baldio em horta.

- **Testes de Resistência:** Constituição e Sabedoria.
- **Atributos:** SAB +4, FOR +2, DES +2, CON +2.
- **Perícias:** Natureza, Sobrevivência, Engenharia e Percepção.
- **Proficiências:** Ferramentas Leves, Lâminas Pesadas e Armas Improvisadas.
- **Equipamento:** enxada (**1d6**), facão (**1d8**), sementes (10 porções) e regador.
- **Proteção (CA 13):** roupas de trabalho (10), chapéu (+1), luvas de couro (+1) e botas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Horta (1º Nível)

Em 7 dias você monta uma horta que produz **1d4** porções por dia enquanto for cuidada e regada (**2 L** de água por dia).

#### Sementes (3º Nível)

De qualquer vegetal ou fruta você separa sementes viáveis para uma nova horta.

#### Colheita Farta (5º Nível)

Suas hortas produzem o dobro, e uma vez por estação você faz uma colheita extra de **4d6** porções.

### Botânico

:::perfil archetypes/botanico.jpg
Ervas que curam, venenos que matam e fungos que espantam.

- **Testes de Resistência:** Inteligência e Sabedoria.
- **Atributos:** SAB +4, DES +2, CON +2, INT +2.
- **Perícias:** Natureza, Ciências, Medicina e Percepção.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** canivete (**1d4**), guia de plantas, lupa e frascos.
- **Proteção (CA 13):** roupas de trabalho (10), chapéu (+1), luvas de couro (+1) e botas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Herbalismo (1º Nível)

Nova receita (10 minutos; ervas): Remédio de Ervas que **Recupera** **1d8** + modificador de Sabedoria **Pontos de Vida**.

#### Veneno Natural (3º Nível)

Nova receita (10 minutos): uma arma causa +**1d6** de dano de veneno por 1 minuto; o alvo faz Teste de Resistência de Constituição ou fica Envenenado.

#### Defumador de Fungos (5º Nível)

Nova receita (1 hora): queimado, cria uma área de **6 m** que Infectados evitam por 1 hora, a menos que sejam atacados.

:::

# Construtores {#construtores img=archetypes/engenheiro.jpg arquetipo}

*"Toda fortaleza começou com alguém disposto a reconstruir."*

:::ficha
- **Perícia do Arquétipo:** Engenharia
- **Vantagens do Arquétipo:** Reparo e Obras de Campo
- **Especialidades:** Engenheiro, Operário, Artesão
:::

Especialistas em erguer, reparar e adaptar estruturas, os Construtores transformam ruínas em lares e sucata em recursos valiosos. Barricadas, sistemas elétricos e oficinas funcionam graças às mãos deles.

## Vantagens do Arquétipo

### Reparo (1º Nível)

Com 1 minuto e ferramentas, você conserta um item quebrado (proteção, arma branca, ferramenta, porta), que volta ao estado normal. Testes de Inteligência (Engenharia) para construir ou desmontar têm Vantagem.

### Obras de Campo (1º Nível)

Pregos, tábuas e arame: o básico que separa um abrigo de um cemitério.

:::receitas
:::receita Barricada
- **Tempo:** 10 minutos
- **Componentes:** tábuas ou móveis

bloqueia uma porta ou janela. CA 15 e 20 **Pontos de Vida** + 5 por Nível seu.
:::
:::receita Armadilha de Pregos
- **Tempo:** 1 minuto
- **Área:** quadrado de 1,5 m
- **Dano:** 1d6 perfurante
- **Teste:** Destreza · CD da Receita

cobre um quadrado de **1,5 m**; quem entra faz Teste de Resistência de Destreza ou sofre **1d6** de dano perfurante e perde **3 m** de **Deslocamento** até o fim do turno.
:::
:::receita Arma Modificada
- **Tempo:** 10 minutos
- **Dano:** +1d4
- **Componentes:** pregos ou lâminas

uma arma branca causa +**1d4** de dano até você tirar 1 natural numa Jogada de Ataque com ela.
:::
:::receita Alarme de Latas
- **Tempo:** 10 minutos
- **Área:** perímetro de 9 m

um perímetro de até **9 m** faz barulho quando alguém o cruza.
:::

:::
## Especialidades

:::tabs
### Engenheiro

:::perfil archetypes/engenheiro.jpg
Planeja a fortaleza antes do primeiro prego.

- **Testes de Resistência:** Inteligência e Constituição.
- **Atributos:** INT +4, DES +2, CON +2, SAB +2.
- **Perícias:** Engenharia, Ciências, Tecnologia e Investigação.
- **Proficiências:** Ferramentas Leves, Armas Improvisadas e Armas Modificadas.
- **Equipamento:** chave inglesa (**1d6**), trena, prancheta, caixa de ferramentas e lanterna.
- **Proteção (CA 13):** roupas de trabalho (10), capacete de obra (+1), óculos de proteção (+1) e botas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Projeto (1º Nível)

Suas construções levam metade do tempo, e suas barricadas têm +10 **Pontos de Vida**.

#### Ponto Fraco (3º Nível)

Com 1 minuto de análise, você acha o ponto fraco de uma estrutura: seus ataques e os de aliados guiados por você causam dano dobrado a ela.

#### Fortificação (5º Nível)

Com 8 horas e ajuda de pelo menos 2 pessoas, você transforma um prédio em abrigo fortificado: todas as entradas ganham barricadas de CA 17.

### Operário

:::perfil archetypes/operario.jpg
Mãos grossas, marreta pesada.

- **Testes de Resistência:** Força e Constituição.
- **Atributos:** FOR +4, DES +2, CON +2, SAB +2.
- **Perícias:** Engenharia, Atletismo, Briga e Percepção.
- **Proficiências:** Ferramentas Leves, Ferramentas Pesadas e Armas Improvisadas.
- **Equipamento:** marreta (**1d10**), martelo (**1d6**), pregos e serrote.
- **Proteção (CA 16):** macacão (12), capacete de obra (+1), luvas de couro (+1) e botas com biqueira de aço (+2).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Braço Forte (1º Nível)

Ferramentas usadas como arma causam +2 de dano, e você tem Vantagem para quebrar objetos.

#### Demolição (3º Nível)

Com uma **Ação**, você derruba uma porta, cerca ou parede leve sem teste.

#### Incansável (5º Nível)

Você trabalha ou marcha até 12 horas sem **Exaustão** e tem Vantagem nos testes contra ela.

### Artesão

:::perfil archetypes/artesao.jpg
Faz em uma tarde o que a fábrica fazia em série.

- **Testes de Resistência:** Destreza e Sabedoria.
- **Atributos:** DES +4, CON +2, INT +2, SAB +2.
- **Perícias:** Engenharia, Artesanato, Prestidigitação e Percepção.
- **Proficiências:** Ferramentas Leves, Armas Modificadas e Arcos.
- **Equipamento:** kit de ferramentas manuais, canivete multiuso (**1d4**), couro e cola.
- **Proteção (CA 14):** avental de couro (12), luvas de couro (+1) e botas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Mão Habilidosa (1º Nível)

Suas receitas e fabricações levam metade do tempo.

#### Obra-Prima (3º Nível)

Uma vez por semana, uma arma ou proteção feita por você ganha +1 permanente (ataque e dano, ou CA).

#### Reaproveitamento (5º Nível)

Ao desmontar um item, você recupera metade dos materiais usados para fazê-lo.

:::

# Exploradores {#exploradores img=archetypes/cacador.jpg arquetipo}

*"A natureza nunca deixou de ser uma aliada."*

:::ficha
- **Perícia do Arquétipo:** Sobrevivência
- **Vantagens do Arquétipo:** Fúria de Sobrevivente e Vida no Limite
- **Especialidades:** Caçador, Sobrevivencialista, Guia Ambiental
:::

Enquanto muitos dependem das cidades, eles aprenderam a viver longe delas. Conhecem florestas, rios e montanhas como ninguém, rastreiam animais, encontram abrigo e sobrevivem semanas sem nenhuma infraestrutura.

## Vantagens do Arquétipo

### Fúria de Sobrevivente (1º Nível)

Com uma **Ação Bônus**, por 1 minuto: Vantagem em testes e Testes de Resistência de Força, +2 no dano corpo a corpo e Resistência a dano de concussão, cortante e perfurante. Termina se você não atacar nem sofrer dano até o fim do seu turno. Usos: 2 por **Descanso Longo**.

### Vida no Limite (1º Nível)

Você faz o necessário com o que tiver à mão.

:::receitas
:::receita Lança Improvisada
- **Tempo:** 10 minutos
- **Alcance:** 6/18 m
- **Dano:** 1d6 perfurante
- **Componentes:** cabo e faca

**1d6** de dano perfurante, arremesso **6/18 m**.
:::
:::receita Abrigo Rápido
- **Tempo:** 10 minutos

protege até 4 criaturas de chuva e frio; um **Descanso Longo** feito nele conta normalmente.
:::
:::receita Filtro de Água
- **Tempo:** 10 minutos
- **Componentes:** garrafa, areia e carvão

torna potáveis até **2 L** de água.
:::
:::receita Camuflagem de Odor
- **Tempo:** 10 minutos
- **Duração:** 1 hora
- **Teste:** Constituição · CD 10
- **Componentes:** sangue e restos de Infectado

por 1 hora, Infectados não o notam, a menos que você faça barulho ou ataque. Quem a aplica com **Sangramento** ou com PV abaixo do máximo faz Teste de Resistência de Constituição CD 10; se falhar, entra em Incubação.
:::

:::
## Especialidades

:::tabs
### Caçador

:::perfil archetypes/cacador.jpg
Marca a presa e não a perde de vista.

- **Testes de Resistência:** Destreza e Sabedoria.
- **Atributos:** DES +4, FOR +2, CON +2, SAB +2.
- **Perícias:** Sobrevivência, Furtividade, Percepção e Natureza.
- **Proficiências:** Arcos, Rifle de Precisão e Lâminas Leves.
- **Equipamento:** arco composto (**1d8**) com 20 flechas ou rifle de caça (**3d4**) com 12 munições .22 LR, e faca de caça (**1d6**).
- **Proteção (CA 13):** roupa camuflada (11), colete de caça (+1) e botas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Presa Marcada (1º Nível)

Com uma **Ação Bônus**, você marca uma criatura por 1 hora: seus ataques contra ela causam +**1d6** de dano, e você tem Vantagem para rastreá-la.

#### Abate Limpo (3º Nível)

Um acerto crítico contra uma criatura Surpresa causa o dano máximo dos dados.

#### Rastro Frio (5º Nível)

Você segue rastros de até 7 dias e nunca perde a trilha de uma Presa Marcada.

### Sobrevivencialista

:::perfil archetypes/sobrevivencialista.jpg
Aguenta o que ninguém aguenta.

- **Testes de Resistência:** Constituição e Sabedoria.
- **Atributos:** CON +4, FOR +2, DES +2, SAB +2.
- **Perícias:** Sobrevivência, Natureza, Medicina e Atletismo.
- **Proficiências:** Lâminas Pesadas, Ferramentas Leves e Armas Improvisadas.
- **Equipamento:** facão (**1d8**), machadinha (**1d6**), pederneira, corda e filtro de água.
- **Proteção (CA 13):** roupa reforçada (11), jaqueta (+1) e botas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Casca Grossa (1º Nível)

Sem proteção pesada, sua CA é 10 + modificador de Destreza + modificador de Constituição, se isso for maior que a da sua proteção.

#### Comer de Tudo (3º Nível)

Você come carne crua, insetos e comida vencida sem Intoxicação Alimentar, e aguenta o dobro do tempo sem comida antes da Fome.

#### Ainda de Pé (5º Nível)

Ao cair a 0 **Pontos de Vida**, faça um Teste de Resistência de Constituição CD 10: se passar, fica com 1. A CD sobe 5 a cada uso até o próximo **Descanso Curto**.

### Guia Ambiental

:::perfil archetypes/guia-ambiental.jpg
Leva o grupo pelo caminho que os Infectados não conhecem.

- **Testes de Resistência:** Destreza e Sabedoria.
- **Atributos:** SAB +4, DES +2, CON +2, INT +2.
- **Perícias:** Sobrevivência, Natureza, Percepção e Acrobacias.
- **Proficiências:** Lâminas Leves, Arcos e Armas Improvisadas.
- **Equipamento:** canivete (**1d4**), bússola, mapa da região, binóculos e corda.
- **Proteção (CA 13):** roupa reforçada (11), jaqueta (+1) e botas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Trilha Segura (1º Nível)

O grupo que você guia viaja em ritmo normal sem perder Furtividade e nunca se perde.

#### Leitura do Clima (3º Nível)

Você prevê o clima das próximas 24 horas, e o grupo tem Vantagem nos testes contra frio, calor e tempestade.

#### Rota de Fuga (5º Nível)

Quando o grupo foge de um combate, cada aliado ganha +**3 m** de **Deslocamento** e Vantagem em Furtividade até o fim da fuga.

:::

# Técnicos {#tecnicos img=archetypes/mecanico.jpg arquetipo}

*"Nada é inútil nas mãos de quem sabe consertar."*

:::ficha
- **Perícia do Arquétipo:** Tecnologia
- **Vantagens do Arquétipo:** Gambiarra e Eletrônica de Sucata
- **Especialidades:** Mecânico, Eletricista, Técnico de T.I.
:::

Os Técnicos enxergam potencial onde outros veem sucata. Reparam motores, fabricam ferramentas, adaptam equipamentos e mantêm tecnologias funcionando mesmo décadas depois do colapso.

## Vantagens do Arquétipo

### Gambiarra (1º Nível)

Quando usa um item de recurso, você pode aplicar uma destas mudanças:

- **Estendida:** dobra a duração do efeito.
- **Distante:** dobra o alcance.
- **Rápida:** um item que exige **Ação** passa a exigir **Ação Bônus**.

Usos: 1 + modificador de Inteligência por **Descanso Longo**.

### Eletrônica de Sucata (1º Nível)

Fios, pilhas e placas de aparelhos mortos ainda têm muito a dar.

:::receitas
:::receita Taser Improvisado
- **Tempo:** 10 minutos
- **Duração:** Até o fim do próximo turno dele
- **Ataque:** Corpo a corpo
- **Dano:** 1d8 elétrico
- **Teste:** Constituição · CD da Receita
- **Componentes:** bateria e fios
- **Usos:** 3 usos

ataque corpo a corpo com uma **Ação**, **1d8** de dano elétrico; um humano faz Teste de Resistência de Constituição ou fica Atordoado até o fim do próximo turno dele.
:::
:::receita Distrator Sonoro
- **Tempo:** 10 minutos
- **Alcance:** 18 m
- **Duração:** 1 minuto
- **Componentes:** despertador, celular ou alarme

toca num ponto a até **18 m** por 1 minuto e atrai Infectados para lá.
:::
:::receita Gerador de Manivela
- **Tempo:** 1 hora
- **Duração:** Até o próximo Descanso Longo

recarrega lanterna, rádio ou celular sem bateria até o próximo **Descanso Longo**.
:::

:::
## Especialidades

:::tabs
### Mecânico

:::perfil archetypes/mecanico.jpg
Motor nenhum morre nas mãos dele.

- **Testes de Resistência:** Força e Inteligência.
- **Atributos:** INT +4, FOR +2, DES +2, CON +2.
- **Perícias:** Tecnologia, Engenharia, Prestidigitação e Atletismo.
- **Proficiências:** Ferramentas Leves, Ferramentas Pesadas e Armas Improvisadas.
- **Equipamento:** chave de roda (**1d8**), caixa de ferramentas, macaco hidráulico e galão de **5 L**.
- **Proteção (CA 14):** macacão (12), luvas de couro (+1) e botas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Diagnóstico (1º Nível)

Com uma **Ação**, você sabe o que há de errado com uma máquina ou veículo. Seus reparos em veículos **Recuperam** + **Bônus de Proficiência** **Pontos de Vida**.

#### Motor Envenenado (3º Nível)

Com 1 hora, um veículo ganha +**6 m** de **Deslocamento**, mas gasta o dobro de combustível até você desfazer.

#### Canibalizar (5º Nível)

Com 1 hora, você desmonta uma máquina e tira dela peças para consertar outra do mesmo tipo sem teste.

### Eletricista

:::perfil archetypes/eletricista.jpg
Onde há fio, há luz, e às vezes choque.

- **Testes de Resistência:** Destreza e Inteligência.
- **Atributos:** DES +4, CON +2, INT +2, SAB +2.
- **Perícias:** Tecnologia, Engenharia, Prestidigitação e Percepção.
- **Proficiências:** Ferramentas Leves e Armas Improvisadas.
- **Equipamento:** alicate, chave de fenda (**1d4**), fita isolante, multímetro e rolo de fio.
- **Proteção (CA 16):** uniforme (12), capacete (+1), óculos de proteção (+1), luvas isolantes (+1) e botas isolantes (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Ligação Elétrica (1º Nível)

Resistência a dano elétrico. Com 10 minutos, você religa ou corta a energia de um prédio que ainda tenha fonte.

#### Cerca Elétrica (3º Nível)

Nova receita (1 hora; bateria de carro e fios): cerca de até **9 m**; a bateria dura 8 horas e recarrega com 1 hora de veículo ligado ou num gerador; quem a toca sofre **2d6** de dano elétrico.

#### Rede de Energia (5º Nível)

Você mantém um gerador ou painel solar funcionando: o abrigo tem luz, e a comida guardada nele dura o dobro.

### Técnico de T.I.

:::perfil archetypes/tecnico-de-ti.jpg
Ainda há dados nas máquinas mortas, e ele sabe ler.

- **Testes de Resistência:** Inteligência e Sabedoria.
- **Atributos:** INT +4, DES +2, SAB +2, CAR +2.
- **Perícias:** Tecnologia, Investigação, Ciências e Prestidigitação.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** notebook com carregador solar, pendrive, cabos, rádio e canivete (**1d4**).
- **Proteção (CA 12):** roupas comuns (10), jaqueta (+1) e tênis (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Acesso (1º Nível)

Vantagem em Inteligência (Tecnologia) para invadir portas eletrônicas, câmeras e cofres digitais.

#### Rede Mesh (3º Nível)

Com 1 hora, os rádios e celulares do grupo se comunicam até **5 km** sem torre.

#### Arquivo Digital (5º Nível)

De cada computador ou servidor funcionando, você recupera 1 informação útil: um mapa, um registro do Comando ou a localização de um estoque.

:::

# Provedores {#provedores img=archetypes/chef.jpg arquetipo}

*"Nenhuma comunidade resiste de estômago vazio."*

:::ficha
- **Perícia do Arquétipo:** Culinária
- **Vantagens do Arquétipo:** Cozinha de Sobrevivência e Cozinha de Guerra
- **Especialidades:** Chef, Padeiro, Açougueiro
:::

Mais do que cozinheiros, os Provedores sabem conservar alimentos, aproveitar cada recurso e transformar ingredientes escassos em refeições nutritivas. Sua habilidade mantém a moral e a força dos sobreviventes.

## Vantagens do Arquétipo

### Cozinha de Sobrevivência (1º Nível)

Ao servir uma refeição durante um **Descanso Curto**, cada criatura que comer **Recupera** +**1d6** **Pontos de Vida** ao gastar Dados de Vida. Durante um **Descanso Longo**, cada criatura que comer recebe um dado de Moral (**1d6**) para somar a um teste até o próximo **Descanso Longo**.

### Cozinha de Guerra (1º Nível)

Nada se perde na sua panela.

:::receitas
:::receita Ensopado Comunitário
- **Tempo:** 1 hora
- **Componentes:** água e sobras

2 porções de comida rendem 4.
:::
:::receita Café Forte
- **Tempo:** 10 minutos
- **Componentes:** café

uma criatura remove 1 nível de **Exaustão**.
:::
:::receita Charque
- **Tempo:** 8 horas
- **Duração:** 30 dias
- **Componentes:** sal

até 4 porções de carne passam a durar 30 dias.
:::
:::receita Doce Caseiro
- **Tempo:** 1 hora
- **Componentes:** açúcar

uma criatura recupera 1 ponto de **Sanidade**.
:::

:::
## Especialidades

:::tabs
### Chef

:::perfil archetypes/chef.jpg
A refeição que lembra o mundo de antes.

- **Testes de Resistência:** Sabedoria e Carisma.
- **Atributos:** SAB +4, DES +2, CON +2, CAR +2.
- **Perícias:** Culinária, Persuasão, Natureza e Percepção.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** faca de chef (**1d4**), panela, temperos, fogareiro e 3 porções de comida.
- **Proteção (CA 13):** dólmã (11), avental (+1) e luvas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Banquete (1º Nível)

Quem come sua refeição num **Descanso Longo** recebe **Pontos de Vida Temporários** iguais ao seu Nível + modificador de Sabedoria.

#### Paladar Apurado (3º Nível)

Pelo cheiro e gosto, você sabe se uma comida ou bebida está estragada, contaminada ou envenenada.

#### Cozinha de Fartura (5º Nível)

Cada porção que você cozinha alimenta 2 pessoas.

### Padeiro

:::perfil archetypes/padeiro.jpg
Pão quente é a primeira coisa que faz um abrigo parecer casa.

- **Testes de Resistência:** Constituição e Sabedoria.
- **Atributos:** CON +4, FOR +2, SAB +2, CAR +2.
- **Perícias:** Culinária, Artesanato, Atletismo e Persuasão.
- **Proficiências:** Bastões Leves e Armas Improvisadas.
- **Equipamento:** rolo de massa (**1d4**), **2 kg** de farinha, fermento e assadeira.
- **Proteção (CA 13):** dólmã (11), avental (+1) e luvas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Pão de Cada Dia (1º Nível)

Com 1 hora, **1 kg** de farinha rende 4 porções de pão que duram 7 dias.

#### Forno Improvisado (3º Nível)

Com 1 hora, você constrói um forno de tijolos. Num abrigo com forno, cada **Descanso Longo** remove 1 nível extra de **Exaustão**.

#### Fermentação (5º Nível)

Nova receita (3 dias; frutas ou grãos): uma bebida fermentada que faz quem a toma recuperar 1 ponto de **Sanidade**.

### Açougueiro

:::perfil archetypes/acougueiro.jpg
Nada do animal se perde, e o cutelo sabe onde cortar.

- **Testes de Resistência:** Força e Constituição.
- **Atributos:** FOR +4, DES +2, CON +2, SAB +2.
- **Perícias:** Culinária, Armas Brancas, Intimidação e Natureza.
- **Proficiências:** Lâminas Leves e Lâminas Pesadas.
- **Equipamento:** cutelo (**1d8**), faca de desossa (**1d4**), **1 kg** de sal e avental.
- **Proteção (CA 13):** dólmã (11), avental de couro (+1) e luvas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Desossa (1º Nível)

De cada animal abatido ou caçado, você tira o dobro de porções de carne.

#### Corte Preciso (3º Nível)

Ataques com lâminas contra criaturas Agarradas ou Caídas causam +**1d6** de dano.

#### Defumação (5º Nível)

Seu Charque fica pronto em 4 horas e rende até 8 porções.

:::

# Criminosos {#criminosos img=archetypes/traficante.jpg arquetipo}

*"Nem todo sobrevivente escolheu proteger os outros."*

:::ficha
- **Perícia do Arquétipo:** Furtividade
- **Vantagens do Arquétipo:** Ataque Furtivo e Mercado Negro
- **Especialidades:** Traficante, Ex-Presidiário, Ladrão
:::

Alguns aprenderam a sobreviver explorando o medo alheio. Acostumados ao submundo antes do colapso, os Criminosos dominam furtividade, intimidação, arrombamentos e o mercado clandestino. São aliados perigosos e inimigos ainda piores.

## Vantagens do Arquétipo

### Ataque Furtivo (1º Nível)

Uma vez por turno, ao acertar um ataque com Vantagem, ou com um aliado a até **1,5 m** do alvo, você causa +**1d6** de dano (**2d6** no 5º Nível e **3d6** no 9º). A arma precisa ser leve ou à distância.

### Mercado Negro (1º Nível)

Você sabe falsificar, esconder e passar pela fiscalização.

:::receitas
:::receita Marcas Falsas
- **Tempo:** 8 horas
- **Teste:** Inteligência (Investigação) · CD da Receita
- **Componentes:** alumínio e ferramentas

cria **2d10** Marcas falsas do tipo Mortas. Quem as examina faz teste de Inteligência (Investigação) contra a CD da Receita; quem é pego sofre a punição descrita no Cap. 6.
:::
:::receita Documento Falso
- **Tempo:** 1 hora
- **Componentes:** papel e carimbo

Vantagem em Carisma (Enganação) para passar pelos Portões ou por um posto de controle.
:::
:::receita Lâmina Escondida
- **Tempo:** 10 minutos

uma faca oculta na roupa; Vantagem em Destreza (Prestidigitação) para escondê-la numa revista, e o primeiro ataque com ela num combate tem Vantagem.
:::

:::
## Especialidades

:::tabs
### Traficante

:::perfil archetypes/traficante.jpg
Sabe o que todo mundo quer, e cobra caro por isso.

- **Testes de Resistência:** Destreza e Carisma.
- **Atributos:** CAR +4, DES +2, INT +2, SAB +2.
- **Perícias:** Furtividade, Enganação, Persuasão e Intimidação.
- **Proficiências:** Lâminas Leves e Armamento Leve.
- **Equipamento:** pistola compacta (**2d4+2**), 1 pente de munição leve (7) e 3 doses de entorpecente.
- **Proteção (CA 11):** roupas comuns (10) e jaqueta (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Contatos no Submundo (1º Nível)

Em qualquer comunidade, você encontra um comprador ou vendedor ilegal em 1 hora e vende entorpecentes e cigarros pelo dobro do preço em Marcas.

#### Química de Rua (3º Nível)

Nova receita (1 dia; remédios e reagentes): **1d4** doses de entorpecente.

#### Rede de Favores (5º Nível)

Um número de pessoas igual ao seu modificador de Carisma deve favores a você: abrigo, informação ou uma porta aberta, uma vez cada.

### Ex-Presidiário

:::perfil archetypes/ex-presidiario.jpg
Aprendeu a sobreviver muito antes do fim do mundo.

- **Testes de Resistência:** Força e Constituição.
- **Atributos:** FOR +4, DES +2, CON +2, SAB +2.
- **Perícias:** Furtividade, Briga, Intimidação e Intuição.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** estilete improvisado (**1d4**), soco inglês (**1d4**) e 2 maços de cigarro.
- **Proteção (CA 11):** roupas comuns (10) e jaqueta (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Lei da Cadeia (1º Nível)

Vantagem em Briga e Intimidação contra humanos. Seus golpes desarmados causam **1d4** + modificador de Força.

#### Olhos nas Costas (3º Nível)

Você não pode ser surpreendido e tem Vantagem em Intuição para perceber traição.

#### Couro Duro (5º Nível)

Resistência a dano de concussão.

### Ladrão

:::perfil archetypes/ladrao.jpg
Entra, pega e sai antes de alguém notar.

- **Testes de Resistência:** Destreza e Inteligência.
- **Atributos:** DES +4, INT +2, SAB +2, CAR +2.
- **Perícias:** Furtividade, Prestidigitação, Acrobacias e Percepção.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** pé de cabra (**1d8**), gazuas (10 usos), canivete (**1d4**), lanterna e mochila.
- **Proteção (CA 11):** roupas escuras (10) e luvas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Mãos Rápidas (1º Nível)

Com uma **Ação Bônus**, você faz um teste de Prestidigitação, abre uma fechadura ou usa um item.

#### Escalador (3º Nível)

Escalar não custa **Deslocamento** extra, e seu salto aumenta em metros iguais ao modificador de Destreza.

#### Saque Rápido (5º Nível)

Ao vasculhar um local, role 2 vezes na tabela de saque e fique com o melhor resultado.

:::

# Condutores {#condutores img=archetypes/motoboy.jpg arquetipo}

*"Enquanto houver estradas, ainda haverá esperança."*

:::ficha
- **Perícia do Arquétipo:** Prestidigitação
- **Vantagens do Arquétipo:** Mãos no Volante e Oficina Móvel
- **Especialidades:** Motoboy, Caminhoneiro, Motorista
:::

Especialistas em conduzir qualquer veículo, os Condutores conectam comunidades isoladas, escoltam comboios e cumprem missões arriscadas entre territórios infestados. Sua habilidade pode ser a diferença entre viver e morrer.

## Vantagens do Arquétipo

### Mãos no Volante (1º Nível)

Entrar ou sair de um veículo custa só **1,5 m** de **Deslocamento**. Quando o veículo que você conduz sofre um ataque, você pode usar sua **Reação** para reduzir o dano em **1d10** + **Bônus de Proficiência**.

### Oficina Móvel (1º Nível)

Você mantém qualquer coisa com rodas andando.

:::receitas
:::receita Ligação Direta
- **Tempo:** 1 minuto

liga um veículo sem chave.
:::
:::receita Combustível Improvisado
- **Tempo:** 1 hora
- **Componentes:** mangueira ou alambique

extrai ou destila **1d4** L de combustível.
:::
:::receita Reparo de Veículo
- **Tempo:** 10 minutos
- **Cura:** 2d8 + Bônus de Proficiência PV

o veículo **Recupera** **2d8** + **Bônus de Proficiência** **Pontos de Vida**.
:::
:::receita Blindagem Improvisada
- **Tempo:** 1 hora
- **Duração:** Até ser destruída
- **Componentes:** chapas e grades

+2 na CA do veículo até ser destruída.
:::

:::
## Especialidades

:::tabs
### Motoboy

:::perfil archetypes/motoboy.jpg
Corta a cidade por onde nenhum carro passa.

- **Testes de Resistência:** Destreza e Constituição.
- **Atributos:** DES +4, CON +2, SAB +2, CAR +2.
- **Perícias:** Prestidigitação, Acrobacias, Percepção e Furtividade.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** moto com meio tanque, capacete, mochila de entrega e canivete (**1d4**).
- **Proteção (CA 12):** roupas comuns (10), capacete de moto (+1) e luvas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Corta-Fila (1º Nível)

Na moto, você ignora terreno difícil causado por destroços e passa por espaços de **1 m**.

#### Ataque Montado (3º Nível)

Pilotando, você tem Vantagem em ataques corpo a corpo contra criaturas a pé de tamanho Médio ou menor.

#### Salto da Moto (5º Nível)

Viagens de moto levam metade do tempo. Se a moto bater ou cair, use sua **Reação** para saltar e sofrer só metade do dano.

### Caminhoneiro

:::perfil archetypes/caminhoneiro.jpg
Conhece cada estrada e cada parada do país.

- **Testes de Resistência:** Força e Constituição.
- **Atributos:** CON +4, FOR +2, SAB +2, CAR +2.
- **Perícias:** Prestidigitação, Engenharia, Atletismo e Intimidação.
- **Proficiências:** Ferramentas Pesadas, Escopeta e Armas Improvisadas.
- **Equipamento:** chave de roda (**1d8**), garrafa térmica de café, rádio PX e mapas rodoviários.
- **Proteção (CA 11):** roupas comuns (10) e jaqueta (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Rádio PX (1º Nível)

Pelo rádio, você ouve outros motoristas e descobre 1 rumor por dia sobre estradas, bloqueios e comboios.

#### Carga Pesada (3º Nível)

O veículo que você dirige carrega o dobro, e você dirige até 16 horas sem **Exaustão**.

#### Rolo Compressor (5º Nível)

Ao Atropelar com um veículo grande, você causa +**2d6** de dano e derruba todas as criaturas Médias no caminho.

### Motorista

:::perfil archetypes/motorista.jpg
Leva qualquer um, por qualquer rua, até o destino.

- **Testes de Resistência:** Destreza e Sabedoria.
- **Atributos:** DES +4, INT +2, SAB +2, CAR +2.
- **Perícias:** Prestidigitação, Percepção, Persuasão e Intuição.
- **Proficiências:** Lâminas Leves e Armamento Leve.
- **Equipamento:** chave de um carro popular (sem combustível), mapa da cidade, celular com carregador veicular e canivete (**1d4**).
- **Proteção (CA 11):** roupas comuns (10) e jaqueta (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Conhece a Cidade (1º Nível)

Você nunca se perde na cidade e tem Vantagem para achar rotas que evitem hordas e bloqueios.

#### Fuga em Alta Velocidade (3º Nível)

Em perseguições, você tem Vantagem em todos os testes de direção.

#### Direção Defensiva (5º Nível)

Passageiros do veículo que você dirige têm meia cobertura e Vantagem em Testes de Resistência contra colisões.

:::

# Acadêmicos {#academicos img=archetypes/estudante.jpg arquetipo}

*"O conhecimento só desaparece quando ninguém mais o ensina."*

:::ficha
- **Perícia do Arquétipo:** História
- **Vantagens do Arquétipo:** Arquivo de Conhecimento e Manuais de Sobrevivência
- **Especialidades:** Estudante, Professor, Bibliotecário
:::

Mesmo depois do fim do mundo, aprender continua essencial. Os Acadêmicos preservam o conhecimento, treinam novos sobreviventes e garantem que as próximas gerações não precisem recomeçar do zero.

## Vantagens do Arquétipo

### Arquivo de Conhecimento (1º Nível)

Você tem um caderno com 2 receitas de qualquer Arquétipo. Ao ler um manual ou observar alguém criar uma receita, pode copiá-la em 1 hora por Nível da receita. Você cria cada receita do caderno 1 vez por **Descanso Longo**.

### Manuais de Sobrevivência (1º Nível)

O que você sabe, você ensina.

:::receitas
:::receita Manual Prático
- **Tempo:** 1 hora
- **Duração:** Até o próximo Descanso Longo
- **Componentes:** papel

escolha 1 perícia; quem o ler tem Vantagem no próximo teste com ela até o próximo **Descanso Longo**.
:::
:::receita Aula
- **Tempo:** Durante um Descanso Longo
- **Duração:** Até o próximo Descanso Longo

um aliado ganha proficiência numa perícia sua até o próximo **Descanso Longo**.
:::
:::receita Mapa Histórico
- **Tempo:** 1 hora

você lembra onde ficavam bibliotecas, hospitais e depósitos e revela 1 local de saque na região.
:::

:::
## Especialidades

:::tabs
### Estudante

:::perfil archetypes/estudante.jpg
Ainda não sabe tudo, mas aprende rápido.

- **Testes de Resistência:** Destreza e Inteligência.
- **Atributos:** INT +4, DES +2, CON +2, SAB +2.
- **Perícias:** História, Tecnologia, Acrobacias e Ciências.
- **Proficiências:** Bastões Leves e Armas Improvisadas.
- **Equipamento:** mochila, 2 livros didáticos, celular com carregador portátil e taco (**1d6**).
- **Proteção (CA 10):** roupas comuns (10).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Aprende Rápido (1º Nível)

Uma vez por dia, depois de ver alguém usar uma perícia, você ganha proficiência nela até o próximo **Descanso Longo**.

#### Potencial (3º Nível)

Você ganha proficiência em 2 perícias novas à sua escolha.

#### Promessa (5º Nível)

Você ganha 1 Aptidão adicional, com perícia, equipamento e Vantagem.

### Professor

:::perfil archetypes/professor.jpg
Ensinar é a forma mais antiga de sobrevivência.

- **Testes de Resistência:** Inteligência e Carisma.
- **Atributos:** INT +4, CON +2, SAB +2, CAR +2.
- **Perícias:** História, Persuasão, Intuição e Ciências.
- **Proficiências:** Bastões Leves e Armas Improvisadas.
- **Equipamento:** livros, giz, lousa portátil, caderno e óculos.
- **Proteção (CA 10):** roupas comuns (10).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Explicação (1º Nível)

Com uma **Ação Bônus**, um aliado a até **9 m** que possa ouvi-lo tem Vantagem no próximo teste de perícia que você também domina.

#### Turma (3º Nível)

A Aula do Arquétipo alcança até 4 aliados ao mesmo tempo.

#### Lição Permanente (5º Nível)

Um aliado que receber 3 Aulas suas da mesma perícia ganha proficiência permanente nela.

### Bibliotecário

:::perfil archetypes/bibliotecario.jpg
Guarda o que sobrou do saber humano e sabe onde achar o resto.

- **Testes de Resistência:** Inteligência e Sabedoria.
- **Atributos:** INT +4, DES +2, CON +2, SAB +2.
- **Perícias:** História, Investigação, Religião e Ciências.
- **Proficiências:** Bastões Leves e Armas Improvisadas.
- **Equipamento:** caderno, catálogo, lanterna, óculos e 2 livros técnicos.
- **Proteção (CA 10):** roupas comuns (10).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Pesquisa (1º Nível)

Em uma biblioteca ou arquivo, com 1 hora você encontra um manual sobre qualquer assunto e copia receitas dele sem o custo de tempo do Arquivo de Conhecimento.

#### Memória Enciclopédica (3º Nível)

Vantagem em testes de Inteligência para lembrar fatos, lugares e pessoas.

#### Biblioteca Viva (5º Nível)

Seu Arquivo de Conhecimento também guarda receitas e Vantagens de Especialidades, não só de Arquétipos.

:::

# Líderes {#lideres img=archetypes/politico.jpg arquetipo}

*"Pessoas seguem quem lhes oferece um motivo para continuar."*

:::ficha
- **Perícia do Arquétipo:** Persuasão
- **Vantagens do Arquétipo:** Voz de Comando e Rede de Contatos
- **Especialidades:** Político, Advogado, Pastor
:::

Alguns inspiram pela palavra, outros pela fé ou pela influência. Os Líderes são negociadores, organizadores e mediadores capazes de unir grupos, resolver conflitos e manter viva a esperança de reconstruir a sociedade.

## Vantagens do Arquétipo

### Voz de Comando (1º Nível)

Com uma **Ação Bônus**, um aliado que possa ouvi-lo usa a **Reação** para se mover até metade do **Deslocamento** ou fazer um ataque. Usos: modificador de Carisma (mínimo 1) por **Descanso Curto**.

### Rede de Contatos (1º Nível)

Seus recursos são pessoas.

:::receitas
:::receita Mutirão
- **Tempo:** 1 dia

seus seguidores (veja Liderança) saem para coletar; role 1 vez na tabela de saque para cada seguidor.
:::
:::receita Troca Favorável
- **Tempo:** 1 negociação

você compra ou vende com 20% de vantagem no preço em Marcas.
:::
:::receita Discurso
- **Tempo:** 1 minuto
- **Cura:** Nível + mod. de Carisma em PV temporários

até 6 criaturas que o ouçam recebem **Pontos de Vida Temporários** iguais ao seu Nível + modificador de Carisma.
:::

:::
## Especialidades

:::tabs
### Político

:::perfil archetypes/politico.jpg
Transforma promessa em apoio, e apoio em poder.

- **Testes de Resistência:** Sabedoria e Carisma.
- **Atributos:** CAR +4, CON +2, INT +2, SAB +2.
- **Perícias:** Persuasão, Enganação, Intuição e História.
- **Proficiências:** Armas Improvisadas.
- **Equipamento:** terno, celular, agenda e caneta.
- **Proteção (CA 10):** roupas sociais (10).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Discurso de Palanque (1º Nível)

Com 1 minuto de discurso, até 10 humanos que o ouçam melhoram a atitude com você em um grau, se passarem num teste seu de Persuasão contra a Intuição deles.

#### Base Eleitoral (3º Nível)

Seu limite de seguidores (Liderança) aumenta em 2.

#### Influência no Comando (5º Nível)

Você tem acesso a autoridades da Cidadela; uma vez por semana, consegue um favor: um passe, uma ração extra ou uma audiência.

### Advogado

:::perfil archetypes/advogado.jpg
Toda regra tem uma brecha.

- **Testes de Resistência:** Inteligência e Carisma.
- **Atributos:** CAR +4, DES +2, INT +2, SAB +2.
- **Perícias:** Persuasão, Intuição, Investigação e Enganação.
- **Proficiências:** Armas Improvisadas.
- **Equipamento:** terno, pasta com documentos, código de leis e caneta.
- **Proteção (CA 10):** roupas sociais (10).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Argumentação (1º Nível)

Vantagem em Persuasão durante negociações, julgamentos e acordos.

#### Brecha (3º Nível)

Uma vez por **Descanso Longo**, você encontra uma falha numa regra ou acordo que livra você ou um aliado de uma punição da comunidade.

#### Contrato (5º Nível)

Quem quebra um acordo escrito por você tem Desvantagem em testes de Carisma com a comunidade que o testemunhou até reparar o dano.

### Pastor

:::perfil archetypes/pastor.jpg
Reúne pessoas em torno da esperança.

- **Testes de Resistência:** Sabedoria e Carisma.
- **Atributos:** CAR +4, CON +2, INT +2, SAB +2.
- **Perícias:** Persuasão, Religião, Intuição e Medicina.
- **Proficiências:** Armas Improvisadas.
- **Equipamento:** livro sagrado, velas, símbolo de fé e roupas sociais.
- **Proteção (CA 10):** roupas sociais (10).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Palavra de Fé (1º Nível)

Uma vez a cada **Descanso Curto**, com uma **Ação Bônus**, até 3 aliados que o ouçam somam **1d4** a testes e Testes de Resistência por 1 minuto.

#### Conforto Espiritual (3º Nível)

Com 10 minutos de cerimônia, cada aliado presente recupera 1 ponto de **Sanidade**. Uma vez por **Descanso Longo**.

#### Rebanho (5º Nível)

Seu limite de seguidores (Liderança) dobra.

:::

# Atletas {#atletas img=archetypes/lutador.jpg arquetipo}

*"O corpo é sua principal ferramenta de sobrevivência."*

:::ficha
- **Perícia do Arquétipo:** Atletismo
- **Vantagens do Arquétipo:** Corpo Treinado e Preparação Física
- **Especialidades:** Lutador, Esportista, Ginasta
:::

Antes do colapso, competiam em ringues, quadras, pistas ou academias. Agora usam força, agilidade e preparo físico para enfrentar Infectados, escalar obstáculos e aguentar jornadas exaustivas. Acostumados à disciplina e ao treino constante, os Atletas costumam ser os primeiros a entrar em ação.

## Vantagens do Arquétipo

### Corpo Treinado (1º Nível)

Sem proteção pesada, seu **Deslocamento** aumenta em **3 m**. Seus golpes desarmados causam **1d4** + modificador de Força ou Destreza (**1d6** no 5º Nível e **1d8** no 9º). Quando faz a ação Atacar, pode dar um golpe desarmado com uma **Ação Bônus**.

### Preparação Física (1º Nível)

Você sabe preparar o corpo, seu e dos outros.

:::receitas
:::receita Bebida Energética Caseira
- **Tempo:** 10 minutos · uso: Ação Bônus
- **Duração:** 1 minuto
- **Componentes:** açúcar, sal e café

com uma **Ação Bônus**, remove 1 nível de **Exaustão** ou dá +**3 m** de **Deslocamento** por 1 minuto.
:::
:::receita Bandagem Compressiva
- **Tempo:** Ação
- **Duração:** 1 hora
- **Cura:** 1d4 + Bônus de Proficiência PV
- **Componentes:** fita ou pano

a criatura **Recupera** **1d4** + **Bônus de Proficiência** **Pontos de Vida** e tem Vantagem em Testes de Resistência de Força e Destreza por 1 hora.
:::
:::receita Aquecimento
- **Tempo:** 10 minutos

até 4 criaturas ganham +2 na Iniciativa e Vantagem em Atletismo e Acrobacias pela próxima hora.
:::

:::
## Especialidades

:::tabs
### Lutador

:::perfil archetypes/lutador.jpg
Do ringue para a rua, sem regras.

- **Testes de Resistência:** Força e Constituição.
- **Atributos:** FOR +4, DES +2, CON +2, SAB +2.
- **Perícias:** Atletismo, Briga, Intimidação e Acrobacias.
- **Proficiências:** Armas Improvisadas.
- **Equipamento:** luvas de luta, bandagens de mão e garrafa de água de **1 L**.
- **Proteção (CA 10):** roupas esportivas (10).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Clinch (1º Nível)

Quando acerta um golpe desarmado, você pode usar uma **Ação Bônus** para agarrar o alvo.

#### Finalização (3º Nível)

Com uma **Ação**, um humano que você agarra faz Teste de Resistência de Constituição ou fica Inconsciente por 1 minuto. Um Infectado agarrado fica Impedido.

#### Combo (5º Nível)

Se acertar 2 golpes desarmados no mesmo turno, você faz um terceiro golpe desarmado sem custo.

### Esportista

:::perfil archetypes/esportista.jpg
Braço de arremessador, pernas de velocista.

- **Testes de Resistência:** Destreza e Constituição.
- **Atributos:** DES +4, FOR +2, CON +2, SAB +2.
- **Perícias:** Atletismo, Acrobacias, Armas Brancas e Percepção.
- **Proficiências:** Bastões Leves, Bastões Pesados e Armas Improvisadas.
- **Equipamento:** taco de beisebol (**1d8**), tênis de corrida e mochila esportiva.
- **Proteção (CA 10):** roupas esportivas (10).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Arremesso (1º Nível)

Objetos improvisados que você arremessa usam seu **Bônus de Proficiência**, causam **1d6** de dano e têm alcance **9/27 m**.

#### Arrancada (3º Nível)

Com uma **Ação Bônus**, você faz a ação Disparada.

#### Jogada Ensaiada (5º Nível)

Quando um aliado a até **1,5 m** de você ataca, use sua **Reação** para dar Vantagem a esse ataque.

### Ginasta

:::perfil archetypes/ginasta.jpg
Equilíbrio, flexibilidade e quedas que não machucam.

- **Testes de Resistência:** Destreza e Sabedoria.
- **Atributos:** DES +4, FOR +2, CON +2, SAB +2.
- **Perícias:** Acrobacias, Atletismo, Furtividade e Percepção.
- **Proficiências:** Bastões Leves e Armas Improvisadas.
- **Equipamento:** collant, saco de magnésio, corda de **6 m** e mochila.
- **Proteção (CA 10):** roupas esportivas (10).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Equilíbrio (1º Nível)

Você anda em superfícies estreitas sem teste e tem Vantagem em Acrobacias.

#### Queda Controlada (3º Nível)

Com sua **Reação**, reduz o dano de uma queda em 5 × seu Nível.

#### Esquiva Acrobática (5º Nível)

Contra efeitos em área que pedem Teste de Resistência de Destreza, você não sofre dano se passar e sofre metade se falhar.

:::

# Artistas {#artistas img=archetypes/ator.jpg arquetipo}

*"Mesmo no fim do mundo, a humanidade ainda precisa sentir."*

:::ficha
- **Perícia do Arquétipo:** Atuação
- **Vantagens do Arquétipo:** Inspiração e Arte de Sobreviver
- **Especialidades:** Ator, Músico, Artista Visual
:::

A arte sobreviveu ao colapso porque faz parte da natureza humana. Os Artistas mantêm viva a cultura, fortalecem o espírito das comunidades e lembram aos sobreviventes pelo que ainda vale a pena lutar. Música, teatro e pintura viram formas de resistência contra o desespero.

## Vantagens do Arquétipo

### Inspiração (1º Nível)

Com uma **Ação Bônus**, um aliado que possa ouvi-lo recebe um dado de Inspiração (**1d6**, **1d8** no 5º Nível e **1d10** no 9º) para somar a um teste, Jogada de Ataque ou Teste de Resistência nos próximos 10 minutos. Usos: modificador de Carisma (mínimo 1) por **Descanso Longo**.

### Arte de Sobreviver (1º Nível)

Palco, maquiagem e pirotecnia: suas ferramentas para enganar a morte.

:::receitas
:::receita Disfarce
- **Tempo:** 10 minutos
- **Duração:** Até o próximo Descanso Longo
- **Componentes:** roupas e maquiagem

Vantagem em Carisma (Enganação) para se passar por outra pessoa até o próximo **Descanso Longo**.
:::
:::receita Fogos de Artifício
- **Tempo:** 10 minutos · uso: Ação
- **Alcance:** 18 m
- **Duração:** Até o fim do próximo turno
- **Área:** raio de 3 m
- **Teste:** Constituição · CD da Receita
- **Componentes:** pólvora

com uma **Ação**, explosão de luz e som num ponto a até **18 m**; criaturas a até **3 m** fazem Teste de Resistência de Constituição ou ficam Cegas até o fim do próximo turno. Atrai Infectados.
:::
:::receita Retrato
- **Tempo:** 1 hora
- **Componentes:** papel e lápis

você desenha uma pessoa ou lembrança; quem o recebe recupera 1 ponto de **Sanidade**.
:::

:::
## Especialidades

:::tabs
### Ator

:::perfil archetypes/ator.jpg
Mil rostos, nenhum verdadeiro.

- **Testes de Resistência:** Destreza e Carisma.
- **Atributos:** CAR +4, DES +2, INT +2, SAB +2.
- **Perícias:** Atuação, Enganação, Persuasão e Intuição.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** kit de maquiagem, peruca, roupas variadas e canivete (**1d4**).
- **Proteção (CA 10):** roupas comuns (10).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Mil Rostos (1º Nível)

Depois de observar uma pessoa por 10 minutos, você imita a voz e os trejeitos dela, com Vantagem em Enganação para se passar por ela.

#### Cena de Morte (3º Nível)

Com uma **Ação**, você finge estar morto. Humanos e Infectados só percebem com um teste de Percepção contra sua Atuação.

#### Improviso (5º Nível)

Uma vez a cada **Descanso Curto**, quando falha num teste de Carisma, você rola de novo e fica com o novo resultado.

### Músico

:::perfil archetypes/musico.jpg
Uma canção ao redor da fogueira vale mais que remédio.

- **Testes de Resistência:** Sabedoria e Carisma.
- **Atributos:** CAR +4, DES +2, CON +2, SAB +2.
- **Perícias:** Atuação, Persuasão, Percepção e História.
- **Proficiências:** Bastões Leves e Armas Improvisadas.
- **Equipamento:** violão ou outro instrumento, cordas extras e caderno de música.
- **Proteção (CA 10):** roupas comuns (10).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Melodia Calmante (1º Nível)

Com 10 minutos tocando em ambiente tranquilo, você e os aliados que ouvirem recuperam 1 ponto de **Sanidade**. Uma vez por **Descanso Longo**.

#### Ritmo de Marcha (3º Nível)

Cantando durante a viagem, o grupo marcha 2 horas extras por dia sem **Exaustão**.

#### Contracanção (5º Nível)

Com uma **Ação**, até o fim do seu próximo turno, aliados a até **9 m** têm Vantagem em Testes de Resistência contra medo e cenas de horror.

### Artista Visual

:::perfil archetypes/artista-visual.jpg
Vê o que os outros não notam, e deixa sinais que só o grupo entende.

- **Testes de Resistência:** Destreza e Sabedoria.
- **Atributos:** DES +4, INT +2, SAB +2, CAR +2.
- **Perícias:** Atuação, Artesanato, Percepção e Prestidigitação.
- **Proficiências:** Lâminas Leves e Armas Improvisadas.
- **Equipamento:** material de desenho, 3 latas de tinta spray, câmera e estilete (**1d4**).
- **Proteção (CA 10):** roupas comuns (10).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Olho de Artista (1º Nível)

Você memoriza qualquer lugar que viu e tem Vantagem em Percepção e Investigação para notar o que mudou nele.

#### Grafite de Aviso (3º Nível)

Você deixa sinais pelo caminho que só o grupo entende: rotas seguras, perigos e esconderijos. Quem segue seus sinais tem Vantagem para se orientar.

#### Camuflagem Pintada (5º Nível)

Com 1 hora e tinta, você pinta um veículo ou a fachada de um abrigo: criaturas a mais de **18 m** não o notam sem um teste de Percepção com Desvantagem.

:::

# Mercadores {#mercadores img=archetypes/comerciante.jpg arquetipo}

*"No fim do mundo, tudo tem um preço."*

:::ficha
- **Perícia do Arquétipo:** Intuição
- **Vantagens do Arquétipo:** Olho de Avaliador e Reforma de Mercadoria
- **Especialidades:** Comerciante, Contrabandista, Agiota
:::

Quando o dinheiro perdeu o valor, foram eles que inventaram um novo. Os Mercadores sabem quanto vale cada lata, cada bala e cada pessoa; fazem a comida circular entre os Portões, atravessam o que é proibido e emprestam quando ninguém mais empresta.

## Vantagens do Arquétipo

### Olho de Avaliador (1º Nível)

Com uma **Ação**, você sabe o valor real em **Marcas** de um item que examina e se ele está estragado, vencido ou adulterado. Você tem **Vantagem** em Inteligência (Investigação) para identificar **Marcas** falsas.

### Reforma de Mercadoria (1º Nível)

O que os outros jogam fora, você revende.

:::receitas
:::receita Recondicionar
- **Tempo:** 1 hora
- **Componentes:** ferramentas e sucata

um item gasto ou quebrado volta a funcionar e vale o preço cheio numa troca.
:::
:::receita Kit de Escambo
- **Tempo:** 1 hora
- **Componentes:** sobras: pilhas, fósforos, linha e sabão

as sobras viram um pacote de troca que vale ◘30 fora dos Portões.
:::
:::receita Reembalar
- **Tempo:** 10 minutos
- **Componentes:** 1 alimento ou remédio vencido

o item parece novo; quem compra sem examinar só percebe com Sabedoria (Intuição) contra sua Enganação. O risco de Intoxicação continua.
:::
:::receita Amostra Grátis
- **Tempo:** 10 minutos
- **Duração:** 1 hora
- **Componentes:** 1 porção ou dose

oferecida a um personagem do Mestre, melhora a atitude dele com você em um grau por 1 hora.
:::

:::
## Especialidades

:::tabs
### Comerciante

:::perfil archetypes/comerciante.jpg
Vendedor de feira, dono de loja ou camelô.

- **Testes de Resistência:** Sabedoria e Carisma.
- **Atributos:** CAR +4, CON +2, INT +2, SAB +2.
- **Perícias:** Intuição, Persuasão, Investigação e Percepção.
- **Proficiências:** Lâminas Leves e Armamento Leve.
- **Equipamento:** balança de precisão, caderno de contas, 3 kits de escambo (◘30 cada), revólver leve (2d4) com 6 munições e canivete (1d4).
- **Proteção (CA 11):** roupas comuns (10) e jaqueta (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Lábia de Feirante (1º Nível)

Você tem **Vantagem** em Persuasão para comprar e vender; ao vender, recebe 10% a mais em **Marcas**.

#### Banca (3º Nível)

Com 1 hora, você monta uma banca num assentamento. A cada dia de venda, faça um teste de Carisma (Persuasão) CD 12; se passar, lucra **1d6** × 10 **Marcas**.

#### Rede de Fornecedores (5º Nível)

Uma vez por semana, você encomenda qualquer item comum do [Cap. 6](#/equipamento) com 20% de desconto; ele chega em **1d4** dias.

### Contrabandista

:::perfil archetypes/contrabandista.jpg
Conhece cada buraco no muro.

- **Testes de Resistência:** Destreza e Sabedoria.
- **Atributos:** DES +4, CON +2, SAB +2, CAR +2.
- **Perícias:** Intuição, Furtividade, Enganação e Prestidigitação.
- **Proficiências:** Lâminas Leves e Armamento Leve.
- **Equipamento:** mochila com fundo falso, pistola compacta (2d4+2) com 1 pente (7), mapa das rotas dos Portões e lanterna.
- **Proteção (CA 12):** roupas escuras (10), jaqueta (+1) e botas táticas (+1).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Fundo Falso (1º Nível)

Você esconde até 5 kg numa mochila ou veículo; quem revista faz Investigação com **Desvantagem** contra sua Prestidigitação.

#### Rotas Clandestinas (3º Nível)

Uma vez por semana, você leva o grupo para dentro ou para fora da Cidadela sem fiscalização. Fora dos muros, o grupo tem **Vantagem** em Furtividade no caminho que você escolher.

#### Propina Certa (5º Nível)

Com ◘50, um guarda ou posto deixa o grupo passar sem perguntas. Pego com contrabando, você tem **Vantagem** em Enganação para se livrar.

### Agiota

:::perfil archetypes/agiota.jpg
Empresta, avalia e cobra.

- **Testes de Resistência:** Inteligência e Carisma.
- **Atributos:** INT +4, DES +2, SAB +2, CAR +2.
- **Perícias:** Intuição, Investigação, Intimidação e História.
- **Proficiências:** Lâminas Leves e Armamento Leve.
- **Equipamento:** lupa de joalheiro, kit de teste de metais, livro-caixa, cofre pequeno e revólver tático (2d4+2) com 6 munições.
- **Proteção (CA 11):** roupas sociais (10) e terno (+1, +1 em Persuasão).
- **Recursos:** 3 porções de comida e 2 garrafas de água de **1 L**.
:::

#### Lupa de Joalheiro (1º Nível)

Você identifica Marcas Mortas e Sangradas sem teste; com 1 minuto, descobre qualquer defeito de um item. Não se soma ao Olho de Avaliador.

#### Empréstimo (3º Nível)

Você empresta **Marcas** ou itens a um personagem do Mestre, que fica com uma Dívida. Até ela ser paga, você tem **Vantagem** em Persuasão e Intimidação contra ele; cobrando em até 7 dias, recebe 150% do valor ou um favor equivalente. O Mestre decide o que acontece com quem não paga.

#### Informação é Moeda (5º Nível)

Cada devedor ativo lhe passa 1 informação por semana: um rumor, uma rota, um esconderijo ou um segredo.

:::
`
}

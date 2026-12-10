export default {
  id: 'infectados',
  num: 8,
  title: 'Infectados',
  subtitle: 'Os estágios da Infecção, Variantes, Estirpes, o Nêmesis e os humanos que também caçam sobreviventes.',
  md: String.raw`
A Infecção não para: o Infectado vira Variante, a Variante vira Estirpe, e algumas Estirpes viram Nêmesis. Este capítulo traz os estágios, as fichas das 15 criaturas, o Nêmesis e os humanos que também caçam sobreviventes.

:::nota Fichas em teste
Todas as fichas deste capítulo são proposta: os números serão fechados depois do teste em mesa. Sem XP, o ND só mede o perigo dos encontros.
:::

## Os Estágios da Infecção

:::passos
1. **Incubação (Estágio 0, 4d4 dias):** sem sintomas claros; regras no [Cap. 5](#/sobrevivencia/infeccao).
2. **Colapso Neurológico (Estágio 1):** o hospedeiro perde a razão, fica agressivo e predatório e não reconhece mais ninguém. Sinais: hemorragia nos olhos e no nariz, pupilas dilatadas, tremores, convulsões, capilares rompidos no rosto e vocalizações animalescas. Vira um **Infectado** (ND ¼).
3. **Adaptação Biológica (Estágio 2, após 4d4 dias):** o organismo sofre mutações conforme o ambiente, a alimentação, os traumas e o corpo original. Músculos crescem irregulares, ossos deformam e a pele se rompe. Vira uma **Variante** (ND ½).
4. **Deformação Avançada (Estágio 3, após cerca de um mês):** algumas Variantes deixam de parecer humanas. Ossos mutados, músculos hipertrofiados, tecidos anormais, resistência absurda à dor e comportamento territorial. Viram **Estirpes** (ND 2 a 7), comuns em túneis, hospitais abandonados, zonas industriais e estações de metrô.
5. **Nêmesis (Estágio 4, após meses ou anos):** o estágio máximo conhecido. Tecidos fundidos, órgãos redundantes, partes mortas que continuam funcionando. Não parece viva, mas também não parece morta. E pensa.
:::

Nem todo Infectado avança: muitos morrem de fome, de ferimentos ou com um Tiro na Cabeça antes disso. O Mestre decide quais evoluem, conforme o lugar e o tempo.

## Traços Comuns

Todo Infectado, Variante, Estirpe e Nêmesis tem os traços abaixo, além dos da própria ficha.

- **Persistência:** ao cair a 0 PV sem um Tiro na Cabeça, levanta-se no início do próximo turno com metade dos PV máximos. Fogo e ácido também impedem que se levante.
- **Sem dor nem sono:** imune a Amedrontado, Enfeitiçado, Inconsciente por sono ou sedativo, **Exaustão**, Spray de Pimenta e Clorofórmio. O Taser causa dano, mas não atordoa.
- **Atraído pelo Ruído:** move-se em direção à maior fonte de Ruído que perceber, e luz forte ou clarões o desviam por 1 rodada.
- **Mordida infecciosa:** um Acerto Crítico com mordida exige Teste de Resistência de Constituição CD 18; quem falha fica Infectado ([Cap. 5](#/sobrevivencia/infeccao)).
- **Fome eterna:** não precisa comer nem beber, mas prioriza atacar criaturas vivas e Sangrando.

### Hordas

Infectados raramente andam sozinhos. Uma horda é tratada como um grupo de 2d6 Infectados (pequena), 4d6 (média) ou 10d6 (grande), com Variantes misturadas a critério do Mestre. As regras de quando a horda chega estão no [Ruído](#/regras/ruido) (Cap. 1) e no Cap. 9.

## Infectado e Variantes

:::criatura Infectado (ND ¼)
*O hospedeiro recém-colapsado: ainda tem rosto, roupas e, às vezes, um crachá.*

- **Tamanho:** Médio
- **CA:** 9
- **PV:** 19 (3d8+6)
- **Deslocamento:** 9 m
- **Atributos:** FOR 13 (+1) · DES 8 (−1) · CON 15 (+2) · INT 3 (−4) · SAB 8 (−1) · CAR 5 (−3)
- **Sentidos:** Percepção passiva 9

- **Mordida:** +3 para acertar, alcance **1,5 m**, **1d6+1** perfurante.
- **Agarrar:** +3 para acertar, **1d4+1** cortante, e o alvo fica Agarrado (CD 11 para escapar). Contra um alvo que ele agarra, a Mordida tem Vantagem.
:::

:::criatura Rastejador (ND ½)
*Um corpo mutilado demais para andar, escondido sob escombros e carros.*

- **Tamanho:** Médio
- **CA:** 10
- **PV:** 16 (3d8+3)
- **Deslocamento:** 6 m, escalada 6 m
- **Atributos:** FOR 12 · DES 14 · CON 13 · INT 3 · SAB 10 · CAR 3
- **Perícias:** Furtividade +4

- **Emboscada:** tem Vantagem contra criaturas que ainda não o viram.
- **Agarrar o Tornozelo:** +4 para acertar, **1d6+1** cortante; o alvo fica Agarrado e Caído (CD 12 para escapar).
- **Mordida:** +4 para acertar, **2d4+1** perfurante.
:::

:::criatura Corredor (ND ½)
*Músculos das pernas hipertrofiados; corre até rasgar os tendões.*

- **Tamanho:** Médio
- **CA:** 12
- **PV:** 22 (4d8+4)
- **Deslocamento:** 15 m
- **Atributos:** FOR 13 · DES 15 · CON 13 · INT 3 · SAB 10 · CAR 3

- **Arrancada:** faz a ação Disparada com uma **Ação Bônus**.
- **Investida:** se correr **6 m** em linha reta e acertar, o alvo faz Teste de Resistência de Força CD 11 ou fica Caído.
- **Mordida:** +4 para acertar, **1d8+2** perfurante.
:::

:::criatura Criança (ND ½)
*Pequena, rápida e quase sempre em grupo. Ver uma pela primeira vez abala qualquer um.*

- **Tamanho:** Pequeno
- **CA:** 12
- **PV:** 13 (3d6+3)
- **Deslocamento:** 12 m, escalada 9 m
- **Atributos:** FOR 8 · DES 16 · CON 12 · INT 3 · SAB 10 · CAR 5
- **Perícias:** Furtividade +5

- **Horror:** quem a vê pela primeira vez faz Teste de Resistência de Sabedoria CD 13 contra perda de **Sanidade**.
- **Tática de Bando:** tem Vantagem contra um alvo que tenha outro Infectado a até **1,5 m**.
- **Mordida:** +5 para acertar, **1d6+3** perfurante.

**Nota ao Mestre:** antes da campanha, combine com a mesa se Crianças infectadas aparecem e como são descritas. Elas podem ser trocadas por outra Variante sem mudar nenhuma regra.
:::

:::criatura Gritador (ND ½)
*A garganta virou um órgão de alarme; onde ele grita, a horda vem.*

- **Tamanho:** Médio
- **CA:** 10
- **PV:** 18 (4d8)
- **Deslocamento:** 9 m
- **Atributos:** FOR 10 · DES 10 · CON 11 · INT 3 · SAB 12 · CAR 3

- **Grito (recarga 5–6):** criaturas a até **9 m** fazem Teste de Resistência de Constituição CD 11 ou sofrem **2d6** de dano trovejante e ficam Surdas por 1 minuto. O Grito conta como Ruído 5.
- **Mordida:** +2 para acertar, **1d6** perfurante.
:::

:::criatura Farejador (ND ½)
*Sem olhos, com o rosto aberto num focinho; segue sangue a quilômetros.*

- **Tamanho:** Médio
- **CA:** 11
- **PV:** 22 (4d8+4)
- **Deslocamento:** 12 m
- **Atributos:** FOR 13 · DES 12 · CON 13 · INT 3 · SAB 14 · CAR 3
- **Sentidos:** percepção às cegas 9 m; Percepção +4

- **Faro de Sangue:** sabe onde está qualquer criatura Sangrando a até **1 km** e tem Vantagem para rastreá-la. A Camuflagem de Odor não funciona contra ele.
- **Mordida:** +3 para acertar, **1d8+1** perfurante.
:::

## Estirpes

:::criatura Inchado (ND 2)
*Um corpo estufado de gases e fluidos, lento e prestes a estourar.*

- **Tamanho:** Grande
- **CA:** 8
- **PV:** 45 (6d10+12)
- **Deslocamento:** 6 m
- **Atributos:** FOR 15 · DES 6 · CON 15 · INT 2 · SAB 8 · CAR 2

- **Estouro:** ao morrer, explode. Criaturas a até **3 m** fazem Teste de Resistência de Constituição CD 13 ou sofrem **3d6** de dano de ácido, ficam Envenenadas por 1 minuto e fazem o teste contra Infecção (CD 13). Matar com Tiro na Cabeça não impede o Estouro.
- **Vômito:** cone de **4,5 m**; Teste de Resistência de Destreza CD 12 ou **2d6** de dano de ácido.
- **Pancada:** +4 para acertar, **2d6+2** concussão.
:::

:::criatura Espreitador (ND 2)
*Escala paredes, espera no alto e salta sobre quem passa embaixo.*

- **Tamanho:** Médio
- **CA:** 13
- **PV:** 38 (7d8+7)
- **Deslocamento:** 12 m, escalada 9 m
- **Atributos:** FOR 14 · DES 16 · CON 12 · INT 3 · SAB 12 · CAR 3
- **Perícias:** Furtividade +5, Atletismo +4

- **Salto do Predador:** salta até **9 m** sobre uma criatura; ela faz Teste de Resistência de Força CD 13 ou fica Caída e Agarrada.
- **Ataques Múltiplos:** 2 Garras (+5 para acertar, **1d8+3** cortante cada).
:::

:::criatura Ecoador (ND 3)
*Cego, com a pele do rosto calcificada numa máscara dura; enxerga pelo eco dos estalos que emite.*

- **Tamanho:** Médio
- **CA:** 14
- **PV:** 52 (8d8+16)
- **Deslocamento:** 9 m
- **Atributos:** FOR 16 · DES 12 · CON 15 · INT 2 · SAB 12 · CAR 2
- **Sentidos:** percepção às cegas 18 m (por som); imune a Cego

- **Ecolocalização:** não percebe criaturas paradas e em silêncio (Ruído 0). Furtividade contra ele tem Vantagem.
- **Mordida Fatal:** contra uma criatura que ele agarra, +5 para acertar, **3d8+3** perfurante, e o alvo faz o teste contra Infecção mesmo sem Acerto Crítico.
- **Agarrar:** +5 para acertar, **1d6+3** concussão; o alvo fica Agarrado (CD 13).
:::

:::criatura Blindado (ND 3)
*Placas ósseas cobrem o peito e a cabeça como um escudo.*

- **Tamanho:** Médio
- **CA:** 17
- **PV:** 60 (8d8+24)
- **Deslocamento:** 9 m
- **Atributos:** FOR 16 · DES 8 · CON 17 · INT 2 · SAB 10 · CAR 2

- **Couraça Óssea:** RD 5 contra ataques pela frente, exceto Antimaterial. Ataques pelas costas ou de quem está acima dele ignoram a RD.
- **Ataques Múltiplos:** 2 Pancadas (+5 para acertar, **1d10+3** concussão cada).
:::

:::criatura Carrapato (ND 3)
*Pequeno e retorcido; salta nas costas da vítima e a conduz até a horda.*

- **Tamanho:** Pequeno
- **CA:** 13
- **PV:** 33 (6d6+12)
- **Deslocamento:** 12 m, escalada 9 m
- **Atributos:** FOR 12 · DES 16 · CON 14 · INT 3 · SAB 10 · CAR 3

- **Montar:** salta sobre uma criatura a até **6 m**; ela faz Teste de Resistência de Destreza CD 13 ou fica Agarrada com ele nas costas. Ataques contra o Carrapato montado têm Desvantagem para quem não é a montaria.
- **Conduzir:** com uma **Ação**, a montaria faz Teste de Resistência de Força CD 13 ou é movida metade do Deslocamento para onde ele quiser.
- **Garras:** +5 para acertar, **2d6+3** cortante.
:::

:::criatura Cuspidor (ND 4)
*O pescoço incha num saco de ácido que ele cospe de longe.*

- **Tamanho:** Médio
- **CA:** 12
- **PV:** 58 (9d8+18)
- **Deslocamento:** 9 m
- **Atributos:** FOR 12 · DES 14 · CON 15 · INT 3 · SAB 12 · CAR 3
- **Resistências:** ácido

- **Cuspe Ácido (recarga 4–6):** poça de **3 m** de raio a até **18 m**; Teste de Resistência de Destreza CD 13 ou **4d6** de dano de ácido (metade se passar). A poça dura 1 minuto e causa **2d6** a quem começar o turno nela.
- **Garras:** +4 para acertar, **2d6+2** cortante.
:::

:::criatura Enforcador (ND 5)
*Uma língua de metros sai da boca deformada e arrasta a presa.*

- **Tamanho:** Médio
- **CA:** 13
- **PV:** 75 (10d8+30)
- **Deslocamento:** 9 m, escalada 9 m
- **Atributos:** FOR 18 · DES 12 · CON 16 · INT 3 · SAB 12 · CAR 3

- **Língua:** +7 para acertar, alcance **15 m**; o alvo fica Agarrado (CD 15) e é puxado **6 m** até ele. No início de cada turno agarrado, sofre **2d6** de concussão por sufocamento. A língua tem CA 12 e 15 PV; cortá-la solta o alvo.
- **Nuvem de Esporos:** ao morrer, solta esporos num raio de **4,5 m**; Teste de Resistência de Constituição CD 14 ou Cego e Envenenado por 1 minuto.
- **Garras:** +7 para acertar, **2d8+4** cortante.
:::

:::criatura Brutamontes (ND 7)
*Três metros de músculo deformado; derruba paredes e arremessa carros.*

- **Tamanho:** Grande
- **CA:** 15
- **PV:** 136 (13d10+65)
- **Deslocamento:** 12 m
- **Atributos:** FOR 22 · DES 10 · CON 20 · INT 3 · SAB 10 · CAR 3
- **Resistências:** concussão, cortante e perfurante de armas não Antimaterial

- **Destruidor:** causa dano dobrado a estruturas e veículos.
- **Investida:** se correr **6 m** em linha reta e acertar, o alvo faz Teste de Resistência de Força CD 16 ou é empurrado **3 m** e fica Caído.
- **Ataques Múltiplos:** 2 Socos (+9 para acertar, **3d8+6** concussão cada).
- **Arremessar Destroços:** +9 para acertar, alcance **18 m**, **4d10+6** concussão.
:::

## Nêmesis (ND 9)

O que emerge depois de meses, ou anos, não é mais um Infectado. É algo novo, algo pior. Os sobreviventes deram a essas criaturas um único nome: Nêmesis. Porque elas não apenas matam. Elas caçam.

Nêmesis já perseguiram grupos por dias, voltaram ao lugar onde foram feridos, evitaram armadilhas, atacaram barricadas pelo ponto fraco, organizaram hordas, desligaram geradores e ficaram imóveis observando sobreviventes antes de atacar. Isso aterroriza o Comando: de algum jeito, um Nêmesis ainda pensa.

:::criatura Nêmesis (ND 9)
- **Tamanho:** Grande
- **CA:** 17
- **PV:** 180 (19d10+76)
- **Deslocamento:** 12 m, escalada 9 m
- **Atributos:** FOR 22 · DES 14 · CON 18 · INT 8 · SAB 16 · CAR 6
- **Testes de Resistência:** Força +10, Constituição +8, Sabedoria +7
- **Resistências:** concussão, cortante e perfurante de armas não Antimaterial
- **Sentidos:** percepção às cegas 18 m; Percepção +7

- **Memória:** reconhece rostos, veículos e rotas que já viu. Tem Vantagem contra quem já o feriu e evita armadilhas que já encontrou.
- **Caça:** escolhe uma criatura como presa e sabe a direção dela a até **5 km**. A caça continua entre sessões até a presa ou o Nêmesis morrer.
- **Resistência Lendária (2 por dia):** quando falha num Teste de Resistência, pode passar.
- **Regeneração:** recupera 10 PV no início de cada turno, exceto se sofreu dano de fogo ou ácido desde o turno anterior.
- **Ataques Múltiplos:** 3 ataques: 2 Garras (+10 para acertar, **2d10+6** cortante) e 1 Mordida (+10 para acertar, **3d8+6** perfurante, com teste contra Infecção mesmo sem Acerto Crítico).
- **Comando de Horda (Ação Bônus):** todos os Infectados a até **30 m** se movem até o Deslocamento deles em direção a um ponto que ele escolher.
- **Grito de Caça (recarga 5–6):** criaturas a até **18 m** fazem Teste de Resistência de Sabedoria CD 15; quem falha fica Amedrontado por 1 minuto e perde 1 ponto de **Sanidade**.
:::

### Sobreviventes que viram Nêmesis

Quando um personagem de jogador morre Infectado, o Mestre pode trazê-lo de volta como Nêmesis. Ele mantém a aparência reconhecível, caça primeiro os antigos companheiros e usa a Memória sobre os lugares e rotas que o grupo conhece.

## Humanos Hostis

Nem toda ameaça está infectada. Humanos usam as mesmas regras de Sangue, Sanidade e Infecção dos sobreviventes, e podem negociar, mentir, fugir ou se render.

:::criatura Falsificador (ND ⅛)
*Vive de Marcas falsas e foge ao primeiro sinal de briga.*

- **Tamanho:** Médio
- **CA:** 11 (roupas comuns, jaqueta)
- **PV:** 9 (2d8)
- **Deslocamento:** 12 m
- **Atributos:** FOR 9 · DES 13 · CON 10 · INT 13 · SAB 11 · CAR 14
- **Perícias:** Enganação +4, Prestidigitação +3

- **Bolso de Marcas:** carrega **2d10** Marcas falsas (Mortas ou Sangradas).
- **Canivete:** +3 para acertar, **1d4+1** cortante.
:::

:::criatura Saqueador (ND ½)
*Vive de pegar o que os outros juntaram.*

- **Tamanho:** Médio
- **CA:** 12 (roupas grossas)
- **PV:** 16 (3d8+3)
- **Deslocamento:** 12 m
- **Atributos:** FOR 13 · DES 12 · CON 12 · INT 10 · SAB 10 · CAR 10
- **Perícias:** Furtividade +3, Intimidação +2

- **Facão:** +3 para acertar, **1d8+1** cortante.
- **Revólver Leve:** +3 para acertar, alcance **15–30 m**, **2d4** perfurante; 6 munições.
:::

:::criatura Soldado do Comando (ND 2)
*Guarda os Portões e escolta comboios da Cidadela.*

- **Tamanho:** Médio
- **CA:** 18 (uniforme militar, colete balístico RD 5, luvas e botas militares)
- **PV:** 39 (6d8+12)
- **Deslocamento:** 12 m
- **Atributos:** FOR 14 · DES 14 · CON 14 · INT 10 · SAB 12 · CAR 10
- **Perícias:** Armas de Fogo +4, Percepção +3

- **Disciplina:** Vantagem em Testes de Resistência contra medo.
- **Rifle de Assalto Tático:** +4 para acertar, alcance **30–120 m**, **2d8+2** perfurante; Automática, Rajada; 30 munições.
- **Faca Militar:** +4 para acertar, **1d6+2** cortante.
:::

:::criatura Líder de Bando (ND 3)
*Comanda saqueadores pelo medo e pela promessa de comida.*

- **Tamanho:** Médio
- **CA:** 14 (uniforme tático)
- **PV:** 52 (8d8+16)
- **Deslocamento:** 12 m
- **Atributos:** FOR 15 · DES 14 · CON 14 · INT 12 · SAB 12 · CAR 15
- **Perícias:** Intimidação +4, Enganação +4

- **Voz de Comando:** com uma **Ação Bônus**, um aliado que o ouça usa a **Reação** para atacar.
- **Ataques Múltiplos:** 2 ataques com Escopeta Tática ou Facão.
- **Escopeta Tática:** +4 para acertar, alcance **5–10 m**, **2d12** perfurante; Dispersão; 7 cartuchos.
- **Facão:** +4 para acertar, **1d8+2** cortante.
:::

`
}

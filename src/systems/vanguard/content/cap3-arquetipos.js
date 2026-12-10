export default {
  id: 'arquetipos',
  num: 3,
  title: 'Arquétipos',
  subtitle: 'Os 13 caminhos do heroísmo, suas características e Especializações.',
  md: String.raw`
# Visão geral {#visao-geral}

:::arquetipos
:::

## Termos do capítulo

Todos os 13 Arquétipos usam o mesmo vocabulário:

| Termo | Significado |
|---|---|
| **Arquétipo** | O caminho de heroísmo do personagem: define Matriz de Vitalidade, Treinamentos e características por nível. |
| **Especialização** | A vertente escolhida dentro do Arquétipo, no nível indicado por ele (em geral o 2º), que concede características próprias em níveis definidos. |
| **Evolução** | O avanço do 4º, 7º e 10º níveis, logo depois de o Bônus de Proficiência subir: +2 em um Parâmetro, +1 em dois Parâmetros ou um Talento. |
| **Apoteose** | A característica de 10º nível, o auge do Arquétipo. Com ela o herói também cria o seu Poder Proibido (Φ). |
| **Treinamento** | O domínio de uma categoria de armamento, proteção ou veículos (veja Treinamentos, abaixo). |
| **Carga Heroica** | O recurso de esforço heroico. O herói tem uma reserva de 5 + nível, que volta toda ao fim de uma Recuperação (veja o [Capítulo 1](#/regras/cargas-heroicas)). |
| **Característica de Carga Heroica** | Uma característica marcada com um custo ("{ch 2}"): para usá-la, o herói gasta esse número de Cargas Heroicas. Não pede Teste de Sobrecarga. |
| **CA** (Classe de Armadura) | O número que uma Jogada de Ataque precisa alcançar para acertar o herói. |
| **CD** (Classe de Dificuldade) | O número que um teste precisa alcançar para ter sucesso. |
| **Bônus de Proficiência** | O bônus que cresce com o nível do herói e entra em testes, Jogadas de Ataque e na CD de Poder. |
| **Poder** | Uma habilidade sobrenatural ou tecnológica com efeito definido no [Capítulo 4](#/poderes). |
| **Técnica (Ο)** | Um poder simples, usado à vontade e sem Teste de Sobrecarga. Também chamada de poder Ômicron. |
| **Nível de Poder (NP)** | A potência de um poder, de 1 a 9 (10 para o Poder Proibido da Apoteose). Cada Arquétipo tem um Nível de Poder máximo por nível de personagem. |
| **Ativar** | Usar um poder. Quem usa poderes é chamado de usuário de poderes. |
| **CD de Poder** | 8 + Bônus de Proficiência + modificador do Parâmetro de poder. |
| **Jogada de Ataque de Poder** | Bônus de Proficiência + modificador do Parâmetro de poder. |
| **Foco de Poder** | Um objeto opcional que o herói usa para direcionar poderes (luvas, amuleto, dispositivo, arma). Não é obrigatório para ativar poderes; algumas características dão bônus a quem usa um. |
| **Item especial** | Objeto com propriedades extraordinárias. Alguns exigem Vínculo. |
| **Vínculo** | A ligação entre o herói e um item especial; um herói mantém no máximo três Vínculos ao mesmo tempo. |
| **NA** (Nível de Ameaça) | A medida de perigo de uma criatura, de 0 a 30. Uma criatura de NA igual ao nível de um grupo de quatro heróis é um desafio equilibrado para eles. Formas animais, companheiros e criaturas invocadas usam o NA como limite. |

## Estrutura dos Arquétipos

Todo Arquétipo segue o mesmo esqueleto:

- **Características por nível.** Cada Arquétipo concede características fixas, cada uma no nível indicado na sua tabela. Todo herói do Arquétipo as recebe.
- **Especialização.** O herói escolhe sua Especialização no nível indicado pelo Arquétipo (em geral o 2º). Ela concede características próprias nos níveis indicados na tabela ("Característica de Especialização").
- **Evolução (4º, 7º e 10º níveis).** Logo depois de o Bônus de Proficiência subir, o herói ganha +2 em um Parâmetro, +1 em dois Parâmetros ou um Talento. Todos os Arquétipos evoluem nos mesmos níveis.
- **Apoteose (10º nível).** A característica final do Arquétipo. Ao alcançá-la, o herói também cria o seu [Poder Proibido](#/arquetipos/visao-geral/poder-proibido-fi).
- **Custo em Cargas Heroicas.** Numa característica de Arquétipo, o custo aparece no fim do título ("Surto de Ação (1º nível) {ch 1}"); em Especializações e Linhagens, aparece entre parênteses logo após o nome ("Nome (2º) ({ch 1})").

:::dica Nível do herói
Nas páginas de cada Arquétipo, use o seletor **Nível do herói** para destacar a linha da tabela de progressão e esmaecer as características que o seu herói ainda não alcançou.
:::

### Treinamentos

Os Treinamentos dizem que armas e proteções o herói usa sem penalidade. Cada Arquétipo indica os seus.

| Treinamento | Cobre |
|---|---|
| **Armamento Leve** | Armas simples sem a propriedade Pesada, corpo a corpo ou à distância: facas, porretes, lanças, machadinhas, fundas, arcos curtos, bestas leves, zarabatanas, pistolas e armas de choque |
| **Armamento Tático** | Armas de combate sem a propriedade Pesada: espadas, machados de batalha, martelos de guerra, rapieiras, bestas de mão, revólveres, submetralhadoras, escopetas e fuzis |
| **Armamento Pesado** | Qualquer arma com a propriedade Pesada, corpo a corpo ou à distância |
| **Proteção Leve** | Armaduras leves |
| **Proteção Tática** | Armaduras médias |
| **Proteção Pesada** | Armaduras pesadas |
| **Escudo** | Escudos |
| **Veículos** | Pilotar veículos terrestres, aquáticos e aéreos |

Usar uma arma sem o Treinamento dela dá Desvantagem na Jogada de Ataque. Vestir uma proteção sem o Treinamento dela tem as penalidades do [Capítulo 6](#/equipamento).

### Perícias de combate

O Treinamento permite usar a arma; a perícia mede a pontaria e a técnica. Toda Jogada de Ataque com arma ou desarmada usa uma destas perícias ([Capítulo 1](#/regras/pericias)), e o herói só soma o Bônus de Proficiência se for proficiente nela. Cada Arquétipo indica as suas em **Perícias de combate**.

| Perícia | Parâmetro | Jogadas de Ataque |
|---|---|---|
| **Armas Brancas** | Potência | Corpo a corpo com arma |
| **Luta** | Potência | Corpo a corpo desarmado |
| **Armas de Fogo** | Reflexos | À distância com armas de fogo |
| **Arquearia** | Reflexos | À distância com arcos, bestas e lançadores |
| **Atletismo** | Potência | À distância com arremesso |

Uma arma com Acuidade continua permitindo Potência ou Reflexos, à escolha, com a mesma perícia.

## Níveis de Poder

Os poderes são graduados em Níveis de Poder, numerados de 1 a 9. Cada nível tem uma letra grega e um símbolo, que aparecem na descrição dos poderes e na mesa de jogo ("um poder Iota", "um Γ"). As regras sempre usam o número. Abaixo do 1 ficam as Técnicas (Ômicron, Ο); acima do 9 fica o Poder Proibido (Fi, Φ), de Nível de Poder 10, que o herói só alcança na Apoteose.

| Nível de Poder | Letra | Glifo de Poder | CD de Sobrecarga |
|---|---|---|---|
| 0 · Técnica | Ômicron | Ο | — |
| 1 | Zeta | Ζ | 10 |
| 2 | Épsilon | Ε | 10 |
| 3 | Iota | Ι | 12 |
| 4 | Delta | Δ | 12 |
| 5 | Gama | Γ | 14 |
| 6 | Beta | Β | 14 |
| 7 | Alfa | Α | 16 |
| 8 | Lambda | Λ | 16 |
| 9 | Ômega | Ω | 18 |
| 10 · Apoteose | Fi | Φ | 18 |

### Uso de Poderes

Todo Arquétipo com poderes segue as mesmas regras de Uso de Poderes. Muda só o Parâmetro de poder e o Nível de Poder máximo.

- **Poderes:** o herói conhece ou prepara poderes em número igual a nível + modificador do Parâmetro de poder (mínimo 1).
- **Técnicas:** conhece Técnicas em número igual ao Bônus de Proficiência + 1.
- **Nível de Poder máximo:** os Arquétipos de poder pleno (Controlador de Mentes, Campeão do Poder, Guardião da Natureza, Controlador de Energia e Mestre do Poder) alcançam um Nível de Poder igual ao nível. Os de poder parcial (Invocador Interdimensional, Engenheiro Tecnológico, Símbolo da Justiça e Rastreador Vigilante) alcançam metade do nível, arredondada para cima.
- **Sem poderes:** Fúria Incontrolável, Especialista em Combate, Sombra da Noite e Artista Marcial não usam poderes. Uma Especialização desses Arquétipos que dá acesso a poderes segue a regra do poder parcial: Nível de Poder máximo igual à metade do nível, arredondada para cima.

### Poder Proibido (Fi, Φ)

Ao alcançar a Apoteose do seu Arquétipo, o herói escolhe um poder que conhece ou tem preparado e o transforma no seu **Poder Proibido**. O poder passa a ser de Nível de Poder 10 (Φ): é ativado sempre nesse nível, aplicando o efeito "Em Níveis de Poder maiores" até o 10, e o Teste de Sobrecarga tem CD 18. Um herói tem um só Poder Proibido.

### Lista única de poderes

Não existem listas por Arquétipo. Todo usuário de poderes escolhe Técnicas e poderes conhecidos ou preparados da [lista completa do Capítulo 4](#/poderes), respeitando o Nível de Poder máximo da sua tabela. Poderes dados por uma Especialização, uma Linhagem ou uma característica são concedidos além desse limite, como cada característica indica.

## Regra central: poderes à vontade

No Projeto: Vanguarda, **poderes não gastam recursos**. Um herói pode ativar qualquer poder que conheça ou tenha preparado quantas vezes quiser, sem esperar uma Pausa ou Recuperação.

- **Nível de Poder máximo.** O herói só ativa poderes até o Nível de Poder máximo da tabela do seu Arquétipo.
- **Ativar num Nível de Poder maior.** Um poder pode ser ativado em qualquer Nível de Poder entre o seu nível base e o máximo do herói, aplicando o efeito "Em Níveis de Poder maiores" descrito no Capítulo 4. Quando o efeito maior só acrescenta alvos, ele é marcado com Nu (Ν).
- **Sem componentes.** Poderes não exigem palavras, gestos nem materiais. Basta o herói não estar incapacitado e ter a Ação necessária. Descrever como o poder se manifesta é livre.
- **Limites que continuam.** Tempo de ativação, Concentração (Κ), alcance e o número de poderes conhecidos ou preparados. Num mesmo turno, quem ativa um poder com Ação Rápida só pode ativar, com a Ação, uma Técnica de tempo de 1 Ação.
- **Nenhuma característica tem usos.** Um poder concedido por uma característica é ativado à vontade, com a Sobrecarga normal do seu Nível de Poder. Características limitadas que não são poderes são Características de Carga Heroica (veja abaixo).

## Sobrecarga (Eta, Η)

Poderes à vontade cobram um preço do corpo do herói. Na primeira vez que ele ativa um poder de um determinado Nível de Poder em uma cena, faz um **Teste de Sobrecarga**: um Teste de Integridade (Resistência) com a **CD de Sobrecarga** do Nível de Poder usado (veja a tabela acima: 10 nos Níveis 1 e 2, subindo 2 a cada dois Níveis). Técnicas nunca exigem o teste.

- **Sucesso:** o poder é ativado e aquele Nível de Poder fica liberado. Até o fim da cena, o herói ativa outros poderes do mesmo Nível de Poder sem novo teste.
- **Falha:** o poder é ativado, mas o herói ganha 1 nível de Exaustão Η ([Capítulo 1](#/regras/exaustao)). O Nível de Poder continua bloqueado, e a próxima ativação nele exige outro teste.

**Cena** é um combate, uma perseguição ou um desafio contínuo; o Mestre decide quando ela termina. Um poder ativado acima do seu nível base conta como o Nível de Poder usado: Toque Regenerador ativado no NP 3 pede o teste do NP 3 (CD 12).

:::widget sobrecarga
:::

### Características de Carga Heroica

Algumas características mostram um custo em Cargas Heroicas (por exemplo, "Surto de Ação {ch 1}"). Elas não têm um número fixo de usos: o herói as usa sempre que quiser, desde que pague o custo. A reserva de Cargas Heroicas, como ela se recupera e seus outros usos estão no [Capítulo 1](#/regras/cargas-heroicas).

- **Custo:** para usar a característica, o herói gasta o número de Cargas Heroicas indicado. Sem Cargas Heroicas suficientes, não pode usá-la.
- **Sem Sobrecarga:** Características de Carga Heroica não pedem Teste de Sobrecarga e não interferem nos Níveis de Poder liberados na cena. O custo é o mesmo em toda ativação; usar a característica de novo na mesma cena não fica mais difícil.
- **Poderes concedidos:** um poder concedido por uma característica não é uma Característica de Carga Heroica; ele segue a Sobrecarga normal do seu Nível de Poder.

# Engenheiro Tecnológico {#engenheiro-tecnologico img=archetypes/engenheiro-tecnologico.jpg arquetipo}

O Engenheiro Tecnológico transforma inteligência em poder. Onde outros heróis nascem com dons ou os recebem de entidades, ele os constrói: armaduras de combate, armas de energia, drones, implantes, nanotecnologia e inteligências artificiais. Seus poderes não são milagres, são projetos.

No grupo, ele é o especialista em suporte e versatilidade. Melhora o equipamento dos aliados, resolve problemas com a ferramenta certa e, conforme a Especialização, atua na linha de frente, à distância ou como médico de campo.

**Poderes típicos:** armaduras, armas especiais, nanotecnologia, cibernética, drones, IA, gadgets e modificação de equipamentos.

:::ficha
- **Parâmetro principal:** Lógica
- **Testes de Integridade:** Resistência e Lógica
- **Matriz de Vitalidade:** d8
- **Especialização:** 2º nível
:::

**Fonte dos poderes.** Todo poder do Engenheiro é descrito como tecnologia. Um Toque Regenerador vira um spray de nanorrobôs médicos; um Marcador de Alvo vira um marcador de alvos por laser; um Voo vira propulsores nas botas. O efeito mecânico não muda.

## Progressão do Engenheiro Tecnológico

{tabela progressao}
| Nível | Prof. | Características | Aprim. | Itens | Téc. | Nível máx. |
|---|---|---|---|---|---|---|
| 1 | +2 | Bugigangas, Uso de Poderes, Aprimorar Equipamento | 4 | 1 | 3 | 1 |
| 2 | +2 | Especialização, Ferramenta Certa | 4 | 2 | 3 | 1 |
| 3 | +2 | Característica de Especialização, Especialista em Ferramentas | 4 | 2 | 3 | 2 |
| 4 | +3 | Evolução, Lampejo de Genialidade | 6 | 3 | 4 | 2 |
| 5 | +3 | Característica de Especialização, Adepto da Tecnologia | 6 | 3 | 4 | 3 |
| 6 | +3 | Dispositivo Programado | 6 | 4 | 4 | 3 |
| 7 | +4 | Evolução, Sábio da Tecnologia | 8 | 4 | 5 | 4 |
| 8 | +4 | Característica de Especialização | 8 | 5 | 5 | 4 |
| 9 | +4 | Mestre da Tecnologia | 8 | 5 | 5 | 5 |
| 10 | +5 | Evolução, Apoteose: Alma da Máquina | 10 | 6 | 6 | 5 |

## Características do Arquétipo

- **Pontos de Vida:** 24 + modificador de Resistência
- **Níveis seguintes:** 8 + modificador de Resistência
- **Matriz de Vitalidade:** d8

**Proficiências.**

- **Treinamentos:** Armamento Leve, Armamento Tático, Proteção Leve, Proteção Tática e Escudo
- **Perícias de combate:** Armas Brancas, Luta, Armas de Fogo e Arquearia
- **Ferramentas:** kit de invasão, kit de eletrônica e um kit de ofício à escolha
- **Integridade:** Resistência e Lógica
- **Perícias:** escolha duas entre Ocultismo, Ciências, História, Investigação, Medicina, Natureza, Percepção, Prestidigitação e Tecnologia

### Uso de Poderes (1º nível)

O Engenheiro ativa poderes por meio de dispositivos: um kit de invasão, um kit de ofício ou um item que ele aprimorou servem de Foco de Poder, se ele quiser usar um.

- **Parâmetro de poder:** Lógica
- **CD de Poder:** 8 + Bônus de Proficiência + modificador de Lógica
- **Jogada de Ataque de Poder:** Bônus de Proficiência + modificador de Lógica
- **Técnicas:** conhece Técnicas em número igual ao Bônus de Proficiência + 1 (coluna Téc. da tabela). Ao subir de nível, pode trocar uma por outra.
- **Poderes preparados:** após uma Recuperação, prepara um número de poderes igual a nível + modificador de Lógica (mínimo 1).
- **Rituais:** pode ativar como ritual qualquer poder preparado que tenha a marca Tau (Τ) de ritual.
- **À vontade:** qualquer poder preparado pode ser ativado sem limite de usos, até o Nível de Poder máximo da tabela (veja Poderes à Vontade).

## Características por nível

### Bugigangas (1º nível)

Com um kit de invasão ou de ofício em mãos, o Engenheiro instala um microdispositivo em um objeto Minúsculo comum. O objeto ganha uma propriedade à escolha:

- emite luz plena em 1,5 m e penumbra por mais 1,5 m;
- reproduz uma mensagem gravada de até 6 segundos, audível a 3 m, quando tocado;
- emite continuamente um odor ou um som não verbal, perceptível a 3 m;
- exibe na superfície uma imagem estática, como um símbolo ou até 25 palavras.

A propriedade dura indefinidamente. O número de objetos ativos ao mesmo tempo é igual ao modificador de Lógica (mínimo 1); ao passar do limite, o mais antigo para de funcionar. Uma Ação desliga a propriedade de um objeto.

### Aprimorar Equipamento (1º nível)

O Engenheiro conhece projetos de Aprimoramentos que transformam objetos comuns em itens especiais. Ele aprende 4 Aprimoramentos e mais conforme a tabela; ao subir de nível, pode trocar um deles por outro.

Ao fim de uma Recuperação, ele toca um objeto comum e instala um Aprimoramento, que o torna um item especial. Cada objeto recebe só um Aprimoramento, e cada Aprimoramento só pode estar em um objeto por vez. Se o item exige Vínculo, ele pode ser vinculado assim que fica pronto.

O número máximo de itens aprimorados é o da coluna "Itens". Ao passar do limite, o Aprimoramento mais antigo se desliga. Se o Engenheiro morrer, os Aprimoramentos se desligam após um número de dias igual ao seu modificador de Lógica (mínimo 1). Desligar um Aprimoramento não destrói o objeto. Itens aprimorados também servem como Foco de Poder.

Veja a lista em [Aprimoramentos](#/arquetipos/engenheiro-tecnologico/aprimoramentos).

### Especialização Tecnológica (2º nível)

O Engenheiro escolhe uma Especialização, descrita mais adiante. Ela concede características no 2º, 3º, 5º e 8º níveis.

### Ferramenta Certa (2º nível)

Com um kit de invasão ou de ofício em mãos, o Engenheiro fabrica um kit de ofício comum à escolha em um espaço livre a até 1,5 m. A fabricação leva 1 hora sem interrupção e pode coincidir com uma Pausa ou Recuperação. O kit desaparece se ele usar esta característica de novo.

### Evolução (4º, 7º e 10º níveis)

+2 em um Parâmetro ou +1 em dois Parâmetros, até o máximo de 20, ou um Talento.

### Especialista em Ferramentas (3º nível)

O Bônus de Proficiência é dobrado em Testes de Parâmetro com ferramentas em que o Engenheiro é proficiente.

### Lampejo de Genialidade (4º nível) {ch 4}

Quando o Engenheiro, ou uma criatura que ele vê a até 9 m, faz um Teste de Parâmetro ou de Integridade, ele pode usar a Reação para somar o seu modificador de Lógica ao resultado. Pode ser um alerta no comunicador, um cálculo da IA ou um gadget lançado na hora certa.

### Adepto da Tecnologia (5º nível)

O Engenheiro pode manter Vínculo com até 4 itens ao mesmo tempo. Fabricar um item especial comum ou incomum leva 1/4 do tempo e custa metade do preço normal.

### Dispositivo Programado (6º nível)

Ao fim de uma Recuperação, o Engenheiro programa uma arma ou um Foco de Poder com um poder de NP 1 ou 2 que se ative com 1 Ação. Não precisa estar preparado. Qualquer criatura que segure o item pode usar uma Ação para ativar o poder à vontade, usando o modificador de Lógica do Engenheiro; quem ativa faz o Teste de Sobrecarga normal daquele NP. O item perde a programação quando o Engenheiro programa outro.

### Sábio da Tecnologia (7º nível)

O limite de Vínculos sobe em 1 (para 5). O Engenheiro ignora todos os requisitos de Arquétipo, Origem, poder e nível para usar ou se vincular a itens especiais.

### Mestre da Tecnologia (9º nível)

O limite de Vínculos sobe em 1 (para 6).

### Apoteose: Alma da Máquina (10º nível)

O Engenheiro ganha +1 em todos os Testes de Integridade para cada item com que tem Vínculo. Além disso, quando cai a 0 pontos de vida sem morrer na hora, pode usar a Reação para desligar um dos seus Aprimoramentos e ficar com 1 ponto de vida.

## Especializações

No 2º nível, o Engenheiro escolhe uma das quatro Especializações. Ela concede características no 2º, 3º, 5º e 8º níveis. Cada uma concede proficiência com uma ferramenta e poderes sempre preparados, que não contam no limite de poderes preparados.

| Especialização | Papel |
|---|---|
| Engenheiro Bioquímico | Suporte e Cura com soros e compostos |
| Engenheiro Blindado | Linha de frente ou infiltração dentro de um traje |
| Engenheiro Atirador | Dano à distância e controle com torretas |
| Engenheiro de Campo | Combate corpo a corpo ao lado de um drone |

:::tabs
### Engenheiro Bioquímico {img=archetypes/engenheiro-bioquimico.jpg}

*Cientista de laboratório que transforma química e biotecnologia em soros, gases e antídotos.*

**Ferramenta (2º).** Proficiência com kit de laboratório. Se já tiver, escolhe outro kit de ofício.

**Soro Experimental (2º) ({ch 1}).** Ao fim de uma Recuperação, cria um soro em uma ampola vazia (dois no 3º nível e três no 8º). Role 1d6 para o efeito (tabela abaixo). Com o kit de laboratório em mãos, pode criar soros extras, escolhendo o efeito; o custo vale para cada soro extra. Beber ou dar o soro a outra criatura custa 1 Ação. O soro perde o efeito na próxima Recuperação.

**Especialista em Compostos (3º).** Ao ativar um poder usando o kit de laboratório como foco, soma o modificador de Lógica (mínimo +1) a uma rolagem de Cura ou de Dano de Ácido, fogo, necrótico ou veneno.

**Reagentes Restauradores (5º).** Quem bebe um Soro Experimental também ganha 2d6 + mod. de Lógica de PV temporários. Além disso, pode ativar Purificar Condição à vontade (Sobrecarga normal), sem precisar prepará-lo, usando o kit de laboratório como foco.

**Química Absoluta (8º).** Resistência a Dano de Ácido e de veneno e imunidade à condição envenenado. Pode ativar Restauração Total e Cura Completa à vontade (Sobrecarga normal), sem precisar prepará-los, usando o kit de laboratório como foco.

{tabela rolavel}
| d6 | Soro Experimental |
|---|---|
| 1 | **Cura:** recupera 2d4 + mod. de Lógica PV |
| 2 | **Velocidade:** +3 m de Deslocamento por 1 hora |
| 3 | **Resiliência:** +1 na CA por 10 minutos |
| 4 | **Coragem:** +1d4 em ataques e Testes de Integridade por 1 minuto |
| 5 | **Voo:** Deslocamento de voo de 3 m por 10 minutos |
| 6 | **Transformação:** efeito de Mutação Pessoal por 10 minutos |

**Poderes do Engenheiro Bioquímico.**

| Nível | Poderes |
|---|---|
| 2º | Impulso Regenerador, Raio Tóxico |
| 3º | Esfera de Plasma, Projétil Ácido |
| 5º | Forma Gasosa, Impulso Regenerador em Massa |
| 7º | Drenagem Vital, Última Chance |
| 9º | Nuvem Letal, Ressuscitar |

### Engenheiro Blindado {img=archetypes/engenheiro-blindado.jpg}

*O herói dentro de um traje tecnológico que ele mesmo projetou e aperfeiçoa sem parar.*

**Ferramenta (2º).** Treinamento em Proteção Pesada e proficiência com kit de fabricação. Se já tiver o kit, escolhe outro kit de ofício.

**Traje Tecnológico (2º).** Com um kit de fabricação, transforma a armadura que veste em um traje tecnológico. Enquanto o usa:

- ignora o requisito de Potência da armadura;
- pode usá-la como Foco de Poder;
- ela se prende ao corpo, substitui membros ausentes e não pode ser removida contra a vontade;
- veste ou remove o traje com 1 Ação.

O traje continua assim até ele vestir outra armadura ou morrer.

**Modelo do Traje (2º).** Escolha um modelo; pode trocar ao fim de uma Pausa ou Recuperação, usando o kit de fabricação. As armas do modelo usam o mod. de Lógica no ataque e no dano e contam como armas para as quais ele tem Treinamento.

- **Guardião.** *Manoplas Sônicas:* arma corpo a corpo, 1d8 de Dano de Trovão; a criatura atingida tem Desvantagem em ataques contra alvos que não sejam o herói até o início do próximo turno dele. *Campo Defensivo ({ch 1}):* com uma Ação Rápida, ganha PV temporários iguais ao nível de Engenheiro.
- **Infiltrador.** *Lançador de Raios:* arma à distância, alcance 27/90 m, 1d6 de Dano Elétrico; uma vez por turno, ao acertar, causa +1d6 de Dano Elétrico. *Propulsores:* +1,5 m de Deslocamento a pé. *Campo de Amortecimento:* Vantagem em Furtividade; se a armadura impuser Desvantagem em Furtividade, Vantagem e Desvantagem se anulam.

**Ataque Extra (3º).** Ataca duas vezes ao usar a Ação Atacar.

**Modificações do Traje (5º).** Para receber Aprimoramentos, o traje conta como quatro itens separados: peitoral, botas, capacete e a arma especial do modelo. O limite de itens aprimorados sobe em 2, mas os 2 extras precisam ser partes do traje.

**Traje Aperfeiçoado (8º).**

- **Guardião ({ch 8}):** quando uma criatura Enorme ou menor termina o turno a até 9 m, ele pode usar a Reação para forçá-la a fazer um Teste de Integridade (Potência) contra a CD de Poder. Se falhar, ela é puxada até 7,5 m na direção dele. Se parar a até 1,5 m, ele pode fazer uma Jogada de Ataque Corpo a Corpo com arma contra ela como parte da Reação.
- **Infiltrador:** a criatura que sofre dano do Lançador de Raios brilha até o início do próximo turno dele. Ela emite penumbra em 1,5 m, tem Desvantagem em ataques contra ele, e o próximo ataque contra ela tem Vantagem e causa +1d6 de Dano Elétrico se acertar.

**Poderes do Engenheiro Blindado.**

| Nível | Poderes |
|---|---|
| 2º | Mísseis de Energia, Onda de Choque |
| 3º | Cópias Holográficas, Pulso Sônico |
| 5º | Padrão Hipnótico, Relâmpago |
| 7º | Escudo Térmico, Invisibilidade Total |
| 9º | Passagem, Muralha de Força |

### Engenheiro Atirador {img=archetypes/engenheiro-atirador.jpg}

*Especialista em armamento pesado, que monta torretas no meio do combate e dispara rajadas de energia.*

**Ferramenta (2º).** Proficiência com kit de montagem. Se já tiver, escolhe outro kit de ofício.

**Torreta (2º) ({ch 1}).** Com 1 Ação e um kit de montagem ou de fabricação, monta uma torreta Pequena ou Minúscula em um espaço livre a até 1,5 m. Só pode ter uma torreta por vez.

- **Estatísticas:** CA 18; PV iguais a 5 × nível de Engenheiro; Imune a Dano de Veneno e psíquico. Reparo Rápido restaura 2d6 PV.
- **Duração:** 1 hora, até cair a 0 PV ou até ser desmontada com 1 Ação.
- **Comando:** com uma Ação Rápida, estando a até 18 m, ativa a torreta. Se ela tiver pernas, pode andar até 4,5 m antes de agir.

Ao montar, escolha o tipo (tabela abaixo).

| Tipo de Torreta | Efeito ao ser ativada |
|---|---|
| **Lança-chamas** | Cone de 4,5 m; Teste de Integridade (Reflexos); 2d8 de Dano de Fogo (metade se passar) e incendeia objetos inflamáveis soltos |
| **Canhão de Força** | Jogada de Ataque de Poder à Distância contra alvo a até 36 m; 2d8 de Dano de Energia e empurra 1,5 m |
| **Gerador de Escudo** | Ela e cada criatura escolhida a até 3 m ganham 1d8 + mod. de Lógica (mínimo +1) de PV temporários |

**Arma de Energia (3º).** Ao fim de uma Recuperação, transforma um bastão, uma luva ou um emissor portátil em arma de energia, que pode servir de Foco de Poder. Ao ativar um poder por ela, rola 1d8 e soma o resultado a uma rolagem de dano do poder.

**Torreta Explosiva (5º).** As rolagens de dano da torreta aumentam em 1d8. Com 1 Ação, a até 18 m dela, pode detoná-la: cada criatura a até 6 m faz um Teste de Integridade (Reflexos) e sofre 3d8 de Dano de Energia (metade se passar). A torreta é destruída.

**Posição Fortificada (8º).** Pode ter duas torretas ao mesmo tempo, montar as duas com a mesma Ação (pagando o custo da Torreta por cada uma) e ativar ambas com a mesma Ação Rápida. Aliados a até 3 m de uma torreta têm meia cobertura.

**Poderes do Engenheiro Atirador.**

| Nível | Poderes |
|---|---|
| 2º | Escudo Reflexo, Onda de Choque |
| 3º | Raios Térmicos, Pulso Sônico |
| 5º | Bola de Fogo, Muralha de Vento |
| 7º | Nevasca, Muralha de Fogo |
| 9º | Cone Criogênico, Muralha de Força |

### Engenheiro de Campo {img=archetypes/engenheiro-de-campo.jpg}

*Combatente que luta lado a lado com um drone que ele mesmo construiu e que também faz reparos no meio da batalha.*

**Ferramenta (2º).** Proficiência com o kit de fabricação. Se já tiver, escolhe outro kit de ofício.

**Pronto para a Luta (2º).** Treinamento em Armamento Pesado. Com armas especiais, pode usar o mod. de Lógica em vez de Potência ou Reflexos no ataque e no dano.

**Drone de Combate (2º).** Constrói um drone Médio que o obedece. Ele age no turno do Engenheiro, logo após ele, e só faz a Ação Esquivar se não receber ordem; dar uma ordem custa uma Ação Rápida. Se o Engenheiro estiver incapacitado, o drone age por conta própria.

:::bloco Drone de Combate
**CA** 15 · **PV** 2 + mod. de Lógica + 5 × nível de Engenheiro · **Deslocamento** 12 m

| POT | REF | RES | LOG | ESP | MAG |
|---|---|---|---|---|---|
| 14 | 12 | 14 | 4 | 10 | 6 |

Imune a Dano de Veneno e às condições dominado, exausto e envenenado; visão no escuro de 18 m; não pode ser surpreendido.

- **Golpe de Energia (Ação):** Jogada de Ataque Corpo a Corpo com o bônus de Jogada de Ataque de Poder do Engenheiro; 1d8 + Bônus de Proficiência de Dano de Energia.
- **Reparo (Ação) ({ch 1}):** restaura 2d8 + Bônus de Proficiência de PV a si mesmo ou a um constructo ou objeto a até 1,5 m. As Cargas Heroicas são gastas pelo Engenheiro.
- **Desviar Ataque (Reação):** impõe Desvantagem a um ataque contra outra criatura a até 1,5 m dele.
:::

Reparo Rápido restaura 2d6 PV ao drone. **Religar ({ch 1}):** se o drone foi destruído há menos de 1 hora, o Engenheiro pode, com 1 Ação e o kit de fabricação, religá-lo após 1 minuto, com todos os PV. Ao fim de uma Recuperação, pode construir um drone novo, e o anterior se desliga.

**Ataque Extra (3º).** Ataca duas vezes ao usar a Ação Atacar.

**Descarga (5º) ({ch 5}).** Uma vez por turno, quando ele acerta um alvo com uma arma especial ou o drone acerta com o Golpe de Energia, pode escolher um efeito:

- **Dano:** o alvo sofre +2d6 de Dano de Energia.
- **Reparo:** uma criatura ou objeto a até 9 m do alvo recupera 2d6 PV.

**Drone Aprimorado (8º).** A Descarga passa a 4d6. O drone ganha +2 na CA, e sempre que usa Desviar Ataque o atacante sofre 1d4 + mod. de Lógica de Dano de Energia.

**Poderes do Engenheiro de Campo.**

| Nível | Poderes |
|---|---|
| 2º | Coragem Heroica, Escudo Reflexo |
| 3º | Golpe Revelador, Elo Protetor |
| 5º | Aura Revigorante, Saraivada |
| 7º | Aura de Pureza, Escudo Térmico |
| 9º | Golpe de Exílio, Regeneração em Massa |
:::

## Aprimoramentos

Os 16 Aprimoramentos estão abaixo, em ordem de nível mínimo.

{tabela filtro}
| Aprimoramento | Nível | Item | Vínculo | Efeito |
|---|---|---|---|---|
| Arma Aprimorada | 1º | Qualquer arma | Não | +1 no ataque e no dano (+2 no 5º) |
| Arma Bumerangue | 1º | Arma de arremesso | Não | +1 no ataque e no dano; volta à mão após o arremesso |
| Blindagem Reforçada | 1º | Armadura ou escudo | Não | +1 na CA (+2 no 5º) |
| Estabilizador Neural | 1º | Armadura ou roupa | Não | 4 usos; transforma uma falha de Concentração em sucesso |
| Exoesqueleto de Força | 1º | Armadura | Sim | 6 usos; soma Lógica a Testes de Parâmetro (Potência) ou evita ser derrubado |
| Foco Calibrado | 1º | Bastão, luva ou emissor portátil | Sim | +1 em Jogadas de Ataque de Poder e ignora meia cobertura (+2 no 5º) |
| Microdrone Assistente | 1º | Joia ou cristal de 100 cr | Não | Cria um pequeno constructo que ajuda e entrega poderes de toque |
| Munição Infinita | 1º | Arma com munição | Sim | +1 no ataque e no dano; gera a própria munição e ignora recarga |
| Replicar Item Especial | 1º+ | Varia | Varia | Fabrica um item da tabela de Itens Replicáveis ([Capítulo 6](#/equipamento/itens-especiais)) disponível no nível do Engenheiro |
| Anel de Sobrecarga | 3º | Anel | Sim | 3 usos. Com uma Ação Rápida, gasta 1 uso para liberar na cena um Nível de Poder de até NP 3, sem Teste de Sobrecarga. Recupera 1d3 cargas ao amanhecer |
| Arma de Luz | 3º | Qualquer arma | Sim | +1 no ataque e no dano; emite luz; usos para cegar quem acertar o portador |
| Blindagem Resistente | 3º | Armadura | Sim | Resistência a um tipo de dano escolhido |
| Botas de Teleporte | 3º | Botas | Sim | Ação Rápida: teleporta até 4,5 m de volta para um espaço que ocupou neste turno |
| Escudo de Repulsão | 3º | Escudo | Sim | +1 na CA; usos para empurrar o atacante 4,5 m |
| Capacete Sensor | 5º | Capacete | Sim | Vantagem na Iniciativa; não pode ser surpreendido |
| Armadura de Propulsão | 7º | Armadura | Sim | +1,5 m de Deslocamento; manoplas que disparam energia e retornam; substitui membros |

# Fúria Incontrolável {#furia-incontrolavel img=archetypes/furia-incontrolavel.jpg arquetipo}

A Fúria Incontrolável é o herói que fica mais forte quanto mais apanha. Quando a raiva toma conta, os músculos crescem, a pele endurece e a dor deixa de importar. Ele pode ser um monstro de laboratório, um mutante indestrutível, um alienígena de força absurda ou só alguém que se recusa a cair.

No grupo, ele é o tanque e o ponto de impacto: entra primeiro, aguenta o castigo e derruba o que estiver na frente.

**Poderes típicos:** superforça, super-resistência, regeneração, crescimento, transformação, fúria e poder físico descomunal.

:::ficha
- **Parâmetro principal:** Potência
- **Testes de Integridade:** Potência e Resistência
- **Matriz de Vitalidade:** d12
- **Especialização:** 2º nível
:::

**Fúria e poderes.** A Fúria é uma Característica de Carga Heroica, não um poder: entrar em Fúria gasta Cargas Heroicas, não pede Teste de Sobrecarga e não libera nem bloqueia Níveis de Poder. Enquanto está em Fúria, porém, o herói não ativa nem mantém Concentração em poderes.

## Progressão da Fúria Incontrolável

{tabela progressao}
| Nível | Prof. | Características | Dano |
|---|---|---|---|
| 1 | +2 | Fúria, Pele Resistente, Ataque Descontrolado, Sentido de Perigo | +2 |
| 2 | +2 | Especialização, Instinto Aprendido | +2 |
| 3 | +2 | Ataque Extra, Passo Acelerado, Característica de Especialização | +2 |
| 4 | +3 | Evolução, Instinto Feroz, Investida Instintiva | +3 |
| 5 | +3 | Crítico Devastador (1 dado), Característica de Especialização, Instinto Aprendido | +3 |
| 6 | +3 | Fúria Implacável | +3 |
| 7 | +4 | Evolução, Crítico Devastador (2 dados), Característica de Especialização | +4 |
| 8 | +4 | Fúria Persistente | +4 |
| 9 | +4 | Crítico Devastador (3 dados), Potência Indomável | +4 |
| 10 | +5 | Evolução, Apoteose: Ápice Físico | +5 |

## Características do Arquétipo

- **Pontos de Vida:** 36 + modificador de Resistência
- **Níveis seguintes:** 12 + modificador de Resistência
- **Matriz de Vitalidade:** d12

**Proficiências.**

- **Treinamentos:** Armamento Leve, Armamento Tático, Armamento Pesado, Proteção Leve, Proteção Tática e Escudo
- **Perícias de combate:** Armas Brancas, Luta, Armas de Fogo e Arquearia
- **Ferramentas:** nenhuma
- **Integridade:** Potência e Resistência
- **Perícias:** escolha duas entre Adestrar Animais, Atletismo, Intimidação, Natureza, Percepção e Sobrevivência

## Características por nível

### Fúria (1º nível) {ch 1}

Com uma Ação Rápida, o herói entra em Fúria, desde que não esteja usando armadura pesada. Durante a Fúria:

- tem Vantagem em Testes de Parâmetro (Potência) e Testes de Integridade (Potência);
- soma o bônus de dano da Fúria (coluna "Dano" da tabela) às Jogadas de Ataque Corpo a Corpo que usam Potência;
- tem Resistência a Dano de Concussão, perfurante e cortante;
- não pode ativar poderes nem manter Concentração neles.

A Fúria dura 1 minuto. Termina antes se o herói ficar inconsciente ou se um turno dele acabar sem que tenha atacado uma criatura hostil nem sofrido dano desde o turno anterior. Ele também pode encerrá-la com uma Ação Rápida.

### Pele Resistente (1º nível)

Sem armadura, a CA é 10 + modificador de Reflexos + modificador de Resistência. Pode usar escudo e manter o benefício.

### Ataque Descontrolado (1º nível)

No primeiro ataque do turno, o herói pode atacar sem se proteger. Ele ganha Vantagem nas Jogadas de Ataque Corpo a Corpo com Potência neste turno, mas ataques contra ele têm Vantagem até o seu próximo turno.

### Sentido de Perigo (1º nível)

Vantagem em Testes de Integridade (Reflexos) contra efeitos que consegue ver, como armadilhas, explosões e poderes. Não funciona se estiver cego, surdo ou incapacitado.

### Especialização de Fúria (2º nível)

O herói escolhe uma Especialização, descrita mais adiante, que concede características no 2º, 3º, 5º e 7º níveis.

### Instinto Aprendido (2º e 5º níveis)

Ganha proficiência em uma perícia entre as que o Arquétipo oferece no 1º nível. No 5º nível, ganha outra, diferente da primeira.

### Evolução (4º, 7º e 10º níveis)

+2 em um Parâmetro ou +1 em dois, até o máximo de 20. Pode ser trocada por um Talento.

### Ataque Extra (3º nível)

Ataca duas vezes ao usar a Ação Atacar.

### Passo Acelerado (3º nível)

+3 m de Deslocamento quando não está usando armadura pesada.

### Instinto Feroz (4º nível)

Vantagem nas rolagens de Iniciativa. Se for surpreendido e não estiver incapacitado, pode agir normalmente no primeiro turno, desde que entre em Fúria antes de qualquer outra coisa.

### Investida Instintiva (4º nível)

Ao entrar em Fúria, pode se mover até metade do Deslocamento como parte da mesma Ação Rápida.

### Crítico Devastador (5º, 7º e 9º níveis)

Num acerto crítico corpo a corpo, rola 1 dado de dano da arma a mais. Sobe para 2 dados no 7º e 3 dados no 9º.

### Fúria Implacável (6º nível)

Se cair a 0 PV durante a Fúria sem morrer na hora, faz um Teste de Integridade (Resistência) com CD 10. Se passar, fica com 1 PV. Cada uso seguinte aumenta a CD em 5; a CD volta a 10 após uma Pausa ou Recuperação.

### Fúria Persistente (8º nível)

A Fúria só termina antes do tempo se o herói ficar inconsciente ou decidir encerrá-la.

### Potência Indomável (9º nível)

Se o total de um Teste de Parâmetro (Potência) for menor que o valor de Potência do herói, ele usa o valor no lugar do total.

### Apoteose: Ápice Físico (10º nível)

Potência e Resistência aumentam em 4, e o máximo desses Parâmetros passa a ser 24. Além disso, a Fúria deixa de ser uma Característica de Carga Heroica: entrar em Fúria não gasta mais Cargas Heroicas.

## Especializações

No 2º nível, o herói escolhe uma das nove Especializações. Elas definem de onde vem a fúria e o que ela faz com o corpo.

| Especialização | Papel |
|---|---|
| Fúria Frenética | Dano máximo a qualquer custo |
| Fúria Bestial | Tanque ou batedor, conforme o animal |
| Fúria Ancestral | Protetor que pune quem ataca aliados |
| Fúria Tempestuosa | Aura elemental de dano ou proteção |
| Fúria Imortal | Difícil de matar, dano extra radiante ou necrótico |
| Fúria de Espinhos | Luta agarrada com armadura cravejada |
| Fúria Selvagem | Garras, presas e cauda naturais |
| Fúria Instável | Efeitos aleatórios a cada Fúria |
| Fúria Colossal | Cresce de tamanho e arremessa inimigos |

:::tabs
### Fúria Frenética {img=archetypes/furia-frenetica.jpg}

*A fúria sem freio de quem não se importa com o próprio corpo.*

**Frenesi (2º).** Ao entrar em Fúria, pode entrar em frenesi. Durante essa Fúria, pode fazer uma Jogada de Ataque Corpo a Corpo com arma como Ação Rápida em cada turno. Quando a Fúria termina, ganha 1 nível de Exaustão.

**Fúria Cega (3º).** Imune a ficar dominado ou amedrontado durante a Fúria. Esses efeitos, se já existiam, ficam suspensos até ela acabar.

**Presença Aterradora (5º).** Com 1 Ação, amedronta uma criatura a até 9 m que o veja ou ouça (Teste de Integridade (Espírito), CD 8 + Bônus de Proficiência + Magnetismo) até o fim do próximo turno dela. Pode estender o efeito com uma Ação a cada turno. Quem passa no teste fica imune por 24 horas.

**Retaliação (7º).** Quando sofre dano de uma criatura a até 1,5 m, pode usar a Reação para fazer uma Jogada de Ataque Corpo a Corpo com arma contra ela.

### Fúria Bestial {img=archetypes/furia-bestial.jpg}

*O herói carrega a essência de um animal, seja por DNA alterado, por um elo místico ou por uma mutação. Em cada nível de escolha, pode pegar o mesmo animal ou outro.*

**Elo Selvagem (2º).** Pode ativar Sentidos Emprestados e Linguagem Animal à vontade, como rituais (Sobrecarga normal).

**Aspecto de Combate (2º).** Durante a Fúria, ganha o efeito do animal escolhido:

- **Urso:** resistência a todo dano, exceto psíquico.
- **Águia:** Contra-ataques contra ele têm Desvantagem, e pode Disparar como Ação Rápida.
- **Alce:** +4,5 m de Deslocamento.
- **Tigre:** +3 m no salto em distância e +90 cm no salto em altura.
- **Lobo:** aliados têm Vantagem em Jogadas de Ataque Corpo a Corpo contra inimigos a até 1,5 m dele.

**Traço da Fera (3º).** Sempre ativo, conforme o animal escolhido:

- **Urso:** capacidade de carga dobrada e Vantagem em Testes de Parâmetro (Potência) para empurrar, puxar, erguer ou quebrar.
- **Águia:** enxerga nítido até 1,6 km, e a penumbra não atrapalha a Percepção.
- **Alce:** ritmo de viagem dobrado para ele e até 10 aliados.
- **Tigre:** proficiência em duas entre Atletismo, Acrobacia, Furtividade e Sobrevivência.
- **Lobo:** rastreia em ritmo rápido e se move furtivamente em ritmo normal.

**Vozes da Natureza (5º).** Pode ativar Leitura Ambiental à vontade, como ritual (Sobrecarga normal); os animais da região entregam a informação.

**Avatar Supremo (7º).** Durante a Fúria, ganha o efeito do animal escolhido:

- **Urso:** inimigos a até 1,5 m têm Desvantagem para atacar outros alvos.
- **Águia:** Deslocamento de voo igual ao Deslocamento, mas cai se terminar o turno no ar.
- **Alce:** com uma Ação Rápida, atravessa criaturas Grandes ou menores; elas fazem Teste de Integridade (Potência) ou caem e sofrem 1d12 + Potência de Dano de Concussão.
- **Tigre:** depois de correr 6 m em linha reta até um alvo, faz um ataque extra como Ação Rápida.
- **Lobo:** ao acertar, derruba uma criatura Grande ou menor como Ação Rápida.

### Fúria Ancestral {img=archetypes/furia-ancestral.jpg}

*Ecos de heróis do passado, ou de vidas anteriores, lutam ao lado dele.*

**Protetores Ancestrais (2º).** Durante a Fúria, a primeira criatura que ele acerta no turno é cercada por guerreiros espectrais. Até o próximo turno dele, ela tem Desvantagem em ataques contra outros alvos, e quem ela acertar tem resistência a esse dano.

**Escudo Ancestral (3º).** Durante a Fúria, quando um aliado a até 9 m sofre dano, pode usar a Reação para reduzir o dano em 2d6 (3d6 no 5º, 4d6 no 7º).

**Memória Ancestral (5º).** Pode ativar Pressentimento ou Clarividência à vontade (Sobrecarga normal), usando Espírito. Na Clarividência, um eco ancestral invisível substitui o sensor.

**Ancestrais Vingativos (7º).** Quando o Escudo Ancestral reduz um dano, o atacante sofre Dano de Energia igual ao valor reduzido.

### Fúria Tempestuosa {img=archetypes/furia-tempestuosa.jpg}

*A Fúria desperta uma tempestade ao redor do herói. Escolha um ambiente ao ganhar a Especialização; pode trocá-lo ao subir de nível. A CD dos efeitos é 8 + Bônus de Proficiência + Resistência.*

**Aura da Tempestade (2º).** Durante a Fúria, emana uma aura de 3 m. O efeito acontece ao entrar em Fúria e pode ser repetido com uma Ação Rápida a cada turno:

- **Calor (Deserto):** cada outra criatura na aura sofre 2 de Dano de Fogo (3 no 3º, 4 no 5º, 5 no 8º, 6 no 10º).
- **Raio (Mar):** uma criatura na aura faz Teste de Integridade (Reflexos) ou sofre 1d6 de Dano Elétrico, metade se passar (2d6 no 5º, 3d6 no 8º, 4d6 no 10º).
- **Gelo (Tundra):** o herói e aliados escolhidos na aura ganham 2 PV temporários (3 no 3º, 4 no 5º, 5 no 8º, 6 no 10º).

**Alma da Tempestade (3º).** Conforme o ambiente:

- **Calor:** Resistência a Dano de Fogo, imune a calor extremo e pode incendiar objetos inflamáveis ao toque.
- **Raio:** Resistência a Dano Elétrico, respira na água e nada a 9 m.
- **Gelo:** Resistência a Dano de Frio, imune a frio extremo e congela água ao toque.

**Tempestade Protetora (5º).** Aliados escolhidos na aura ganham a mesma resistência da Alma da Tempestade.

**Tempestade Furiosa (7º).** Conforme o ambiente:

- **Calor:** quando uma criatura na aura o acerta, pode usar a Reação para forçá-la a um Teste de Integridade (Reflexos); se falhar, sofre Dano de Fogo igual à metade do nível do herói.
- **Raio:** ao acertar uma criatura na aura, pode usar a Reação para forçá-la a um Teste de Integridade (Potência); se falhar, cai.
- **Gelo:** ao ativar a aura, uma criatura nela faz Teste de Integridade (Potência); se falhar, fica com Deslocamento 0 até o próximo turno dele.

### Fúria Imortal {img=archetypes/furia-imortal.jpg}

*Uma força maior não deixa o herói morrer, ou ele simplesmente se recusa.*

**Fúria Transcendente (2º).** Durante a Fúria, a primeira criatura que ele acerta com arma em cada turno sofre 1d6 + metade do nível de Dano Radiante ou necrótico (escolhido ao ganhar a característica).

**Destinado a Voltar (2º).** Quando um poder o traz de volta à vida, ele volta com metade dos PV máximos e sem as penalidades do poder.

**Foco Obstinado (3º) ({ch 3}).** Durante a Fúria, se falhar num Teste de Integridade, pode rolá-lo de novo e usar o novo resultado.

**Presença Inspiradora (5º) ({ch 5}).** Com uma Ação Rápida, até 10 criaturas a até 18 m que o ouçam ganham Vantagem em ataques e Testes de Integridade até o início do próximo turno dele.

**Fúria além da Morte (7º).** Durante a Fúria, chegar a 0 PV não o deixa inconsciente. Ele ainda faz Testes de Estabilização e sofre os efeitos de dano a 0 PV, mas só morre quando a Fúria terminar e se ainda estiver a 0 PV.

### Fúria de Espinhos {img=archetypes/furia-dos-espinhos.jpg}

*Um brigão coberto de espinhos, de metal ou do próprio corpo. Qualquer Origem pode seguir este caminho.*

**Armadura de Espinhos (2º).** Usa a armadura cravejada (coberta por Proteção Tática). Durante a Fúria e usando-a, pode fazer um ataque com os espinhos como Ação Rápida contra uma criatura a até 1,5 m (1d4 + Potência de Dano Perfurante). Ao vencer um teste para agarrar, causa 3 de Dano Perfurante.

**Abandono Imprudente (3º).** Ao usar Ataque Descontrolado durante a Fúria, ganha PV temporários iguais ao modificador de Resistência (mínimo 1), que somem quando a Fúria termina.

**Investida Furiosa (5º).** Durante a Fúria, pode Disparar como Ação Rápida.

**Retribuição Espinhosa (7º).** Durante a Fúria e usando a armadura, uma criatura a até 1,5 m que o acerte com Jogada de Ataque Corpo a Corpo sofre 3 de Dano Perfurante.

### Fúria Selvagem {img=archetypes/furia-selvagem.jpg}

*A Fúria liberta uma mutação animal.*

**Forma da Fera (2º).** Ao entrar em Fúria, escolhe uma arma natural, usada com Potência:

- **Mordida:** 1d8 de Dano Perfurante. Uma vez por turno, se estiver abaixo da metade dos PV, recupera PV iguais ao Bônus de Proficiência ao causar dano.
- **Garras:** 1d6 de Dano Cortante. Ao atacar com elas, pode fazer um ataque extra de garra no mesmo turno.
- **Cauda:** 1d8 de Dano Perfurante, com alcance. Com a Reação, soma 1d8 à CA contra um ataque de criatura a até 3 m.

**Alma Bestial (3º).** As armas naturais contam como especiais para superar resistências. Após uma Pausa ou Recuperação, escolhe uma adaptação:

- **Nadar:** Deslocamento de natação igual ao normal e respira na água.
- **Escalar:** Deslocamento de escalada igual ao normal, inclusive em tetos, sem teste.
- **Saltar:** uma vez por turno, soma o resultado de um Teste de Potência (Atletismo) ao salto.

**Fúria Contagiosa (5º) ({ch 5}).** Ao acertar com arma natural durante a Fúria, força um Teste de Integridade (Espírito) (CD 8 + Bônus de Proficiência + Resistência). Se falhar, o alvo faz um ataque contra outra criatura escolhida ou sofre 2d12 de Dano de Psíquico.

**Líder da Matilha (7º) ({ch 8}).** Ao entrar em Fúria, escolhe até um número de aliados a até 9 m igual ao modificador de Resistência. Ele ganha 5 PV temporários por aliado escolhido, e cada um deles soma 1d6 ao dano uma vez por turno até a Fúria acabar.

### Fúria Instável {img=archetypes/furia-instavel.jpg}

*O poder do herói é imprevisível: cada explosão de fúria libera um efeito diferente. A CD dos efeitos é 8 + Bônus de Proficiência + Resistência.*

**Percepção de Energia (2º) ({ch 1}).** Com 1 Ação, até o fim do próximo turno, sabe onde está qualquer poder ativo ou item especial a até 18 m.

**Surto de Energia (Cxi, Ξ) (2º).** Ao entrar em Fúria, role 1d8. O efeito dura até a Fúria acabar.

{tabela rolavel}
| d8 | Surto de Energia |
|---|---|
| 1 | Tentáculos de sombra: cada criatura escolhida a até 9 m faz Teste de Integridade (Resistência) ou sofre 1d12 de Dano Necrótico; o herói ganha 1d12 PV temporários |
| 2 | Teleporta até 9 m; pode repetir com uma Ação Rápida a cada turno |
| 3 | Uma esfera de energia surge perto de uma criatura a até 9 m e explode: Teste de Integridade (Reflexos) ou 1d6 de Dano de Energia em 1,5 m; pode repetir com Ação Rápida |
| 4 | A arma causa Dano de Energia, ganha as propriedades leve e arremesso (6/18 m) e volta à mão |
| 5 | Quem o atacar sofre 1d6 de Dano de Energia |
| 6 | Ele e aliados a até 3 m ganham +1 na CA |
| 7 | Área de 4,5 m ao redor vira terreno difícil para inimigos |
| 8 | Uma criatura a até 9 m faz Teste de Integridade (Resistência) ou sofre 1d6 de Dano Radiante e fica cega; pode repetir com Ação Rápida |

**Energia Reforçada (3º) ({ch 3}).** Com 1 Ação, toca uma criatura e escolhe um efeito:

- **Reforço:** por 10 minutos, ela soma 1d3 a ataques e Testes de Parâmetro.
- **Liberação:** rola 1d3; o Nível de Poder igual ao resultado fica liberado para ela na cena, sem Teste de Sobrecarga.

**Reação Instável (5º).** Durante a Fúria, quando sofre dano ou falha num Teste de Integridade, pode usar a Reação para rolar de novo o Surto de Energia, substituindo o efeito atual.

**Surto Controlado (7º).** Ao rolar o Surto, rola duas vezes e escolhe o efeito. Se os dois resultados forem iguais, escolhe qualquer efeito da tabela.

### Fúria Colossal {img=archetypes/furia-colossal.jpg}

*Na Fúria, o herói cresce até virar um colosso.*

**Herança Colossal (2º).** Aprende um idioma ancestral à escolha e a Técnica Sintonia Natural ou Aura de Presença, usando Espírito.

**Devastação Gigante (2º).** Durante a Fúria: soma o Dano da Fúria a ataques com armas de arremesso que usam Potência; o alcance corpo a corpo aumenta 1,5 m, e se for menor que Grande, fica Grande.

**Golpe Elemental (3º).** Ao entrar em Fúria, escolhe uma arma e um tipo de dano (ácido, frio, fogo, trovão ou elétrico). A arma passa a causar esse tipo, ganha +1d6 de dano e a propriedade arremesso (6/18 m), voltando à mão. Pode trocar o tipo com uma Ação Rápida.

**Arremesso Poderoso (5º).** Durante a Fúria, com uma Ação Rápida, arremessa uma criatura Média ou menor ao alcance para um espaço a até 9 m. Se ela não quiser, faz Teste de Integridade (Potência) (CD 8 + Bônus de Proficiência + Potência); se falhar, é arremessada e cai no chão.

**Colosso (7º).** Durante a Fúria, o alcance aumenta 3 m, pode ficar Grande ou Enorme, o Arremesso Poderoso funciona em criaturas Grandes e o dano extra do Golpe Elemental sobe para 2d6.
:::
`
};

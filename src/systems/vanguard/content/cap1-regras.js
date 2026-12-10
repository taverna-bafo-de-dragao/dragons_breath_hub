export default {
  id: 'regras',
  num: 1,
  title: 'Regras',
  subtitle: 'Testes, Parâmetros, perícias, Pausa e Recuperação, Exaustão, combate e condições.',
  md: String.raw`
## Como o jogo funciona

Projeto: Vanguarda é um jogo de interpretação de super-heróis. Cada jogador cria e controla um herói; um participante, o **Mestre**, descreve o mundo, interpreta os vilões e todos os outros personagens e decide as consequências do que os heróis fazem. Juntos, vocês contam histórias de equipes que enfrentam ameaças grandes demais para pessoas comuns.

O jogo segue um ciclo simples:

1. **O Mestre descreve a situação.** Onde os heróis estão, o que veem e ouvem, o que está acontecendo.
2. **Os jogadores dizem o que os heróis fazem.** Um interroga o informante, outro sobe no telhado, outro ativa um poder.
3. **O Mestre narra o resultado.** Às vezes o resultado é óbvio. Quando há risco e o desfecho é incerto, o Mestre pede uma rolagem de dados.

### Dados

O jogo usa dados de 4, 6, 8, 10, 12 e 20 faces, escritos como d4, d6, d8, d10, d12 e d20. "3d6" significa rolar três dados de seis faces e somar. "1d8 + 3" significa rolar um d8 e somar 3. Um d100 (ou porcentagem) é rolado com dois d10: um para as dezenas e outro para as unidades, sendo 00 e 0 igual a 100.

:::dica Experimente
Clique em qualquer expressão de dados do livro, como 3d6 ou 1d8 + 3, para rolá-la na bandeja de dados.
:::

### O teste de d20

Quase toda decisão incerta do jogo usa a mesma mecânica:

1. **Role um d20.**
2. **Some os modificadores:** o modificador do Parâmetro envolvido, o Bônus de Proficiência se o herói for proficiente, e qualquer outro bônus ou penalidade.
3. **Compare com o alvo.** Se o total for igual ou maior que o número-alvo, o teste é um sucesso. Num Teste de Parâmetro ou de Integridade, o alvo é a Classe de Dificuldade (CD), definida pelo Mestre ou pelo efeito. Numa Jogada de Ataque, é a Classe de Armadura (CA) do alvo, que mede o quanto ele é difícil de acertar.

Existem três tipos de teste de d20: **Testes de Parâmetro**, **Jogadas de Ataque** e **Testes de Integridade**.

### Vantagem e desvantagem

Quando uma regra concede **Vantagem**, role dois d20 e use o maior. Com **Desvantagem**, role dois e use o menor.

Vantagens e Desvantagens se acumulam: cada Vantagem acrescenta 1d20 à rolagem, e usa-se o maior; cada Desvantagem acrescenta 1d20, e usa-se o menor. Com 2 Vantagens, por exemplo, o herói rola 3d20 e usa o maior.

Antes de rolar, Vantagens e Desvantagens se anulam uma a uma. Um herói com 2 Vantagens e 1 Desvantagem fica com 1 Vantagem: rola 2d20 e usa o maior. Se o número de Vantagens e Desvantagens for igual, ele rola um único d20.

:::widget vantagem
:::

### Cargas Heroicas

As Cargas Heroicas {ch} representam o esforço extra que separa um herói de uma pessoa comum. Cada herói tem uma reserva de **5 + nível** Cargas Heroicas. Um herói de nível 1 tem 6; um de nível 10, 15. A reserva volta toda ao fim de uma Recuperação.

**Concessão do Mestre.** O Mestre pode conceder {ch 1} extra quando o herói faz algo heroico ou age de acordo com sua identidade heroica ou seu código pessoal.

**Características de Carga Heroica.** As características mais poderosas mostram um custo, como "{ch 2}". Para usar uma delas, o herói gasta esse número de Cargas Heroicas da reserva. Essas características não pedem Teste de Sobrecarga, e o custo não aumenta com o uso repetido. Sem Cargas Heroicas suficientes, o herói não pode usá-las.

**Outros usos.** O herói também pode gastar Cargas Heroicas destas formas:

- **Esforço extra.** Logo depois de rolar um d20, antes de saber o resultado, gaste {ch 1} para somar 1d6 à rolagem.
- **Agarrar-se à vida.** Ao falhar num Teste de Estabilização, gaste {ch 1} para transformar a falha em sucesso.

:::widget cargas
:::

### Regras gerais

- **O específico vence o geral.** Quando um poder, característica ou item contradiz uma regra geral, ele vence.
- **Arredonde para baixo.** Sempre que uma divisão gerar fração, arredonde para baixo, a menos que a regra diga o contrário.
- **A última palavra é do Mestre.** O Mestre interpreta as regras para que a mesa se divirta e a história faça sentido.

## Parâmetros

Seis Parâmetros descrevem o herói. Cada um tem um valor, normalmente entre 3 e 20, e um modificador, usado em quase todas as rolagens.

| Parâmetro | Mede | Exemplos de uso |
|---|---|---|
| **Potência** | Força física | Erguer, empurrar, saltar, golpear com armas pesadas |
| **Reflexos** | Agilidade, reflexos e mira | Esquivar, mirar, equilibrar-se, mover-se em silêncio |
| **Resistência** | Resistência e vigor | Aguentar dor, veneno, fadiga e Sobrecarga |
| **Lógica** | Raciocínio e memória | Investigar, deduzir, lembrar, operar tecnologia |
| **Espírito** | Percepção e intuição | Notar detalhes, ler pessoas, sobreviver |
| **Magnetismo** | Presença e força de personalidade | Convencer, enganar, intimidar, liderar |

| Valor | Modificador |
|---|---|
| 1 | −5 |
| 2–3 | −4 |
| 4–5 | −3 |
| 6–7 | −2 |
| 8–9 | −1 |
| 10–11 | +0 |
| 12–13 | +1 |
| 14–15 | +2 |
| 16–17 | +3 |
| 18–19 | +4 |
| 20–21 | +5 |
| 22–23 | +6 |
| 24–25 | +7 |
| 26–27 | +8 |
| 28–29 | +9 |
| 30 | +10 |

O modificador também pode ser calculado: subtraia 10 do valor e divida por 2, arredondando para baixo. Um herói não passa de 20 num Parâmetro, a menos que uma característica diga o contrário.

:::widget modificador
:::

### Bônus de Proficiência

Ter Proficiência em algo (uma perícia, uma ferramenta, os poderes ou um Teste de Integridade) significa ter treino nisso: o herói é **proficiente**. Quanto mais experiente o herói, melhor ele faz aquilo em que é proficiente, e isso é medido pelo Bônus de Proficiência, que depende do nível. Ele é somado a:

- ataques com armas e desarmados, quando o herói é proficiente na perícia de combate usada, e ataques com poderes;
- testes de perícias e ferramentas em que é proficiente;
- Testes de Integridade dos Parâmetros em que o Arquétipo dá proficiência;
- CD de Poder.

| Nível | Bônus de Proficiência |
|---|---|
| 1–3 | +2 |
| 4–6 | +3 |
| 7–9 | +4 |
| 10 | +5 |

O Bônus de Proficiência nunca é somado mais de uma vez à mesma rolagem. Uma característica pode dobrá-lo (como Especialista) ou reduzi-lo à metade; isso acontece uma vez só, por mais fontes que existam.

## Testes de Parâmetro

Um Teste de Parâmetro mede talento e treino diante de um desafio. O Mestre escolhe o Parâmetro e a CD; o jogador rola d20 + modificador do Parâmetro (+ Bônus de Proficiência, se a perícia ou ferramenta se aplicar).

| Tarefa | CD |
|---|---|
| Muito fácil | 5 |
| Fácil | 10 |
| Média | 15 |
| Difícil | 20 |
| Muito difícil | 25 |
| Quase impossível | 30 |

### Perícias

Cada perícia é uma área de treino ligada a um Parâmetro. Um herói proficiente numa perícia soma o Bônus de Proficiência aos testes dela. O Mestre pode pedir uma perícia com outro Parâmetro quando fizer sentido (Potência com Intimidação para erguer alguém pelo colarinho, por exemplo).

| Parâmetro | Perícias |
|---|---|
| **Potência** | Armas Brancas, Atletismo, Luta |
| **Reflexos** | Acrobacia, Armas de Fogo, Arquearia, Furtividade, Prestidigitação |
| **Lógica** | Ocultismo, Ciências, História, Investigação, Natureza, Religião, Tecnologia |
| **Espírito** | Adestrar Animais, Intuição, Medicina, Percepção, Sobrevivência |
| **Magnetismo** | Atuação, Enganação, Intimidação, Persuasão |

:::grid
- **Acrobacia:** equilibrar-se, fazer manobras acrobáticas, escapar de quedas.
- **Adestrar Animais:** acalmar, controlar ou entender a intenção de um animal.
- **Armas Brancas:** Jogadas de Ataque Corpo a Corpo com arma; identificar, conservar e manusear armas brancas.
- **Armas de Fogo:** Jogadas de Ataque à Distância com armas de fogo; identificar, conservar e desemperrar armas de fogo.
- **Arquearia:** Jogadas de Ataque à Distância com arcos, bestas e lançadores.
- **Atletismo:** escalar, saltar, nadar, agarrar e empurrar. Também é usada nas Jogadas de Ataque à Distância com arremesso.
- **Atuação:** entreter, discursar, encenar, tocar um instrumento.
- **Ciências:** física, química, biologia, genética, medicina experimental, astronomia e matemática; analisar amostras, entender fenômenos e prever reações.
- **Enganação:** mentir, blefar, disfarçar intenções.
- **Furtividade:** esconder-se e mover-se sem ser notado.
- **História:** eventos passados, organizações, figuras públicas, heróis e vilões antigos.
- **Intimidação:** influenciar pelo medo e pela ameaça.
- **Intuição:** perceber mentiras, intenções e o estado emocional de alguém.
- **Investigação:** procurar pistas, deduzir, analisar documentos e cenas de crime.
- **Luta:** Jogadas de Ataque Corpo a Corpo desarmado; agarrar e se soltar numa briga.
- **Medicina:** estabilizar feridos, diagnosticar doenças e venenos.
- **Natureza:** animais, plantas, clima e fenômenos naturais.
- **Ocultismo:** conhecimento sobre poderes, entidades, dimensões e fenômenos sobrenaturais.
- **Percepção:** notar algo pelos sentidos: uma emboscada, um ruído, um detalhe.
- **Persuasão:** convencer com argumentos, charme ou diplomacia.
- **Prestidigitação:** truques manuais, punga, desarmar mecanismos pequenos.
- **Religião:** crenças, cultos, entidades veneradas e seus símbolos.
- **Sobrevivência:** rastrear, orientar-se, caçar, prever o tempo.
- **Tecnologia:** operar, consertar e invadir computadores, redes, robôs, armaduras, veículos avançados e dispositivos alienígenas.
:::

### Ferramentas

Ferramentas (kits de invasão, de eletrônica, de disfarce, de laboratório, veículos e outras) permitem tarefas que seriam impossíveis sem elas. Um herói proficiente numa ferramenta soma o Bônus de Proficiência aos testes feitos com ela. A lista de ferramentas está no [Capítulo 6](#/equipamento/ferramentas).

### Variações do teste

- **Testes resistidos.** Quando dois personagens disputam algo (cabo de guerra, esconder-se de um guarda), cada um faz o teste adequado; o maior vence. Empate mantém a situação como estava.
- **Testes passivos.** Para tarefas repetidas ou quando o Mestre quer resolver algo em segredo, use 10 + todos os modificadores do teste (+5 com Vantagem, −5 com Desvantagem). A Percepção passiva é usada para notar ameaças escondidas.
- **Trabalho em grupo.** Quando várias pessoas tentam a mesma coisa juntas, cada uma faz o teste; se pelo menos metade passar, o grupo passa.
- **Ajuda.** Um personagem que ajuda outro dá Vantagem no teste dele, desde que possa realmente contribuir.
- **Tentar de novo.** Sem pressa e sem consequência pela falha, o herói pode simplesmente gastar dez vezes o tempo normal e ter sucesso. O Mestre decide quando isso faz sentido.

## Testes de Integridade

Um Teste de Integridade representa a tentativa de resistir a um poder, armadilha, veneno ou perigo. O herói rola d20 + modificador do Parâmetro indicado e soma o Bônus de Proficiência se o Arquétipo der proficiência em Integridade daquele Parâmetro. A CD é dada pelo efeito; para poderes, é a CD de Poder de quem o ativou.

## Movimento e ambiente

### Deslocamento

Todo herói tem **Deslocamento de 9 m** por turno. Algumas Linhagens, poderes e itens dão Deslocamentos especiais:

- **Escalada e natação.** Sem Deslocamento específico, cada metro escalando ou nadando custa 1 m extra (2 m extras em terreno difícil). Superfícies lisas ou água agitada exigem Teste de Potência (Atletismo).
- **Voo.** Uma criatura voadora que fica caída, tem Deslocamento 0 ou é incapacitada cai, a menos que possa pairar.
- **Escavação.** Move-se através de terra e areia, não de rocha sólida, a menos que a característica diga.

**Terreno difícil.** Escombros, mata densa, neve funda, escadas íngremes ou multidões: cada metro custa 1 m extra.

**Saltos.** Salto em distância: com 3 m de corrida, alcança metros iguais a 0,3 × valor de Potência (sem corrida, metade). Salto em altura: com 3 m de corrida, alcança 0,3 × (3 + modificador de Potência) metros (sem corrida, metade).

:::widget salto
:::

**Viagem.** Num ritmo normal, um grupo a pé cobre cerca de 5 km por hora e 40 km num dia de 8 horas. Ritmo rápido: 6,5 km por hora, com −5 na Percepção passiva. Ritmo lento: 3 km por hora, permitindo usar Furtividade. Marchar mais de 8 horas exige um Teste de Integridade (Resistência) (CD 10 + 1 por hora extra) por hora; falha dá 1 nível de Exaustão.

### Quedas

Quem cai sofre 1d6 de Dano de Concussão a cada 3 m de queda, até o máximo de 20d6, e fica caído, a menos que evite todo o dano.

### Sufocamento

Um herói prende a respiração por 1 + modificador de Resistência minutos (mínimo 30 segundos). Depois disso, sobrevive mais rodadas iguais ao modificador de Resistência (mínimo 1); no início do turno seguinte, cai a 0 PV e fica morrendo.

### Visão e luz

- **Luz plena:** vê normalmente.
- **Penumbra** (área levemente obscurecida): Desvantagem em Testes de Espírito (Percepção) pela visão.
- **Escuridão** (área totalmente obscurecida): a criatura fica efetivamente cega ao tentar ver algo ali.

**Visão Noturna** trata penumbra como luz plena e escuridão como penumbra, até a distância indicada. **Percepção às cegas** percebe o que está ao redor sem usar a visão. **Visão verdadeira** vê no escuro comum e de poder, percebe criaturas invisíveis, ilusões e a forma original de metamorfos.

### Carga

Um herói carrega até **valor de Potência × 7,5 kg** sem penalidade, e pode empurrar, arrastar ou erguer o dobro disso. Acima da capacidade de carga, o Deslocamento cai para 1,5 m. Criaturas Grandes dobram esses valores; Miúdas os reduzem à metade.

### Comida e água

Um herói precisa de cerca de 1 kg de comida e 4 litros de água por dia (o dobro em calor intenso). Cada dia inteiro sem comer, após 3 + modificador de Resistência dias, dá 1 nível de Exaustão. Cada dia sem água dá 1 nível de Exaustão (ou exige Teste de Integridade (Resistência) com CD 15 para quem bebeu só metade).

## Pausa e Recuperação

**Pausa.** Pelo menos 1 hora de atividade leve. Ao fim, o herói pode gastar Matrizes de Vitalidade: para cada uma, rola o dado e soma o modificador de Resistência, recuperando esse total em PV.

**Recuperação.** Pelo menos 8 horas, das quais no máximo 2 de atividade leve (vigiar, ler, conversar). Ao fim, o herói recupera todos os PV, recupera Matrizes de Vitalidade gastas até metade do total (mínimo 1) e reduz a Exaustão em 1 nível. Só é possível uma Recuperação a cada 24 horas, e o herói precisa ter pelo menos 1 PV no início. Uma hora de combate ou esforço interrompe a Recuperação.

**Matrizes de Vitalidade.** O herói tem uma Matriz de Vitalidade por nível, do tipo do seu Arquétipo. Elas não são roladas para definir os PV máximos ([Capítulo 3](#/arquetipos)); servem apenas para recuperar PV em Pausas.

:::nota Nada "volta" com o tempo
Poderes e características não têm usos que se gastam e se recuperam numa Pausa ou Recuperação. As características mais poderosas são **Características de Carga Heroica**, marcadas com o seu custo (por exemplo, "{ch 1}"): para usá-las, o herói gasta Cargas Heroicas da sua reserva, sem Teste de Sobrecarga. A reserva de Cargas Heroicas volta toda ao fim de uma Recuperação. Os poderes, por sua vez, podem ser ativados sempre, mas usam a Sobrecarga (Η): cobram testes e podem causar Exaustão Η ([Capítulo 3](#/arquetipos)).
:::

## Exaustão

Esforço extremo, fome, frio e, principalmente, a Sobrecarga ([Capítulo 3](#/arquetipos)) deixam marcas no corpo. A Exaustão causada por forçar poderes é chamada **Eta (Η)**; ela segue as mesmas regras da Exaustão comum e se soma a ela. A Exaustão se acumula em níveis, de 1 a 6.

{tabela acumulativa}
| Nível | Efeito |
|---|---|
| 1 | Desvantagem em Testes de Parâmetro |
| 2 | Deslocamento reduzido à metade |
| 3 | Desvantagem em Jogadas de Ataque e Testes de Integridade |
| 4 | Pontos de Vida máximos reduzidos à metade |
| 5 | Deslocamento reduzido a 0 |
| 6 | O herói morre |

Os efeitos são cumulativos: um herói com Exaustão 3 sofre os efeitos dos níveis 1, 2 e 3. Um efeito que causa Exaustão soma níveis ao que o herói já tem; um que remove Exaustão reduz o nível atual.

Cada Recuperação reduz a Exaustão em 1 nível. Alguns poderes (como Restauração Total) também removem níveis.

## Combate

### A ordem do combate

1. **Surpresa.** O Mestre decide quem foi pego desprevenido. Uma criatura surpresa tem Desvantagem na iniciativa.
2. **Iniciativa.** Todos rolam um Teste de Parâmetro (Reflexos). O Mestre rola pelos adversários (um teste por grupo de criaturas iguais). A ordem vai do maior para o menor resultado; empates são decididos pelo Mestre entre adversários e pelos jogadores entre heróis.
3. **Turnos.** Na sua vez, cada participante se move e age.
4. **Próxima rodada.** Quando todos agiram, começa uma nova rodada. Uma rodada representa cerca de 6 segundos.

:::widget iniciativa
:::

### O seu turno

Em cada turno, o herói pode se mover até o seu Deslocamento e realizar uma **Ação**. Ele também pode ter uma **Ação Rápida**, se uma característica ou poder a conceder, e uma interação livre com um objeto (sacar uma arma, abrir uma porta, pegar algo no chão). Pode falar frases curtas a qualquer momento.

O movimento pode ser dividido antes e depois da Ação. Quem tem mais de um ataque pode se mover entre eles.

**Reação.** Uma resposta instantânea a um gatilho, como um Contra-ataque. Cada criatura tem uma Reação por rodada, recuperada no início do seu turno.

### Ações em combate

:::grid
- **Atacar.** Faz uma Jogada de Ataque Corpo a Corpo ou à distância. Algumas características permitem mais de um ataque com esta Ação.
- **Ativar um Poder.** Ativa um poder com tempo de 1 Ação.
- **Disparar.** Ganha movimento extra igual ao seu Deslocamento neste turno.
- **Recuar.** O movimento deste turno não provoca Contra-ataques.
- **Esquivar.** Até o início do próximo turno, ataques contra o herói têm Desvantagem (se ele vir o atacante) e ele tem Vantagem em Testes de Integridade (Reflexos). Perde o efeito se ficar incapacitado ou com Deslocamento 0.
- **Ajudar.** Dá Vantagem no próximo Teste de Parâmetro de um aliado, ou no próximo ataque de um aliado contra uma criatura a até 1,5 m do herói, até o início do próximo turno do herói.
- **Esconder.** Faz um Teste de Reflexos (Furtividade) para ficar escondido, se não estiver sendo visto claramente.
- **Preparar.** Define um gatilho e uma Ação (ou movimento); quando o gatilho acontecer antes do próximo turno, usa a Reação para executá-la. Um poder preparado exige Concentração até ser disparado.
- **Procurar.** Faz um Teste de Espírito (Percepção) ou Lógica (Investigação) para encontrar algo.
- **Usar um Objeto.** Interage com um segundo objeto ou com um objeto que exija uma Ação (ativar um dispositivo, aplicar um kit).
- **Improvisar.** Qualquer outra coisa que o herói imagine; o Mestre decide se exige teste e qual.
:::

### Fazendo um ataque

1. **Escolha o alvo** dentro do alcance da arma ou poder.
2. **Determine modificadores:** cobertura, Vantagem, Desvantagem.
3. **Role o ataque:** d20 + modificador de Parâmetro + Bônus de Proficiência (se proficiente na perícia de combate). Cada ataque usa uma perícia: Armas Brancas (Potência) corpo a corpo com arma, Luta (Potência) desarmado, Armas de Fogo (Reflexos) com armas de fogo, Arquearia (Reflexos) com arcos, bestas e lançadores, e Atletismo (Potência) com arremesso. Armas de acuidade usam o melhor entre Potência e Reflexos; Jogadas de Ataque de Poder usam o Parâmetro de poder. Sem o Treinamento da arma, o ataque tem Desvantagem.
4. **Compare com a Classe de Armadura (CA)** do alvo. Se o total for igual ou maior, o ataque acerta; então role o dano.

**20 natural** sempre acerta e é um **acerto crítico**: role duas vezes todos os dados de dano do ataque e some os modificadores uma vez. **1 natural** sempre erra.

:::widget ataque
:::

- **Alvos que não se vê.** Atacar algo que o herói não vê dá Desvantagem. Ser atacado por algo que não se vê dá Vantagem ao atacante. Se o herói erra o espaço do alvo escondido, erra automaticamente.
- **Ataques à distância.** Atacar além do alcance normal da arma (até o alcance longo) tem Desvantagem. Atacar à distância com um inimigo a até 1,5 m que veja o herói e não esteja incapacitado também tem Desvantagem.
- **Ataques corpo a corpo.** O alcance normal é 1,5 m. Golpes desarmados causam 1 + modificador de Potência de Dano de Concussão e usam a perícia Luta.
- **Contra-ataque.** Quando uma criatura hostil que o herói vê sai do seu alcance, ele pode usar a Reação para fazer uma Jogada de Ataque Corpo a Corpo contra ela. Teleporte e movimento forçado não provocam.
- **Combate com duas armas.** Ao atacar com uma arma leve numa mão, o herói pode usar a Ação Rápida para atacar com outra arma leve na outra mão, sem somar o modificador de Parâmetro ao dano (a menos que seja negativo).
- **Agarrar.** Usando um ataque, o herói tenta agarrar uma criatura de até um tamanho maior que ele, com uma mão livre: Teste de Potência (Atletismo) contra Potência (Atletismo) ou Reflexos (Acrobacia) do alvo. Se vencer, o alvo fica agarrado. O alvo usa uma Ação para tentar escapar com o mesmo teste resistido.
- **Empurrar.** Usando um ataque, o herói faz o mesmo teste resistido para derrubar o alvo ou empurrá-lo 1,5 m.

### Cobertura

| Cobertura | Efeito |
|---|---|
| **Meia** (mureta, outra criatura, móveis) | +2 na CA e em Testes de Integridade (Reflexos) |
| **Três quartos** (seteira, tronco grosso) | +5 na CA e em Testes de Integridade (Reflexos) |
| **Total** | Não pode ser alvo direto de ataques nem de poderes |

### Dano e cura

Quando um ataque acerta ou um efeito causa dano, role os dados indicados, some os modificadores e subtraia o total dos PV do alvo.

**Somatório (Σ).** O total de todos os dados de dano rolados de uma vez, mais os modificadores, é o Sigma (Σ) do efeito. Um poder de área rola o Σ uma única vez e aplica o mesmo total a todas as criaturas afetadas; cada uma reduz o seu próprio dano conforme a resistência que tiver ou o teste que passar.

**Tipos de dano.** Ácido, concussão, cortante, elétrico, energia, fogo, frio, necrótico, perfurante, psíquico, radiante, trovão e veneno.

- **Resistência:** o dano daquele tipo cai à metade.
- **Vulnerabilidade:** o dano daquele tipo dobra.
- **Imunidade:** nenhum dano daquele tipo.

Resistência e vulnerabilidade são aplicadas depois de todos os outros modificadores, e várias resistências ao mesmo tipo contam como uma.

**Resistência a Poderes (Rô, Ρ).** Algumas criaturas resistem naturalmente a poderes. Quem tem Ρ faz com Vantagem os Testes de Integridade contra poderes e efeitos de poder.

**Cura.** Poderes, kits, Pausas e Recuperações restauram PV, nunca acima do máximo.

**PV temporários.** Um colchão de vida que absorve dano antes dos PV normais. Não se acumulam (fique com o maior), não são curados e somem após uma Recuperação, se nada disser antes.

### Cair a 0 PV

- **Morte instantânea.** Se o dano que levou o herói a 0 PV ainda sobrar num valor igual ou maior que os seus PV máximos, ele morre.
- **Inconsciente.** Do contrário, ele cai inconsciente e começa a morrer.
- **Testes de Estabilização.** No início de cada turno a 0 PV, o herói rola um d20 sem modificadores. 10 ou mais é um sucesso; menos de 10, uma falha. Três sucessos o estabilizam; três falhas o matam. Ao falhar, o herói pode gastar {ch 1} para transformar a falha em sucesso. Um 1 natural conta como duas falhas; um 20 natural devolve 1 PV. Sofrer dano a 0 PV conta como uma falha (duas, se for um crítico); se o dano igualar os PV máximos, ele morre.
- **Estabilizar.** Uma Ação e um Teste de Espírito (Medicina) com CD 10, ou a Técnica Pulso Vital, estabilizam um herói morrendo. Um herói estável recupera 1 PV após 1d4 horas.
- **Nocautear.** Ao reduzir uma criatura a 0 PV com uma Jogada de Ataque Corpo a Corpo, o atacante pode deixá-la inconsciente e estável em vez de matá-la.

:::widget estabilizacao
:::

### Combate montado e em veículos

Uma criatura pelo menos um tamanho maior que o herói, com anatomia adequada, pode servir de montaria. Montar ou desmontar custa metade do Deslocamento. Uma montaria controlada age na iniciativa do herói e só pode Disparar, Recuar ou Esquivar. Veículos seguem as mesmas regras de uma montaria controlada, com os dados do [Capítulo 6](#/equipamento/veiculos).

### Combate subaquático

Sem Deslocamento de natação, Jogadas de Ataque Corpo a Corpo debaixo d'água têm Desvantagem, exceto com adagas, azagaias, espadas curtas, lanças e tridentes. Ataques à distância erram além do alcance normal e têm Desvantagem dentro dele (exceto armas de arremesso de perfuração e arpões). Criaturas submersas têm Resistência a Dano de Fogo.

## Tamanhos

| Tamanho | Espaço | Exemplos |
|---|---|---|
| Miúdo | 0,75 m | Drone de bolso, gato, objeto minúsculo |
| Pequeno | 1,5 m | Criança, cachorro |
| Médio | 1,5 m | Todos os heróis, adultos humanos |
| Grande | 3 m | Cavalo, carro, armadura gigante |
| Enorme | 4,5 m | Elefante, caminhão |
| Imenso | 6 m ou mais | Robô colossal, monstro kaiju |

Uma criatura pode atravessar o espaço de um aliado, ou de um inimigo pelo menos dois tamanhos maior ou menor que ela. Espaço de outra criatura conta como terreno difícil.

## Condições

As condições mudam o que uma criatura pode fazer. Duram até o efeito que as causou terminar ou até a criatura se livrar delas, como o efeito indica.

:::condicoes
- **Agarrado.** Deslocamento 0. Termina se quem agarra ficar incapacitado ou se um efeito afastar os dois.
- **Amedrontado.** Desvantagem em Testes de Parâmetro e ataques enquanto a fonte do medo estiver à vista. Não pode se aproximar voluntariamente dela.
- **Atordoado.** Incapacitado, não se move e só fala com dificuldade. Falha automaticamente em Testes de Integridade (Potência e Reflexos). Ataques contra ele têm Vantagem.
- **Caído.** Só pode rastejar (cada metro custa 1 m extra) ou se levantar, gastando metade do Deslocamento. Desvantagem em ataques. Ataques corpo a corpo a até 1,5 m dele têm Vantagem; Jogadas de Ataque à Distância, Desvantagem.
- **Cego.** Não vê e falha em testes que dependem da visão. Ataques contra ele têm Vantagem; os ataques dele têm Desvantagem.
- **Cristalizado.** Transformado em matéria inerte (pedra, metal, cristal). Incapacitado, não se move nem fala, não percebe o ambiente e não envelhece. Ataques contra ele têm Vantagem. Falha em Testes de Integridade (Potência e Reflexos). Resistência a todo dano e Imune a Dano de Veneno e doença.
- **Dominado.** Não ataca quem o dominou nem o mira com efeitos nocivos. Quem o dominou tem Vantagem em testes sociais contra ele.
- **Envenenado.** Desvantagem em ataques e Testes de Parâmetro.
- **Exausto.** Veja [Exaustão](#/regras/exaustao).
- **Impedido.** Deslocamento 0. Ataques contra ele têm Vantagem; os ataques dele têm Desvantagem. Desvantagem em Testes de Integridade (Reflexos).
- **Incapacitado.** Não pode fazer Ações, Ações Rápidas nem Reações, e perde a Concentração.
- **Inconsciente.** Incapacitado, não se move nem fala, não percebe o ambiente. Larga o que segura e fica caído. Falha automaticamente em Testes de Integridade (Potência e Reflexos). Ataques contra ele têm Vantagem, e qualquer acerto de até 1,5 m é crítico.
- **Invisível.** Não pode ser visto sem meios especiais; para efeito de esconder-se, está sempre encoberto. Ataques contra ele têm Desvantagem; os ataques dele têm Vantagem.
- **Paralisado.** Incapacitado, não se move nem fala. Falha automaticamente em Testes de Integridade (Potência e Reflexos). Ataques contra ele têm Vantagem, e qualquer acerto de até 1,5 m é crítico.
- **Surdo.** Não ouve e falha em testes que dependem da audição.
:::

## Concentração

Alguns poderes exigem Concentração, representada pela letra **Capa (Κ)**, para continuar ativos (marcados com Κ no [Capítulo 4](#/poderes)). O herói mantém um só poder de Concentração por vez e pode encerrá-lo a qualquer momento. A Concentração termina se ele ativar outro poder de Concentração, ficar incapacitado ou morrer. Ao sofrer dano, ele faz um Teste de Integridade (Resistência) com CD 10 ou metade do dano sofrido (o que for maior); se falhar, o poder termina.

:::widget concentracao
:::

## Assinatura de poder

Toda vez que um herói ativa um poder de NP 1 ou maior, há uma explosão de energia. Essa assinatura se espalha pelo ambiente e pode ser rastreada, por exemplo com Detectar Poderes. O poder Assinatura Falsa esconde ou falsifica uma assinatura. Técnicas (Ο) não deixam assinatura perceptível.

**Cor-base.** A natureza do poder define a cor da assinatura:

{tabela assinatura}
| Natureza | Cor-base | Exemplos |
|---|---|---|
| Tecnológica | Amarela | Armaduras, implantes, soros de laboratório |
| Parahumana | Azul | Dons de nascença ou despertados |
| Mutante | Vermelha | DNA alterado |
| Visitante | Verde | Deuses, alienígenas, entidades |

**A cor muda.** A cor-base não é fixa. A cada novo Nível de Poder que o herói desbloqueia, o jogador pode girar a matiz da assinatura no círculo de cores: um azul pode caminhar para o roxo e chegar ao vermelho, e vice-versa. É uma escolha visual do jogador e descreve como o poder se manifesta.

:::widget assinatura
:::

*Exemplo: o Atormentador é um Parahumano, de cor-base azul, mas sua assinatura é púrpura.*

## Dimensões

Alguns poderes falam de outros planos de existência. O **Plano Material** é o mundo dos heróis. O **Plano Etéreo** é uma dimensão enevoada que se sobrepõe a ele, de onde se vê o mundo material como uma névoa cinzenta. O **Plano Astral** é o espaço entre as dimensões, por onde viajam mentes e projeções. Outras dimensões (reinos feéricos, infernos, mundos alienígenas) existem conforme o cenário; o Mestre define como elas se ligam ao mundo da campanha.
`
};

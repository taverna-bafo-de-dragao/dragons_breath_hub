export default {
  id: 'regras',
  num: 1,
  title: 'Regras Básicas',
  short: 'Regras Básicas',
  subtitle: 'O teste de d20, atributos, perícias, combate, dano, descanso e condições.',
  md: String.raw`
Tudo em Desolação se resolve com um d20 contra um número-alvo. Este capítulo traz o teste, os atributos, as perícias, o combate, o dano, o descanso e as condições; fome, sangue, sanidade e infecção ficam no Capítulo 5.

## O Teste

Quando o resultado de uma ação é incerto, o jogador rola **1d20**, soma os modificadores e compara com a Classe de Dificuldade (CD). Se o total for igual ou maior que a CD, a ação dá certo.

**Teste = 1d20 + modificador de atributo + Bônus de Proficiência (se for proficiente) + outros bônus**

| Dificuldade | CD |
|---|---|
| Muito fácil | 5 |
| Fácil | 10 |
| Média | 15 |
| Difícil | 20 |
| Muito difícil | 25 |
| Quase impossível | 30 |

### Vantagem e Desvantagem

Com **Vantagem**, role 2d20 e use o maior. Com **Desvantagem**, role 2d20 e use o menor. Várias fontes de Vantagem não se somam, e se houver Vantagem e Desvantagem ao mesmo tempo, elas se anulam e o teste é feito com um d20 só.

:::widget vantagem
:::

### Inspiração

O Mestre concede **Inspiração** quando um sobrevivente age de acordo com quem ele é, faz um sacrifício pelo grupo ou protagoniza uma cena marcante. O máximo é 1 ponto. Gaste-o para ter Vantagem num teste, Jogada de Ataque ou Teste de Resistência, ou para usar o sucesso automático do seu Instinto (Cap. 2).

### Testes em grupo e ajuda

Quando vários sobreviventes tentam a mesma tarefa, todos rolam; se pelo menos metade passar, o grupo passa. Um aliado que ajuda outro (ação Ajudar) dá Vantagem no próximo teste dele, desde que possa realmente contribuir.

## Atributos

Seis atributos descrevem cada sobrevivente. Todos começam em 10 e mudam com Arquétipo, Instinto, Idade e Porte (Cap. 2). Cada atributo tem um modificador e um valor derivado que entra na ficha.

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
| 20 | +5 |

| Atributo | Sigla | Valor derivado | Perícias |
|---|---|---|---|
| Força | FOR | Capacidade de Carga | 3 |
| Destreza | DES | Esquiva, Iniciativa e Deslocamento | 5 |
| Constituição | CON | Pontos de Vida | 0 |
| Inteligência | INT | Bônus de Proficiência | 7 |
| Sabedoria | SAB | Pontos de Sanidade | 7 |
| Carisma | CAR | Liderança | 4 |

### Força

Potência física, treino atlético e força bruta.

**Capacidade de Carga.** É igual a 7 × o valor de Força, em quilos. Carregar mais que isso reduz o **Deslocamento** à metade. O mesmo peso vale para empurrar, puxar e levantar; acima dele, o **Deslocamento** também cai à metade.

### Destreza

Agilidade, reflexos e equilíbrio.

**Esquiva.** Conforme a proteção que veste, o sobrevivente soma parte ou todo o modificador de Destreza à CA. Esse bônus é a Esquiva.

**Iniciativa.** No início de cada combate, cada criatura rola **1d20** + modificador de Destreza para definir a ordem dos turnos.

**Deslocamento.** É de **9 m** + **1,5 m** por ponto de modificador de Destreza, com mínimo de **6 m**. Um sobrevivente com Destreza 14 (+2) se desloca **12 m**.

### Constituição

Saúde, resistência e força vital.

**Pontos de Vida.** O modificador de Constituição soma-se a cada Dado de Vida. Se o modificador mudar, os PV máximos mudam junto, como se o novo valor sempre tivesse estado lá.

### Inteligência

Raciocínio, memória e o quanto o sobrevivente estudou na vida.

**Bônus de Proficiência.** O modificador de Inteligência soma-se ao **Bônus de Proficiência**, em todas as jogadas em que o sobrevivente é proficiente.

### Sabedoria

Percepção, intuição e força de vontade.

**Pontos de Sanidade.** Medem quanto trauma o sobrevivente aguenta antes de entrar em pânico: 7 + modificador de Sabedoria (mínimo +1), até o máximo de 12. As regras de perda e loucura estão no Cap. 5.

### Carisma

Confiança, aparência, eloquência e presença.

**Liderança.** O sobrevivente pode delegar tarefas e comandar um número de seguidores igual ao modificador de Carisma.

## Proficiência e Perícias

O **Bônus de Proficiência** mede o quanto o sobrevivente domina algo. Ele entra em toda jogada com uma perícia, arma ou Teste de Resistência em que ele seja proficiente, e recebe o modificador de Inteligência.

| Nível | Bônus base |
|---|---|
| 1–3 | +2 |
| 4–6 | +3 |
| 7–9 | +4 |
| 10 | +5 |

**Bônus de Proficiência = bônus base + modificador de Inteligência.**

### Perícias

São 26, cada uma ligada a um atributo. O teste se escreve "teste de Atributo (Perícia)", como teste de Força (Atletismo).

| Perícia | Atributo | Uso |
|---|---|---|
| Armas Brancas | FOR | Portar, analisar, identificar e manusear armas de combate corpo a corpo. |
| Atletismo | FOR | Correr, saltar, escalar e nadar. |
| Briga | FOR | Lutar desarmado, agarrar e escapar. |
| Acrobacias | DES | Equilibrar-se, deslizar, manter-se de pé e fazer acrobacias. |
| Armas de Fogo | DES | Portar, analisar, identificar, manter e manusear armas de fogo. |
| Explosivos | DES | Armar, desarmar e manusear explosivos. |
| Furtividade | DES | Esconder-se, esgueirar-se e aproximar-se sem ser visto ou ouvido. |
| Prestidigitação | DES | Furtar, trocar ou esconder objetos e dirigir veículos, inclusive manobras. |
| Ciências | INT | Química, biologia e física, na teoria e na prática. |
| Engenharia | INT | Planejar, construir e reparar estruturas e mecanismos. |
| História | INT | Fatos, pessoas, lugares e conflitos do passado. |
| Investigação | INT | Procurar pistas e deduzir a partir delas. |
| Natureza | INT | Terreno, plantas, animais, clima e ciclos naturais. |
| Religião | INT | Crenças, rituais, símbolos, hierarquias e cultos. |
| Tecnologia | INT | Computadores, interfaces digitais e aparelhos eletrônicos. |
| Adestramento | SAB | Acalmar, treinar e entender animais. |
| Artesanato | SAB | Produzir, improvisar e consertar objetos com matéria-prima. |
| Culinária | SAB | Preparar, conservar e avaliar alimentos. |
| Intuição | SAB | Perceber intenções, mentiras e o próximo movimento de alguém. |
| Medicina | SAB | Primeiros socorros, cirurgias, diagnóstico e tratamento. |
| Percepção | SAB | Ver, ouvir e notar algo ou alguém. |
| Sobrevivência | SAB | Rastrear, orientar-se, achar abrigo e viver fora dos muros. |
| Atuação | CAR | Entreter com música, teatro, histórias ou espetáculo. |
| Enganação | CAR | Mentir, blefar e esconder a verdade de forma convincente. |
| Intimidação | CAR | Ameaçar, coagir e impor medo. |
| Persuasão | CAR | Convencer, negociar e conquistar apoio com bons argumentos. |

As perícias de armas medem conhecimento e manuseio, como conservar, identificar ou desemperrar uma arma. Atacar usa a Jogada de Ataque, descrita em Combate.

## Testes de Resistência

Um **Teste de Resistência** é a reação do sobrevivente a algo que acontece com ele: uma explosão, uma mordida, um gás, uma cena de horror. Role **1d20** + modificador do atributo pedido, e some o **Bônus de Proficiência** se for proficiente nele.

Cada sobrevivente é proficiente em 2 Testes de Resistência pela Especialidade e em 1 pelo Instinto. Se o Instinto repetir um da Especialidade, o jogador escolhe outro.

| Atributo | Quando se usa |
|---|---|
| Força | Resistir a empurrões, agarrões e quedas de objetos. |
| Destreza | Escapar de explosões, rajadas e armadilhas. |
| Constituição | Resistir a doenças, venenos, Infecção, fome, sede e frio. |
| Inteligência | Resistir a ilusões, armadilhas lógicas e confusão mental. |
| Sabedoria | Resistir a medo, pânico e cenas de horror. |
| Carisma | Resistir a manipulação e manter a própria identidade. |

## Combate

O combate acontece em rodadas de cerca de 6 segundos. Cada criatura age no seu turno, na ordem da Iniciativa.

1. **Surpresa:** quem não notou a ameaça não age na primeira rodada.
2. **Iniciativa:** todos rolam **1d20** + modificador de Destreza.
3. **Turnos:** cada criatura usa seu **Deslocamento**, uma **Ação** e, se tiver, uma **Ação Bônus**.
4. **Fim da rodada:** o Mestre verifica o Ruído; depois começa a próxima rodada.

### No seu turno

- **Deslocamento:** até **o Deslocamento por turno (9 m + 1,5 m por ponto de modificador de Destreza)**, que podem ser divididos antes e depois da Ação. Terreno difícil custa o dobro.
- **Ação:** Atacar, Disparada (dobra o Deslocamento), Desengajar, Esquivar (ataques contra você têm Desvantagem), Ajudar, Esconder, Preparar, Recarregar ou Usar um Objeto.
- **Ação Bônus:** só quando uma regra permite, como sacar uma arma do coldre ou usar uma Vantagem.
- **Reação:** uma por rodada, fora do seu turno, como o Ataque de Oportunidade contra quem sai do seu alcance.
- **Interação livre:** abrir uma porta, pegar um item no chão ou dizer uma frase curta.

### Jogada de Ataque

**1d20 + modificador de atributo + Bônus de Proficiência (se for proficiente na categoria da arma).** Ataques corpo a corpo usam Força; ataques à distância e com armas leves podem usar Destreza. Se o total for igual ou maior que a CA do alvo, o ataque acerta.

### Ameaça e Acerto Crítico

Toda arma tem uma margem de **Ameaça** e um multiplicador. Uma arma "18 / ×2" ameaça crítico com 18, 19 ou 20 no d20 e, no Acerto Crítico, rola os dados de dano 2 vezes; "×3", 3 vezes. Bônus fixos de dano são somados só uma vez. Um 20 natural sempre acerta, e um 1 natural sempre erra.

A Ameaça de uma arma nunca passa de 20. Com arma de fogo, um 1 natural também emperra a arma (Cap. 6).

### Cobertura

| Cobertura | Efeito |
|---|---|
| Meia | +2 na CA e em Testes de Resistência de Destreza |
| Três quartos | +5 na CA e em Testes de Resistência de Destreza |
| Total | não pode ser alvo direto |

### Tiro na Cabeça

Um Infectado só para de vez quando é derrubado com um **Tiro na Cabeça**; sem isso, ele se levanta na rodada seguinte.

- Um Acerto Crítico contra um Infectado conta como Tiro na Cabeça, a menos que o jogador diga o contrário.
- **Ataque Direcionado:** o atacante pode mirar na cabeça. O ataque tem Desvantagem e, se acertar, conta como Acerto Crítico.
- Qualquer ataque que deixe uma criatura inconsciente pode ser declarado Tiro na Cabeça, impedindo que ela volte como Infectado.

### Disparo de Cobertura

Com uma **Ação**, uma arma com essa propriedade gasta até 10 munições e dispara num cone com comprimento igual ao alcance normal dela. Cada criatura na área faz Teste de Resistência de Destreza com CD 10 + metade da munição gasta (arredondada para baixo). Quem falha sofre o dano da arma; quem passa sofre metade, ou nenhum se estiver em cobertura.

As demais propriedades de armas de fogo (Disparo Extra, Rajada, Dispersão, Antimaterial e outras) estão no Cap. 6.

### Atropelar

Com uma **Ação**, quem dirige faz um teste de Destreza (Prestidigitação) contra a CA do alvo. Se acertar, causa **2d6** com moto, **4d6** com carro ou **6d6** com caminhonete. O veículo sofre metade desse dano, exceto com a Aptidão Direção.

### Ruído

Cada ação faz barulho. Ao fim de cada rodada, o Mestre soma o Ruído da cena e rola **1d20**: se o resultado for igual ou menor que a soma, uma horda chega em **1d4** rodadas (Cap. 9).

| Ruído | Exemplo |
|---|---|
| 0 | Silêncio, sussurros |
| 1 | Arma branca, arco, briga |
| 2 | Arma com silenciador, vidro quebrando |
| 3 | Pistola, revólver, submetralhadora |
| 4 | Escopeta, fuzil, rifle de assalto |
| 5 | Metralhadora, rifle de precisão, explosão, alarme, motor acelerando |

O Ruído exato de cada arma de fogo depende do calibre e dos componentes e está no Arsenal (Cap. 6).

## Dano e Morte

### Pontos de Vida

Os **Pontos de Vida** medem quanto castigo o sobrevivente aguenta. No 1º Nível, são o máximo do Dado de Vida (definido pelo Porte Físico) + modificador de Constituição. A cada novo Nível, somam a média do dado arredondada para cima + modificador de Constituição.

**Pontos de Vida Temporários** absorvem dano antes dos PV normais, não se somam entre si (vale o maior) e somem num **Descanso Longo**.

### Dano

Cada arma ou efeito diz quantos dados de dano causa e de que tipo: cortante, perfurante, concussão, fogo, ácido, elétrico, frio ou veneno.

- **Resistência:** o dano daquele tipo cai à metade.
- **Vulnerabilidade:** o dano daquele tipo dobra.
- **Redução de Dano (RD):** algumas proteções, como o colete balístico, subtraem um valor fixo de cada ataque que as atinge.

### Cair a 0 Pontos de Vida

Ao chegar a 0 PV, o sobrevivente cai Inconsciente. Se o dano restante for igual ou maior que os PV máximos dele, ele morre na hora.

**Testes contra a Morte.** No início de cada turno a 0 PV, role **1d20** sem modificadores: 10 ou mais é um sucesso; 9 ou menos, uma falha. Com 3 sucessos, ele fica **Estável**; com 3 falhas, morre. Um 1 natural conta como 2 falhas; um 20 natural devolve 1 PV. Sofrer dano a 0 PV causa 1 falha (2 se for Acerto Crítico).

:::widget estabilizacao
:::

**Estabilizar.** Um teste de Sabedoria (Medicina) CD 10 ou um item de cura estabiliza a criatura. Ela continua com 0 PV, mas para de fazer Testes contra a Morte e recupera 1 PV depois de **1d4** horas.

**Morrer infectado.** Quem morre enquanto está Infectado volta como Infectado, a menos que receba um Tiro na Cabeça. O jogador cria outro sobrevivente, e o Mestre pode trazer o antigo de volta como Nêmesis (Cap. 8).

## Descanso, Exaustão e Condições

### Descanso

- **Descanso Curto:** pelo menos 1 hora de pausa. O sobrevivente pode gastar Dados de Vida: para cada um, rola o dado + modificador de Constituição e **Recupera** esse total de PV.
- **Descanso Longo:** pelo menos 8 horas, com 6 de sono, num lugar minimamente seguro. Recupera todos os PV e metade dos Dados de Vida gastos, e remove 1 nível de **Exaustão** se o sobrevivente comeu e bebeu (Cap. 5). Só um Descanso Longo a cada 24 horas.

Um Descanso Longo interrompido por combate ou por mais de 1 hora de atividade precisa recomeçar.

### Exaustão

Fome, sede, frio, marcha forçada e noites sem dormir causam **Exaustão**. Os efeitos se acumulam.

| Nível | Efeito |
|---|---|
| 1 | Desvantagem em testes de atributo e de perícia |
| 2 | **Deslocamento** à metade |
| 3 | Desvantagem em Jogadas de Ataque e Testes de Resistência |
| 4 | PV máximos à metade |
| 5 | **Deslocamento** 0 |
| 6 | Morte |

### Condições

Valem as condições básicas: Agarrado, Amedrontado, Atordoado, Caído, Cego, Envenenado, Impedido, Incapacitado, Inconsciente, Paralisado e Surdo. Desolação acrescenta quatro:

| Condição | Efeito |
|---|---|
| **Sangrando** | Perde 1 Ponto de Sangue por rodada até ser tratado (Cap. 5). |
| **Infectado** | Está em Incubação; sem cura, vira Infectado ao fim dela ou ao morrer (Cap. 5). |
| **Intoxicado** | Desvantagem em testes de atributo e Jogadas de Ataque até o fim da Intoxicação Alimentar (Cap. 5). |
| **Insano** | Chegou a 0 Pontos de Sanidade e ganha um defeito permanente (Cap. 5). |
`
}

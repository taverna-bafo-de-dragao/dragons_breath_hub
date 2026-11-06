// GERADO por scripts/hipoteticos-content.mjs a partir de "Hipotéticos — Livro de Regras.md". Não edite à mão.
export default {
  id: 'modos',
  num: 7,
  title: 'Modos de Jogo',
  short: 'Modos de Jogo',
  subtitle: 'Eleição em dois turnos, Mandato com Impeachment e Embate sem mediador.',
  md: String.raw`
# Eleição {#eleicao}

A Eleição tem um Primeiro Turno de 10 semanas e, se ninguém tiver maioria, um Segundo Turno de 5 semanas. Democracia é isso: fazer tudo de novo porque ninguém se decidiu.

## Primeiro Turno

- Os Militantes disputam Territórios e Urnas nas 5 regiões do Bostil, no Distrito Federal, no Exterior e na Internet, a cada Semana de Campanha.
- **Apuração:** só no fim da semana 10. Primeiro a Internet converte os Territórios neutros mais próximos de quem a controla (até a metade da Militância dele), depois contam-se as Urnas.
- **Quem tiver a maioria das Urnas é eleito** e o jogo passa ao Mandato.
- **Derrotar um Hipotético adversário** (Cassação) entrega a você **metade dos Territórios dele**, arredondada para cima e à sua escolha. O resto vira neutro. Metade da base dele não tinha convicção, só transporte; a outra metade foi para casa.

## Segundo Turno

Se ninguém tiver maioria, os 2 mais votados vão para um Segundo Turno de 5 semanas.

- **Todos os Territórios e Urnas viram neutros.** Começa tudo do zero, só que com mais ódio.
- **Os Hipotéticos derrotados viram cabos eleitorais à venda.** Cada um negocia apoio com um finalista e concede:
  - **+1 em um atributo** do finalista apoiado, até o fim do Segundo Turno;
  - **vantagem para conquistar um Território** onde o derrotado tinha Urnas no Primeiro Turno.
- O preço do apoio é livre: cargos, Orçamento, promessas que ninguém vai cumprir.
- **No fim da semana 5,** vence quem tiver mais Urnas. Empate: teste Resistido de Popularidade.

# Mandato {#mandato}

O Hipotético eleito vira **Presidente** do Bostil, e o jogo vira uma contagem regressiva de 10 semanas: ele tenta sobreviver, e o resto tenta derrubá-lo ou se pendurar nele.

## O Eleito

- **+1 em todos os atributos** até perder o mandato. A faixa presidencial vem com upgrade.
- **1 Cara de Pau por semana, sem limite de acúmulo.**
- **Altera a Realidade à vontade:** uma vez por semana, pode Alterar a Realidade sem gastar a Ação. Decreto é isso.

Os outros Hipotéticos escolhem um lado: **Oposição** ou **Coalizão**. Mudar de lado no meio do Mandato é permitido e, sinceramente, esperado, mas cada troca rende **1 Processo por traição**. A exceção são os Militantes do Mar de Lamúria, que moram em cima do muro.

## Oposição

A Oposição trabalha junta para aprovar o **Impeachment** e derrubar o Eleito em até 10 semanas. Trabalhar junto é a parte difícil.

- A meta é acumular **10 Processos** contra o Eleito.
- **Cada sucesso contra o Foro Privilegiado do Eleito** (Ofensa Jurídica ou Articular) gera 1 Processo.
- **Cada Processo que a Suprema Corte aplicar ao Eleito** também conta.
- A Oposição pode entrar em **Embate** direto contra a Coalizão para enfraquecer as defesas do governo.
- **Assim que a Oposição completar 10 Processos dentro das 10 semanas,** o Eleito cai na hora. A Oposição então disputa quem assume numa eleição indireta: um Embate sem limite de turnos entre os opositores.
- **O vencedor do Embate vira o novo Eleito por Golpe de Estado** e reinicia o ciclo do Mandato. A história se repete, como sempre no Bostil, mas só até certo ponto: o limite é de **2 Golpes por partida**. Se um terceiro Impeachment derrubar o Eleito, não há eleição indireta: um **Hipotético Estrangeiro** assume o Bostil, o jogo acaba e todos os Militantes perdem. A soberania nacional aguenta muita coisa, menos três Golpes.

## Coalizão

A Coalizão trabalha com o Eleito contra o Impeachment e contra a Oposição. Em troca de quê, fica entre vocês.

- **Apoio:** cada jogada de Apoio dá **+1 nos testes do Eleito** até o fim da semana.
- A Coalizão pode entrar em **Embate** direto contra a Oposição.
- **Se o Eleito resistir às 10 semanas,** ele vence o jogo e se torna o **Ditador Supremo do Bostil**. A Coalizão vence junto, como **Ministros do Regime**, e ainda ganha um busto na praça.

# Embate {#embate}

Um **Embate** é um confronto direto entre dois ou mais Hipotéticos, e o objetivo é levar a Integridade do adversário a 0. É o debate na TV sem mediador, sem tempo e sem dignidade.

- Vale tudo: Ataques, Poderes e Alterar a Realidade.
- O Embate usa iniciativa e turnos normais, mas não avança a Semana de Campanha.
- Ele pode acontecer na Eleição, entre Oposição e Coalizão no Mandato, ou na eleição indireta depois de um Impeachment.

## Integridade 0: Recontagem

Quando a Integridade chega a 0, o Hipotético cai e começa uma **Recontagem**.

1. Ele não pode realizar ações.
2. A cada turno, sofre **−1 de Popularidade** (Perseguição), porque cair em desgraça tem preço. A Recontagem é brutal de propósito: quem cai quase sempre fica no chão.
3. A cada turno, faz um teste de Popularidade contra CD 10.
4. **3 sucessos:** volta ao jogo com 1 de Integridade e um discurso emocionado.
5. **3 falhas:** o Hipotético é **Cassado**. Quem o derrubou fica com metade dos Territórios dele, e o resto vira neutro.

## Depois da Cassação

O Militante de um Hipotético Cassado vira **Padrinho Político**. Ele não recebe Urnas, mas continua jogando com metade dos recursos: pode virar cabo eleitoral no Segundo Turno e escolher Oposição ou Coalizão no Mandato. No Bostil, ninguém sai da política; só muda de cargo.

## Orçamento 0

Os Poderes pagos ficam bloqueados. O único jeito de usar um Poder é o **Desvio a Descoberto**: sofrer uma Perseguição num atributo à sua escolha. Sem dinheiro, você paga com a própria carne.
`
}

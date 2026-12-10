// GERADO por scripts/hipoteticos-content.mjs a partir de "Hipotéticos — Livro de Regras.md". Não edite à mão.
export default {
  id: 'campanha',
  num: 4,
  title: 'Semana de Campanha',
  short: 'Campanha',
  subtitle: 'A rodada do jogo: iniciativa, Influência, ações, Recuperação, Arrecadação e o que o dinheiro compra.',
  md: String.raw`
Cada rodada é uma **Semana de Campanha**. No início dela, todos rolam **iniciativa: d20 + Estratégia**. Quem tem o melhor marqueteiro acorda primeiro. Toda semana, cada Militante também recebe **1 ponto de Influência**, que conquista um Território neutro na região onde o Hipotético está.

## O Seu Turno

Em cada Semana de Campanha, o Militante pode deslocar o seu Hipotético pelo mapa em um número de **Viagens** igual ao Limite de Estratégia, antes ou depois de realizar uma **Ação**.

Uma Ação consiste em realizar um **Ataque Hipotético**, planejar um **Ataque Virtual** através da Internet, reunir aliados para **Articular Território**, efetuar uma **Recuperação**, usar o Hipotético para **Alterar a Realidade**, realizar uma **Ação Especial** ou usar um **Poder**.

O Militante também pode realizar uma **Ação Bônus**, para dar um **Impulso**, **Gastar Orçamento**, realizar um **Desvio de Dinheiro**, **Agir na Internet** ou usar um Talento ou Poder bônus.

Ao fim do turno, todos podem usar uma **Ação Livre** para gastar a sua **Influência** e conquistar 1 Território neutro na região onde o Hipotético está.

## Ações Bônus

- **Gastar Orçamento:** o Militante usa o Orçamento da campanha para realizar ações únicas (veja Gastar Orçamento).
- **Desvio de Dinheiro:** o Militante pode desviar o Orçamento para receber um bônus nas suas rolagens de Teste e Dano (veja Rolagem de dados).
- **Agir na Internet:** especialidade do Militante. Escolha uma ação vinculada à Internet e a realize como um efeito remoto; nenhuma delas tem limite de distância. Além disso, o Militante pode Disputar a Internet.
  - **Disputar a Internet:** o Militante faz um teste de Comunicação + Militância contra CD 15 (Resistido, se disputado) para conquistar a Internet.
  - **Impulso:** o Militante faz um teste de Atributo contra CD 15. Com um sucesso, Impulsiona um Atributo do seu Hipotético ou de um aliado no Alcance, que ganha +1 temporário até o fim da sua próxima semana.
- **Usar Poder bônus:** o Hipotético pode usar Poderes marcados como Ação Bônus.

Só existe uma Ação Bônus por turno. Ou você viraliza, ou você desvia. Escolha qual crime cometer primeiro.

## Viagem

Cada Viagem leva o Hipotético a um Território adjacente ou a um Território distante dentro do Alcance. Comício por videochamada não conta.

## Ações

- **Ataque Hipotético:** o Hipotético faz um ataque de Atributo contra a CD de Defesa de um alvo no Alcance. Em um acerto, rola o Dado de Dano + a soma de todos os seus Territórios contra a Integridade do alvo (veja Ataques, Dano e Abalo).
- **Ataque Virtual (Internet):** o Militante faz um ataque remoto de Atributo contra a CD de Defesa de qualquer Hipotético do mapa. Em um acerto, o ataque causa um Abalo. Um print viaja mais rápido que qualquer candidato (veja Ataques, Dano e Abalo).
- **Alterar a Realidade:** o Hipotético faz um teste de Atributo contra a CD da Constituição. Em um acerto, causa um efeito Permanente no Mapa do Bostil e conquista Territórios extras conforme o nível de Absurdo.
- **Articular Território:** o Militante e o Hipotético fazem um teste de Aliados contra CD 15 (Resistido, se disputado) para conquistar o Distrito Federal ou o Exterior.

## Alcance

Ataques Hipotéticos, Impulsos e Ações Especiais só alcançam outros Hipotéticos no seu Território ou em Territórios adjacentes ao seu, de acordo com o tabuleiro do Bostil. Para atingir remotamente, use um Ataque Virtual: o ódio digital não respeita fronteira.

## Ações Especiais

Cada atributo tem uma ação única que só ele faz. Todas custam a sua Ação e respeitam as regras de Alcance.

| Atributo | Ação | Teste | Efeito |
| --- | --- | --- | --- |
| Militância | **Ocupação** | Militância contra CD de Opinião Pública | Toma 1 Território já ocupado do adversário. Quem chega primeiro com bandeira fica |
| Popularidade | **Comício** | Popularidade contra CD 15 | O seu Hipotético recebe +2 em todas as Defesas até o seu próximo turno. Ninguém bate em quem está segurando bebê na feira |
| Estratégia | **Pesquisa Interna** | Estratégia contra Foro Privilegiado do alvo | Você vê a lista de Poderes do alvo e bloqueia um Poder à sua escolha até o seu próximo turno |
| Aliados | **Fugir pro Exterior** | Aliados contra CD 15 | Você não pode ser alvo de Ataques ou Abalos até o seu próximo turno, mas também não pode conquistar Territórios nesse tempo. Volta bronzeado e com outra versão dos fatos |
| Manipulação | **Criar Narrativa** | Manipulação contra CD de Jogo de Cintura | Até o seu próximo turno, o primeiro Ataque ou Abalo que te acertar é redirecionado para outro Hipotético da sua região, à sua escolha. "Quem fez isso foi ele" |
| Comunicação | **Debate** | Comunicação Resistido contra o alvo | Quem vencer ganha Cara de Pau; quem perder tem Desvantagem no próximo teste de Comunicação. O mediador desistiu no segundo bloco |

## Reações

Certas habilidades especiais, Poderes e situações permitem que o Militante ou o Hipotético realizem uma Ação Especial chamada **Reação**.

Uma Reação é uma resposta instantânea a um gatilho de algum tipo, que pode ocorrer no seu turno ou no turno de outro jogador.

Ao realizar uma Reação, você não poderá realizar Ações Especiais até o final do seu próximo turno. Se a Reação interromper o turno de outro jogador, ele continua o turno imediatamente depois da sua Reação.

## Impulso (Internet)

Todo Impulso acontece pelas mãos de um Militante na Internet, como uma Ação Bônus que consome Agir na Internet. Faça um teste de Atributo contra CD 15.

Com um sucesso, o Militante concede um Impulso em um Atributo do Hipotético. Impulsos não somam no mesmo atributo por esse efeito. Hype tem limite, até no Bostil.

| Atributo | Ação | Impulso | Descrição |
| --- | --- | --- | --- |
| Militância | **Patrocínio** | Aumenta os Aliados | Empresas capitalistas malvadonas adoram a massa |
| Popularidade | **Slogan de Campanha** | Aumenta a Comunicação | Nada melhor do que uma boa frase de efeito |
| Estratégia | **Jogada de Marketing** | Aumenta a Manipulação | Desviar a atenção é fácil quando você conhece a opinião pública |
| Aliados | **Propaganda Gratuita** | Aumenta a Popularidade | Deixe seus amigos declararem apoio na TV |
| Manipulação | **Ódio do Bem** | Aumenta a Militância | Divulgação em massa, disparo em massa, indignação em massa |
| Comunicação | **Levantar Dados** | Aumenta a Estratégia | Vazou a pesquisa interna no programa de domingo: agora você sabe exatamente onde atacar |

## Recuperação

Não existe recuperação natural no Bostil: a imagem só se lava com esforço (ou dinheiro). Cada atributo tem um jeito único de fazer isso. Faça um teste de Atributo contra CD 15.

Com um sucesso, escolha entre recuperar Integridade igual a um Dado de Atributo + a soma de todos os seus Territórios, ou remover um Abalo de um dos seus Atributos. Cada Recuperação tem um efeito extra.

Com uma falha, nada acontece. Uma Recuperação com a característica Internet pode ser realizada como uma Ação Bônus, consumindo Agir na Internet.

| Atributo | Tipo | Ação | Efeito |
| --- | --- | --- | --- |
| Militância | Ação | **Ato de Revolta** | O Território onde você está e os Territórios adjacentes não podem ser Ocupados até o seu próximo turno. A base fechou a rua em sua "homenagem" |
| Popularidade | Internet (Ação Bônus) | **Pronunciamento Ao-Vivo** | Se a sua Integridade estava abaixo da metade, você ganha Cara de Pau. O Bostil adora uma lágrima ao vivo |
| Estratégia | Ação | **Gestão de Crise** | O próximo Processo que você receber nesta semana é arquivado de graça. A assessoria trabalhou o fim de semana inteiro |
| Aliados | Ação | **Velho Aliado** | Você pode dar a recuperação a outro Hipotético no Alcance. Os dois ganham +1 em Foro Privilegiado até o seu próximo turno. Amigo é para essas horas, e para cobrar depois |
| Manipulação | Internet (Ação Bônus) | **Vídeo-Resposta** | O último Hipotético que te causou dano sofre −2 em Jogo de Cintura até o final do turno dele. A culpa agora é dele, e tem print |
| Comunicação | Internet (Ação Bônus) | **Live de Desabafo** | Recebe +2 na disputa da Internet desta semana. Três horas de live, zero perguntas respondidas |

## Arrecadação

Cada atributo tem um jeito especial de encher o cofre. Faça um teste de Atributo contra CD 15.

Com um sucesso, você recupera Orçamento igual a um Dado de Atributo + a soma de todos os seus Territórios. Cada Arrecadação tem um efeito extra.

Com uma falha, nada acontece. Uma Arrecadação com a característica Internet pode ser realizada como uma Ação Bônus, consumindo Agir na Internet.

| Atributo | Tipo | Ação | Efeito extra |
| --- | --- | --- | --- |
| Militância | Ação ou Internet (Ação Bônus) | **Vaquinha** | Quem doou quer ver resultado: o seu próximo Ataque causa +2 de Dano. Cada real veio com uma mensagem em caixa-alta |
| Popularidade | Ação ou Internet (Ação Bônus) | **Campanha de Doação** | Cada doador vira um seguidor: receba +1 na Disputa da Internet desta semana |
| Estratégia | Ação ou Internet (Ação Bônus) | **Investimentos** | A cada semana, role 1d6: em 5 ou 6, recebe {$1}; em 1, perde todo o investimento. Ou rende juros ou some na pirâmide |
| Aliados | Ação | **Jantar de Adesão** | Outro Hipotético pode pagar {$1} para entrar no jantar; todos recebem um Impulso de +1 em Aliados até o fim da próxima semana. O dinheiro vai para você. R$ 50 mil o prato, e o prato é risoto |
| Manipulação | Ação | **Rachadinha** | Recupere o dobro de Orçamento, mas na falha a Suprema Corte ganha 1 Processo, mesmo sem 1 natural |
| Comunicação | Ação ou Internet (Ação Bônus) | **Live do PIX** | Se você controla a Internet nesta semana, recupera o dobro de Orçamento. "Meta de hoje: 1 milhão, gente!" |

## Gastar Orçamento

Dinheiro resolve quase tudo no Bostil. Estas ações custam a sua Ação Bônus e o valor indicado, e não pedem teste. Mas todo Gasto de Orçamento rola **1d20 de Fiscalização**: num 1 natural, a Suprema Corte ganha 1 Processo e você sofre uma Punição. O fiscal dorme, mas às vezes acorda.

| Ação | Custo | Efeito |
| --- | --- | --- |
| **Comprar Votos** | {$3} por Território | Conquista Territórios neutros na sua região, respeitando o Limite de Popularidade. Inclui dentadura, cesta básica e promessa de asfalto |
| **Arquivar Processo** | {$5} | Remove 1 Processo da sua ficha. No Mandato custa {$10}, e o Processo sai também do Impeachment. Foi parar na gaveta certa |
| **Contratar Robôs** | {$2} | Recebe +2 nos seus testes de Disputar a Internet desta semana. Dez mil perfis com foto de paisagem e zero seguidores |
| **Comprar Jornalistas** | {$3} | Um rival na sua região recebe Abalo em um Atributo da sua escolha até a próxima semana. Capa do jornal de amanhã, escrita ontem |
| **Comprar Deputados** | {$4} | Recebe +2 temporário em Aliados até o fim da sua próxima semana. Ele jura que mudou de ideia sozinho |
| **Jatinho Emprestado** | {$2} | Uma Viagem extra neste turno, além do Limite de Estratégia. O dono do jatinho vai lembrar disso depois |
| **Mala de Dinheiro** | Qualquer valor | Transfere Orçamento para outro Hipotético. O que ele promete em troca é problema de vocês: acordo de mala não tem cartório |
`
}

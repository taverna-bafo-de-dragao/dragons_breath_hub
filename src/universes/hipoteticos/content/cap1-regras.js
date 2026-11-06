// GERADO por scripts/hipoteticos-content.mjs a partir de "Hipotéticos — Livro de Regras.md". Não edite à mão.
export default {
  id: 'regras',
  num: 1,
  title: 'Regras Básicas',
  short: 'Regras',
  subtitle: 'O que é um Hipotético, como se rola o d20 e como a Suprema Corte distribui Processos.',
  md: String.raw`
# Visão geral {#visao-geral img=capa.jpg}

Você é um **Militante**. Não um eleitor consciente, não um cidadão de bem: um Militante, daqueles que brigam no grupo da família e chamam isso de debate. Seu trabalho é controlar um **Hipotético**, a versão exagerada, poderosa e moralmente flexível do seu candidato, e colocá-lo no comando do **Bostil**.

Para isso, você vai alterar a realidade, aumentar sua influência, conquistar Urnas e destruir os Militantes adversários. Tudo isso tentando não ser pego pela **Suprema Corte**, o Mestre, que vê tudo, julga tudo e nunca foi eleito por ninguém.

O combustível do seu poder é o **Orçamento**. A regra de ouro do Bostil vale aqui: quanto mais Dinheiro Desviado, mais poder você usa. E quanto mais poder você usa, mais Processos você coleciona. É o ciclo da vida pública.

## Glossário para quem faltou à aula de Educação Moral e Cívica

| Termo | O que significa de verdade |
| --- | --- |
| Militante | O jogador. Acredita em tudo que o candidato diz, inclusive no contrário do que ele disse ontem |
| Hipotético | O personagem: o candidato com o volume no máximo |
| Bostil | O país. Qualquer semelhança é mera coincidência, juramos |
| Suprema Corte | O Mestre. Cria os Poderes, julga as jogadas e distribui Processos como quem distribui santinho |
| CD da Constituição | A dificuldade de um teste. A Constituição é lida conforme a conveniência da Corte |
| Semana de Campanha | Uma rodada. Não confundir com "turno" eleitoral, que é outra desgraça |
| Urna | Um voto. A moeda que importa |
| Território | Um pedaço de região que guarda Urnas |
| Abalo | −1 temporário num atributo. Um arranhão na reputação |
| Perseguição | −1 permanente num atributo. O Hipotético vai dizer que é política |
| Impulso | +1 temporário num atributo. Uma onda de hype |
| Processo | Ficha que a Suprema Corte acumula contra você. Colecione todas |
| Unidade | R$ 100 mil de Orçamento. Troco, no Bostil |

# Rolagem de dados {#rolagem-de-dados}

Todo teste é **d20 + Atributo**. Vantagem e desvantagem: role dois d20 e fique com o melhor, ou com o pior, conforme o humor do eleitorado. O que muda é contra o que você rola.

## 1. Contra a CD da Constituição

Quando você tenta **Alterar a Realidade**, a Suprema Corte define a CD. Quanto mais descarada a jogada, mais alta a CD e maior a recompensa.

| Nível | CD | Recompensa no sucesso | Exemplo |
| --- | --- | --- | --- |
| Plausível | 15 | Só o efeito | Fazer um comício e distribuir pastel |
| Exagerado | 20 | +1 Território | Lotar um estádio em 10 minutos com ônibus fretado |
| Absurdo | 25 | +2 Territórios | Chegar ao comício montado num T-Rex |
| Inconstitucional | 30 | +3 Territórios e 1 Processo contra você | Mudar a capital do país por decreto durante o debate |

Os Territórios extras precisam estar na região onde o Hipotético está e respeitam os Limites. Sim, até o sucesso no Inconstitucional gera Processo. Ninguém muda a capital de graça.

## 2. Resistido

**d20 + Atributo contra d20 + Atributo** do adversário. Use quando dois Hipotéticos disputam a mesma coisa ao mesmo tempo: o mesmo Território, o Distrito Federal, o Exterior, a eleição indireta ou um empate qualquer. Empate no dado: vence quem tiver o atributo maior. Persistindo, vence quem gritar mais alto (role de novo).

## 3. Contra a Defesa do adversário

**d20 + Atributo contra a CD de Defesa** do alvo: Opinião Pública, Jogo de Cintura ou Foro Privilegiado. É o teste de todo ataque. Veja a seção Defesas.

## Desvio de Dinheiro

Desviar Dinheiro custa a sua **Ação Bônus**. Gaste Orçamento antes de rolar e escolha um uso:

- **No teste:** cada {$1} dá **+1 no resultado**, até o seu valor de **Manipulação**. Dinheiro não compra felicidade, mas compra +5 no d20.
- **No dano:** cada {$1} dá **+1 de dano**, até o seu valor de Manipulação.
- **Dano em dobro:** pague unidades iguais ao atributo do Ataque para rolar o **dobro de dados de dano**. Atributos sem dado (1 e 2) dobram o valor. A bala de prata sai cara, mas sai.

Se falhar mesmo depois de desviar, o dinheiro some. Se tirar 1 natural, a Punição vem em dobro: role duas vezes e fique com a pior. O dinheiro some, mas o rastro fica.

# Processos {#processos img=candidatos/suprema-corte.jpg}

Só a **Falha Crítica (1 natural)** dá à Suprema Corte um **Processo** contra você, e todo Processo vem com uma Punição. Falhar normal é só passar vergonha; tirar 1 é ser filmado passando vergonha.

- **Falha comum:** a jogada simplesmente não acontece. O Orçamento gasto em Desvio de Dinheiro some do mesmo jeito.
- **Falha Crítica (1 natural):** 1 Processo, 1 Punição e um **Escândalo** (1d6 de dano na Integridade). A imprensa agradece.
- **Falha Crítica em Absurdo ou Inconstitucional, ou depois de Desvio de Dinheiro:** role a Punição duas vezes e fique com a pior. Quem pula do prédio não reclama da altura.
- **Outras formas de ganhar Processo:** ter sucesso numa jogada Inconstitucional e usar Negar a Realidade. Nem sempre é preciso errar para ser processado.

Os Processos se acumulam numa ficha. Na Eleição, eles são só vergonha. No Mandato, cada um conta para o Impeachment.

## Punições da Suprema Corte (1d6)

| d6 | Punição | Efeito |
| --- | --- | --- |
| 1 | Multa | Sofre Abalo em Manipulação. Perde 1d6 de Orçamento. O contador pediu demissão |
| 2 | Liminar | Sofre Abalo em Aliados. Um Poder seu fica bloqueado por 1 semana. Seu patrocinador está sendo investigado. |
| 3 | Inquérito | Sofre Abalo em Estratégia. Não pode mudar de território por 1 semana. Seu jurídico está ocupado demais te defendendo |
| 4 | Censura | Sofre Abalo em Comunicação. Não pode agir na Internet por 1 semana. Sua conta foi "suspensa temporariamente" |
| 5 | Impugnação | Sofre Abalo em Militância. Perde 1 Território, à escolha da Suprema Corte. Ele se torna neutro |
| 6 | Delação | Sofre Abalo em Popularidade. Um ex-aliado abriu o bico: um rival escolhe uma das Punições acima para você |
`
}

// GERADO por scripts/hipoteticos-content.mjs a partir de "Hipotéticos — Livro de Regras.md". Não edite à mão.
export default {
  id: 'ataques',
  num: 5,
  title: 'Ataques e Colapso',
  short: 'Ataques',
  subtitle: 'Os doze Ataques, Abalo e Perseguição, e o que acontece quando um atributo chega a zero.',
  md: String.raw`
# Ataques, Dano e Abalo {#ataques-dano-e-abalo}

Todo atributo tem dois Ataques, e eles são **ações diferentes**: o **Ataque Hipotético** tira Integridade, o **Ataque Virtual** tira um ponto de atributo. Os dois custam a sua Ação: o Hipotético respeita o Alcance, e o Virtual, marcado como Internet, alcança o mapa inteiro. Nunca os dois no mesmo golpe. Ou você destrói a reputação de hoje, ou a carreira de amanhã.

## Dado de dano

O dano de um Ataque é **o dado do atributo + o número de Territórios que você controla**, em todo o mapa. O dado cresce junto com o atributo; os Territórios crescem junto com a sua campanha. Quem tem base bate mais forte.

| Atributo | Dano |
| --- | --- |
| 1–2 | Só os Territórios |
| 3–4 | 1d4 + Territórios |
| 5–6 | 1d6 + Territórios |
| 7–8 | 1d8 + Territórios |
| 9–10 | 1d10 + Territórios |
| 11–12 | 1d12 + Territórios |

As ações de recuperação devolvem exatamente o mesmo valor: dado + Territórios.

## Ataque Hipotético

Todo Ataque Hipotético acontece na cabeça dos Militantes. Faça um ataque de Atributo contra a CD de Defesa do alvo.

Com um sucesso, o Hipotético causa um Dado de Atributo + a soma de todos os seus Territórios em Dano contra a Integridade do alvo.

| Atributo | Ação | CD de Defesa |
| --- | --- | --- |
| Militância | **Manifestação** | Opinião Pública |
| Popularidade | **Propaganda** | Opinião Pública |
| Estratégia | **Ofensa Jurídica** | Foro Privilegiado |
| Aliados | **Articular** | Foro Privilegiado |
| Manipulação | **Enganação** | Jogo de Cintura |
| Comunicação | **Retórica** | Jogo de Cintura |

## Ataque Virtual (Internet)

Todo Ataque Virtual acontece pelas mãos de um Militante na Internet e pode ser feito com uma Ação ou com uma Ação Bônus. Faça um ataque de Atributo contra a CD de Defesa do alvo.

Com um sucesso, o Militante causa um Abalo de −1 em um Atributo de um Hipotético adversário.

| Atributo | Ação | CD de Defesa | Abalo | Descrição |
| --- | --- | --- | --- | --- |
| Militância | **Invadir Redes Sociais** | Opinião Pública | Abala a Comunicação do adversário | A Militância ataca as ruas e as redes sociais, e ninguém consegue falar com tanta buzina |
| Popularidade | **Lançar Jingle** | Opinião Pública | Abala os Aliados do adversário | Ninguém quer estar do lado que está perdendo |
| Estratégia | **Derrubar Publicação** | Foro Privilegiado | Abala a Militância do adversário | Revelar um podre acaba com a narrativa, e militante sem narrativa vai para casa |
| Aliados | **Sabotagem** | Foro Privilegiado | Abala a Estratégia do adversário | Seus amigos dão conta de atrapalhar a oposição |
| Manipulação | **Fake News** | Jogo de Cintura | Abala a Popularidade do adversário | O Tio do Zap acreditou e compartilhou no grupo da família. Com áudio |
| Comunicação | **Corte-Rápido** | Jogo de Cintura | Abala a Manipulação do adversário | Revela uma mentira, expõe um escândalo e rebate uma fake news |

Os seis Ataques Virtuais formam um ciclo: cada atributo bate em um e apanha de outro. Não existe Hipotético imune, só Hipotético que ainda não foi investigado.

## Abalo e Perseguição

- **Abalo (temporário):** −1 no atributo até o fim da próxima semana do alvo, ou até ele usar uma Recuperação.
- **Perseguição (permanente):** −1 até o fim da partida, salvo Recuperação de Perseguição. O Hipotético vai chamar de "perseguição política", e dessa vez vai estar certo.
- **Três Abalos no mesmo atributo viram uma Perseguição.** Um escândalo é notícia; três viram série de streaming.

## Acerto Crítico

- **20 natural:** Perseguição em vez de Abalo, ou dobro de dados de dano ou recuperação

## Por que −1 pesa tanto

Um −1 em Aliados tira −1 dos testes de Aliados, −1 do Foro Privilegiado, −1 de Orçamento e **desliga um Poder ativo**, porque o Limite de Aliados caiu. Integridade se cura com uma Coletiva. Amigo que foi embora não volta com uma Coletiva.

# Colapso e freios {#colapso-e-freios}

Um atributo em 0 entra em **Colapso**, e o Hipotético ganha um estado vergonhoso até sair dele.

| Atributo em 0 | Estado | Efeito |
| --- | --- | --- |
| Militância | Desmobilizado | Ocupações contra seus Territórios têm sucesso automático. A base foi almoçar e não voltou |
| Popularidade | Rejeitado | Perde 1 Território por semana e não ganha Territórios. Nem a sua mãe vota em você |
| Estratégia | Perdido | Age sempre por último e fica sem Reações. O marqueteiro foi para o adversário |
| Aliados | Isolado | Perde o Distrito Federal e o Exterior; todos os Poderes ativos acabam; Foro Privilegiado cai para 10 |
| Manipulação | Exposto | Ganha 1 Processo por semana e não pode Desviar Dinheiro. Você foi pego em flagrante. |
| Comunicação | Censurado | Não disputar ou agir na Internet. Bloqueado em todas as redes |

## Freios

Sem freios, o primeiro Hipotético a apanhar perde o jogo na semana 3. A política é cruel, mas a mesa precisa ser divertida.

- **Vitimização:** sempre que sofrer uma Perseguição, você ganha Cara de Pau.
- **Teto por agressor:** cada atacante só reduz um mesmo atributo seu uma vez por semana. Linchamento precisa de coordenação.
- **Fundo do poço:** atributo em 0 não sofre Perseguição, só dano. Não dá para cair do chão.
- **Comoção:** um Hipotético em Colapso tem vantagem em todas as Recuperações. O Bostil adora uma volta por cima.
`
}

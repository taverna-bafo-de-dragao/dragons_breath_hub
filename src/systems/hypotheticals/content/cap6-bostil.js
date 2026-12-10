// GERADO por scripts/hipoteticos-content.mjs a partir de "Hipotéticos — Livro de Regras.md". Não edite à mão.
export default {
  id: 'bostil',
  num: 6,
  title: 'O Bostil',
  short: 'Bostil',
  subtitle: 'Regiões, Territórios, 45 Urnas, o mapa de adjacências e a disputa pela Internet.',
  md: String.raw`
O Bostil tem 5 regiões, o Distrito Federal, o Exterior e a Internet. Cada região tem um número de Territórios, e cada Território guarda um número de Urnas. Somando tudo, são **45 Urnas, e a maioria é 23**.

| Região | Territórios | Urnas por Território | Total de Urnas | Regra especial |
| --- | --- | --- | --- | --- |
| Nordeste | 9 | 2 | 18 | Onde eleição se decide, segundo todo analista de TV |
| Sudeste | 4 | 3 | 12 | Poucos Territórios, muitas Urnas, opinião sobre tudo |
| Norte | 7 | 1 | 7 | Muito chão, pouca Urna, nenhuma visita de candidato |
| Centro-Oeste | 3 | 1 | 3 | Soja, boi e Urna, nessa ordem |
| Sul | 3 | 1 | 3 | Acha que é outro país |
| Distrito Federal | 1 | 1 | 1 | Só se conquista com Articular. Dá +1 de Foro Privilegiado a quem controla |
| Exterior | 1 | 1 | 1 | Só se conquista com Articular. Dá +1 de Opinião Pública a quem controla |

## Mapa do Bostil

Cada Território é um estado, e a adjacência segue as fronteiras do mapa dos estados do Brasil. Territórios adjacentes definem o Alcance e as Viagens: cada Viagem leva a um vizinho no mapa. O Exterior não é adjacente a nada (só se chega lá por Articular ou Fugir pro Exterior), e a Internet não tem lugar no mapa.

:::mapa
:::


## Internet

A Internet não tem Território nem Urna, só barulho. Para tomá-la, use a Ação Bônus **Disputar a Internet**: role **d20 + Comunicação + Militância**, somando os bônus de Robôs, Talentos e afins. Se o resultado superar a **Marca** atual, você passa a controlar a Internet e o seu resultado vira a nova Marca. Empatou com a Marca, nada muda: o algoritmo não gosta de empate. No início de cada semana, a Marca cai pela metade, porque o engajamento de ontem já é história.

- Quem controla a Internet ganha **+1 de Jogo de Cintura**.
- **No fim do Primeiro Turno,** quem controla a Internet converte para si os **Territórios neutros mais próximos dos seus**, até um número igual à **metade da sua Militância** (arredondada para baixo). Ninguém sabe de onde vieram esses votos, mas os prints estão aí.

## Conquista

- **Influência:** 1 Território neutro por semana, na região onde o Hipotético está.
- **Alterar a Realidade:** Territórios extras conforme o nível da CD.
- **Ocupação:** tomar um Território de outro Hipotético.
- **Limites:** Militância limita quantos Territórios novos você pega por semana; Popularidade limita quantos você segura em cada região.
`
}

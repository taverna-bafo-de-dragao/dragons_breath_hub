export default {
  id: 'criacao',
  num: 2,
  title: 'Criação do Sobrevivente',
  short: 'Criação',
  subtitle: 'Instinto, Idade, Porte, Tipo Sanguíneo, Arquétipo, Aptidão e a progressão por dias sobrevividos.',
  md: String.raw`
Todo sobrevivente jogável atravessou pelo menos 5 dias do surto. Ele começa no Nível 1, Novato, e evolui com o tempo que consegue continuar vivo.

## Passo a passo

Todos os atributos começam em 10. Cada passo abaixo soma ou subtrai pontos deles e acrescenta algo à ficha. Na criação, nenhum atributo passa de 18.

:::passos
1. **Instinto:** como o sobrevivente reage sob pressão. Muda 2 atributos e dá 1 Teste de Resistência.
2. **Idade:** em que fase da vida o colapso o pegou. Muda atributos físicos ou mentais.
3. **Porte Físico:** o corpo dele. Define o Dado de Vida, os Pontos de Sangue, a comida diária e muda atributos físicos.
4. **Tipo Sanguíneo:** role ou anote, se a Especialidade conhecer.
5. **Arquétipo e Especialidade:** o que ele fazia antes do fim. Dão +4/+2/+2/+2 em atributos, 2 Testes de Resistência, 4 perícias, proficiências, equipamento, proteção e as Vantagens do 1º Nível ([Cap. 3](#/arquetipos)).
6. **Aptidão Inicial:** o que ele fazia por gosto. Dá perícias, equipamento e uma Vantagem ([Cap. 4](#/aptidoes)).
7. **Valores derivados:** calcule PV, CA, Iniciativa, Bônus de Proficiência, Sanidade, Capacidade de Carga e Liderança ([Cap. 1](#/regras)).
8. **Recursos:** todo sobrevivente começa com 3 porções de comida e **2 L** de água, além do equipamento e de 2d6 × 10 Marcas.
9. **História:** nome, quem ele perdeu, onde estava no dia do surto e o que o mantém vivo.
:::

## Instinto, Idade e Porte Físico

### Instinto

O Instinto é a reação natural do sobrevivente quando tudo dá errado. Cada um soma +2 num atributo, tira 2 de outro e dá proficiência no Teste de Resistência do atributo favorecido. Além disso, o sobrevivente pode gastar sua **Inspiração** para ter sucesso automático num teste desse atributo.

| Instinto | Vantagem | Atributos | Teste de Resistência |
|---|---|---|---|
| Forte | Força Bruta | FOR +2, INT −2 | Força |
| Ágil | Reflexos Rápidos | DES +2, CON −2 | Destreza |
| Resistente | Corpo Pesado | CON +2, DES −2 | Constituição |
| Esperto | Estalo Mental | INT +2, FOR −2 | Inteligência |
| Prudente | Sexto Sentido | SAB +2, CAR −2 | Sabedoria |
| Carismático | Presença Marcante | CAR +2, SAB −2 | Carisma |

### Idade

| Idade | FOR | DES | CON | INT | SAB | CAR |
|---|---|---|---|---|---|---|
| Jovem | +2 | +2 | +2 | — | — | — |
| Adulto | +1 | +1 | +1 | +1 | +1 | +1 |
| Meia-idade | — | — | — | +2 | +2 | +2 |
| Velho | −1 | −1 | −1 | +3 | +3 | +3 |

### Porte Físico

O Porte define o Dado de Vida, os Pontos de Sangue e quantas porções de comida o corpo exige por dia.

| Porte | Dado de Vida | Pontos de Sangue | Comida por dia | FOR | DES | CON |
|---|---|---|---|---|---|---|
| Magro | d6 | 10 | 1 | −2 | +2 | +1 |
| Médio | d8 | 12 | 2 | +1 | +1 | +1 |
| Atlético | d10 | 14 | 3 | +2 | +2 | +2 |
| Robusto | d12 | 16 | 3 | +2 | — | +4 |

## Tipo Sanguíneo

Médicos, Militares e Socorristas sabem o próprio tipo e rolam na criação. Os outros só descobrem quando alguém faz o exame, com um kit de teste ou a Vantagem Transfusão Segura; até lá, o Mestre rola em segredo. A tabela segue de forma aproximada a distribuição da população brasileira.

{tabela rolavel}
| d100 | Tipo |
|---|---|
| 01–36 | O+ |
| 37–70 | A+ |
| 71–79 | O− |
| 80–87 | A− |
| 88–95 | B+ |
| 96–97 | B− |
| 98–99 | AB+ |
| 00 | AB− |

### Compatibilidade

Uma transfusão incompatível deixa o receptor com 0 PV e 2 falhas nos Testes contra a Morte ([Cap. 5](#/sobrevivencia/sangue)).

| Receptor | Pode receber de |
|---|---|
| O− | O− |
| O+ | O−, O+ |
| A− | O−, A− |
| A+ | O−, O+, A−, A+ |
| B− | O−, B− |
| B+ | O−, O+, B−, B+ |
| AB− | O−, A−, B−, AB− |
| AB+ | Todos |

## Arquétipo, Especialidade e Aptidão

### Arquétipo e Especialidade

O Arquétipo é o grupo profissional; a Especialidade, a profissão exata. Escolha os dois no 1º Nível. O Arquétipo dá uma perícia-assinatura e 2 Vantagens; a Especialidade dá a ficha completa e 3 Vantagens ao longo dos níveis ([Cap. 3](#/arquetipos)).

:::arquetipos
:::

### Aptidão Inicial

Escolha 1 das 23 Aptidões ([Cap. 4](#/aptidoes)). Ela dá pelo menos 1 perícia, o equipamento listado e uma Vantagem. Se der uma perícia que você já tem, escolha outra do mesmo atributo.

### Recursos iniciais

Além do equipamento da Especialidade e da Aptidão, todo sobrevivente começa com 3 porções de comida e **2 L** de água. Cada um também começa com 2d6 × 10 Marcas.

## Progressão

Não há pontos de experiência: o sobrevivente sobe de Nível conforme os dias passam e ele continua vivo. Entre um Nível e outro há marcos intermediários, em que o grupo ganha recursos (Cap. 9).

| Nível | Dia | Título | Proficiência base | Ganhos |
|---|---|---|---|---|
| 1 | 5 | Novato | +2 | Atributos, equipamento, perícias, 2 Vantagens de Arquétipo, 1ª Vantagem de Especialidade, Aptidão Inicial |
| 2 | 30 | Sobrevivente | +2 | Ponto de Aptidão |
| 3 | 90 | Catador | +2 | 2ª Vantagem de Especialidade |
| 4 | 180 | Andarilho | +3 | Ponto de Melhoria |
| 5 | 360 | Veterano | +3 | 3ª Vantagem de Especialidade |
| 6 | 480 | Batedor | +3 | Ponto de Aptidão |
| 7 | 600 | Endurecido | +4 | Ponto de Aptidão |
| 8 | 720 | Lenda | +4 | Ponto de Melhoria |
| 9 | 960 | Relíquia | +4 | Ponto de Melhoria |
| 10 | 1200 | Último Homem | +5 | Ponto de Aptidão |

Marcos intermediários: dias 15, 60, 135, 270, 420, 540, 666, 840 e 1080.

A cada Nível, os PV máximos aumentam na média do Dado de Vida arredondada para cima + modificador de Constituição.

- **Ponto de Aptidão:** compra 1 Aptidão ([Cap. 4](#/aptidoes)), com perícia, equipamento e Vantagem.
- **Ponto de Melhoria:** +2 num atributo (ou +1 em dois), até o máximo de 20, ou 1 Talento ([Cap. 4](#/aptidoes/talentos)).
`
}

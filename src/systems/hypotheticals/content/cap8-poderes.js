// GERADO por scripts/hipoteticos-content.mjs a partir de "Hipotéticos — Livro de Regras.md". Não edite à mão.
export default {
  id: 'poderes',
  num: 8,
  title: 'Poderes',
  short: 'Poderes',
  subtitle: 'Seis Alterações da Realidade sob medida, com nível, custo, alvo, alcance, duração e Efeitos.',
  md: String.raw`
Todo Hipotético tem exatamente **6 Poderes**: **1 Plausível, 2 Exagerados, 2 Absurdos e 1 Inconstitucional**, criados pela Suprema Corte junto com o Militante, sob medida e sem licitação. Um Poder é uma Alteração da Realidade que já vem aprovada: ele **não rola contra a CD da Constituição**, simplesmente acontece, desde que você pague o custo em Orçamento. A realidade tem preço, e o preço está na tabela.

## Ficha de um Poder

Todo Poder é escrito com sete campos. Faltou um, a Suprema Corte não homologa.

| Campo | O que define |
| --- | --- |
| {i:format-title} **Nome** | O nome do Poder, com roast obrigatório |
| {i:stairs} **Nível** | Plausível, Exagerado, Absurdo ou Inconstitucional. Define o tipo, as durações permitidas e a CD que o alvo enfrenta |
| {i:cash-multiple} **Custo** | A soma de tudo: Efeitos, Alvo, Alcance e Duração, em Orçamento |
| {i:crosshairs-gps} **Alvo** | Em quem ou no quê o Poder cai (veja Alvo e Alcance) |
| {i:arrow-expand-horizontal#4a92d2} **Alcance** | Até quantos Territórios de distância ele chega, no máximo o valor do atributo-base |
| {i:timer-sand} **Duração** | Instantâneo, Temporário ou Permanente (veja Duração) |
| {i:auto-fix} **Efeito** | Um ou mais Efeitos da tabela de Efeitos |

Além dos sete campos, todo Poder tem um **atributo-base**, que define o dado dos Efeitos, o Alcance máximo e a CD, e diz se é usado como Ação, Ação Bônus, Reação ou Viagem.

## Níveis

O nível define quantos Poderes de cada tipo o Hipotético tem, como cada um pode ser usado, quanto tempo pode durar e qual CD o alvo enfrenta. O nível não muda o tamanho do Efeito: quem quer mais dados, mais Abalos ou mais Territórios paga por eles (veja Custo).

| Nível | Quantidade | Tipo | Duração | CD |
| --- | --- | --- | --- | --- |
| {i:check-circle-outline#2fa874} Plausível | 1 | Ação ou Reação | Instantâneo | CD de Defesa |
| {i:fire#e8a920} Exagerado | 2 | Ação, Ação Bônus ou Reação | Instantâneo | CD de Defesa |
| {i:emoticon-dead-outline#ee7d2b} Absurdo | 2 | Ação, Ação Bônus, Reação ou Viagem | Instantâneo ou Temporário | CD de Atributo |
| {i:alert-decagram#e0463a} Inconstitucional | 1 | Qualquer um | Instantâneo, Temporário ou Permanente | CD de Atributo |

- **CD de Defesa:** quem usa rola **d20 + atributo-base** contra a Defesa do alvo que combina com o atributo (Opinião Pública, Jogo de Cintura ou Foro Privilegiado). Se falhar, nada acontece com o alvo.
- **CD de Atributo:** o alvo faz um teste do mesmo atributo, **d20 + atributo**, contra **CD 8 + o atributo-base** de quem usou. Quem falha sofre o Efeito; quem tem sucesso resiste ao Efeito ou sofre metade do dano.

Um Poder usado como **Viagem** substitui uma Viagem do turno, e o Efeito acontece durante o trajeto. O candidato desce do helicóptero já fazendo alguma coisa.

## Custo

:::formula
Custo = Efeitos + Alvo + Alcance + Duração
:::

Cada Efeito tem um custo base e um custo por item adicional (um dado a mais, um Abalo a mais, um Território a mais). Some todos os Efeitos, o custo do Alvo, o do Alcance e o da Duração. Exemplo: um Poder Exagerado de Dano com 2 dados (1 + 1), mirando dois Rivais em Territórios diferentes (+1), com Alcance 2 (+2) e Instantâneo (+0), custa {$5}.

:::calculadora
:::

## Alvo e Alcance

Todo Poder diz **em quem ou no quê** ele cai e **até onde** ele chega.

| Alvo | O que pega | Custo |
| --- | --- | --- |
| {i:account#d4c8b0} **Usuário** | Só o seu Hipotético. O Alcance não importa | {$0} |
| {i:account-multiple#e8a920} **Aliado ou Rival** | Um Hipotético no Alcance. Hipotéticos no mesmo Território do primeiro alvo entram de graça: é o mesmo palanque | {$0}, e +{$1} por alvo adicional em outro Território |
| **Território** | Um Território no Alcance | {$1}, e +{$1} por Território adicional |
| {i:map-outline#4a92d2} **Região** | Uma região inteira com pelo menos um Território no Alcance | {$5}, e +{$5} por Região adicional |
| {i:map#a066d3} **Mapa** | Tudo o que o Efeito afeta no Bostil inteiro. Ignora o Alcance | {$10} |
| {i:web#4fb3c8} **Especial** | A Internet, o Distrito Federal ou o Exterior. O Alcance não importa | {$0} |
| {i:auto-fix#ee7d2b} **Poder** | Um Poder de um Hipotético no Alcance, ativo ou sendo usado | {$0} |

**Alcance** é medido em Territórios de distância no Mapa do Bostil e custa **+{$1} por ponto de Alcance**. Alcance 0 é o seu próprio Território e não custa nada.

O **Alcance máximo de um Poder é igual ao valor do atributo-base**. Só um Efeito de Alcance ou o alvo Mapa passa desse limite. Um Poder de Estratégia 2 não chega longe; um de Popularidade 8 alcança meio Bostil, e cobra por isso.

## Duração

| Duração | Como funciona | Custo |
| --- | --- | --- |
| {i:flash#e8a920} **Instantâneo** | Resolve na hora. O que ele deixa (bônus, penalidade, proteção, fronteira fechada) vale até o início da sua próxima semana | +{$0} |
| {i:timer-sand#4a92d2} **Temporário** | Dura mais semanas, até o Limite de Comunicação | +{$1} |
| {i:infinity#a066d3} **Permanente** | Dura até ser derrubado por Liminar, por um Efeito de Poderes ou pela perda do Mandato | +{$2} |

Poderes Temporários e Permanentes ativos contam no Limite de Aliados. Fake news envelhece rápido; decreto, nem tanto.

## Efeitos

Cada Efeito tem um **custo base**, que compra a versão mínima, e um **custo adicional** para cada item a mais do que ele faz (um dado, um Abalo, um Território). Todo custo é em Orçamento. "Dado" é o dado do atributo-base e "Atributo" é o valor dele; Aliado inclui você mesmo.

| Efeito | Custo | Adicional | O que faz |
| --- | --- | --- | --- |
| {i:heart-broken#e0463a} **Dano** | {$1} | +{$1} por dado adicional | Causa 1 Dado + Atributo de Dano em um Rival |
| {i:heart-plus#2fa874} **Recuperação** | {$1} | +{$1} por dado adicional | Recupera 1 Dado + Atributo de Integridade de um Aliado |
| **Orçamento** | {$1} | +{$1} por dado adicional | Ganhe 1 Dado de Orçamento, ou remova 1 Dado de Orçamento do Rival |
| {i:plus-box#2fa874} **Bônus** | {$1} | +{$1} por bônus adicional | +1 em uma Rolagem, Defesa, Dano ou Recuperação de um Aliado |
| {i:minus-box#e0463a} **Penalidade** | {$1} | +{$1} por penalidade adicional | −1 em uma Rolagem, Defesa, Dano ou Recuperação de um Rival |
| **Impulso** | {$2} | +{$2} por impulso adicional | Concede Impulso a um Atributo de um Aliado, ou remove o Impulso de um Atributo de um Rival |
| **Abalo** | {$2} | +{$2} por abalo adicional | Causa Abalo em 1 Atributo de um Rival, ou remove Abalo de 1 Atributo de um Aliado |
| **Viagem** | {$2} | +{$2} por viagem adicional | Concede +1 Viagem a um Aliado, ou tira 1 Viagem de um Rival |
| {i:arrow-expand-horizontal#4a92d2} **Alcance** | {$2} | +{$2} por alcance adicional | Aumenta em +1 o Alcance de um Aliado, ou reduz em −1 o Alcance de um Rival |
| {i:cash-remove#e0463a} **Roubo** | {$3} | +{$3} por dado adicional | Rouba 1 Dado de Orçamento do Rival |
| **Influência** | {$3} | +{$3} por influência adicional | Concede +1 Influência a um Aliado, ou remove 1 de Influência de um Rival |
| {i:flag-plus#e0463a} **Ocupação** | {$3} | +{$3} por território adicional | Protege 1 Território Aliado de uma Ocupação, ou Ocupa 1 Território de um Rival |
| **Território** | {$3} | +{$3} por território adicional | Converte 1 Território neutro para um Aliado, ou 1 Território de um Rival para neutro |
| {i:wall#9d8f78} **Fronteiras** | {$3} | +{$3} por território adicional | Fecha as fronteiras de 1 Território de um Aliado, ou abre as de 1 Território de um Rival |
| **Urna** | {$5} | +{$5} por urna adicional | Aumenta em +1 as Urnas de um Aliado, ou reduz em −1 as Urnas de um Rival |
| **Perseguição** | {$5} | +{$5} por perseguição adicional | Causa Perseguição em 1 Atributo de um Rival, ou remove Perseguição de 1 Atributo de um Aliado |
| **Vantagem** | {$5} | +{$5} por vantagem adicional | Concede Vantagem em 1 teste de um Aliado |
| **Desvantagem** | {$5} | +{$5} por desvantagem adicional | Impõe Desvantagem em 1 teste de um Rival |
| **Processo** | {$10} | +{$10} por processo adicional | Arquiva 1 Processo contra um Aliado, ou concede 1 Processo a um Rival |
| {i:cancel#ee7d2b} **Poderes** | {$10} | +{$10} por poder adicional | Atrasa, anula ou bloqueia 1 Poder de nível igual ou menor que o seu |
| **Limites** | {$10} | +{$10} por limite adicional | Aumenta em +1 um Limite de um Aliado, ou reduz em −1 um Limite de um Rival |
| **Cara de Pau** | {$10} | +{$10} por cara de pau adicional | Concede 1 Cara de Pau a um Aliado, ou remove 1 Cara de Pau de um Rival |

## Efeitos Inconstitucionais

Só Poderes **Inconstitucionais** podem ter Efeitos Inconstitucionais. Cada um custa **{$10}**, não tem item adicional e quebra a regra em vez de seguir a conta.

| Efeito Inconstitucional | Custo | O que faz |
| --- | --- | --- |
| {i:alert-decagram#e0463a} **Dano Inconstitucional** | {$10} | O Rival cai direto em Recontagem |
| {i:alert-decagram#e0463a} **Recuperação Inconstitucional** | {$10} | O Aliado volta à Integridade máxima |
| {i:alert-decagram#e0463a} **Bônus Inconstitucional** | {$10} | A Rolagem do Aliado vira 20 natural, ou o dano e a recuperação dele saem no máximo |
| {i:alert-decagram#e0463a} **Penalidade Inconstitucional** | {$10} | A Rolagem do Rival vira 1 natural |
| {i:alert-decagram#e0463a} **Abalo Inconstitucional** | {$10} | Abalo em todos os atributos do Rival, ou remove todos os Abalos do Aliado |
| {i:alert-decagram#e0463a} **Perseguição Inconstitucional** | {$10} | Perseguição em dois atributos do Rival, ou remove todas as Perseguições do Aliado |
| {i:alert-decagram#e0463a} **Orçamento Inconstitucional** | {$10} | O Aliado enche o Orçamento até o máximo, ou o Rival fica com Orçamento 0 |
| {i:alert-decagram#e0463a} **Roubo Inconstitucional** | {$10} | Rouba o Orçamento inteiro do Rival |
| {i:alert-decagram#e0463a} **Processo Inconstitucional** | {$10} | Arquiva todos os Processos do Aliado, ou o Rival sofre uma Punição para cada Processo que já tem |
| {i:alert-decagram#e0463a} **Impulso Inconstitucional** | {$10} | Impulso em todos os atributos do Aliado, ou o Rival perde todos os Impulsos e não recebe novos enquanto durar |
| {i:alert-decagram#e0463a} **Influência Inconstitucional** | {$10} | O Aliado conquista todos os Territórios neutros no Alcance, ou o Rival não recebe Influência enquanto durar |
| {i:alert-decagram#e0463a} **Ocupação Inconstitucional** | {$10} | Ocupa todos os Territórios do Rival numa região, ou nenhum Território do Aliado pode ser Ocupado enquanto durar |
| {i:alert-decagram#e0463a} **Território Inconstitucional** | {$10} | Todos os Territórios neutros de uma região vão para o Aliado, ou todos os do Rival numa região viram neutros |
| {i:alert-decagram#e0463a} **Fronteiras Inconstitucionais** | {$10} | Fecha todas as fronteiras de uma região, ou abre todas: dentro dela, tudo é adjacente a tudo |
| {i:alert-decagram#e0463a} **Urna Inconstitucional** | {$10} | Os Territórios do Aliado valem o dobro de Urnas na próxima apuração, ou os do Rival numa região valem 0 |
| {i:alert-decagram#e0463a} **Viagem Inconstitucional** | {$10} | O Aliado vai para qualquer Território do mapa, ou o Rival fica sem Viagens enquanto durar |
| {i:alert-decagram#e0463a} **Alcance Inconstitucional** | {$10} | O Aliado ignora o Alcance enquanto durar, ou o Rival fica com Alcance 0 |
| {i:alert-decagram#e0463a} **Cara de Pau Inconstitucional** | {$10} | O Aliado ganha 3 Caras de Pau, acima do máximo, ou o Rival perde todas e não ganha novas enquanto durar |
| {i:alert-decagram#e0463a} **Vantagem Inconstitucional** | {$10} | Vantagem em todos os testes do Aliado enquanto durar |
| {i:alert-decagram#e0463a} **Desvantagem Inconstitucional** | {$10} | Desvantagem em todos os testes do Rival enquanto durar |
| {i:alert-decagram#e0463a} **Poderes Inconstitucional** | {$10} | Apaga um Poder da ficha do Rival até o fim da fase (Primeiro Turno, Segundo Turno ou Mandato) |
| {i:alert-decagram#e0463a} **Limites Inconstitucional** | {$10} | O Aliado ignora todos os Limites, ou todos os Limites do Rival viram 1, enquanto durar |

Se uma ideia não cabe em nenhum Efeito, a Suprema Corte compara com o mais parecido e decide o custo. Na dúvida, é mais Inconstitucional do que você gostaria.

## Regras gerais

- **CD:** Plausíveis e Exagerados rolam contra a CD de Defesa do alvo; Absurdos e Inconstitucionais pedem ao alvo um teste contra a CD de Atributo (veja Níveis). O que o Poder faz por você acontece mesmo se o alvo resistir.
- **Inconstitucional:** cada uso dá 1 Processo à Suprema Corte. Ninguém muda a capital de graça.
- **Limites:** todo Poder respeita os Limites dos Atributos, a não ser que o próprio Efeito diga o contrário.
- **Frequência:** cada Poder pode ser usado no máximo uma vez por turno.
- **Dinheiro:** Desvio de Dinheiro funciona normalmente em Poderes. Sem Orçamento, só resta o Desvio a Descoberto.
- **Talentos:** os Talentos dos Backgrounds usam a mesma tabela de Efeitos, sem custo e sem Alvo adicional, mas com restrição de uso: um Efeito Plausível pode ser passivo, um Exagerado vale uma vez por semana e um Absurdo uma vez por partida. Talento nunca é Inconstitucional. "Imposto É Roubo" (imune a Multa) é um Processo Plausível passivo; "15 Minutos de Fama" é um Absurdo uma vez por partida. Se um Talento passa desse padrão, ele está forte demais.
`
}

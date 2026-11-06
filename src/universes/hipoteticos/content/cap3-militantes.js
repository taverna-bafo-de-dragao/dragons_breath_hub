// GERADO por scripts/hipoteticos-content.mjs a partir de "Hipotéticos — Livro de Regras.md". Não edite à mão.
export default {
  id: 'militantes',
  num: 3,
  title: 'Militantes',
  short: 'Militantes',
  subtitle: 'Três Facções, 36 Backgrounds e o grupo de WhatsApp por trás de cada candidato.',
  md: String.raw`
# Facções e Backgrounds {#faccoes}

Antes de criar o Hipotético, você define quem é o Militante que o controla. Todo Militante pertence a uma **Facção** e tem um **Background**. O Militante explica por que o seu Hipotético é do jeito que é: ninguém vira candidato absurdo sozinho, sempre tem um grupo de WhatsApp por trás.

1. **Escolha a Facção.** Ela dá um Traço (uma vantagem) e um Vício (uma fraqueza), que valem para todos os Militantes dela.
2. **Escolha ou role 1d12 para o Background.** Ele dá **+1 em um atributo** e um **Talento** próprio.
3. **Aplique o bônus depois de distribuir os atributos.** O máximo na criação é 8: se o bônus passar disso, coloque o +1 em outro atributo à sua escolha. Ninguém nasce perfeito, só nasce convencido.

Nenhuma Facção é melhor que a outra. Cada uma tem dois Backgrounds para cada atributo, e todas apanham igual. A Suprema Corte não tem lado, tem pauta.

**Base eleitoral:** cada Militante começa o jogo controlando **2 Territórios** na região-base da sua Facção, à sua escolha. A Hashtag começa com 1 só, porque Território no Nordeste vale o dobro de Urnas. O Hipotético começa o jogo num dos Territórios da sua base. Se a região não tiver Territórios neutros suficientes (vários Militantes da mesma Facção), os que faltarem vêm de uma região adjacente. Os Territórios da base nunca viram neutros por causa do Limite de Popularidade: berço eleitoral é berço eleitoral.

:::faccoes
:::

# Extrema-Esquerda: Militantes da Hashtag {#hashtag cor=vermelho}

Acreditam que a revolução vai ser tuitada, de preferência com filtro.

- **Traço · Hashtag em Alta:** +1 no cálculo de Comunicação + Militância para controlar a Internet.
- **Vício · Cancelamento Interno:** quando um Militante da Hashtag tira 1 natural, todos os outros da facção sofrem Abalo em Popularidade. Ninguém cancela a esquerda melhor do que a própria esquerda.
- **Base, Nordeste:** 1 Território no Nordeste, que vale 2 Urnas. O coração da militante bate no Nordeste, mesmo que o CEP seja do Jardins.

:::backgrounds
### Comunista de iPhone {img=militantes/comunista-de-iphone.jpg d=1}

+1 Comunicação

**Revolução Patrocinada:** uma vez por semana, o Desvio de Dinheiro num teste de Comunicação custa metade (arredondado para cima)

*Prega a revolução do proletariado direto de um café gourmet no Jardins usando o modelo mais recente de celular com capa da URSS.*

### Cabelo Colorido {img=militantes/cabelo-colorido.jpg d=2}

+1 Militância

**Thread de 47 Posts:** o Abalo de uma Manifestação sua dura 1 semana a mais

*Pintou o cabelo e deixou o pelo do sovaco crescer, gasta 4 horas fazendo thread no X sobre machismo estrutural no BBB.*

### Fiscal do Pronome Neutro {img=militantes/fiscal-do-pronome-neutro.jpg d=3}

+1 Popularidade

**Corrige Você:** Reação. Quando um rival falha num Ataque de Comunicação contra você, ele sofre Abalo em Comunicação

*Resolve geopolítica internacional mandando "lacrou, diva!" e usa o termo "todes" até para se referir a eletrodomésticos.*

### Xamã da Internet {img=militantes/xama-da-internet.jpg d=4}

+1 Aliados

**Causa Internacional:** vantagem em Articular pelo Exterior

*Usa cocar tradicional em reuniões da ONU, mas recarrega o tablet no camarim, usa Gucci e tênis da Nike.*

### Protetor da Amazônia {img=militantes/protetor-da-amazonia.jpg d=5}

+1 Estratégia

**Relatório da ONG:** vantagem em Ofensa Jurídica contra quem tem Territórios no Norte ou no Centro-Oeste

*Chora pela Floresta Amazônica no Instagram, mas não consegue manter um cacto vivo na sacada do apartamento.*

### Defensor do Lugar de Fala {img=militantes/defensor-do-lugar-de-fala.jpg d=6}

+1 Manipulação

**Lugar de Fala:** uma vez por semana, impede um rival de usar Reação contra você

*Analisa o tom de pele de todo mundo em rodas de conversa para decidir quem tem direito a lugar de fala no churrasco.*

### Líder de Greve {img=militantes/lider-de-greve.jpg d=7}

+1 Aliados

**Paralisação Geral:** gaste {$2} e escolha uma região: ninguém conquista Território lá até o seu próximo turno

*Não pisa no chão da fábrica há 30 anos, mas domina como ninguém a arte de paralisar o trânsito com pneus e um megafone.*

### Invasor de Universidade Pública {img=militantes/invasor-de-universidade-publica.jpg d=8}

+1 Militância

**Ocupação por Tempo Indeterminado:** um Território que você tomou por Ocupação não pode ser retomado na semana seguinte

*Está no 14º semestre de Ciências Sociais, organiza assembleias de 6 horas para decidir o tema do debate, grita "Recua! Fascista! Recua!" e nunca viu uma prova presencial.*

### Reformista de Condomínio Fechado {img=militantes/reformista-de-condominio-fechado.jpg d=9}

+1 Manipulação

**Reforma Agrária Express:** uma vez por semana, conquista 1 Território neutro extra no Norte ou no Centro-Oeste, se o Limite permitir

*Defende a reforma agraria radical, mas acha que leite nasce na caixinha do supermercado e tem alergia a terra vermelha.*

### Filósofo da Brisa Legalizada {img=militantes/filosofo-da-brisa-legalizada.jpg d=10}

+1 Comunicação

**Relaxa, Cara:** uma vez por partida, anula uma Punição da Suprema Corte explicando que tudo é construção social

*Jura que a maconha vai salvar a economia do país e passa a madrugada inteira explicando que "tudo é uma grande construção social, cara".*

### Herdeiro da Rouanet {img=militantes/herdeiro-da-rouanet.jpg d=11}

+1 Popularidade

**Incentivo Fiscal:** Arrecadar recupera 1d4 de Orçamento a mais

*Grava vídeo dramático em preto e branco dizendo que a democracia vai acabar se a peça teatral dele não receber incentivo fiscal.*

### Rebelde de Apartamento {img=militantes/rebelde-de-apartamento.jpg d=12}

+1 Estratégia

**Ligar para a Mãe:** uma vez por partida, ao cair em Recontagem, ganha 1 sucesso automático

*Picha "Abaixo o Estado" em muro público, mas liga desesperado para a mãe quando a polícia pede o RG na manifestação.*
:::


# Neutro: O Mar de Lamúria {#lamuria cor=amarelo}

Não são de esquerda nem de direita. São de reclamar.

- **Traço · Em Cima do Muro:** no Mandato, troca entre Oposição e Coalizão sem nenhum custo. O muro é desconfortável, mas tem vista para os dois lados.
- **Vício · Ninguém Lembra de Você:** não pode controlar a Internet duas semanas seguidas. O algoritmo esquece rápido.
- **Base, Centro-Oeste:** 2 Territórios no Centro-Oeste. Pertinho de Brasília, onde ninguém é de lado nenhum e todo mundo tem cargo comissionado.

:::backgrounds
### Escravo da 6x1 {img=militantes/escravo-da-6x1.jpg d=1}

+1 Popularidade

**Já Morri por Dentro:** vantagem nos testes de Recontagem

*Contabiliza os minutos no banheiro da empresa como ato de resistência e chora baixinho no transporte público escutando podcast.*

### Caçador de Clickbait {img=militantes/cacador-de-clickbait.jpg d=2}

+1 Militância

**A Verdade que a Mídia Esconde:** +1 no cálculo para controlar a Internet

*Chora com miniatura apelativa na capa do vídeo prometendo "A VERDADE QUE A MÍDIA ESCONDE", apenas para vender curso no final.*

### Palestrinha Sem Fio {img=militantes/palestrinha-sem-fio.jpg d=3}

+1 Comunicação

**Deixa Eu Terminar:** Reação. Quando sofre Retórica, role Comunicação Resistido; se vencer, o Ataque é anulado

*Interrompe especialistas convidados para contar uma história irrelevante sobre si mesmo e usa microfone de R$ 5 mil para falar besteira.*

### Especialista de Fila do Banco {img=militantes/especialista-de-fila-do-banco.jpg d=4}

+1 Manipulação

**Boato de Ponto de Ônibus:** vantagem em Fake News contra Hipotéticos na sua região

*Acorda às 5h da manhã sem ter nada para fazer, só para ir ao banco reclamar da demora e espalhar boatos no ponto de ônibus.*

### Influenciador sem Influência {img=militantes/influenciador-sem-influencia.jpg d=5}

+1 Popularidade

**Mais Amor, Por Favor:** uma vez por semana, ignora um Abalo em Popularidade

*Posta "mais amor, por favor" durante crises nacionais para não perder contrato de publicidade.*

### Checador de Fatos Tendencioso {img=militantes/checador-de-fatos-tendencioso.jpg d=6}

+1 Manipulação

**Declaração Sem Contexto:** uma vez por semana, o dano de uma Retórica ou Fake News contra você ou um aliado cai pela metade

*Usa 500 palavras de contorcionismo gramatical para classificar uma mentira do seu lado favorito apenas como "declaração sem contexto".*

### Filósofo da Sarjeta {img=militantes/filosofo-da-sarjeta.jpg d=7}

+1 Militância

**15 Minutos de Fama:** uma vez por partida, controla a Internet por uma semana, sem cálculo

*Vira assunto nacional por 3 dias após dar um conselho profundo bêbado, aparece em todos os jornais e é esquecido na semana seguinte.*

### Vítima da Sociedade com Tornozeleira {img=militantes/vitima-da-sociedade-com-tornozeleira.jpg d=8}

+1 Aliados

**Velho Conhecido da Justiça:** começa a partida com 1 Processo, mas tem +1 permanente em Foro Privilegiado

*Culpa o capitalismo pelo furto do celular e usa a tornozeleira eletrônica como se fosse acessório de moda ostentação.*

### Investidor de Sapatênis {img=militantes/investidor-de-sapatenis.jpg d=9}

+1 Estratégia

**All-in em Cripto:** uma vez por partida, dobra o Orçamento atual; ao rolar um 1 Natural, perde tudo

*Toma coffee de R$ 30, fala metade em inglês corporativo ("vamos fazer um touchpoint") e perdeu todo o salário em mineradora de Bitcoin falida.*

### Líder da Terceira Via {img=militantes/lider-da-terceira-via.jpg d=10}

+1 Aliados

**Projeto de 100 Páginas:** no Segundo Turno, se for derrotado, seu apoio dá +2 em vez de +1

*Tem a simpatia de 3 colunistas de jornal e da própria mãe, mas insiste que o Brasil está ansioso pelo seu projeto moderado de 100 páginas.*

### Isentão {img=militantes/isentao.jpg d=11}

+1 Comunicação

**Os Dois Lados:** pode dar Impulso a qualquer Hipotético, de qualquer lado, e cobrar 1d6 de Orçamento por isso

*Diz que "os dois lados são iguais" para não arrumar briga no almoço de família, mas vota nulo e reclama do resultado nos 4 anos seguintes.*

### Carimbador de Documentos {img=militantes/carimbador-de-documentos.jpg d=12}

+1 Estratégia

**Falta uma Via:** Reação, {$2}. Atrasa o Poder de um rival até o próximo turno dele

*Exige firma reconhecida em três vias autenticadas para liberar uma certidão que só serve para pedir outra certidão.*
:::


# Extrema-Direita: Militantes do Zap & Cruzados {#zap cor=azul}

Acreditam que o comunismo chega amanhã às 6h, e que só o áudio de 14 minutos do primo pode impedir.

- **Traço · Corrente do Zap:** uma vez por semana, você dá Impulso a outro Militante do Zap sem precisar de teste. Encaminhado com frequência.
- **Vício · Print Antigo:** Retórica contra você ganha +1. A internet nunca esquece aquele áudio.
- **Base, Sul:** 2 Territórios no Sul. Onde o churrasco é sagrado, a cuia é ideológica e o grupo da família tem 400 membros.

:::backgrounds
### Neoconservador {img=militantes/neoconservador.jpg d=1}

+1 Militância

**Histórico Apagado:** uma vez por partida, anula uma Perseguição.

*Defende a moral e os bons costumes na internet, mas tem duas famílias secretas e esconde o histórico do navegador a sete chaves.*

### Tio do Zap {img=militantes/tio-do-zap.jpg d=2}

+1 Manipulação

**Encaminhado com Frequência:** uma Fake News bem-sucedida também dá Abalo em um segundo Hipotético da mesma região

*Repassa vídeos com voz robótica afirmando que "o comunismo assumirá amanhã às 6h" e manda "Bom Dia com Jesus" com imagem piscante de flor.*

### Rambo do Instagram {img=militantes/rambo-do-instagram.jpg d=3}

+1 Popularidade

**Me Ajuda com um PIX:** Arrecadar usa Popularidade em vez de Estratégia a mais

*Posta vídeo fazendo treino tático com música de filme de ação, usa óculos escuros até dentro de casa e vive pedindo PIX para campanha eleitoral.*

### General do Golpe Hipotético {img=militantes/general-do-golpe-hipotetico.jpg d=4}

+1 Estratégia

**Ameaça de Quinta-Feira:** uma vez por partida, todos os rivais testam Foro Privilegiado contra CD 15 ou sofrem Abalo em Estratégia; depois você recebe 1 Processo

*Especialista em logística de guerra, ameaça golpe de Estado na quinta-feira e pede aposentadoria integral na sexta.*

### Salvador do Dízimo em 12x {img=militantes/salvador-do-dizimo-em-12x.jpg d=5}

+1 Manipulação

**Dízimo Semanal:** recupera {$1} de Orçamento no início de cada semana

*Promete a chave do céu e prosperidade financeira em troca do seu carnê de pagamento mensal na igreja do bairro.*

### Capitalista Malvadão {img=militantes/capitalista-malvadao.jpg d=6}

+1 Aliados

**Gerador de Riqueza da Nação:** Poderes Permanentes custam {$2} a menos

*Trata mal os funcionários, se considera o "Gerador de Riqueza da Nação" e reclama que a CLT impede ele de ser o Jeff Bezos brasileiro.*

### Mago do Mindset Quântico {img=militantes/mago-do-mindset-quantico.jpg d=7}

+1 Comunicação

**Acordei às 4h57:** vantagem em todas as rolagens de iniciativa

*Ensina como ficar milionário acordando às 4h57 da manhã, enquanto deve o aluguel do estúdio onde grava os vídeos de autoajuda.*

### Barão do Agro-Pop {img=militantes/barao-do-agro-pop.jpg d=8}

+1 Aliados

**O Agro é Tudo:** vantagem para conquistar ou Ocupar Territórios no Centro-Oeste

*Anda de picape importada na cidade, ouve sertanejo universitário no talo e reclama da seca de dentro do escritório com ar-condicionado no 17°C.*

### Gamer do Ancapistão {img=militantes/gamer-do-ancapistao.jpg d=9}

+1 Popularidade

**Imposto É Roubo:** imune a Multa; se rolar Multa, a Suprema Corte rola outra Punição

*Acredita sinceramente que estradas seriam construídas por voluntários no capitalismo puro, mas pede para a mãe lavar suas cuecas.*

### Protetor da Propriedade Privada {img=militantes/protetor-da-propriedade-privada.jpg d=10}

+1 Estratégia

**Legítima Defesa:** Reação. Quando sofre Ocupação, role Estratégia Resistido; se vencer, a Ocupação é anulada

*Gastou R$ 40 mil em fuzil e registro de CAC para defender a casa, mas entra em pânico se o cachorro do vizinho latir um pouco mais alto.*

### Patriota do Pneu {img=militantes/patriota-do-pneu.jpg d=11}

+1 Militância

**Acampamento:** Ocupações contra Territórios seus na região onde você está têm desvantagem

*Usa a bandeira do Brasil como capa de super-herói, canta o hino nacional para um pneu de caminhão e chora vendo a foto da Estátua da Liberdade.*

### Nobre Sem Castelo {img=militantes/nobre-sem-castelo.jpg d=12}

+1 Comunicação

**Pretendente ao Trono:** vantagem no Embate da eleição indireta depois de um Impeachment

*Usa terno no calor de 40°C do Rio de Janeiro, trata descendentes da família real como divindades e sonha com a volta de um império que nunca viu.*
:::

`
}

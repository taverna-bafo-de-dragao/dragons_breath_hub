export default {
  id: 'aptidoes',
  num: 4,
  title: 'Aptidões e Talentos',
  short: 'Aptidões',
  subtitle: 'O que o sobrevivente fazia por gosto antes do colapso, e os Talentos que ele desenvolve depois.',
  md: String.raw`
## Como funcionam

No 1º Nível, cada sobrevivente escolhe 1 Aptidão Inicial: o que ele fazia por gosto antes do colapso. Ela concede um benefício, proficiências e o equipamento listado.

- **Pontos de Aptidão (2º, 6º, 7º e 10º Nível):** cada ponto compra 1 Aptidão desta lista. Toda Aptidão dá pelo menos 1 perícia, o equipamento listado e 1 Vantagem (o Benefício).
- **Perícia repetida:** se a Aptidão der uma perícia que o sobrevivente já tem, ele escolhe outra perícia ligada ao mesmo Atributo.
- **Vantagem:** a Vantagem de cada Aptidão vale só para a situação descrita, não para todos os testes da perícia.

:::nota Origem do texto
Adaptação feita a partir dos Hobbies do Player's Guide to D&Z (Beta v4.1): perícias, categorias de armas, itens e medidas trocados pelos termos da Desolação (Briga, Armas Brancas, Artesanato, Marcas, metros). As proficiências em ferramentas foram retiradas, porque a Desolação resolve itens por perícia (ex.: Kit Médico usa Medicina).
:::

## Combate

:::cards
### Arco e Flecha
*Caça silenciosa, para comer ou para derrubar infectados sem chamar a horda.*

- **Benefício:** +1 na margem de ameaça com arcos (crítico com 19 ou 20).
- **Perícias:** Artesanato.
- **Armas:** Arcos e Bestas.
- **Equipamento:** arco composto e aljava com 10 flechas.

### Luta
*Boxe, muay thai, jiu-jitsu ou qualquer arte marcial: o último recurso quando não sobra arma nenhuma.*

- **Benefício:** +1 na margem de ameaça com ataques desarmados. Socos e chutes causam **1d4** + FOR.
- **Perícias:** Atletismo e Briga.
- **Armas:** Armas Improvisadas.
- **Equipamento:** tênis de corrida e soco inglês (**1d4**).

### Esgrima
*Lâminas longas são difíceis de usar, mas você treinou para isso.*

- **Benefício:** +1 na margem de ameaça com Lâminas Pesadas.
- **Perícias:** Armas Brancas.
- **Armas:** Lâminas Pesadas.
- **Equipamento:** katana.

### Esportes
*A competição fez de você o melhor que podia ser, e qualquer taco vira arma.*

- **Benefício:** proficiência em armas não convencionais, como tacos, canos e tábuas.
- **Perícias:** Atletismo e Armas Brancas.
- **Armas:** Bastões Leves, Bastões Pesados e Armas Improvisadas.
- **Equipamento:** tênis de corrida e (a) taco de beisebol ou (b) taco de hóquei.

### Caça com Arma de Fogo
*Antes do colapso era caça esportiva. Agora a caça nunca acaba.*

- **Benefício:** Vantagem em testes para caçar e rastrear animais e criaturas.
- **Perícias:** Natureza e Armas de Fogo.
- **Armas:** Fuzil de Atirador e Rifle de Precisão.
- **Equipamento:** Rifle de Caça (**3d4**), 12 munições .22 LR e bússola.
:::

## Natureza e Sobrevivência

:::cards
### Acampamento Selvagem
*Viver no mato com o que a natureza oferece, principalmente erguer abrigo.*

- **Benefício:** Vantagem em testes para construir um abrigo improvisado.
- **Perícias:** Natureza, Sobrevivência e Engenharia.
- **Armas:** Armas Improvisadas, Lâminas Leves e Ferramentas Leves.
- **Equipamento:** machadinha, canivete multiuso e pederneira.

### Coleta
*Você sabe quais plantas e fungos alimentam e quais matam.*

- **Benefício:** Vantagem em testes para coletar alimento. Em caso de dúvida, gasta 10 minutos consultando o guia de plantas para identificar uma planta ou fungo.
- **Perícias:** Natureza e Medicina.
- **Armas:** Lâminas Leves.
- **Equipamento:** guia de plantas, saco de pano para coleta e canivete.

### Pesca
*Paciência e técnica para tirar comida de qualquer rio ou represa.*

- **Benefício:** Vantagem em testes de pesca.
- **Perícias:** Natureza e Sobrevivência.
- **Equipamento:** vara de pesca e caixa de pesca com **90 m** de linha e iscas artificiais.

### Armadilhas
*Um saber raro que agora rende comida e protege o acampamento.*

- **Benefício:** com 1 Ação, monta uma armadilha de caça; com outra Ação, um laço. Nunca esquece onde estão suas armadilhas, mesmo escondidas. Para laços e fossos, 1 vez por hora rola **1d20** + Engenharia na tabela de capturas para ver se pegou algo.
- **Perícias:** Sobrevivência, Engenharia e Furtividade.
- **Armas:** Lâminas Leves.
- **Equipamento:** armadilha de caça, canivete multiuso, **1,5 m** de arame de aço e pá.

### Mateiro
*Você come o que se mexe debaixo da pedra e aguenta o que mataria os outros.*

- **Benefício:** Vantagem em Testes de Resistência de Constituição contra Fome, Sede e Intoxicação Alimentar (não contra Infecção) e em testes de Sobrevivência.
- **Perícias:** Natureza e Sobrevivência.
- **Armas:** Armas Improvisadas, Lâminas Leves e Ferramentas Leves.
- **Equipamento:** filtro de água portátil, machadinha de sobrevivência e **6 m** de corda de náilon.

### Pirotecnia
*Por algum motivo, o fogo sempre te fascinou, e você sabe dominá-lo.*

- **Benefício:** Vantagem em testes para acender, controlar e apagar fogo.
- **Perícias:** Natureza e Sobrevivência.
- **Equipamento:** pederneira e isqueiro (50 usos).
:::

## Ofício

:::cards
### Cozinha
*Parece simples, mas cozinhar direito a carne que o grupo trouxe evita que alguém passe mal.*

- **Benefício:** Vantagem em testes de Culinária.
- **Perícias:** Culinária.
- **Armas:** Lâminas Leves.
- **Equipamento:** jogo com 4 facas de cozinha e garrafa térmica com 2 canecas de metal e um garfo-colher.

### Costura
*Cosplay, alfaiataria ou conserto de roupa: hoje isso vira proteção improvisada.*

- **Benefício:** Vantagem em testes para fabricar ou melhorar roupas e proteções.
- **Perícias:** Engenharia e Artesanato.
- **Armas:** Lâminas Leves.
- **Equipamento:** fita silver tape, kit de costura, tesoura e **1 m** de tecido.

### Artesanato Improvisado
*Você transforma sucata em lança, faca ou arco.*

- **Benefício:** Vantagem em testes para fabricar armas e ferramentas básicas. Fabrica o dobro de itens nas receitas de fabricação.
- **Perícias:** Artesanato e Natureza.
- **Armas:** Armas Modificadas, Armas Improvisadas e Arcos.
- **Equipamento:** canivete, machadinha, **3 m** de corda de náilon e 1 rolo de silver tape.

### Primeiros Socorros
*Você sempre gostou de ajudar, e estudou para isso.*

- **Benefício:** Vantagem em testes de Medicina para estabilizar uma criatura ou estancar Sangramento.
- **Perícias:** Medicina.
- **Armas:** Lâminas Leves.
- **Equipamento:** Kit de Primeiros Socorros e 1 Atadura.

### Arte
*Desenho, pintura, música ou fotografia: você ama o que faz.*

- **Benefício:** Vantagem em testes ligados à sua arte.
- **Perícias:** escolha 1 entre Atuação, Prestidigitação, Tecnologia e Engenharia.
- **Equipamento:** (a) um instrumento musical, (b) material de arte ou (c) câmera com carregador.
:::

## Mobilidade

:::cards
### Direção
*Kart, rali, track day ou só muita estrada: ao volante você é outra pessoa.*

- **Benefício:** Vantagem em testes de direção. Seu veículo não sofre metade do dano quando você atropela algo com ele.
- **Perícias:** Prestidigitação, Tecnologia e Engenharia.
- **Equipamento:** (a) ferramentas de mecânico ou (b) luvas e capacete de piloto, e uma moto com tanque cheio.

### Equitação
*Você ama animais, principalmente cavalos, e sabe montá-los.*

- **Benefício:** Vantagem em testes de Adestramento com cavalos.
- **Perícias:** Adestramento, Acrobacias e Natureza.
- **Equipamento:** cavalo com arreios.

### Mergulho
*Você se sente tão à vontade na água quanto em terra.*

- **Benefício:** Vantagem em testes feitos enquanto nada.
- **Perícias:** Acrobacias e Atletismo.
- **Equipamento:** roupa de neoprene, nadadeiras, cilindro de oxigênio com máscara de mergulho e arpão de pesca.

### Parkour
*Ir do ponto A ao ponto B pelo caminho mais rápido, por cima de qualquer obstáculo.*

- **Benefício:** Vantagem em testes para correr, saltar, escalar e fazer acrobacias.
- **Perícias:** Acrobacias e Atletismo.
- **Equipamento:** tênis de corrida, moletom com capuz e bandana.
:::

## Submundo e Convívio

:::cards
### Vício
*Antes era um "problema" para a família. Depois que tudo foi para o buraco, quem se importa?*

- **Benefício:** na criação, escolha Cigarro, Entorpecentes ou Doces. Uma vez por Descanso, ao consumir o escolhido, ganha +**3 m** de Deslocamento e **1d8** PV temporários por 1 hora. Ao fim, faz um Teste de Resistência de Constituição CD 10; se falhar, ganha 1 nível de Exaustão.
- **Abstinência:** se passar 7 dias sem usar este benefício, ganha 1 nível de Exaustão (máximo de 4 por abstinência).
- **Perícias:** escolha 1 entre Medicina e Intimidação.
- **Equipamento:** (a) 2 doses de entorpecente, (b) 2 maços de cigarro ou (c) 2 pacotes de doces.

### Furto
*Você é leve, rápido e silencioso.*

- **Benefício:** Vantagem em testes para se esgueirar ou roubar.
- **Perícias:** Acrobacias, Prestidigitação e Furtividade.
- **Armas:** Lâminas Leves.
- **Equipamento:** pé de cabra, 1 gazua e luvas de borracha.

### Animador
*Mesmo no pior momento, você arranca um sorriso de alguém.*

- **Benefício:** Vantagem em testes de Atuação. Em ambiente tranquilo (como ao redor de uma fogueira), tocar ou se apresentar faz você e os aliados que assistirem recuperarem 1 ponto de Sanidade, 1 vez por Descanso Longo.
- **Perícias:** Atuação e Acrobacias.
- **Equipamento:** (a) um instrumento musical, (b) um kit de mágica, como um baralho, ou (c) um livro de histórias, poemas ou piadas; e um chapéu à escolha.
:::

## Talentos

Nos Níveis 4, 8 e 9, o Ponto de Melhoria dá +2 num atributo (ou +1 em dois, até 20) ou 1 Talento. Cada Talento só pode ser escolhido uma vez.

{tabela filtro}
| Talento | Efeito |
|---|---|
| **Alerta** | +5 na Iniciativa, e você não pode ser surpreendido enquanto estiver consciente. |
| **Atirador de Precisão** | Atacar no alcance longo não dá Desvantagem, e seus ataques à distância ignoram meia cobertura. |
| **Braço de Ferro** | +1 em Força. Sua Capacidade de Carga aumenta em 50%. |
| **Bruto de Rua** | +1 em Força ou Constituição. Seus golpes desarmados causam **1d4**, e, ao acertar um, você pode agarrar o alvo com uma **Ação Bônus**. |
| **Caçador de Infectados** | O Ataque Direcionado à cabeça de um Infectado tem −2 na Jogada de Ataque em vez de Desvantagem. |
| **Coração Forte** | +1 em Constituição. +2 Pontos de Sangue máximos e Vantagem nos testes contra Choque Hipovolêmico. |
| **Durão** | Seus PV máximos aumentam em 2 por Nível, contando os anteriores. |
| **Jejum** | A Fome e Sede só começa depois de 48 horas sem comida ou água. |
| **Mão Firme** | Itens médicos que você usa **Recuperam** + seu Nível em PV, e você usa Kits de Primeiros Socorros com uma **Ação Bônus**. |
| **Mente de Aço** | +1 em Sabedoria. Seus Pontos de Sanidade máximos aumentam em 2, mesmo acima de 12. |
| **Mobilidade** | +**3 m** de **Deslocamento**. Quem você atacou corpo a corpo neste turno não pode fazer Ataque de Oportunidade contra você. |
| **Negociante** | +1 em Carisma. Vantagem em Persuasão ao comprar ou vender, e os preços ficam 10% melhores para você. |
| **Perito** | Proficiência em 3 perícias à sua escolha. |
| **Recarga Rápida** | Recarregar uma arma de fogo custa uma **Ação Bônus**. Proficiência em 1 categoria de arma de fogo. |
| **Resiliente** | +1 num atributo e proficiência no Teste de Resistência dele. |
| **Sangue-Frio** | Vantagem em Testes de Resistência de Sabedoria contra medo e cenas de horror. |
| **Saqueador** | Ao vasculhar um local, você encontra 1 item extra, e tem Vantagem em Investigação para achar esconderijos. |
| **Silencioso** | O Ruído de cada ação sua diminui em 1 (mínimo 0), e você tem Vantagem em Furtividade na penumbra. |
| **Sortudo** | 3 pontos de sorte por **Descanso Longo**: gaste 1 para rolar um d20 extra num teste seu e escolher o resultado. |
| **Treino com Armas** | +1 em Força ou Destreza. Proficiência em 2 categorias de armas brancas ou arcos. |
`
}

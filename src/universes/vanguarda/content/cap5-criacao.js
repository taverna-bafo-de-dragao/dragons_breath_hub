export default {
  id: 'criacao',
  num: 5,
  title: 'Criação, Antecedentes e Talentos',
  short: 'Criação',
  subtitle: 'Do conceito à ficha pronta.',
  md: String.raw`
## Criando um herói

Siga os passos na ordem. Tenha à mão os Capítulos 2 ([Origens](#/origens)), 3 ([Arquétipos](#/arquetipos)), 4 ([Poderes](#/poderes)) e 6 ([Equipamento](#/equipamento)).

:::passos
1. **Conceito.** Em uma frase: quem é o herói e por que ele luta? "Uma engenheira que transformou a armadura do pai num traje de combate." "Um mutante com fúria incontrolável que protege o bairro onde cresceu."
2. **Origem e Linhagem.** Escolha de onde vêm os poderes (Humanos, Parahumanos, Mutantes ou Visitantes) e a Linhagem. Anote os traços.
3. **Arquétipo e Especialização.** Escolha o caminho de heroísmo. Anote os Treinamentos do Arquétipo, as demais proficiências, os Pontos de Vida e as características de 1º nível. A Especialização é escolhida no nível indicado pelo Arquétipo (em geral, o 3º).
4. **Parâmetros.** Gere os seis valores (veja abaixo), distribua-os e aplique o aumento da Linhagem.
5. **Antecedente.** Escolha o que o herói fazia antes de vestir a máscara.
6. **Poderes.** Se o Arquétipo usa poderes, escolha Técnicas e poderes de Nível de Poder 1 da lista completa do Capítulo 4.
7. **Valores derivados.** Calcule PV, Classe de Armadura (CA), Iniciativa, CD de Poder e ataques. Anote também as Cargas Heroicas: 5 + metade do nível (5 no 1º nível).
8. **Créditos e equipamento.** Gaste os 300 cr iniciais no Capítulo 6.
9. **Identidade.** Nome heroico, identidade civil (secreta ou pública), aparência, uniforme, motivação e um código pessoal.
:::

### Gerando Parâmetros

Escolha um método com o Mestre. Todos os jogadores da mesa usam o mesmo.

- **Arranjo padrão.** Distribua 15, 14, 13, 12, 10 e 8 entre os seis Parâmetros.
- **Compra de pontos.** Todos os Parâmetros começam em 8. Gaste 27 pontos conforme a tabela; nenhum valor passa de 15 antes do aumento da Linhagem.
- **Rolagem.** Role 4d6 seis vezes, descarte o menor dado de cada rolagem e distribua os totais.

| Valor | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|
| Custo | 0 | 1 | 2 | 3 | 4 | 5 | 7 | 9 |

:::widget parametros
:::

### Valores derivados

| Valor | Cálculo no 1º nível |
|---|---|
| **Pontos de Vida** | 3 × o máximo da Matriz de Vitalidade do Arquétipo + modificador de Resistência |
| **PV por nível seguinte** | máximo da Matriz de Vitalidade + modificador de Resistência |
| **Matrizes de Vitalidade** | 1 por nível, do tipo do Arquétipo (gastas nas Pausas) |
| **Classe de Armadura (CA)** | 10 + modificador de Reflexos, ou o valor da armadura (Capítulo 6) |
| **Iniciativa** | modificador de Reflexos |
| **Deslocamento** | 9 m (mais Deslocamentos especiais da Linhagem) |
| **Bônus de Proficiência** | +2 |
| **CD de Poder** | 8 + Bônus de Proficiência + modificador do Parâmetro de poder |
| **Jogada de Ataque de Poder** | Bônus de Proficiência + modificador do Parâmetro de poder |
| **Percepção passiva** | 10 + modificador de Espírito (+ Bônus de Proficiência, se for proficiente em Percepção) |

*Exemplo. Um herói com Matriz de Vitalidade d10 e Resistência 14 (+2) começa com 3 × 10 + 2 = 32 PV e ganha 10 + 2 = 12 PV a cada nível.*

:::widget pv
:::

### Avanço

O herói sobe de nível por marcos (o Mestre avisa ao fim de um arco importante) ou por experiência (XP dado por desafios vencidos). Ao subir de nível, ele ganha os PV e as características do novo nível do Arquétipo e da Especialização, incluindo as Evoluções.

| Nível | XP | Nível | XP |
|---|---|---|---|
| 1 | 0 | 11 | 85.000 |
| 2 | 300 | 12 | 100.000 |
| 3 | 900 | 13 | 120.000 |
| 4 | 2.700 | 14 | 140.000 |
| 5 | 6.500 | 15 | 165.000 |
| 6 | 14.000 | 16 | 195.000 |
| 7 | 23.000 | 17 | 225.000 |
| 8 | 34.000 | 18 | 265.000 |
| 9 | 48.000 | 19 | 305.000 |
| 10 | 64.000 | 20 | 355.000 |

:::widget xp
:::

**Níveis de jogo.** Do 1º ao 4º nível, os heróis protegem o bairro. Do 5º ao 10º, a cidade. Do 11º ao 16º, o país e o mundo. Do 17º ao 20º, a realidade.

### Identidade heroica

- **Nome heroico.** O nome que a imprensa e os vilões usam.
- **Identidade civil.** Secreta (com tudo que isso protege e arrisca) ou pública (com a fama e o alvo nas costas).
- **Motivação.** Por que arriscar a vida? Vingança, dever, culpa, fé, curiosidade, redenção.
- **Código.** A linha que o herói não cruza. Nunca matar, nunca mentir para a equipe, nunca abandonar um civil.
- **Vínculos.** Duas pessoas importantes fora do uniforme: um parente, um mentor, um rival, um amor.

## Antecedentes

O Antecedente é a vida antes dos poderes ou da máscara. Cada um dá duas perícias, uma ferramenta, um idioma ou o Treinamento Veículos e uma característica narrativa que abre portas na história. Se nenhum servir, monte o seu com o Mestre: duas perícias, uma ferramenta, idioma ou o Treinamento Veículos e uma característica equivalente.

{tabela filtro}
| Antecedente | Perícias | Ferramenta, idioma ou Treinamento | Característica |
|---|---|---|---|
| Agente do Governo | Intuição, Investigação | Kit de disfarce | Credencial |
| Atleta | Atletismo, Acrobacia | Treinamento Veículos | Ídolo do Esporte |
| Celebridade | Atuação, Persuasão | Instrumento musical | Rosto Conhecido |
| Cientista | Ciências, Investigação | Kit de laboratório | Acesso a Laboratório |
| Criminoso Regenerado | Enganação, Furtividade | Kit de invasão | Contatos no Submundo |
| Detetive Particular | Investigação, Percepção | Kit de falsificação | Rede de Informantes |
| Estudante | História, Ciências | Um idioma | Biblioteca e Campus |
| Fiel | Religião, Intuição | Um idioma | Abrigo da Comunidade |
| Hacker | Tecnologia, Investigação | Kit de eletrônica | Porta dos Fundos |
| Herdeiro | História, Persuasão | Treinamento Veículos | Fortuna da Família |
| Jornalista | Investigação, Persuasão | Kit de falsificação | Credencial de Imprensa |
| Médico | Medicina, Intuição | Kit de primeiros socorros | Juramento Médico |
| Militar | Atletismo, Intimidação | Treinamento Veículos | Patente |
| Policial | Intuição, Percepção | Kit de investigação forense | Distintivo |
| Sobrevivente das Ruas | Furtividade, Sobrevivência | Kit de disfarce | Conhece a Cidade |
| Trabalhador | Atletismo, Tecnologia | Kit de ofício | Mãos à Obra |

### Características dos Antecedentes

:::grid
- **Credencial ({ch 1}).** O herói ainda tem um contato dentro da agência. Consegue uma informação classificada ou acesso a um local restrito, desde que não comprometa o contato.
- **Ídolo do Esporte.** Fãs o reconhecem e ajudam: hospedagem, carona, um favor pequeno. Academias e clubes abrem as portas.
- **Rosto Conhecido.** Consegue reuniões com gente importante e espaço na mídia. Esconder-se em público é mais difícil.
- **Acesso a Laboratório.** Tem acesso a uma universidade, empresa ou instituto com equipamento e colegas que analisam amostras e dados em 1d4 dias.
- **Contatos no Submundo.** Sabe onde vender, comprar e ouvir boatos. Encontra um receptador, informante ou fornecedor ilegal em qualquer cidade grande.
- **Rede de Informantes.** Em cada bairro que conhece, tem alguém que vê e ouve tudo. Descobre onde alguém mora ou trabalha em 1 dia.
- **Biblioteca e Campus.** Encontra quem saiba sobre quase qualquer assunto acadêmico, ou sabe onde procurar a resposta.
- **Abrigo da Comunidade.** A comunidade de fé dá abrigo, comida e cuidado ao herói e aos aliados, e guarda segredos.
- **Porta dos Fundos.** Com 1 hora e uma conexão, entra em sistemas comuns (câmeras, cadastros, redes de empresas pequenas). Sistemas protegidos exigem testes com kit de eletrônica.
- **Fortuna da Família.** Recebe +200 cr na criação e mantém um estilo de vida confortável sem custo. Portas da alta sociedade se abrem, e ela cobra o seu preço.
- **Credencial de Imprensa.** Entra em entrevistas coletivas e cenas isoladas como jornalista. Pessoas comuns falam com ele com mais facilidade.
- **Juramento Médico.** Hospitais e clínicas o atendem como colega. Consegue remédios, leitos e prontuários com facilidade.
- **Patente.** Militares em serviço reconhecem a patente dele. Consegue apoio logístico simples e acesso a instalações militares.
- **Distintivo.** Ainda tem amigos na polícia: acessa boletins de ocorrência, cenas de crime e fichas criminais, desde que não pise em calos.
- **Conhece a Cidade.** Encontra comida, abrigo e esconderijos sem custo, e se move pela cidade com o dobro da velocidade de quem não conhece os atalhos.
- **Mãos à Obra.** Trabalhadores do mesmo ofício o ajudam com ferramentas, transporte e abrigo simples. Consegue consertar e improvisar sem oficina.
:::

## Talentos

Talentos são treinos e dons especiais. O herói ganha um talento quando uma regra diz (como algumas Linhagens) e pode escolher um talento no lugar de uma Evolução do Arquétipo. Cada talento só pode ser escolhido uma vez, salvo indicação. Alguns têm pré-requisito. Talentos marcados com um custo (por exemplo, {ch 1}) são Características de Carga Heroica ([Capítulo 1](#/regras/cargas-heroicas)): para usá-los, o herói gasta esse número de Cargas Heroicas, sem Teste de Sobrecarga.

:::grid
- **Agarrador Nato.** Vantagem em ataques contra uma criatura que o herói esteja agarrando. Pode usar uma Ação Rápida para tentar agarrar ou empurrar.
- **Alerta.** +5 na Iniciativa. Não pode ser surpreendido enquanto estiver consciente. Criaturas escondidas não ganham Vantagem em ataques contra ele.
- **Aprendiz de Poderes.** Aprende duas Técnicas e um poder de Nível de Poder 1 à escolha. Escolhe o Parâmetro de poder (Lógica, Espírito ou Magnetismo). Pode ativar esse poder à vontade (Sobrecarga normal).
- **Armadura Treinada.** Ganha o Treinamento Blindagem Leve ou, se já o tiver, Blindagem Pesada. +1 em Potência ou Reflexos.
- **Atirador de Elite.** Ataques à distância com armas ignoram meia cobertura e três quartos de cobertura, e atacar no alcance longo não dá Desvantagem. Antes de atacar com uma arma à distância cujo Treinamento tenha, pode aceitar −5 no ataque para causar +10 de dano.
- **Brigão de Rua.** +1 em Potência ou Resistência. Golpes desarmados causam 1d4 + Potência. Usa armas improvisadas como se tivesse o Treinamento delas. Ao acertar um golpe desarmado ou com arma improvisada, pode usar a Ação Rápida para tentar agarrar o alvo.
- **Combatente Montado.** Vantagem em Jogadas de Ataque Corpo a Corpo contra criaturas a pé menores que a montaria. Pode fazer com que ataques contra a montaria mirem o herói. A montaria não sofre dano quando passa num Teste de Integridade (Reflexos) que reduziria o dano à metade.
- **Conjurador de Guerra.** *Pré-requisito: usar poderes.* Vantagem em testes de Concentração. Pode ativar poderes mesmo com as mãos ocupadas. Quando puder fazer um Contra-ataque, pode ativar um poder de 1 Ação que mire só a criatura, em vez de atacar.
- **Defensor.** +1 na CA quando estiver usando um escudo. Com a Reação, dá Desvantagem a um ataque contra um aliado a até 1,5 m.
- **Duro de Matar.** O máximo de PV aumenta em 2 por nível (e em 2 a cada nível que ganhar). Ao recuperar PV com Matrizes de Vitalidade, o mínimo por dado é o dobro do modificador de Resistência (mínimo 2).
- **Especialista em Perícias.** +1 em um Parâmetro. Proficiência em três perícias ou ferramentas. Escolhe uma perícia em que é proficiente e dobra o Bônus de Proficiência nela.
- **Esquiva Ágil.** +1 em Reflexos. Quando uma Jogada de Ataque Corpo a Corpo erra o herói, ele pode se mover 1,5 m sem provocar Contra-ataques, como Reação.
- **Investigador.** +1 em Lógica ou Espírito. +5 na Percepção passiva e na Investigação passiva. Lê lábios de quem entenda a mesma língua.
- **Líder Nato ({ch 1}).** *Pré-requisito: Magnetismo 13.* Com 10 minutos de discurso, até seis aliados (inclusive o herói) ganham PV temporários iguais ao nível do herói + modificador de Magnetismo.
- **Mestre em Armas.** +1 em Potência ou Reflexos. Ganha um Treinamento de armas à escolha (Combate Corpo a Corpo, Armas de Fogo ou Armamento Pesado). Com uma arma de propriedade Pesada, ao fazer um acerto crítico ou reduzir uma criatura a 0 PV, pode fazer uma Jogada de Ataque Corpo a Corpo como Ação Rápida.
- **Mobilidade.** +3 m de Deslocamento. O Disparar ignora terreno difícil. Quem o herói atacar corpo a corpo não pode fazer Contra-ataques contra ele neste turno.
- **Observador de Poderes.** *Pré-requisito: usar poderes.* Com a Reação, identifica o poder que alguém a até 18 m está ativando. Vantagem em Testes de Integridade contra poderes que o herói conheça.
- **Poliglota.** +1 em Lógica. Aprende três idiomas. Pode criar códigos escritos que só quem ele ensina consegue ler.
- **Resiliente.** +1 num Parâmetro. Ganha proficiência em Integridade desse Parâmetro.
- **Sentinela.** Quando acerta um Contra-ataque, o Deslocamento do alvo cai a 0 até o fim do turno. Pode fazer Contra-ataques mesmo contra quem usou Recuar. Quando uma criatura a até 1,5 m ataca um aliado, o herói pode usar a Reação para atacá-la.
- **Sortudo ({ch 1}).** Escolha um efeito: rola um d20 extra num ataque, Teste de Parâmetro ou Teste de Integridade (antes de o resultado ser anunciado) e escolhe qual usar; ou força um atacante a rolar de novo.
- **Treino Atlético.** +1 em Potência ou Reflexos. Levantar-se custa só 1,5 m. Escalar não custa Deslocamento extra. Salta com só 1,5 m de corrida.
- **Velocista ({ch 1}).** +3 m de Deslocamento (sempre ativo). Pode usar Disparar como Ação Rápida; só isso custa a Carga Heroica.
- **Vigor ({ch 1}).** +1 em Resistência. Vantagem em Testes de Integridade contra Exaustão causada por esforço, fome e sede (sempre ativo). Ao fim de uma Pausa, reduz a Exaustão em 1 nível; só isso custa a Carga Heroica.
:::
`
};

export default {
  id: 'poderes',
  num: 4,
  title: 'Poderes',
  subtitle: 'A lista completa de poderes, das Técnicas ao Nível 9, com fichas completas, e o Poder Proibido (Φ).',
  md: String.raw`
# Lista de poderes {#lista}

:::poderes
:::

# Como ler este capítulo {#como-ler}

## Como ler este capítulo

Todo poder do jogo está aqui, numa única lista aberta a qualquer usuário de poderes: não há listas por Arquétipo. Os poderes estão organizados por Nível de Poder, das Técnicas ao Nível 9, e em ordem alfabética dentro de cada nível. Cada poder tem uma ficha completa.

### A ficha de poder

- **Linha de identificação.** Nível de Poder (número, letra e símbolo), categoria e marcadores.
- **Tempo.** Ação, Ação Rápida, Reação ou minutos. Τ indica que o poder pode ser ativado como ritual.
- **Alcance.** Distância até o alvo ou ponto de origem. "Pessoal" afeta só o herói ou parte dele.
- **Duração.** Κ indica Concentração.
- **Área (Θ).** Forma e tamanho da área afetada, quando houver.
- **Integridade ou ataque.** O Teste de Integridade que o alvo faz contra a CD de Poder, com o Parâmetro indicado, ou o tipo de Jogada de Ataque de Poder.
- **Dano.** O dano básico. Em poderes de área, o total rolado é o Σ do poder (veja abaixo).
- **Efeito.** A regra completa.
- **Em Níveis de Poder maiores.** O que melhora para cada Nível de Poder acima do base em que o poder for ativado. Ν indica que a melhora acrescenta alvos.

## O alfabeto do poder

As letras gregas são o vocabulário do Projeto: Vanguarda. Elas não substituem os termos das regras: compõem a descrição, aparecem nas fichas e dão nome ao jargão dos heróis. As maiúsculas nomeiam poderes e mecânicas; as minúsculas são números do herói, como CA.

**Níveis de Poder.** Cada nível tem um número, que é o que as regras usam, e uma letra com seu símbolo.

| Nível de Poder | Letra | Símbolo | CD de Sobrecarga |
|---|---|---|---|
| Técnica (0) | Ômicron | Ο | — |
| 1 | Zeta | Ζ | 10 |
| 2 | Épsilon | Ε | 10 |
| 3 | Iota | Ι | 12 |
| 4 | Delta | Δ | 12 |
| 5 | Gama | Γ | 14 |
| 6 | Beta | Β | 14 |
| 7 | Alfa | Α | 16 |
| 8 | Lambda | Λ | 16 |
| 9 | Ômega | Ω | 18 |
| 10 · Apoteose | Fi | Φ | 18 |

**Mecânicas básicas.**

| Símbolo | Letra | Termo | O que representa |
|---|---|---|---|
| Ο | Ômicron | Técnicas | Poderes menores, à vontade e sem Sobrecarga. Os mais simples que existem. |
| Σ | Sigma | Somatório | O total de dano de um poder: a soma de todos os dados rolados mais os modificadores. Um poder de área rola o Σ uma vez e aplica o mesmo total a todos os alvos. Também nomeia bônus que combinam Parâmetros. |
| Κ | Capa | Concentração | A estabilidade do herói para manter um poder ativo enquanto sofre dano ([Capítulo 1](#/regras/concentracao)). |

**Alvos e modificadores.**

| Símbolo | Letra | Termo | O que representa |
|---|---|---|---|
| Θ | Teta | Área | Poderes de área: cones, esferas, cubos, linhas, cilindros, muralhas e auras. |
| Μ | Mu | Metapoder | Modificações na estrutura de um poder, como dobrar o alcance ou estender a duração ([Controlador de Energia](#/arquetipos/controlador-de-energia), Capítulo 3). |
| Ν | Nu | Alvos múltiplos | Poderes que, ativados num Nível de Poder maior, afetam mais criaturas. |

**Natureza do poder.**

| Símbolo | Letra | Termo | O que representa |
|---|---|---|---|
| Χ | Qui | Custo | Materiais consumidos ao ativar um poder. Nenhum poder deste livro usa Χ, porque poderes não têm componentes; o termo fica reservado para rituais e artefatos que o Mestre criar. |
| Ψ | Psi | Psíquico | Poderes puramente mentais: Dano de Psíquico, telepatia, leitura e controle de mentes. |
| Ρ | Rô | Resistência a Poderes | Propriedade de criaturas que resistem naturalmente a poderes: Vantagem nos Testes de Integridade contra eles. |

**Restrições e riscos.**

| Símbolo | Letra | Termo | O que representa |
|---|---|---|---|
| Ξ | Cxi | Surto | O índice de caos de um poder descontrolado, que gera efeitos aleatórios (Energia Caótica, Capítulo 3). |
| Η | Eta | Exaustão de poder | O desgaste da Sobrecarga: a Exaustão ganha ao forçar poderes acima do que o corpo aguenta. |
| Τ | Tau | Ritual | Poderes que podem ser ativados com 10 minutos a mais, sem Teste de Sobrecarga, se o herói os tiver preparados ou conhecidos. |
| Υ | Úpsilon | Zona antipoder | Áreas onde os poderes deixam de funcionar e nenhum nível da escala se sustenta. |

**Além do Ômega.**

| Símbolo | Letra | Termo | O que representa |
|---|---|---|---|
| Φ | Fi | Poder Proibido | Nível de Poder 10, alcançado só na Apoteose. Veja a seção [Além do Ômega](#/poderes/como-ler/alem-do-omega-fi). |

## Categorias

Cada poder pertence a uma de oito categorias. Elas não restringem quem pode usar o poder; servem para características de Arquétipo e Especialização que se referem a um tipo de poder.

| Categoria | O que reúne |
|---|---|
| **Proteção** | Proteções, barreiras, anulação e banimento |
| **Percepção** | Detecção, informação, sentidos e previsão |
| **Criação** | Invocação de criaturas e objetos, teleporte e portais |
| **Mente** | Influência sobre mentes e emoções |
| **Energia** | Energia bruta: dano elemental, luz, força e cura direta |
| **Ilusão** | Imagens, sons e percepções falsas |
| **Entropia** | Vida, morte, drenagem e mortos-vivos |
| **Transformação** | Mudança de corpo, matéria, movimento e tempo |

## Regras gerais

- Todo poder de Nível 1 ou maior segue [Poderes à Vontade e Sobrecarga (Η)](#/arquetipos/visao-geral/sobrecarga-eta) (Capítulo 3). Técnicas nunca exigem teste.
- **Sem componentes.** Nenhum poder exige palavras, gestos, materiais ou foco. Basta ter a Ação necessária e não estar incapacitado. Um poder que leva minutos ou horas exige atenção contínua durante esse tempo.
- **Integridade e ataque.** Quando a ficha pede um Teste de Integridade, a CD é a CD de Poder do herói. "Jogada de Ataque de Poder" usa o bônus de Jogada de Ataque de Poder. "Metade no sucesso" significa que quem passa no teste sofre metade do dano.
- **Parâmetro.** "+ Parâmetro" significa somar o modificador do Parâmetro de poder do herói.
- **Nível de Poder em fórmulas.** Quando uma fórmula usa o "Nível de Poder" como número (por exemplo, "CA 11 + Nível de Poder"), use o número do nível em que o poder foi ativado.
- **Técnicas que crescem.** Quando o Efeito diz "cresce", o dano ganha um dado a mais no 3º, no 6º e no 9º nível do herói.
- **Descrição livre.** Um mesmo poder pode ser energia, tecnologia, mutação ou magia, conforme o herói. O efeito de jogo não muda.

## Além do Ômega · Fi (Φ)

Acima do Nível de Poder 9 fica o **Poder Proibido**, de Nível de Poder 10, chamado de poder Fi (Φ). É força capaz de reescrever uma cidade, apagar uma época ou dobrar a realidade, e só um herói que alcançou a Apoteose do seu Arquétipo chega até ela.

- **Criar o Poder Proibido.** Ao alcançar a Apoteose (10º nível), o herói escolhe um poder que conhece ou tem preparado e o transforma no seu Poder Proibido. Um herói tem um só.
- **Nível de Poder 10.** O Poder Proibido é ativado sempre no Nível de Poder 10: aplica o efeito "Em Níveis de Poder maiores" como se o Nível de Poder fosse 10.
- **Sobrecarga Φ.** O Teste de Sobrecarga do Poder Proibido tem CD 18, como o do Nível de Poder 9, e segue as regras normais de [Sobrecarga](#/arquetipos/visao-geral/sobrecarga-eta).
- **Consequências.** Todo poder Φ deixa uma marca no mundo: um Surto (Ξ), uma Zona Antipoder (Υ), uma fenda dimensional ou a atenção de algo que deveria continuar dormindo. O Mestre escolhe ou cria a consequência.
- **Fora dos heróis.** Artefatos, rituais esquecidos, entidades cósmicas e planos de vilões também podem guardar poderes Φ, como ganchos de campanha.
`
};

export const powerLevels = [
  { lv: 0, nome: 'Técnicas', letra: 'Ômicron', g: 'Ο', cd: null, nota: 'Técnicas são à vontade e nunca exigem Teste de Sobrecarga. Os valores são do 1º nível do herói; quando o Efeito diz "cresce", o dano ganha um dado a mais no 3º, no 6º e no 9º nível.' },
  { lv: 1, nome: 'Nível de Poder 1', letra: 'Zeta', g: 'Ζ', cd: 10, nota: 'Teste de Sobrecarga (Η): Resistência, CD 10. Quando o Efeito traz "Em Níveis de Poder maiores", o poder melhora se for ativado num Nível de Poder acima do seu.' },
  { lv: 2, nome: 'Nível de Poder 2', letra: 'Épsilon', g: 'Ε', cd: 10, nota: 'Teste de Sobrecarga: Resistência, CD 10.' },
  { lv: 3, nome: 'Nível de Poder 3', letra: 'Iota', g: 'Ι', cd: 12, nota: 'Teste de Sobrecarga: Resistência, CD 12. Contrapoder e Neutralizar Poder comparam o Nível de Poder do efeito-alvo com o Nível de Poder em que o herói os ativou.' },
  { lv: 4, nome: 'Nível de Poder 4', letra: 'Delta', g: 'Δ', cd: 12, nota: 'Teste de Sobrecarga: Resistência, CD 12.' },
  { lv: 5, nome: 'Nível de Poder 5', letra: 'Gama', g: 'Γ', cd: 14, nota: 'Teste de Sobrecarga: Resistência, CD 14. Restauração Total remove um nível de Exaustão, inclusive os causados por Sobrecarga, mas ativá-la também exige o teste se o Nível de Poder ainda não foi liberado na cena.' },
  { lv: 6, nome: 'Nível de Poder 6', letra: 'Beta', g: 'Β', cd: 14, nota: 'Teste de Sobrecarga: Resistência, CD 14. Um poder guardado em Protocolo de Contingência exige o teste do seu Nível de Poder quando é preparado, não quando dispara.' },
  { lv: 7, nome: 'Nível de Poder 7', letra: 'Alfa', g: 'Α', cd: 16, nota: 'Teste de Sobrecarga: Resistência, CD 16.' },
  { lv: 8, nome: 'Nível de Poder 8', letra: 'Lambda', g: 'Λ', cd: 16, nota: 'Teste de Sobrecarga: Resistência, CD 16.' },
  { lv: 9, nome: 'Nível de Poder 9', letra: 'Ômega', g: 'Ω', cd: 18, nota: 'Teste de Sobrecarga: Resistência, CD 18. Reescrever a Realidade usado para reproduzir outro poder conta como ativação de Nível de Poder 9, não do Nível de Poder do poder copiado.' }
];
